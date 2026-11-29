import { announcementKey, createAnnouncementInbox } from "./announcement-client.js";
import { announcementContent, announcementText as text } from "./announcements.js";

export function updateAnnouncementBadge(count, root = document) {
  root.querySelectorAll("[data-announcement-badge]").forEach(badge => {
    badge.hidden = count < 1;
    badge.textContent = count > 99 ? "99+" : String(count);
    badge.setAttribute("aria-label", text("未读") + " " + count);
  });
}

function element(name, className, label) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (label !== undefined) node.textContent = label;
  return node;
}

function button(label, className = "announcement-action") {
  const node = element("button", className, label);
  node.type = "button";
  return node;
}

function detailsLink(item) {
  const link = element("a", "announcement-action", text("查看详情"));
  link.href = "announcements.html?" + new URLSearchParams({ id: item.id, version: item.version, from: "chat" });
  return link;
}

function reminderView(item, dismiss, acknowledge) {
  const title = element("h2", "announcement-reminder-title", item.title);
  title.id = "sunland-announcement-title";
  title.dataset.siteI18nIgnore = "";
  const icon = element("span", "announcement-reminder-icon ui-svg-icon icon-alert");
  icon.setAttribute("aria-hidden", "true");
  const body = announcementContent(item);
  body.className = "announcement-reminder-copy";
  if (item.mode === "banner") {
    const banner = element("aside", "announcement-banner announcement-glass");
    banner.setAttribute("aria-labelledby", title.id);
    banner.setAttribute("aria-live", "polite");
    const link = detailsLink(item);
    link.className = "announcement-banner-open";
    link.replaceChildren(title, body);
    const close = button("×", "announcement-close");
    close.setAttribute("aria-label", text("关闭公告提醒"));
    close.onclick = dismiss;
    banner.append(icon, link, close);
    document.body.append(banner);
    return banner;
  }

  const dialog = element("dialog", "announcement-dialog announcement-glass");
  dialog.setAttribute("aria-labelledby", title.id);
  dialog.dataset.mode = item.mode;
  const actions = element("div", "announcement-actions");
  const primary = item.mode === "confirm"
    ? button(text("我已知晓"), "announcement-action announcement-primary")
    : detailsLink(item);
  primary.classList.add("announcement-primary");
  if (item.mode === "confirm") {
    primary.onclick = () => {
      primary.disabled = true;
      acknowledge();
    };
  } else {
    const later = button(text("稍后查看"));
    later.onclick = dismiss;
    later.autofocus = true;
    actions.append(later);
  }
  actions.append(primary);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    if (item.mode !== "confirm") dismiss();
  });
  dialog.append(icon, title, body, actions);
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

