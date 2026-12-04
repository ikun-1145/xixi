import { renderSafeMarkdown } from './safe-markdown.js';
import { getVerifiedToken, getVerifiedUserId, IdentityAuthority } from './verified-identity.js';

const panel = document.getElementById('memory');
const enabled = document.getElementById('memory-enabled');
const summary = document.getElementById('memory-summary');
const meta = document.getElementById('memory-meta');
const editor = document.getElementById('memory-editor');
const draft = document.getElementById('memory-draft');
const status = document.getElementById('memory-status');
const importer = document.getElementById('memory-import');
const imported = importer.querySelector('textarea');
const actions = document.getElementById('memory-actions');
const menu = document.getElementById('memory-menu');
const heading = document.getElementById('memory-heading');
const capacity = document.getElementById('memory-capacity');
const progress = document.getElementById('memory-progress');
const byteLabel = document.getElementById('memory-bytes');
const auth = new IdentityAuthority();
let saved;
let baseline;
let pending;
let importRevision;
let verifiedCredential;
let owner;

const ownsMemory = () => Boolean(owner && verifiedCredential === localStorage.getItem('token'));
const translate = text => window.SiteI18n?.translate(text) ?? text;

function closeMenu() {
  menu.open = false;
  menu.querySelector('summary').focus();
}

menu.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !menu.open) return;
  event.preventDefault();
  closeMenu();
});

function renderCapacity(memory, editing) {
  capacity.hidden = !memory;
  if (!memory) {
    progress.value = 0;
    byteLabel.textContent = '';
    return;
  }
  const used = editing ? new TextEncoder().encode(draft.value).length : memory.usedBytes;
  const bytes = new Intl.NumberFormat(document.documentElement.lang, {style:'unit', unit:'byte'});
  progress.max = memory.maxBytes;
  progress.value = used;
  capacity.classList.toggle('over-limit', used > memory.maxBytes);
  byteLabel.textContent = `${bytes.format(used)} / ${bytes.format(memory.maxBytes)}`;
}

function render() {
  const memory = ownsMemory() ? saved : undefined;
  const editing = Boolean(memory && baseline != null);
  const conflict = editing && memory.revision !== baseline;
  editor.hidden = !editing;
  summary.hidden = editing && !conflict;
  heading.textContent = translate(editing ? '编辑记忆总结' : '记忆总结');
  enabled.checked = memory?.enabled === true;
  enabled.disabled = Boolean(pending || !memory || editing);
  for (const button of actions.querySelectorAll('[data-memory]')) {
    const action = button.dataset.memory;
    button.hidden = action === 'rebase' ? !conflict : ['save','cancel'].includes(action) ? !editing :
      action !== 'read' && editing;
    button.disabled = Boolean(pending || (action !== 'read' && !memory) ||
      (action === 'save' && conflict) || (['copy','download'].includes(action) && !memory?.content));
  }
  const lang = document.documentElement.lang;
  meta.textContent = memory ? (memory.updatedAt ? new Date(memory.updatedAt).toLocaleString(lang) : '') :
    translate('尚未读取云端记忆');
  renderCapacity(memory, editing);
  if (memory?.content) renderSafeMarkdown(summary, memory.content, {allowImages:false});
  else summary.textContent = memory ? (window.SiteI18n?.translate('还没有记忆。') ?? '还没有记忆。') : '';
}

async function request(action, fields = {}) {
  if (pending || (action !== 'read' && !ownsMemory())) return;
  const credential = localStorage.getItem('token');
  const operation = Symbol();
  const current = () => pending === operation && credential === localStorage.getItem('token');
  const signal = AbortSignal.timeout(12000);
  pending = operation;
  status.textContent = action === 'read' ? '加载中…' : '正在保存…';
  render();
  try {
    const identity = await auth.resolve({token:credential, retainToken:true, signal, isCurrent:current});
    const token = identity.ok ? getVerifiedToken(identity.identity) : null;
    const userId = identity.ok ? getVerifiedUserId(identity.identity) : null;
    if (!current()) return;
    if (!token || !userId) throw new Error('auth');
    if (owner !== userId) {
      clearMemory();
      if (action !== 'read') return;
      owner = userId;
    }
    verifiedCredential = credential;
    const response = await fetch('https://api.sunland.dev/v1/memory', {
      method:'POST', cache:'no-store',
      headers:{Authorization:`Bearer ${token}`, 'Content-Type':'application/json'},
      body:JSON.stringify({action, ...(action === 'read' ? {} : {revision:action === 'edit' ? baseline : saved.revision}), ...fields}),
      signal,
    });
    const result = await response.json();
    if (!current()) return;
    if (response.ok) {
      saved = result;
      if (action === 'edit' || action === 'clear') { baseline = undefined; draft.value = ''; }
      status.textContent = action === 'read' ? (baseline != null && baseline !== saved.revision ? '云端版本已变化，请刷新后比对。' : '') : '已保存到云端';
    } else {
      status.textContent = ({MEMORY_CONFLICT:'云端版本已变化，请刷新后比对。',
        MEMORY_CAPACITY:'超过记忆容量，请精简内容。', MEMORY_SENSITIVE:'内容含疑似凭证或金融账号。'})[result.error] || '记忆服务暂时不可用。';
    }
  } catch {
    if (current()) status.textContent = '记忆服务暂时不可用。';
  } finally {
    if (pending === operation) {
      pending = undefined;
      render();
    }
  }
}

