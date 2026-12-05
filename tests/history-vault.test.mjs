import test from 'node:test';
import assert from 'node:assert/strict';
import { HistoryVault, vaultPrefix, storedHistoryAttachments } from '../ai/history-vault.js';
import { HistorySync } from '../ai/history-sync.js';
import { conversationTurn } from '../ai/conversation-turn.js';
import { buildVisionMessages } from '../ai/multimodal.js';

const record = text => ({ id: 'same', userId: 'a', provider: 'deepseek', title: '原始', history: [
  { id: 'm1', role: 'user', content: ' M1 🧊 ', unknown: { x: 1 } },
  { id: 'm2', role: 'assistant', content: text },
], unknown: 42 });

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    get length() { return values.size; },
    key: index => [...values.keys()][index],
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
  };
}

test('duplicated tabs keep independent writers and reloading a tab retains its pending records', () => {
  const shared = storage({ conversations_a: JSON.stringify([record('original')]) });
  const tabA = storage();
  const a = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tabA, uuid: () => 'A' });
  a.update({ records: [record('A1')] });
  const tabB = storage({ [a.pointer]: shared.getItem(a.latest) });
  const b = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tabB, uuid: () => 'B' });
  b.update({ records: [record('B1')] });
  assert.equal(JSON.parse(shared.getItem(a.key)).records[0].history[1].content, 'A1');
  assert.equal(JSON.parse(shared.getItem(b.key)).records[0].history[1].content, 'B1');
  const reload = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tabA, uuid: () => 'C' });
  assert.deepEqual(reload.snapshot.records, [record('A1')]);
  assert.equal(shared.getItem(reload.key), null, 'reload alone must not duplicate a full durable snapshot');
  assert.deepEqual(reload.legacyBranches().map(branch => branch.records[0]), [record('B1')]);
});

test('a fresh tab recovers the latest account snapshot and durable operation without another edit', () => {
  const shared = storage();
  const old = new HistoryVault({ owner: 'a', storage: shared, tabStorage: storage(), uuid: () => 'A' });
  const sync = { pending: { id: 'fixed-operation-id' } };
  old.update({ records: [record('offline')], sync });
  const reopened = new HistoryVault({ owner: 'a', storage: shared, tabStorage: storage(), uuid: () => 'B' });
  assert.deepEqual(reopened.snapshot.records, [record('offline')]);
  assert.deepEqual(reopened.snapshot.sync, sync);
  const other = new HistoryVault({ owner: 'a_secondary', storage: shared, tabStorage: storage(), uuid: () => 'C' });
  assert.deepEqual(other.snapshot.records, []);
  assert.deepEqual(other.legacyBranches(), []);
});

test('previously imported chats and attachment payloads remain readable without duplicating or changing the archive', () => {
  const key = vaultPrefix('a') + 'import-previous';
  const attachment = { ownerId: 'a', client_message_id: 'stored', text: 'image', imageBytesBase64: ['AQID'] };
  const imported = record('existing');
  imported.history[0].recoveryOutbox = attachment;
  const original = JSON.stringify({ owner: 'a', revision: 1, branchId: 'import-previous', records: [imported],
    sourceArchive: 'original bytes', chatOutbox: [attachment] });
  const shared = storage({ [key]: original });
  const tab = storage({ [vaultPrefix('a') + 'tab']: key });
  const vault = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab, uuid: () => 'new' });
  assert.deepEqual(vault.snapshot.records, [imported]);
  assert.equal(vault.snapshot.sourceArchive, undefined);
  assert.deepEqual([...storedHistoryAttachments(attachment, 'a')[0].bytes()], [1, 2, 3]);
  assert.throws(() => storedHistoryAttachments(attachment, 'b'), /归属/);
  assert.deepEqual(buildVisionMessages([{ role: 'user', content: 'image', recoveryOutbox: attachment }]),
    [{ role: 'user', content: 'image' }]);
  vault.update({ currentId: imported.id });
  assert.equal(shared.getItem(key), original);
});

test('quota failure preserves the last durable record and lets the caller detect the failure', () => {
  const shared = storage();
  const vault = new HistoryVault({ owner: 'a', storage: shared, tabStorage: storage(), uuid: () => 'A' });
  vault.update({ records: [record('old')] });
  const old = shared.getItem(vault.key);
  shared.setItem = () => { throw new Error('full'); };
  assert.throws(() => vault.update({ records: [record('new')] }), /full/);
  assert.equal(shared.getItem(vault.key), old);
  assert.deepEqual(vault.snapshot.records, [record('old')]);
});

