import { createAchievementsClient, isYongRedemption } from "./achievements-client.js";
import { achievementContent, achievementText as text } from "./achievements-copy.js";

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

export function createAchievementLetter(delivery, dismiss) {
  const yong = delivery.recent.find(item => isYongRedemption(item));
  const letter = element("aside", "achievement-letter announcement-glass");
  letter.dataset.siteI18nIgnore = "";
  letter.setAttribute("aria-label", text("notifications"));
  const icon = element("div", "achievement-letter-icon");
  icon.setAttribute("aria-hidden", "true");
  icon.append(element("span", `ui-svg-icon ${yong ? "icon-star" : "icon-mail"}`));
  const body = element("div");
  const summary = element("div");
  summary.setAttribute("role", "status");
  summary.append(element("h2", "", text(yong ? "gift" : "letter")));
  if (yong) summary.append(element("p", "achievement-meta", `${text("giftConfirmed")} · ${achievementContent(yong).name}`));
  if (delivery.recent.length) summary.append(element("p", "achievement-meta", text("newCount", { count: delivery.recent.length })));
  if (delivery.historicalCount) summary.append(element("p", "achievement-meta", text("historical", { count: delivery.historicalCount })));
  const link = element("a", "achievement-button", text("view"));
  link.href = "achievements.html" + (yong ? "?badge=yong-2027" : "");
  body.append(summary, link);
  const close = element("button", "achievement-button", "×");
  close.type = "button";
  close.setAttribute("aria-label", text("close"));
  close.onclick = dismiss;
  letter.append(icon, body, close);
  return letter;
}

export function installAchievementReminders({ getCredential, request, isBusy }) {
  let owner;
  let available = false;
  let enabled = false;
  let delivery = null;
  let active;
  let claiming;
  let wake;
  let cooldown = false;
  let suspended = false;
  let composing = false;
  let lastInput = 0;
  const credential = () => suspended ? null : getCredential();
  const client = createAchievementsClient({ getCredential: credential, request, onChange(snapshot, failed) {
    const userId = credential()?.userId;
    if (owner !== userId) {
      owner = userId;
      claiming = null;
      delivery = null;
      cooldown = false;
      removeLetter();
    }
    if (snapshot?.notificationsEnabled === false) {
      delivery = null;
      removeLetter();
    }
    enabled = snapshot?.notificationsEnabled === true;
    available = Boolean(!failed && enabled && snapshot.pending);
    schedule();
  } });

  function removeLetter() {
    active?.remove();
    active = null;
  }

  function eligible() {
    return owner && owner === credential()?.userId && !document.hidden && navigator.onLine !== false &&
      !isBusy() && !composing && Date.now() - lastInput >= 1500 &&
      !document.querySelector(".announcement-banner, .announcement-dialog[open], dialog[open]");
  }

  function schedule(delay = 0) {
    clearTimeout(wake);
    if (!active && !claiming && (available || delivery)) wake = setTimeout(run, delay);
  }

  async function run() {
    if (!eligible()) {
      schedule(900);
      return;
    }
    if (delivery) {
      const data = delivery;
      delivery = null;
      active = createAchievementLetter(data, () => { removeLetter(); schedule(); });
      document.body.append(active);
      return;
    }
    if (!available || cooldown || claiming) return;
    const operation = claiming = {};
    available = false;
    try {
      const data = await client.claim();
      if (claiming !== operation || owner !== credential()?.userId || !enabled) return;
      if (data?.recent.length || data?.historicalCount) delivery = data;
      if (!data) cooldown = true;
      else void client.refresh(true);
    } finally {
      if (claiming === operation) {
        claiming = null;
        schedule();
      }
    }
  }

  function refresh() {
    if (suspended) return;
    cooldown = false;
    void client.refresh(true);
  }

  for (const eventName of ["input", "compositionstart", "compositionend", "focusout"]) {
    document.addEventListener(eventName, event => {
      if (!event.target?.matches?.("textarea, input, [contenteditable=true]")) return;
      if (eventName === "compositionstart") composing = true;
      if (eventName === "compositionend" || eventName === "focusout") composing = false;
      lastInput = Date.now();
      schedule(1500);
    });
  }
  window.addEventListener("online", refresh);
  window.addEventListener("focus", refresh);
  window.addEventListener("pagehide", () => { suspended = true; client.syncIdentity(); });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    suspended = false;
    composing = false;
    refresh();
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  setInterval(() => { if (!document.hidden) refresh(); }, 180_000);
  refresh();
  return { sessionChanged: refresh, activityChanged: schedule };
}
