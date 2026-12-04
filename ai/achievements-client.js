const endpoint = "https://api.sunland.dev/v1/achievements";
const states = ["unlocked", "locked", "in_progress", "upcoming", "ended", "disabled"];
export const categories = ["conversation", "exploration", "companionship", "membership", "limited", "hidden"];

function visibleItems(items) {
  if (!Array.isArray(items)) throw new TypeError("Invalid achievements response");
  return items.filter(item => typeof item?.id === "string" && /^[a-z0-9][a-z0-9_-]{0,99}$/.test(item.id) &&
    categories.includes(item.category) && states.includes(item.state) && item.state !== "disabled" &&
    (item.category !== "hidden" || item.state === "unlocked"));
}

export function selectAchievements(snapshot, filter = "all") {
  const items = visibleItems(snapshot.items).sort((left, right) => (left.sort ?? 0) - (right.sort ?? 0));
  if (filter === "recent") return items.filter(item => item.state === "unlocked").sort((left, right) =>
    (Date.parse(right.earnedAt) || 0) - (Date.parse(left.earnedAt) || 0));
  if (filter === "next") return items.filter(item => item.state === "in_progress" || item.state === "upcoming").sort((left, right) => {
    const ratio = item => item.state === "in_progress" && item.target > 0 ? (item.progress ?? 0) / item.target : -1;
    return ratio(right) - ratio(left) || (Date.parse(left.startsAt) || 0) - (Date.parse(right.startsAt) || 0);
  });
  return filter === "all" ? items : items.filter(item => item.category === filter);
}

export function isYongRedemption(item) {
  const earned = Date.parse(item?.earnedAt);
  const awarded = Date.parse(item?.awardedAt);
  return item?.id === "yong-2027" && item.activityId === "yong2027" && item.state === "unlocked" &&
    item.source === "live" && Math.abs(awarded - earned) <= 6 * 60_000;
}

export async function subscribeAchievementSignals(userId, current, invalidate, disconnected) {
  const { createDataClient } = await import("../p/js/supabaseClient.js?v=20261124-history-sync");
  const token = () => current() ? window.SunlandDatabaseToken?.get(userId) : null;
  if (!await token() || !current()) return null;
  const client = createDataClient(token);
  await client.realtime.setAuth();
  if (!current()) return null;
  const channel = client.channel("sunland-achievements")
    .on("postgres_changes", { event: "*", schema: "public", table: "achievement_signals", filter: `user_id=eq.${userId}` }, () => {
      if (current()) invalidate();
    });
  channel.subscribe(status => {
    if (!current()) return;
    if (status === "SUBSCRIBED") invalidate();
    if (["CLOSED", "CHANNEL_ERROR", "TIMED_OUT"].includes(status)) disconnected();
  });
  return () => { void client.removeChannel(channel).catch(() => {}); };
}