test('a full origin can durably save a turn draft and sync state without losing older branches', () => {
  const olderKey = vaultPrefix('a') + 'older';
  const otherKey = vaultPrefix('other') + 'other';
  const older = { owner: 'a', branchId: 'older', revision: 12,
    records: [record('历史回复 🌸'.repeat(500))], sync: { pending: { id: 'pending-operation' } },
    turnDrafts: { previous: { text: '仍未发送' } } };
  const other = JSON.stringify({ owner: 'other', branchId: 'other', revision: 1, records: [] });
  const tab = storage({ [vaultPrefix('a') + 'tab']: olderKey });
  const shared = storage({ [olderKey]: JSON.stringify(older), [otherKey]: other });
  const setItem = shared.setItem;
  const limit = JSON.stringify(older).length + other.length + 24;
  shared.setItem = (key, value) => {
    let size = String(value).length;
    for (let index = 0; index < shared.length; index++) {
      const entry = shared.key(index);
      if (entry !== key) size += shared.getItem(entry).length;
    }
    if (size > limit) throw new DOMException('full', 'QuotaExceededError');
    setItem(key, value);
  };

  const vault = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab, uuid: () => 'active' });
  const draft = { requestId: 'fixed-request', messageId: 'user-fixed-request', parentId: null, text: '你好' };
  vault.update({ turnDrafts: { ...older.turnDrafts, same: draft } });
  vault.update({ sync: { ...older.sync, cursor: 8 } });
  const reopened = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab, uuid: () => 'reopened' });
  assert.deepEqual(reopened.read(olderKey), older);
  assert.deepEqual(reopened.snapshot.turnDrafts.same, draft);
  assert.deepEqual(reopened.snapshot.sync, { ...older.sync, cursor: 8 });
  assert.equal(shared.getItem(otherKey), other);
});

test('malformed or foreign legacy data does not block an account or alter existing bytes', () => {
  const key = vaultPrefix('a') + 'foreign';
  const foreign = JSON.stringify({ owner: 'b', revision: 0, branchId: 'foreign', records: [] });
  const shared = storage({ conversations_a: '{damaged', [key]: foreign });
  const vault = new HistoryVault({ owner: 'a', storage: shared, tabStorage: storage(), uuid: () => 'A' });
  assert.deepEqual(vault.legacyBranches(), []);
  vault.update({ records: [record('new')] });
  assert.equal(shared.getItem('conversations_a'), '{damaged');
  assert.equal(shared.getItem(key), foreign);
});

test('when even compressed history cannot be written, turn drafts recover in the same tab', () => {
  const shared = storage();
  const tab = storage();
  const older = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab, uuid: () => 'older' });
  const previous = { requestId: 'previous', text: '旧草稿' };
  older.update({ records: [record('offline')], turnDrafts: { same: previous } });
  const original = shared.getItem(older.key);
  shared.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
  const vault = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab, uuid: () => 'active' });
  const draft = { requestId: 'fixed-request', messageId: 'user-fixed-request', parentId: null, text: '你好' };

  vault.updateTurnDraft('same', draft);
  const reopened = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab, uuid: () => 'reopened' });
  assert.deepEqual(reopened.getTurnDraft('same'), draft);
  assert.deepEqual(new HistoryVault({ owner: 'a', storage: shared, tabStorage: storage() }).getTurnDraft('same'), previous);
  assert.equal(new HistoryVault({ owner: 'other', storage: shared, tabStorage: tab }).getTurnDraft('same'), null);
  assert.equal(shared.getItem(older.key), original);
  assert.deepEqual(reopened.snapshot.records, [record('offline')]);

  reopened.updateTurnDraft('same', null);
  const afterAck = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab });
  assert.equal(afterAck.getTurnDraft('same'), null);
  assert.equal(shared.getItem(older.key), original);
});

test('a full cache can apply the current cloud parent without treating local edits as persisted', async () => {
  const shared = storage();
  const tab = storage();
  const vault = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab });
  const local = {...record('old'), history: []};
  vault.update({ records: [local] });
  const original = shared.getItem(vault.key);
  const remote = {...record('canonical'), authority: true, history_revision: '153'};
  const write = shared.setItem;
  shared.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); };
  const restore = async (activeVault) => {
    const sync = new HistorySync({userId: 'a', storage: activeVault.syncStorage(),
      isCurrent: () => true,
      rpc: () => assert.fail('a pull must not write to the server'),
      read: async cursor => {
        assert.equal(cursor, '0');
        return {data: {cursor: '153', records: [remote], deleted: []}};
      }});
    await sync.pullDeltas({deferPersist: true});
    sync.reconcileDeltas(activeVault.snapshot.records, () => false,
      (records, state) => activeVault.update({records, sync: state}, {cloudCache: true}));
    assert.equal(conversationTurn(activeVault.snapshot.records[0], { id: 'request-id',
      message: {content: 'continue'} }).wire.parent_id, 'm2');
  };
  await restore(vault);
  assert.equal(shared.getItem(vault.key), original);
  assert.throws(() => vault.update({sync: vault.snapshot.sync}), {name: 'QuotaExceededError'});
  const reopened = new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab });
  assert.deepEqual(reopened.snapshot.records, [local]);
  await restore(reopened);
  shared.setItem = write;
  reopened.update({records: reopened.snapshot.records});
  assert.deepEqual(new HistoryVault({ owner: 'a', storage: shared, tabStorage: tab }).snapshot.records, [remote]);
});
