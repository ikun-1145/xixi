// The server RPC owns concurrency. These bases record the version each local
// edit actually saw; downloading another snapshot must not rewrite that base.
import { filterConversationsForUser } from './conversation-recovery.js';
import { hasConversationStarted } from './providers/conversation.js';
export const newHistoryOperationId = () => crypto.randomUUID();

export function linkHistoryMessage(history, message) {
  const ancestors = history.filter(item => item.role !== 'system');
  const previous = ancestors.at(-1);
  const parentId = previous?.id ?? previous?.message_id;
  // The server derives the parent of a new message after assigning stable IDs
  // to an offline legacy tail. An explicit provisional ID could point to a
  // different device's concurrent legacy message at the same position.
  return { ...message, id: newHistoryOperationId(),
    ...(!previous || parentId != null ? { parent_id: parentId ?? null } : {}) };
}
const copy = value => JSON.parse(JSON.stringify(value));
const stable = value => JSON.stringify(value, (_, item) => item && !Array.isArray(item) && typeof item === 'object'
  ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item);
const view = record => {
  const result = copy(record);
  delete result.updatedAt;
  delete result.history_branches;
  delete result.history_conflicts;
  delete result.history_revision;
  delete result.history_tombstones;
  result.id = String(result.id);
  result.history = (result.history || []).filter(message => message.role !== 'system');
  return result;
};
const equal = (a, b) => stable(a) === stable(b);
const sameMetadata = (a, b) => {
  const left = { ...a }, right = { ...b };
  delete left.history; delete right.history;
  return equal(left, right);
};
const historyPrefix = (a, b) => a.history.length <= b.history.length &&
  a.history.every((message, index) => equal(message, b.history[index]));
const prefix = (a, b) => sameMetadata(a, b) && historyPrefix(a, b);
const containsDeviceOnlyAttachments = record => [record.history, ...(record.history_branches || [])]
  .some(history => Array.isArray(history) && history.some(message => message.recoveryOutbox));
const wireRecord = record => {
  const result = copy(record);
  delete result.history_branches;
  delete result.history_conflicts;
  delete result.history_revision;
  delete result.history_tombstones;
  return result;
};
const maxDeltaAttempts = 8;
const deltaRetryCooldownMs = 120_000;
const deltaMaps = ['bases', 'acknowledged', 'deleteIntents', 'regenerations', 'incoming', 'outbox'];
const deltaState = state => {
  for (const map of deltaMaps) state[map] = Object.assign(Object.create(null), state[map]);
  return state;
};
const upsertKeys = operation => operation.upserts.map(item => String(item.record.id));
const operationKeys = operation => [...upsertKeys(operation), ...operation.deletes.map(item => String(item.id))];
const durableDeltaId = async (owner, operation) => {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(stable([owner, operation])));
  return 'delta-' + Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
};
const retainedBranch = async (record, owner) => {
  const comparable = view(record);
  delete comparable.semanticContext;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(stable([owner, comparable])));
  const id = 'conflict-' + Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  const next = { ...copy(record), id, userId: owner, syncForkOf: String(record.id) };
  delete next.semanticContext;
  return next;
};
export class HistoryConflict extends Error {}