export function createAchievementsClient({ getCredential, request, onChange, subscribe = subscribeAchievementSignals }) {
  let owner = null;
  let generation = 0;
  let lifetime = new AbortController();
  let snapshot = null;
  let pending = null;
  let queued = false;
  let realtime = null;
  let stale = false;
  const artwork = new Map();

  function syncIdentity() {
    const userId = getCredential()?.userId ?? null;
    if (owner === userId) return owner;
    owner = userId;
    generation++;
    lifetime.abort();
    lifetime = new AbortController();
    stopRealtime();
    pending = null;
    queued = false;
    for (const { url } of artwork.values()) if (url) URL.revokeObjectURL(url);
    artwork.clear();
    snapshot = null;
    stale = false;
    onChange(null, false);
    return owner;
  }

  function isCurrent(captured) {
    return captured === generation && owner && owner === getCredential()?.userId;
  }

  function stopRealtime() {
    const previous = realtime;
    realtime = null;
    previous?.close?.();
  }

  function connect(captured) {
    if (realtime || !subscribe) return;
    const connection = {};
    realtime = connection;
    const current = () => isCurrent(captured) && realtime === connection;
    const disconnect = () => {
      if (current()) stopRealtime();
    };
    void subscribe(owner, current, () => void refresh(true), disconnect).then(close => {
      if (current() && close) connection.close = close;
      else {
        close?.();
        disconnect();
      }
    }).catch(disconnect);
  }

  async function send(path, captured, action, accept = "application/json") {
    const credential = getCredential();
    if (!isCurrent(captured) || credential?.userId !== owner) throw new Error("Stale achievements request");
    const timeout = AbortSignal.timeout(10_000);
    const response = await request(endpoint + path, {
      method: action ? "POST" : "GET",
      headers: { Accept: accept, ...(action ? { "Content-Type": "application/json" } : {}) },
      body: action ? JSON.stringify(action) : undefined,
      cache: "no-store",
      signal: AbortSignal.any?.([lifetime.signal, timeout]) ?? timeout,
    }, credential);
    if (!response?.ok || !isCurrent(captured)) throw new Error("Achievements request failed");
    return response;
  }

  function refresh(invalidate = false) {
    if (!syncIdentity()) return Promise.resolve(null);
    if (globalThis.navigator?.onLine === false) {
      stale = true;
      onChange(snapshot, stale);
      return Promise.resolve(snapshot);
    }
    if (pending) {
      queued ||= invalidate;
      return pending;
    }
    const captured = generation;
    pending = (async () => {
      try {
        const response = await send("", captured);
        const data = await response.json();
        if (isCurrent(captured)) {
          snapshot = {
            items: visibleItems(data.items),
            hiddenCount: Number.isSafeInteger(data.hiddenCount) ? Math.max(0, data.hiddenCount) : 0,
            notificationsEnabled: data.notificationsEnabled === true,
            pending: data.pending === true,
          };
          stale = false;
          onChange(snapshot, stale);
        }
      } catch {
        if (isCurrent(captured)) {
          stale = true;
          onChange(snapshot, stale);
        }
      } finally {
        if (isCurrent(captured)) {
          pending = null;
          if (queued) {
            queued = false;
            return refresh();
          }
        } else if (captured === generation) syncIdentity();
      }
      return isCurrent(captured) ? snapshot : null;
    })();
    connect(captured);
    return pending;
  }

  async function submit(action) {
    if (!syncIdentity()) return null;
    const captured = generation;
    try {
      const response = await send("", captured, action);
      const data = await response.json();
      if (!isCurrent(captured)) return null;
      if (action.action === "settings") {
        if (typeof data.enabled !== "boolean") return null;
        if (snapshot) {
          snapshot = { ...snapshot, notificationsEnabled: data.enabled };
          onChange(snapshot, stale);
        }
        return data.enabled;
      }
      return {
        recent: visibleItems(data.recent).filter(item => item.state === "unlocked"),
        historicalCount: Number.isSafeInteger(data.historicalCount) ? Math.max(0, data.historicalCount) : 0,
      };
    } catch {
      return null;
    } finally {
      if (captured === generation && !isCurrent(captured)) syncIdentity();
    }
  }

  async function art(item, variant) {
    if (!syncIdentity() || !item.hasArt) return null;
    const captured = generation;
    const key = JSON.stringify([item.id, item.artVersion, variant]);
    if (artwork.has(key)) return artwork.get(key).request;
    const entry = {};
    entry.request = (async () => {
      try {
        const response = await send(`/art/${encodeURIComponent(item.id)}/${variant}`, captured, null, "image/webp");
        const blob = await response.blob();
        if (!isCurrent(captured) || blob.type !== "image/webp" || !blob.size) return null;
        entry.url = URL.createObjectURL(blob);
        return entry.url;
      } catch {
        return null;
      } finally {
        if (!entry.url && artwork.get(key) === entry) artwork.delete(key);
        if (captured === generation && !isCurrent(captured)) syncIdentity();
      }
    })();
    artwork.set(key, entry);
    return entry.request;
  }

  return { refresh, syncIdentity, stopRealtime, art,
    claim: () => submit({ action: "claim" }),
    settings: enabled => submit({ action: "settings", enabled }),
  };
}
