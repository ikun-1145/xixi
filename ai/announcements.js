import { announcementKey, createAnnouncementInbox, getStoredAnnouncementCredential } from "./announcement-client.js";

export function announcementText(value) {
  return window.SiteI18n?.translate?.(value) ?? value;
}

const text = announcementText;

export function announcementContent(item) {
  const content = document.createElement("p");
  content.textContent = item.content;
  content.dataset.siteI18nIgnore = "";
  return content;
}

function messageState(container, message, retry) {
  container.replaceChildren(document.createTextNode(text(message)));
  if (!retry) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "retry announcement-action";
  button.textContent = text("重试");
  button.onclick = retry;
  container.append(document.createElement("br"), button);
}

function dateLine(item) {
  const date = new Date(item.publishedAt);
  if (!item.publishedAt || Number.isNaN(date.getTime())) return null;
  const time = document.createElement("time");
  time.dateTime = item.publishedAt;
  time.textContent = text("发布时间：") + date.toLocaleString();
  return time;
}

export function renderAnnouncements(container, items, { personal, opened, onOpen, onConfirm }) {
  container.replaceChildren();
  container.classList.toggle("status", !items.length);
  if (!items.length) {
    messageState(container, "当前没有有效公告。");
    return;
  }
  for (const item of items) {
    const article = document.createElement("article");
    article.className = "notice announcement-glass";
    const title = document.createElement("h2");
    title.textContent = item.title;
    title.dataset.siteI18nIgnore = "";
    const key = announcementKey(item);
    const details = document.createElement("details");
    details.open = opened.has(key);
    const summary = document.createElement("summary");
    summary.dataset.announcementKey = key;
    summary.append(title);
    const time = dateLine(item);
    if (time) summary.append(time);
    if (personal) {
      const state = document.createElement("span");
      state.className = item.readAt ? "notice-state" : "notice-state notice-unread";
      state.textContent = text(item.readAt ? "已读" : "未读");
      summary.append(state);
    }
    summary.onclick = () => onOpen(item, !details.open);
    details.append(summary, announcementContent(item));
    if (personal && item.mode === "confirm" && !item.confirmedAt) {
      const confirm = document.createElement("button");
      confirm.type = "button";
      confirm.className = "announcement-action announcement-primary notice-confirm";
      confirm.textContent = text("我已知晓");
      confirm.onclick = () => onConfirm(item, confirm);
      details.append(confirm);
    }
    article.append(details);
    container.append(article);
  }
}

function installAnnouncementList(container) {
  const opened = new Set();
  const markAll = document.getElementById("announcementsReadAll");
  const error = document.getElementById("announcementsActionStatus");
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const version = Number(params.get("version")) || 1;
  let deepLink = id && announcementKey({ id, version });
  let previousView = "";
  if (params.get("from") === "chat") {
    const back = document.querySelector(".back");
    back.href = "ai.html";
    back.setAttribute("aria-label", text("返回对话"));
  }
  let writing = false;
  let lastItems = [];
  let lastSnapshot;
  const inbox = createAnnouncementInbox({
    getCredential: getStoredAnnouncementCredential,
    onChange(snapshot, failed) {
      if (!snapshot) {
        previousView = "";
        lastItems = [];
        lastSnapshot = null;
        if (!failed) {
          opened.clear();
          error.textContent = "";
        }
        markAll.hidden = true;
        container.classList.add("status");
        messageState(container, failed ? "公告暂时无法加载，请稍后重试。" : "正在加载公告…",
          failed ? () => void inbox.refresh() : null);
        return;
      }
      const items = snapshot.items.filter(item => !inbox.expired(item));
      lastItems = items;
      lastSnapshot = snapshot;
      markAll.hidden = !snapshot.personal || items.every(item => item.readAt);
      if (failed) error.textContent = text("公告暂时无法加载，请稍后重试。");
      const view = JSON.stringify([snapshot.personal, items]);
      const selected = deepLink && items.find(item => announcementKey(item) === deepLink);
      if (selected) {
        opened.add(deepLink);
        deepLink = null;
      }
      if (view !== previousView || selected) {
        previousView = view;
        const focused = document.activeElement?.closest?.("summary")?.dataset.announcementKey;
        renderAnnouncements(container, items, { personal: snapshot.personal, opened, onOpen, onConfirm });
        const summaries = [...container.querySelectorAll("summary")];
        summaries.find(summary => summary.dataset.announcementKey === focused)?.focus({ preventScroll: true });
        if (selected) {
          const summary = summaries.find(summary => summary.dataset.announcementKey === announcementKey(selected));
          summary?.focus({ preventScroll: true });
          summary?.scrollIntoView({ block: "nearest" });
          if (snapshot.personal && !selected.readAt) void act("read", selected);
        }
      }
    },
  });

  async function act(action, item) {
    const token = getStoredAnnouncementCredential()?.token;
    error.textContent = "";
    try {
      const applied = await inbox.act(action, item);
      if (!applied) void inbox.refresh();
    } catch {
      if (token === getStoredAnnouncementCredential()?.token) error.textContent = text("公告状态同步失败，请重试。");
    }
  }

  function onOpen(item, open) {
    const key = announcementKey(item);
    if (open) {
      opened.add(key);
      if (lastSnapshot?.personal && !item.readAt) void act("read", item);
    } else {
      opened.delete(key);
    }
  }

  async function onConfirm(item, button) {
    button.disabled = true;
    await act("confirm", item);
    button.disabled = false;
  }

  markAll.onclick = async () => {
    if (writing || !lastItems.some(item => !item.readAt)) return;
    writing = true;
    markAll.disabled = true;
    try {
      await act("read_all");
    } finally {
      writing = false;
      markAll.disabled = false;
    }
  };
  void inbox.refresh();
}

const container = document.getElementById("announcements");
if (container) installAnnouncementList(container);
