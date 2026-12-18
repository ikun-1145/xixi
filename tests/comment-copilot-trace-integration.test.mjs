import test from "node:test";
import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createTraceContext } from "../ai/trace-context.js";

test("comment-copilot isolates admission, provider lifecycle, quota and telemetry", { timeout: 5000 }, async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), "sunland-copilot-trace-"));
  const original = { Deno: globalThis.Deno, EdgeRuntime: globalThis.EdgeRuntime, fetch: globalThis.fetch, admin: globalThis.__traceTestAdmin };
  const originalError = console.error;
  const originalWarn = console.warn;
  try {
    let source = await readFile(new URL("../supabase/functions/comment-copilot/index.ts", import.meta.url), "utf8");
    source = source.replace('from "https://esm.sh/@supabase/supabase-js@2"', 'from "./supabase-client.mjs"');
    await writeFile(path.join(temp, "index.ts"), source);
    await cp(new URL("../supabase/functions/comment-copilot/trace.js", import.meta.url), path.join(temp, "trace.js"));
    await writeFile(path.join(temp, "package.json"), '{"type":"module"}');
    await writeFile(path.join(temp, "supabase-client.mjs"), "export const createClient = () => globalThis.__traceTestAdmin;");
    await writeFile(path.join(temp, "internet_context.ts"), "export const buildContextBlock = () => '';\n");
    await writeFile(path.join(temp, "verified-identity.js"), "export const verifiedActiveUserId = async () => ({ userId: 'test-user', status: 200 });\n");

    let handler;
    const tasks = [];
    const env = { SUPABASE_URL: "https://example.test", SUPABASE_SERVICE_ROLE_KEY: "server-only-key", OPENAI_API_KEY: "test-key" };
    globalThis.Deno = { env: { get: key => env[key] ?? null }, serve: callback => { handler = callback; } };
    globalThis.EdgeRuntime = { waitUntil: promise => tasks.push(promise) };
    await import(pathToFileURL(path.join(temp, "index.ts")).href);
    assert.equal(typeof handler, "function");

    const logs = [];
    console.error = (...args) => logs.push(args);
    console.warn = (...args) => logs.push(args);
    const records = [];
    let telemetryFails = false;
    globalThis.__traceTestAdmin = {
      from(table) {
        return {
          select() { return ["comment_copilot_config", "comment_copilot_secrets"].includes(table) ? Promise.resolve({ data: [] }) : this; },
          eq() { return this; },
          maybeSingle: async () => ({ data: table === "user_profiles" ? { pro: false } : null }),
          upsert: async (rows) => {
            if (table.startsWith("observability_") && telemetryFails) throw new Error("DB error with private provider body");
            records.push({ table, rows });
            return { error: null };
          },
        };
      },
      rpc: async () => ({ data: 1, error: null }),
    };
    const secret = "private prompt JWT abc@example.com https://image.test/path";
    globalThis.fetch = async () => new Response(secret, { status: 502 });
    const client = createTraceContext();
    const request = signal => new Request("https://example.test/functions/v1/comment-copilot", {
      method: "POST",
      headers: { Authorization: "Bearer test-token", "Content-Type": "application/json", traceparent: client.traceparent },
      body: JSON.stringify({ action: "generate", comment: "用户评论仅作为模型输入", tone: "rational" }),
      signal,
    });

    const failure = await handler(request());
    await Promise.all(tasks.splice(0));
    assert.equal(failure.status, 502);
    assert.equal(failure.headers.get("X-Sunland-Trace-Id"), client.traceId);
    assert.match(failure.headers.get("Access-Control-Expose-Headers"), /X-Sunland-Trace-Id/);
    const publicError = await failure.json();
    assert.deepEqual(Object.keys(publicError).sort(), ["code", "error", "trace_id"]);
    assert.equal(publicError.code, "provider_error");
    assert.equal(publicError.trace_id, client.traceId);
    assert.doesNotMatch(JSON.stringify({ publicError, logs, records }), /private prompt|abc@example\.com|image\.test|JWT/);
    const storedSpans = records.find(record => record.table === "observability_spans").rows;
    assert.equal(storedSpans[0].parent_span_id, client.spanId);
    assert.ok(storedSpans.some(span => span.name === "AI_UPSTREAM" && span.status === "ERROR"));

    telemetryFails = true;
    globalThis.fetch = async () => new Response(
      'data: {"type":"response.output_text.delta","delta":"{\\"analysis\\":{},\\"advice\\":{},\\"reply\\":{}}"}\n\ndata: [DONE]\n\n',
      { status: 200, headers: { "Content-Type": "text/event-stream" } },
    );
    const success = await handler(request());
    await Promise.all(tasks.splice(0));
    assert.equal(success.status, 200);
    assert.ok((await success.json()).result);
    assert.equal(success.headers.get("X-Sunland-Trace-Id"), client.traceId);
    assert.doesNotMatch(JSON.stringify(logs), /DB error with private provider body/);

    env.GENERATION_ADMISSION = "enforce";
    telemetryFails = false;
    let lease = null, providerCalls = 0;
    const rpcCalls = [];
    globalThis.__traceTestAdmin.rpc = (name, args) => {
      rpcCalls.push(name);
      if (name === "sunland_generation_admit") return { async abortSignal(signal) {
        assert.equal(signal.aborted, false);
        assert.equal(args.p_surface, "comment");
        assert.equal(args.p_user, "test-user");
        assert.equal(args.p_enforce, true);
        if (lease) return { data: { code: "CONCURRENCY_LIMIT" }, error: null };
        lease = args.p_lease;
        return { data: { code: "ACQUIRED" }, error: null };
      } };
      if (name === "sunland_generation_lease") return { async abortSignal() {
        assert.equal(args.p_lease, lease);
        assert.equal(args.p_release, true);
        lease = null;
        return { data: { code: "RELEASED" }, error: null };
      } };
      assert.ok(["comment_copilot_consume", "comment_copilot_refund"].includes(name));
      return Promise.resolve({ data: 19, error: null });
    };

    for (const finish of ["cancel", "success", "error"]) {
      rpcCalls.length = 0;
      records.length = 0;
      providerCalls = 0;
      const started = Promise.withResolvers();
      const disconnected = new AbortController();
      let downstream;
      globalThis.fetch = async (url, { body, signal }) => {
        assert.equal(url, "https://api.openai.com/v1/responses");
        assert.equal(JSON.parse(body).stream, true);
        providerCalls++;
        if (finish === "error") {
          started.resolve();
          return new Response(null, { status: 502 });
        }
        return new Response(new ReadableStream({ start(controller) {
          downstream = controller;
          signal.addEventListener("abort", () => controller.error(signal.reason), { once: true });
          controller.enqueue(new TextEncoder().encode('data: {"type":"response.output_text.delta","delta":"{\\\"analysis\\\":{},\\\"advice\\\":{},\\\"reply\\\":{}}"}\n\n'));
          started.resolve();
        } }), { headers: { "Content-Type": "text/event-stream" } });
      };
      const pending = handler(request(disconnected.signal));
      await Promise.race([started.promise, pending.then(() => assert.fail("request finished before provider started"))]);
      if (finish !== "error") {
        assert.ok(lease);
        const denied = await handler(request());
        await Promise.all(tasks.splice(0));
        assert.equal(denied.status, 429);
        assert.equal((await denied.json()).code, "CONCURRENCY_LIMIT");
        assert.equal(records.find(record => record.table === "observability_spans").rows[0].error_code, "CONCURRENCY_LIMIT");
        assert.deepEqual(rpcCalls, ["sunland_generation_admit", "comment_copilot_consume", "sunland_generation_admit"]);
        if (finish === "cancel") disconnected.abort();
        else downstream.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
      }
      const completed = await pending;
      await Promise.all(tasks.splice(0));
      assert.equal(completed.status, { cancel: 504, success: 200, error: 502 }[finish]);
      assert.equal(providerCalls, 1);
      assert.equal(lease, null);
      assert.equal(rpcCalls.at(-1), "sunland_generation_lease");
      assert.equal(rpcCalls.filter(name => name === "comment_copilot_refund").length, finish === "success" ? 0 : 1);
      assert.equal(records.some(record => record.table === "comment_copilot_context"), finish === "success");
    }
  } finally {
    globalThis.Deno = original.Deno;
    globalThis.EdgeRuntime = original.EdgeRuntime;
    globalThis.fetch = original.fetch;
    globalThis.__traceTestAdmin = original.admin;
    console.error = originalError;
    console.warn = originalWarn;
    await rm(temp, { recursive: true, force: true });
  }
});
