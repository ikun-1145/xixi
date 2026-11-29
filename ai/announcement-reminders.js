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
  const presented = new Set();
  const pendingReceipts = new Map();
  const pendingConfirms = new Map();
  const listenerController = new AbortController();
  const listener = { signal: listenerController.signal };

  const inbox = createAnnouncementInbox({
    getCredential,
    allowPublic: false,
    onChange(next, failed) {
      const userId = getCredential()?.userId;
      if (userId !== owner) {
        owner = userId;
        presented.clear();
        granted = null;
        for (const receipt of pendingReceipts.values()) clearTimeout(receipt.retry);
        pendingReceipts.clear();
        pendingConfirms.clear();
        removeActive(true);
      }
      snapshot = next;
      if (next) {
        const available = new Set(next.items.map(announcementKey));
        for (const key of presented) if (!available.has(key)) presented.delete(key);
      }
      ready = Boolean(next?.personal && !failed);
      updateAnnouncementBadge(next?.unreadCount ?? 0);
      if (!next?.personal) granted = null;
      if (active && !visibleItem(active.item)) removeActive(true);
      if (ready) {
        void flushConfirmations();
        for (const [key, receipt] of pendingReceipts) void sendReceipt(key, receipt);
      }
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
    clearTimeout(active.leaseTimer);
    cancelAnimationFrame(active.paint);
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

  async function sendReceipt(key, receipt) {
    if (!isCurrent || !ready || receipt.sending || pendingReceipts.get(key) !== receipt) return;
    const current = snapshot.items.find(item => announcementKey(item) === key);
    if (!current || current.displayedAt || inbox.remaining(receipt.leaseUntil) <= 0) {
      pendingReceipts.delete(key);
      if (current?.displayedAt && active === receipt.view) clearTimeout(active.leaseTimer);
      return;
    }
    const credential = getCredential();
    clearTimeout(receipt.retry);
    receipt.sending = true;
    try {
      const applied = await inbox.act("shown", current, receipt.claimId);
      if (applied && active === receipt.view) clearTimeout(active.leaseTimer);
      if (credential?.token === getCredential()?.token && ready && pendingReceipts.get(key) === receipt) {
        pendingReceipts.delete(key);
      }
    } catch (error) {
      if (![401, 403, 429].includes(error.status) && error.status < 500 && pendingReceipts.get(key) === receipt) {
        pendingReceipts.delete(key);
      }
    } finally {
      receipt.sending = false;
      if (pendingReceipts.get(key) === receipt) {
        receipt.retry = setTimeout(() => void sendReceipt(key, receipt), receipt.retryDelay);
        receipt.retryDelay = Math.min(receipt.retryDelay * 2, 5000);
      }
    }
  }

  function display(item, grant) {
    const key = announcementKey(item);
    const dismiss = () => removeActive();
    const acknowledge = () => {
      pendingConfirms.set(key, { key, item, userId: owner });
      dismiss();
      void flushConfirmations();
    };
    const node = reminderView(item, dismiss, acknowledge);
    const view = { item, node };
    active = view;
    if (item.mode === "banner") view.stop = setTimeout(dismiss, 5000);
    function stillVisible() {
      return active === view && ready && !document.hidden && node.isConnected
        && !node.classList.contains("announcement-leaving") && node.getClientRects().length > 0
        && grant.credential.token === getCredential()?.token
        && grant.credential.userId === getCredential()?.userId
        && inbox.remaining(grant.leaseUntil) > 0 && Boolean(visibleItem(item));
    }

    function reportDisplay() {
      if (!stillVisible() || presented.has(key)) return;
      presented.add(key);
      const receipt = { view, claimId: grant.claimId, leaseUntil: grant.leaseUntil, retryDelay: 600 };
      pendingReceipts.set(key, receipt);
      void sendReceipt(key, receipt);
    }

    // A trusted action also establishes that the user could interact with this view.
    node.addEventListener("click", event => {
      if (event.isTrusted) reportDisplay();
    }, { capture: true });
    // The first frame can lay out the new DOM. The next frame is after a paint opportunity.
    view.paint = requestAnimationFrame(() => {
      view.paint = requestAnimationFrame(reportDisplay);
    });
    view.leaseTimer = setTimeout(() => {
      if (active !== view) return;
      removeActive(true);
      void inbox.refresh(true);
    }, Math.max(0, inbox.remaining(grant.leaseUntil)));
  }

  function reevaluate() {
    clearTimeout(wake);
    if (isCurrent) wake = setTimeout(runQueue, 0);
  }

  function needsClaim(candidate) {
    if (candidate.mode === "dot" || candidate.readAt || candidate.displayedAt || inbox.expired(candidate)
        || presented.has(announcementKey(candidate))) return false;
    if (candidate.leaseUntil) return inbox.remaining(candidate.leaseUntil) <= 0;
    return !(candidate.claimedAt || candidate.shownAt);
  }

  async function runQueue() {
    if (active || claiming || !ready || document.hidden || navigator.onLine === false) return;
    if (!eligible()) {
      if (granted || snapshot.items.some(needsClaim)) wake = setTimeout(runQueue, 800);
      return;
    }
    if (granted) {
      const grant = granted;
      const item = visibleItem(grant.item);
      granted = null;
      if (item && grant.credential.token === getCredential()?.token
          && inbox.remaining(grant.leaseUntil) > 0) {
        display(item, grant);
        return;
      }
      void inbox.refresh(true);
      return;
    }
    const item = snapshot.items.filter(needsClaim).sort((a, b) => b.priority - a.priority)[0];
    if (!item) return;
    const credential = getCredential();
    const claimId = crypto.randomUUID();
    claiming = true;
    try {
      const claim = await inbox.claim(item, claimId);
      if (claim?.applied && inbox.remaining(claim.leaseUntil) > 0 && credential.token === getCredential()?.token) {
        granted = { item, credential, claimId, leaseUntil: claim.leaseUntil };
      } else {
        // Wait for the refreshed inbox to reflect another device's claim.
        ready = false;
        void inbox.refresh();
      }
    } catch (error) {
      if (credential.token === getCredential()?.token) {
        ready = false;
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
    void inbox.revalidate();
  });
  window.addEventListener("pagehide", () => {
    isCurrent = false;
    ready = false;
    granted = null;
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
      for (const receipt of pendingReceipts.values()) clearTimeout(receipt.retry);
      pendingReceipts.clear();
      removeActive(true);
    },
  };
}