export function installAnnouncementReminders({ getCredential, isBusy }) {
  let snapshot = null;
  let owner;
  let ready = false;
  let claiming = false;
  let granted = null;
  let active = null;
  let typingUntil = 0;
  let composing = false;
  let wake;
  let retry;
  let closeTimer;
  let typingTimer;
  let isCurrent = true;
  const tried = new Set();
  const pendingConfirms = new Map();
  const listenerController = new AbortController();
  const listener = { signal: listenerController.signal };

  const inbox = createAnnouncementInbox({
    getCredential,
    allowPublic: false,
    preserveForSameUser: true,
    onChange(next, failed) {
      const userId = getCredential()?.userId;
      if (userId !== owner) {
        owner = userId;
        tried.clear();
        granted = null;
        pendingConfirms.clear();
        removeActive(true);
      }
      snapshot = next;
      if (next) {
        const available = new Set(next.items.map(announcementKey));
        for (const key of tried) if (!available.has(key)) tried.delete(key);
      }
      ready = Boolean(next?.personal && !failed);
      updateAnnouncementBadge(next?.unreadCount ?? 0);
      if (active && !visibleItem(active.item)) removeActive(true);
      if (ready) void flushConfirmations();
      reevaluate();
    },
  });

  function visibleItem(item) {
    const key = announcementKey(item);
    return snapshot?.items.find(candidate => (
      announcementKey(candidate) === key && !inbox.expired(candidate) && !candidate.readAt
    ));
  }

  function eligible() {
    return Boolean(isCurrent && ready && owner && getCredential()?.userId === owner
      && !document.hidden && navigator.onLine !== false && !isBusy()
      && !composing && Date.now() >= typingUntil);
  }

  function removeActive(immediate = false) {
    if (!active) return;
    clearTimeout(active.stop);
    if (!immediate) {
      if (active.node.classList.contains("announcement-leaving")) return;
      active.node.classList.add("announcement-leaving");
      closeTimer = setTimeout(() => removeActive(true), 170);
      return;
    }
    clearTimeout(closeTimer);
    active.node.close?.();
    active.node.remove();
    active = null;
    reevaluate();
  }

  async function flushConfirmations() {
    for (const entry of pendingConfirms.values()) {
      const credential = getCredential();
      if (entry.sending || !credential || entry.userId !== credential.userId) continue;
      entry.sending = true;
      try {
        await inbox.act("confirm", entry.item);
        if (credential.token === getCredential()?.token && pendingConfirms.get(entry.key) === entry) {
          pendingConfirms.delete(entry.key);
        }
      } catch {
        // Another successful refresh will retry with this account's current credential.
      } finally {
        entry.sending = false;
        if (ready && credential.token !== getCredential()?.token) void flushConfirmations();
      }
    }
  }

  function display(item) {
    const dismiss = () => removeActive();
    const acknowledge = () => {
      const key = announcementKey(item);
      pendingConfirms.set(key, { key, item, userId: owner });
      dismiss();
      void flushConfirmations();
    };
    const node = reminderView(item, dismiss, acknowledge);
    active = { item, node, stop: null };
    if (item.mode === "banner") active.stop = setTimeout(dismiss, 5000);
  }

  function reevaluate() {
    clearTimeout(wake);
    if (isCurrent) wake = setTimeout(runQueue, 0);
  }

  async function runQueue() {
    if (active || claiming || !ready || document.hidden || navigator.onLine === false) return;
    if (!eligible()) {
      if (granted || snapshot.items.some(item => item.mode !== "dot" && !item.readAt && !item.shownAt)) {
        wake = setTimeout(runQueue, 800);
      }
      return;
    }
    if (granted) {
      const item = visibleItem(granted);
      granted = null;
      if (item) {
        display(item);
        return;
      }
    }
    const item = snapshot.items.filter(candidate => candidate.mode !== "dot"
      && !candidate.readAt && !candidate.shownAt && !inbox.expired(candidate)
      && !tried.has(announcementKey(candidate)))
      .sort((a, b) => b.priority - a.priority)[0];
    if (!item) return;
    const key = announcementKey(item);
    const credential = getCredential();
    tried.add(key);
    claiming = true;
    try {
      if (await inbox.act("claim", item) && credential.token === getCredential()?.token) granted = item;
    } catch (error) {
      if (credential.token === getCredential()?.token) {
        ready = false;
        tried.delete(key);
        clearTimeout(retry);
        if (![401, 403].includes(error.status)) retry = setTimeout(() => void inbox.refresh(), 30_000);
      }
    } finally {
      claiming = false;
      reevaluate();
    }
  }

  function onTyping(event) {
    if (!event.target?.matches?.("textarea, input:not([type=button]), [contenteditable=true]")) return;
    if (event.type === "compositionstart") composing = true;
    if (event.type === "compositionend" || event.type === "focusout") composing = false;
    typingUntil = Date.now() + 1600;
    clearTimeout(typingTimer);
    typingTimer = setTimeout(reevaluate, 1600);
  }

  for (const type of ["input", "compositionstart", "compositionend", "focusout"]) {
    document.addEventListener(type, onTyping, listener);
  }
  const observer = new MutationObserver(reevaluate);
  observer.observe(document.body, { attributes: true, attributeFilter: ["class", "aria-busy"] });
  let membership;
  const stopPaymentListener = window.SunlandProPayment?.subscribe(({ state }) => {
    if (membership === state) return;
    membership = state;
    void inbox.refresh();
  });
  window.addEventListener("pagehide", () => {
    isCurrent = false;
    ready = false;
    composing = false;
    clearTimeout(retry);
    // Avoid resurrecting a stale dialog when restoring the back/forward cache.
    removeActive(true);
  }, listener);
  window.addEventListener("pageshow", () => { isCurrent = true; reevaluate(); }, listener);
  void inbox.refresh();

  return {
    sessionChanged: () => void inbox.refresh(),
    activityChanged: reevaluate,
    dispose() {
      isCurrent = false;
      listenerController.abort();
      observer.disconnect();
      stopPaymentListener?.();
      inbox.dispose();
      clearTimeout(wake);
      clearTimeout(retry);
      clearTimeout(typingTimer);
      removeActive(true);
    },
  };
}