enabled.onchange = () => {
  if (enabled.checked && !confirm('开启后会同步记忆，并在对话时将总结发送给 DeepSeek。确定开启？')) {
    render();
    return;
  }
  void request('toggle', {enabled:enabled.checked});
};

actions.addEventListener('click', async event => {
  const button = event.target.closest('button[data-memory]');
  if (!button) return;
  const action = button.dataset.memory;
  if (menu.contains(button)) closeMenu();
  if (action === 'read') return request('read');
  if (pending || !saved || !ownsMemory()) return;
  if (action === 'edit') { draft.value = saved.content; baseline = saved.revision; }
  if (action === 'cancel') { baseline = undefined; draft.value = ''; }
  if (action === 'rebase') baseline = saved.revision;
  if (action === 'save') return request('edit', {content:draft.value});
  if (action === 'clear' && confirm('清除全部记忆？聊天记录仍然保留。')) return request('clear');
  if (action === 'import') {
    importRevision = saved.revision;
    imported.value = '';
    importer.querySelector('input').value = '';
    importer.querySelector('[role=status]').textContent = '';
    importer.returnValue = 'cancel';
    importer.showModal();
  }
  if (action === 'copy') {
    try { await navigator.clipboard.writeText(saved.content); status.textContent = '已复制'; }
    catch { status.textContent = '复制失败'; }
  }
  if (action === 'download') {
    const url = URL.createObjectURL(new Blob([saved.content], {type:'text/markdown;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sunland-memory.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  render();
  if (action === 'edit') draft.focus();
  if (action === 'cancel') actions.querySelector('[data-memory=edit]').focus();
});

draft.addEventListener('input', () => { if (ownsMemory() && baseline != null) renderCapacity(saved, true); });

importer.querySelector('input').onchange = async event => {
  const file = event.target.files?.[0];
  if (!file) return;
  const notice = importer.querySelector('[role=status]');
  if (!saved || file.size > saved.maxBytes) { notice.textContent = '超过记忆容量，请精简内容。'; return; }
  try {
    const text = new TextDecoder('utf-8', {fatal:true}).decode(await file.arrayBuffer());
    if (importer.open && event.target.files?.[0] === file) { imported.value = text; notice.textContent = ''; }
  } catch { notice.textContent = '请使用 UTF-8 Markdown 或 TXT。'; }
};
importer.onclose = () => {
  const text = imported.value;
  imported.value = '';
  if (!saved || !ownsMemory() || !text.trim() || importer.returnValue === 'cancel') return;
  if (new TextEncoder().encode(text).length > saved.maxBytes) { status.textContent = '超过记忆容量，请精简内容。'; return; }
  if (saved.revision !== importRevision) { status.textContent = '云端版本已变化，请刷新后比对。'; return; }
  if (importer.returnValue === 'replace' && !confirm('覆盖整份记忆总结？')) return;
  draft.value = importer.returnValue === 'append' && saved.content ? `${saved.content}\n\n${text}` : text;
  baseline = importRevision;
  render();
  draft.focus();
};

function invalidateCredential() {
  pending = verifiedCredential = undefined;
  auth.clear();
  status.textContent = '';
  menu.open = false;
  if (importer.open) importer.close('cancel');
}

function clearMemory() {
  owner = undefined;
  saved = baseline = undefined;
  draft.value = imported.value = '';
}

panel.addEventListener('toggle', () => { if (panel.open) void request('read'); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && panel.open) void request('read');
});
window.addEventListener('storage', event => {
  if (event.storageArea && event.storageArea !== localStorage) return;
  if (event.key !== 'token' && event.key !== null) return;
  invalidateCredential();
  if (!localStorage.getItem('token')) clearMemory();
  render();
  if (panel.open && localStorage.getItem('token')) void request('read');
});
window.addEventListener('pagehide', () => {
  invalidateCredential();
  clearMemory();
  render();
});
window.addEventListener('pageshow', event => { if (event.persisted && panel.open) void request('read'); });
window.addEventListener('site-language-change', render);
render();
if (location.hash === '#memory') panel.open = true;