export class HistorySync {
  constructor({ userId, storage, rpc, read, isCurrent }) {
    this.userId = userId; this.storage = storage; this.rpc = rpc; this.isCurrent = isCurrent;
    this.read = read;
    this.key = `conversation_sync_${userId}`;
    // The adapter stores each tab's bases with its independent durable branch.
    // A cache with an unknown base produces a conflict instead of an overwrite.
    this.state = { bases: {}, acknowledged: {}, blocked: [], deleted: [], contextDeletes: [],
      pending: null, deleteIntents: {}, ...JSON.parse(storage.getItem(this.key) || 'null') };
    this.queue = Promise.resolve(); this.revision = 0;
    this.replacements = new Set(this.state.replacements || []);
    this.state.regenerations ||= {};
    if (read) {
      this.state.cursor ||= '0';
      this.state.outbox ||= {};
      this.state.incoming ||= {};
      this.state.recovered ||= [];
      deltaState(this.state);
      for (const operation of Object.values(this.state.outbox)) {
        if (!operation.permanent && operation.attempts >= maxDeltaAttempts) operation.attempts = 0;
      }
    }
  }
  serializedState() { return { ...this.state, replacements: [...this.replacements] }; }
  persist() { if (this.isCurrent()) this.storage.setItem(this.key, JSON.stringify(this.serializedState())); }
  hasUnresolvedRegeneration(id) { return ["pending","unknown","ready"].includes(this.state.regenerations[String(id)]?.status); }
  beginRegeneration(record) {
    const id = String(record.id);
    if (!this.isCurrent() || this.hasUnresolvedRegeneration(id) || (!this.read && (this.state.pending ||
        this.state.blocked.includes(id) || !equal(this.state.acknowledged[id],view(record)))) ||
        record.history.at(-1)?.role !== "assistant") throw new HistoryConflict();
    const intent = {requestId:newHistoryOperationId(),original:copy(record),
      expected:copy(this.state.bases[id] ?? null),status:"pending",draft:""};
    this.state.regenerations[id] = intent;
    try { this.persist(); } catch(error) { delete this.state.regenerations[id]; throw error; }
    return intent;
  }
  markRegenerationUnknown(id,draft) {
    const intent = this.state.regenerations[String(id)];
    if (!intent || intent.status !== "pending") return;
    intent.status = "unknown"; intent.draft = draft; this.persist();
  }
  checkpointRegeneration(id,draft) {
    const intent = this.state.regenerations[String(id)];
    if (!intent || intent.status !== "pending") return;
    intent.draft = draft; this.persist();
  }
  completeRegeneration(record,message) {
    const id = String(record.id), intent = this.state.regenerations[id];
    if (!intent || intent.status !== "pending" || !message.content?.trim() ||
        !equal(record,intent.original) || (!this.read && !equal(this.state.bases[id],intent.expected))) {
      throw new HistoryConflict("重新生成冲突，原回答已保留");
    }
    const preceding = record.history.slice(0, -1);
    const previous = record.history.at(-1);
    const previousId = previous.id ?? previous.message_id;
    const replacement = this.read ? {
      ...copy(message),
      ...(previousId != null ? { id: previousId } : {}),
      ...(Object.hasOwn(previous, 'parent_id') ? { parent_id: previous.parent_id } : {}),
    } : copy(message);
    const next = {...copy(record),history:[...copy(preceding),replacement]};
    intent.status = "ready"; intent.result = copy(next);
    this.replacements.add(id);
    try { this.persist(); } catch(error) { intent.status="unknown"; this.replacements.delete(id); throw error; }
    return next;
  }
  enqueue(action) {
    const next = this.queue.then(() => this.isCurrent() ? action() : undefined);
    this.queue = next.catch(() => {});
    return next;
  }
  async pullDeltas({deferPersist = false} = {}) {
    const { data, error } = await this.read(this.state.cursor);
    if (!this.isCurrent()) return;
    if (error) throw error;
    if (!data || typeof data.cursor !== 'string' || !/^\d{1,19}$/.test(data.cursor) || !Array.isArray(data.records) ||
        !Array.isArray(data.deleted) || data.deleted.some(id => typeof id !== 'string')) {
      throw new Error('Invalid history delta');
    }
    const snapshot = copy(this.state);
    try {
      if (data.reset) this.state.incoming = Object.create(null);
      for (const record of data.records) {
        if (record?.id == null || !this.project(record)) continue;
        const id = String(record.id);
        this.state.incoming[id] = copy(record);
        if (record.authority) {
          const intent = this.state.deleteIntents[id];
          if (intent && !intent.managed) {
            intent.managed = true;
            intent.operationId = newHistoryOperationId();
          }
          for (const operation of Object.values(this.state.outbox)) {
            if (!operation.legacy && operationKeys(operation).includes(id)) {
              if (operation.upserts.length) operation.permanent = true;
              else delete this.state.outbox[operation.id];
            }
          }
        }
      }
      for (const id of data.deleted) this.markDeltaDeleted(id);
      this.state.cursor = data.cursor;
      for (const operation of Object.values(this.state.outbox)) {
        if (!operation.permanent && operation.attempts >= maxDeltaAttempts && Date.now() >= operation.resumeAt) {
          operation.attempts = maxDeltaAttempts - 1;
        }
      }
      if (!deferPersist) this.persist();
    } catch (error) {
      this.state = deltaState(snapshot);
      throw error;
    }
  }
  markDeltaDeleted(id) {
    if (!this.state.deleted.includes(id)) this.state.deleted.push(id);
    delete this.state.incoming[id];
    delete this.state.bases[id];
    delete this.state.acknowledged[id];
    for (const [operationId, operation] of Object.entries(this.state.outbox)) {
      if (!operation.legacy && upsertKeys(operation).includes(id)) delete this.state.outbox[operationId];
    }
    const intent = this.state.deleteIntents[id];
    if (intent?.clearContext && !this.state.contextDeletes.includes(id)) this.state.contextDeletes.push(id);
    delete this.state.deleteIntents[id];
  }
  reconcileDeltas(local, isBusy, commit) {
    const state = copy(this.state);
    const records = new Map(local.map(record => [String(record.id), record]));
    for (const [id, intent] of Object.entries(this.state.regenerations)) {
      if (isBusy(id)) continue;
      if (['pending', 'unknown'].includes(intent.status)) intent.status = 'interrupted';
      if (intent.status === 'ready' && (!records.has(id) || equal(view(records.get(id)), view(intent.original)))) {
        records.set(id, this.project(intent.result));
      }
    }
    for (const id of new Set([...records.keys(), ...Object.keys(this.state.incoming)])) {
      // Keep the same object owned by the in-flight reply. Its captured history
      // is the causal base of that reply, even when another device writes.
      if (isBusy(id)) continue;
      if (this.state.deleted.includes(id) || this.state.deleteIntents[id]) {
        records.delete(id);
        continue;
      }
      const raw = this.state.incoming[id];
      if (!raw) continue;
      const record = records.get(id), projected = this.project(raw);
      if (!projected) continue;
      if (!projected.authority && record && !equal(view(record), this.state.acknowledged[id]) &&
          !equal(view(record), view(projected))) continue;
      const localSystem = record?.history.filter(message => message.role === 'system') || [];
      if (localSystem.length && !projected.history.some(message => message.role === 'system')) {
        projected.history = [...localSystem, ...projected.history];
      }
      records.set(id, projected);
      this.state.bases[id] = copy(raw);
      this.state.acknowledged[id] = view(projected);
      delete this.state.incoming[id];
    }
    const next = [...records.values()].filter(Boolean);
    try { commit(next, this.serializedState()); }
    catch (error) { this.state = deltaState(state); throw error; }
    return next;
  }
  async stageDelta(upserts, deletes, contextDelete = null, { archive = false, legacyId = null } = {}) {
    if (!legacyId && this.state.deleted.includes(operationKeys({ upserts, deletes })[0]) && !contextDelete) return;
    const operation = { upserts, deletes, ...(contextDelete ? { contextDelete } : {}) };
    const id = legacyId || await durableDeltaId(this.userId, operation);
    if (!this.isCurrent() || this.state.outbox[id]) return;
    this.state.outbox[id] = { ...operation, id, attempts: 0, archive, legacy: Boolean(legacyId) };
  }
  async splitLegacyDelta(operation) {
    for (const item of operation.upserts) {
      const record = this.project(item.record);
      if (record && !containsDeviceOnlyAttachments(record)) {
        await this.stageDelta([{ expected_record: item.expected_record ?? null, record: wireRecord(record),
          ...(item.mode === 'replace' ? { mode: 'replace' } : {}) }], [], null, { archive: operation.archive });
      }
    }
    for (const item of operation.deletes) {
      const id = String(item.id);
      await this.stageDelta([], [{ id, expected_record: item.expected_record ?? null }],
        operation.contextDelete === id ? id : null, { archive: operation.archive });
    }
  }
  async stageDeltas(source, archived = []) {
    const { outbox, deleted, acknowledged, bases, regenerations, deleteIntents } = this.state;
    const stageOld = async (old, archive = false) => {
      const pending = old?.pending;
      const pendingDeletes = new Set();
      if (pending) {
        const safe = pending.upserts.every(item => {
          const record = this.project(item.record);
          return record && !containsDeviceOnlyAttachments(record);
        });
        if (safe) {
          // A v1 request might have committed before the app exited. Probe
          // with its exact receipt and payload before generating new actions.
          await this.stageDelta(pending.upserts, pending.deletes, pending.contextDelete, { archive, legacyId: pending.id });
        } else {
          await this.splitLegacyDelta({ ...pending, archive });
        }
        for (const item of pending.deletes) pendingDeletes.add(String(item.id));
      }
      for (const [id, intent] of Object.entries(old?.deleteIntents || {})) {
        if (intent.managed) {
          if (!deleted.includes(id)) deleteIntents[id] ||= copy(intent);
        } else if (!pendingDeletes.has(id)) {
          await this.stageDelta([], [{ id, expected_record: intent.expected ?? null }],
            intent.clearContext ? id : null, { archive });
        }
      }
    };
    const snapshot = copy(this.state);
    try {
      if (this.state.pending) await stageOld(this.state);
      for (const branch of archived) {
        if (this.state.recovered.includes(branch.branchId)) continue;
        const previous = branch.sync;
        await stageOld(previous, true);
        for (const entry of Object.values(previous?.outbox || {})) {
          if (entry.upserts.some(item => !this.project(item.record) || containsDeviceOnlyAttachments(item.record))) continue;
          if (!outbox[entry.id]) outbox[entry.id] = { ...copy(entry), archive: true };
        }
        for (const original of branch.records) {
          const id = String(original.id);
          const intent = previous?.regenerations?.[id];
          const record = this.project(intent?.status === 'ready' ? intent.result : original);
          if (!record || record.authority || this.state.incoming[id]?.authority || bases[id]?.authority ||
              id === '__xixi_user_profile__' || deleted.includes(id) ||
              previous?.deleted?.includes(id) || !hasConversationStarted(record) ||
              containsDeviceOnlyAttachments(record) || equal(previous?.acknowledged?.[id], view(record))) continue;
          const earlier = Object.values(previous?.outbox || {}).reverse()
            .find(entry => !entry.archive && upsertKeys(entry).includes(id))?.upserts
            .find(item => String(item.record.id) === id)?.record
            ?? previous?.pending?.upserts?.find(item => String(item.record.id) === id)?.record;
          if (earlier && equal(view(earlier), view(record))) continue;
          const expected = earlier ?? previous?.bases?.[id] ?? null;
          await this.stageDelta([{ expected_record: expected, record: wireRecord(record) }], [], null, { archive: true });
        }
        this.state.recovered.push(branch.branchId);
      }
      const active = new Set(Object.values(outbox).filter(entry => !entry.permanent).flatMap(operationKeys));
      for (const [id, intent] of Object.entries(deleteIntents)) {
        if (intent.managed) continue;
        if (Object.values(outbox).some(entry => entry.deletes.some(item => String(item.id) === id))) continue;
        await this.stageDelta([], [{ id, expected_record: intent.expected ?? null }], intent.clearContext ? id : null);
      }
      for (const record of source()) {
        const id = String(record.id);
        const intent = regenerations[id];
        if (record.authority || this.state.incoming[id]?.authority || bases[id]?.authority ||
            id === '__xixi_user_profile__' || deleteIntents[id] || deleted.includes(id) || active.has(id) ||
            ['pending', 'unknown'].includes(intent?.status) || containsDeviceOnlyAttachments(record) ||
            (!bases[id] && !hasConversationStarted(record)) || equal(acknowledged[id], view(record))) continue;
        await this.stageDelta([{ expected_record: (intent?.status === 'ready' ? intent.expected : bases[id]) ?? null,
          record: wireRecord(record) }], []);
      }
      if (!this.isCurrent()) return;
      this.state.pending = null;
      this.persist();
    } catch (error) {
      this.state = deltaState(snapshot);
      throw error;
    }
  }
  async deliverDeltas() {
    let retry;
    const sent = new Set();
    for (const operation of Object.values(this.state.outbox)) {
      if (!this.isCurrent()) return;
      const keys = operationKeys(operation);
      if (!this.state.outbox[operation.id] || operation.permanent || operation.attempts >= maxDeltaAttempts ||
          keys.some(key => sent.has(key))) continue;
      const { id, upserts, deletes, contextDelete } = operation;
      for (const key of keys) sent.add(key);
      let data;
      try {
        const result = await this.rpc({ p_operation_id: id, p_upserts: upserts, p_deletes: deletes });
        if (result.error) throw Object.assign(new Error(result.error.message || 'History sync unavailable'),
          result.error, { status: result.status ?? result.error.status ??
            (/^PT\d{3}$/.test(result.error.code) ? Number(result.error.code.slice(2)) : undefined) });
        data = result.data;
        if (!Array.isArray(data) || data.length > keys.length ||
            data.some(row => !keys.includes(String(row?.id)))) throw new Error('Invalid history acknowledgement');
      } catch (error) {
        if (!this.isCurrent()) return;
        if (operation.legacy && error.message === 'HISTORY_LEGACY_BATCH_PENDING') {
          const snapshot = copy(this.state);
          try {
            await this.splitLegacyDelta(operation);
            if (!this.isCurrent()) return;
            delete this.state.outbox[id];
            this.persist();
          } catch (storageError) {
            this.state = deltaState(snapshot);
            throw storageError;
          }
          continue;
        }
        ++operation.attempts;
        if ([400, 409, 422].includes(error?.status)) {
          operation.permanent = true;
          retry ||= error;
        } else if (operation.attempts < maxDeltaAttempts) {
          retry ||= error;
        } else {
          operation.resumeAt = Date.now() + deltaRetryCooldownMs;
        }
        this.persist();
        continue;
      }
      if (!this.isCurrent()) return;
      const snapshot = copy(this.state);
      for (const item of deletes) this.markDeltaDeleted(String(item.id));
      if (contextDelete && !this.state.contextDeletes.includes(contextDelete)) this.state.contextDeletes.push(contextDelete);
      for (const { record: submitted } of upserts) {
        const key = String(submitted.id);
        const accepted = data.find(row => String(row.id) === key);
        if (!accepted) {
          this.markDeltaDeleted(key);
          continue;
        }
        this.state.incoming[key] = copy(accepted);
        // Unsent local edits were made against our submitted branch. A remote
        // merge receipt may also contain changes this tab has never edited.
        if (!operation.archive) {
          this.state.bases[key] = copy(submitted);
          this.state.acknowledged[key] = view(submitted);
          if (this.state.regenerations[key]?.status === 'ready') {
            this.state.regenerations[key].status = 'completed';
            this.replacements.delete(key);
          }
        }
      }
      delete this.state.outbox[id];
      try { this.persist(); }
      catch (error) { this.state = deltaState(snapshot); throw error; }
    }
    if (retry) throw retry;
    return sent.size;
  }
  resetDeltaRetries() {
    if (!this.read || !this.isCurrent()) return;
    for (const operation of Object.values(this.state.outbox)) {
      if (!operation.permanent) operation.attempts = 0;
    }
    this.persist();
  }
  reconcile(local, cloud, deleted = [], readRevision = this.revision) {
    if (readRevision !== this.revision) return local;
    const byId = Object.fromEntries(cloud.filter(row => row.id !== '__xixi_user_profile__' && this.project(row)).map(row => [String(row.id), row]));
    const cached = Object.fromEntries(local.map(row => [String(row.id), row]));
    const result = [];
    for (const id of new Set([...Object.keys(cached), ...Object.keys(byId)])) {
      if (this.state.deleted.includes(id)) continue;
      const record = cached[id], raw = byId[id], remote = raw && this.project(raw), old = this.state.acknowledged[id];
      if (record && remote && hasConversationStarted(record) && record.provider !== remote.provider) {
        this.block(id); result.push(record); continue;
      }
      const intent = this.state.regenerations[id];
      if (intent && ["pending","unknown","ready"].includes(intent.status)) {
        if (deleted.includes(id) || !equal(raw,intent.expected)) this.block(id);
        const ready = intent.status === "ready";
        result.push(ready && (!record || !historyPrefix(view(intent.result), view(record)))
          ? copy(intent.result) : (record || copy(intent.original)));
        continue;
      }
      const clean = !record || (old && equal(old, view(record)));
      const localView = record && view(record), remoteView = remote && view(remote);
      if (deleted.includes(id)) {
        if (!clean) { this.block(id); result.push(record); }
        else { delete this.state.bases[id]; delete this.state.acknowledged[id]; this.state.blocked = this.state.blocked.filter(key => key !== id); }
      } else if (!remote) {
        if (record) result.push(record);
      } else if (clean || equal(localView, remoteView) ||
          (!old && prefix(localView, remoteView))) {
        this.state.bases[id] = copy(raw); this.state.acknowledged[id] = remoteView;
        this.state.blocked = this.state.blocked.filter(key => key !== id); result.push(remote);
      } else if (historyPrefix(remoteView, localView) &&
          ((!old && remoteView.history.length > 0 && sameMetadata(remoteView, localView)) ||
            (old && historyPrefix(old, remoteView) &&
              (sameMetadata(remoteView, localView) || sameMetadata(old, remoteView))))) {
        this.state.bases[id] = copy(raw); this.state.acknowledged[id] = remoteView;
        this.state.blocked = this.state.blocked.filter(key => key !== id); result.push(record);
      } else { if (!old) this.block(id); result.push(record); }
    }
    ++this.revision; this.persist(); return result;
  }
  block(id) { if (!this.state.blocked.includes(id)) this.state.blocked.push(id); }
  project(record) { return filterConversationsForUser([copy(record)], this.userId)[0]; }
  async deliver() {
    const operation = this.state.pending;
    if (!operation || !this.isCurrent()) return;
    if (operation.upserts.some(item => containsDeviceOnlyAttachments(item.record))) {
      // Legacy pending batches may contain imported device-only bytes. Their
      // local records remain intact and safe records get a fresh operation.
      this.state.pending = null;
      try { this.persist(); }
      catch (error) { this.state.pending = operation; throw error; }
      return;
    }
    const { data, error } = await this.rpc({ p_operation_id: operation.id, p_upserts: operation.upserts, p_deletes: operation.deletes });
    if (!this.isCurrent()) return;
    if (error) {
      if (error.code === 'PT409' || error.status === 409) {
        const ids = [...operation.upserts.map(item => String(item.record.id)), ...operation.deletes.map(item => String(item.id))];
        let conflictingId;
        try {
          const details = typeof error.details === 'string' ? JSON.parse(error.details) : error.details;
          if (typeof details?.conversation_id === 'string' && ids.includes(details.conversation_id)) conflictingId = details.conversation_id;
        } catch (_) { /* Older servers have no per-record conflict details. */ }
        for (const id of conflictingId ? [conflictingId] : ids) this.block(id);
        for (const item of operation.deletes) delete this.state.deleteIntents[String(item.id)];
        this.state.pending = null; this.persist(); throw new HistoryConflict('HISTORY_CONFLICT');
      }
      throw error;
    }
    if (!Array.isArray(data) || data.some(row => !row || row.id == null)) throw new Error('Invalid history acknowledgement');
    for (const item of operation.upserts) {
      const id = String(item.record.id), remote = data.find(row => String(row.id) === id);
      const projected = remote && this.project(remote);
      if (projected && equal(view(projected), view(item.record))) {
        this.state.bases[id] = copy(remote);
        if (this.state.deleteIntents[id]) this.state.deleteIntents[id].expected = copy(remote);
      } else this.block(id); // Receipt replay may return a newer version or deletion.
      this.state.acknowledged[id] = view(item.record);
      this.replacements.delete(id);
      if (this.state.regenerations[id]?.status === "ready") this.state.regenerations[id].status = "completed";
    }
    for (const item of operation.deletes) {
      const id = String(item.id);
      delete this.state.deleteIntents[id];
      delete this.state.bases[id]; delete this.state.acknowledged[id];
      this.state.blocked = this.state.blocked.filter(key => key !== id);
      if (!this.state.deleted.includes(id)) this.state.deleted.push(id);
    }
    if (operation.contextDelete && !this.state.contextDeletes.includes(operation.contextDelete)) this.state.contextDeletes.push(operation.contextDelete);
    this.state.pending = null; ++this.revision;
    try { this.persist(); }
    catch (error) { this.state.pending = operation; throw error; }
  }
  // Never overwrite a diverged cloud chat. Save a stable sibling only after a
  // fresh read proves the divergence, and leave the archived vault bytes alone.
  async retainLocalBranches(local, cloud, deleted, archived, isBusy, canApply = this.isCurrent, commit = () => {}) {
    const cloudById = new Map(cloud.map(row => [String(row.id), row]));
    const deletedIds = new Set([...deleted, ...this.state.deleted]);
    const records = new Map(local.map(row => [String(row.id), row]));
    const resolved = [];
    const stage = async rawRecord => {
      const record = this.project(rawRecord);
      if (!record) return;
      const fork = await retainedBranch(record, this.userId);
      if (deletedIds.has(fork.id) || records.has(fork.id)) return;
      const raw = cloudById.get(fork.id), remote = raw && this.project(raw);
      records.set(fork.id, remote || this.project(fork));
      if (remote) resolved.push({ id: fork.id, raw, remote });
    };
    for (const [id, record] of records) {
      const raw = cloudById.get(id), remote = raw && this.project(raw);
      if (isBusy(id)) continue;
      const intent = this.state.regenerations[id];
      if (intent && ["pending", "unknown"].includes(intent.status)) {
        if (intent.draft?.trim()) {
          await stage({ ...intent.original, history: [...intent.original.history.slice(0, -1),
            { role: 'assistant', content: intent.draft, interrupted: true }] });
        }
        resolved.push({ id, removeRegeneration: true });
      }
      if (!this.state.blocked.includes(id) || (!remote && !deletedIds.has(id))) continue;
      if (!equal(view(record), this.state.acknowledged[id]) && hasConversationStarted(record)) await stage(record);
      if (!canApply()) return null;
      if (remote && !deletedIds.has(id)) {
        records.set(id, remote);
      } else {
        records.delete(id);
      }
      resolved.push({id, raw, remote: deletedIds.has(id) ? null : remote});
    }
    for (const branch of archived) {
      const branchRecords = new Map(branch.records.map(row => [String(row.id), row]));
      for (const item of branch.sync?.pending?.upserts || []) {
        const id = String(item.record.id);
        if (!branchRecords.has(id)) branchRecords.set(id, item.record);
      }
      for (const [id, intent] of Object.entries(branch.sync?.regenerations || {})) {
        if (intent.status === 'ready' && intent.result &&
            (!branchRecords.has(id) || !historyPrefix(view(intent.result), view(branchRecords.get(id))))) {
          branchRecords.set(id, intent.result);
        } else if (['pending', 'unknown'].includes(intent.status) && intent.draft?.trim() && intent.original) {
          await stage({ ...intent.original, history: [...intent.original.history.slice(0, -1),
            { role: 'assistant', content: intent.draft, interrupted: true }] });
          if (!canApply()) return null;
        }
      }
      for (const [id, raw] of branchRecords) {
        const record = this.project(raw), acknowledged = branch.sync?.acknowledged?.[id];
        if (!record || id === '__xixi_user_profile__' || !hasConversationStarted(record) ||
            branch.sync?.deleted?.includes(id) || equal(view(record), acknowledged)) continue;
        const known = records.get(id), remoteRaw = cloudById.get(id);
        const remote = remoteRaw && this.project(remoteRaw);
        if ([known, remote].some(other => other && record.provider === other.provider &&
            historyPrefix(view(record), view(other)))) continue;
        if (!known && !remote && !deletedIds.has(id) && !this.state.blocked.includes(id)) {
          records.set(id, record);
        } else {
          await stage(record);
          if (!canApply()) return null;
        }
      }
    }
    if (!canApply()) return null;
    const snapshot = copy(this.serializedState());
    try {
      for (const {id, raw, remote, removeRegeneration} of resolved) {
        if (!removeRegeneration) {
          if (remote) {
            this.state.bases[id] = copy(raw);
            this.state.acknowledged[id] = view(remote);
          } else {
            delete this.state.bases[id];
            delete this.state.acknowledged[id];
          }
          this.state.blocked = this.state.blocked.filter(blocked => blocked !== id);
        }
        delete this.state.regenerations[id];
        this.replacements.delete(id);
      }
      const next = [...records.values()].filter(Boolean);
      commit(next, this.serializedState());
      return next;
    } catch (error) {
      this.state = snapshot;
      this.replacements = new Set(snapshot.replacements);
      throw error;
    }
  }
  save(source, archived) {
    return this.enqueue(async () => {
      if (this.read) {
        await this.stageDeltas(source, archived);
        const delivered = await this.deliverDeltas();
        if (delivered && this.isCurrent()) {
          // A newer local edit can follow the now-acknowledged intent using its
          // actual local base without waiting for the foreground poll.
          await this.stageDeltas(source);
          await this.deliverDeltas();
        }
        return;
      }
      await this.deliver();
      if (!this.isCurrent()) return;
      const upserts = [];
      let conflicted = false;
      for (let record of source()) {
        if (this.state.regenerations[String(record.id)]?.status === "ready") record = this.state.regenerations[String(record.id)].result;
        const id = String(record.id);
        // Older imported archives can contain raw device-only attachment bytes.
        if (containsDeviceOnlyAttachments(record)) continue;
        if (!this.state.bases[id] && !hasConversationStarted(record)) continue;
        if (["pending","unknown"].includes(this.state.regenerations[id]?.status)) continue;
        if (this.state.deleted.includes(id) || this.state.deleteIntents[id] || equal(this.state.acknowledged[id], view(record))) continue;
        if (this.state.blocked.includes(id)) { conflicted = true; continue; }
        upserts.push({ expected_record: this.state.regenerations[id]?.status === "ready"
          ? this.state.regenerations[id].expected : (this.state.bases[id] || null), record: copy(record),
          ...(this.replacements.has(id) ? { mode: 'replace' } : {}) });
      }
      if (!upserts.length) { if (conflicted) throw new HistoryConflict('HISTORY_CONFLICT'); return; }
      this.state.pending = { id: newHistoryOperationId(), upserts, deletes: [] };
      try { this.persist(); }
      catch (error) { this.state.pending = null; throw error; }
      await this.deliver();
      if (conflicted) throw new HistoryConflict('HISTORY_CONFLICT');
    });
  }
  delete(id, clearContext = false, managed = false) {
    id = String(id);
    return this.enqueue(async () => {
      if (!this.read && this.state.blocked.includes(id)) throw new HistoryConflict('HISTORY_CONFLICT');
      const previous = this.state.deleteIntents[id];
      this.state.deleteIntents[id] = { clearContext, expected: this.state.bases[id] || null,
        ...(managed ? { managed, operationId: previous?.operationId ?? newHistoryOperationId() } : {}) };
      try { this.persist(); }
      catch (error) {
        if (previous) this.state.deleteIntents[id] = previous;
        else delete this.state.deleteIntents[id];
        throw error;
      }
      if (!this.read && !managed) await this.deliverDeletes();
    });
  }
  async deliverDeletes() {
    await this.deliver();
    if (!this.isCurrent()) return;
    for (const [id, intent] of Object.entries(this.state.deleteIntents)) {
      // Every delete uses the version seen by its caller or that caller's own
      // prior write receipt, even across a restart between the operations.
      this.state.pending = { id: newHistoryOperationId(), upserts: [], deletes: [{ id, expected_record: intent.expected || null }],
        ...(intent.clearContext ? { contextDelete: id } : {}) };
      try { this.persist(); }
      catch (error) { this.state.pending = null; throw error; }
      await this.deliver();
      if (!this.isCurrent()) return;
    }
  }
}
