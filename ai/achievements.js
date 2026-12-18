import { categories, createAchievementsClient, selectAchievements } from "./achievements-client.js";
import { achievementContent, achievementText as text, localizeAchievements } from "./achievements-copy.js";
import { IdentityAuthority, getVerifiedToken, getVerifiedUserId } from "./verified-identity.js";

const byId = id => document.getElementById(`achievement-${id}`);
const dialog = byId("detail");
const grid = byId("grid");
const select = byId("category");
const checkbox = byId("notifications");
const auth = new IdentityAuthority({ renewWebSession: true });
const filters = [...document.querySelectorAll("[data-filter]")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let identity;
let snapshot;
let stale = false;
let filter = "all";
let selected;
let shareUrl;
let detailVersion = 0;
let requestedBadge = new URLSearchParams(location.search).get("badge");
let settingsStatus = "";
let settingsOperation = null;
let pageRefresh;
let suspended = false;

const token = () => localStorage.getItem("token");
const getCredential = () => {
  const verifiedToken = getVerifiedToken(identity);
  return verifiedToken && verifiedToken === token() ? { userId: getVerifiedUserId(identity), token: verifiedToken } : null;
};

const client = createAchievementsClient({
  getCredential,
  async request(url, options, credential) {
    async function send(bearer) {
      const headers = new Headers(options.headers);
      headers.set("Authorization", `Bearer ${bearer}`);
      return fetch(url, { ...options, headers });
    }
    if (credential.token !== token()) return null;
    const response = await send(credential.token);
    if (response.status !== 401 || credential.token !== token() || options.signal.aborted) return response;
    const next = await verify(true);
    return next?.userId === credential.userId ? send(next.token) : null;
  },
  onChange(next, failed) {
    snapshot = next;
    stale = failed;
    render();
    if (next && requestedBadge) {
      const item = next.items.find(candidate => candidate.id === requestedBadge && unlocked(candidate));
      requestedBadge = null;
      if (item) showDetail(item);
    }
    if (!selected) return;
    const item = next?.items.find(candidate => candidate.id === selected.id);
    if (!item) clearDetail();
    else if (JSON.stringify(item) !== JSON.stringify(selected)) showDetail(item);
  },
});

function make(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value != null) node.textContent = value;
  return node;
}

function button(value, className = "achievement-button") {
  const node = make("button", className, value);
  node.type = "button";
  return node;
}

function artFrame(item, variant, ready = () => {}) {
  const frame = make("span", "achievement-art");
  frame.append(make("span", `ui-svg-icon ${item?.state === "unlocked" ? "icon-star" : "icon-lock"}`));
  frame.setAttribute("aria-hidden", "true");
  if (item) {
    void client.art(item, variant).then(url => {
      if (!frame.isConnected) return;
      if (!url) {
        ready(null);
        return;
      }
      const image = make("img");
      image.hidden = true;
      image.alt = "";
      image.draggable = false;
      image.onload = () => {
        image.hidden = false;
        ready(image);
      };
      image.onerror = () => {
        image.remove();
        ready(null);
      };
      image.src = url;
      frame.append(image);
    });
  }
  return frame;
}

const unlocked = item => item.state === "unlocked";
const number = value => new Intl.NumberFormat(document.documentElement.lang).format(value);

function render() {
  const activeId = grid.contains(document.activeElement) ? document.activeElement.dataset.id : null;
  const ready = Boolean(snapshot);
  byId("count").hidden = !ready;
  byId("toolbar").hidden = !ready;
  byId("preferences").hidden = !ready;
  byId("retry").hidden = !stale || !token();
  byId("login").hidden = Boolean(token());
  const fragments = [];
  let message = stale ? "offline" : (token() ? "loading" : "signIn");
  if (ready) {
    message = stale ? "offline" : "";
    const count = snapshot.items.filter(unlocked).length;
    const total = snapshot.items.length + snapshot.hiddenCount;
    byId("count-label").textContent = text("count", { earned: number(count), total: number(total) });
    byId("count-meter").max = Math.max(1, total);
    byId("count-meter").value = count;
    for (const control of filters) control.setAttribute("aria-pressed", String(filter === control.dataset.filter));
    select.value = categories.includes(filter) ? filter : "";
    checkbox.checked = snapshot.notificationsEnabled;
    checkbox.disabled = Boolean(settingsOperation || stale);
    byId("preference-status").textContent = text(settingsStatus);
    for (const item of selectAchievements(snapshot, filter)) {
      const card = button(null, "achievement-card");
      card.dataset.id = item.id;
      card.dataset.state = item.state;
      card.dataset.tone = item.tone;
      const progress = item.state === "in_progress" && item.target > 0 && Number.isFinite(item.progress)
        ? ` · ${number(item.progress)} / ${number(item.target)}` : "";
      card.append(artFrame(item, unlocked(item) ? "thumb" : "locked"),
        make("strong", "", achievementContent(item).name), make("span", "achievement-meta", text(item.state) + progress));
      card.onclick = () => showDetail(item);
      fragments.push(card);
    }
    if (["all", "hidden"].includes(filter) && snapshot.hiddenCount) {
      const card = make("div", "achievement-card");
      card.append(artFrame(null), make("strong", "", text("mystery")),
        make("span", "achievement-meta", text("hiddenCount", { count: number(snapshot.hiddenCount) })));
      fragments.push(card);
    }
    if (!fragments.length && !message) message = "empty";
  }
  byId("status").textContent = text(message);
  grid.replaceChildren(...fragments);
  if (activeId && !dialog.open) {
    fragments.find(card => card.dataset.id === activeId)?.focus({ preventScroll: true });
  }
}

function date(value, timeZone) {
  if (!Number.isFinite(Date.parse(value))) return "";
  const options = { dateStyle: "medium", ...(timeZone ? { timeStyle: "short", timeZone } : {}) };
  try { return new Intl.DateTimeFormat(document.documentElement.lang, options).format(new Date(value)); }
  catch { return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value)); }
}

function enableTilt(frame) {
  let start;
  frame.onpointerdown = event => {
    if (event.button !== 0 || start || reducedMotion.matches || !frame.querySelector("img:not([hidden])")) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    frame.setPointerCapture(start.id);
    frame.classList.add("is-dragging");
  };
  frame.onpointermove = event => {
    if (start?.id !== event.pointerId || reducedMotion.matches) return;
    const angle = offset => Math.max(-22, Math.min(22, offset / 4));
    frame.style.transform = `rotateX(${angle(start.y - event.clientY)}deg) rotateY(${angle(event.clientX - start.x)}deg)`;
  };
  frame.onlostpointercapture = () => {
    start = null;
    frame.classList.remove("is-dragging");
    frame.style.transform = "";
  };
}

function clearDetail() {
  if (!selected) return;
  const id = selected.id;
  selected = null;
  detailVersion++;
  if (shareUrl) URL.revokeObjectURL(shareUrl);
  shareUrl = null;
  if (dialog.open) dialog.close();
  dialog.replaceChildren();
  if (document.activeElement === document.body) {
    [...grid.children].find(card => card.dataset.id === id)?.focus({ preventScroll: true });
  }
}

function showDetail(item) {
  if (shareUrl) URL.revokeObjectURL(shareUrl);
  shareUrl = null;
  selected = item;
  const currentVersion = ++detailVersion;
  const content = achievementContent(item);
  const title = make("h2", "", content.name);
  title.id = "achievement-detail-title";
  const close = button("×");
  close.setAttribute("aria-label", text("close"));
  close.autofocus = true;
  close.onclick = clearDetail;
  const heading = make("header");
  heading.append(title, close);

  const stage = make("div", "achievement-art-stage");
  const artMessage = make("p", "achievement-meta", text(item.hasArt ? "artLoading" : "artUnavailable"));
  let art;
  let create;
  const frame = artFrame(item, unlocked(item) ? "full" : "locked", image => {
    art = image;
    artMessage.textContent = image ? (reducedMotion.matches ? "" : text("drag")) : text("artUnavailable");
    if (create) create.disabled = false;
  });
  enableTilt(frame);
  stage.append(frame, artMessage);

  const details = make("dl");
  const add = (label, value) => { if (value) details.append(make("dt", "", text(label)), make("dd", "", value)); };
  const earned = unlocked(item) ? date(item.earnedAt) : "";
  add("condition", content.condition);
  add("event", [date(item.startsAt, item.timezone), date(item.endsAt, item.timezone)].filter(Boolean).join(" — "));
  add("earned", earned);
  const progress = item.state === "in_progress" && item.target > 0 && Number.isFinite(item.progress) ?
    ` · ${number(item.progress)} / ${number(item.target)}` : "";
  dialog.replaceChildren(heading, stage, make("p", "achievement-meta", text(item.state) + progress),
    make("p", "", content.description), details);

  if (unlocked(item)) {
    create = button(text("share"), "achievement-button achievement-primary");
    create.disabled = Boolean(item.hasArt);
    const status = make("p", "achievement-meta");
    status.setAttribute("role", "status");
    const actions = make("div", "achievement-share-actions");
    create.onclick = async () => {
      create.disabled = true;
      try {
        const blob = await createShareImage({ art, name: content.name, earned });
        if (currentVersion !== detailVersion || !getCredential()) return;
        shareUrl = URL.createObjectURL(blob);
        const preview = make("img", "achievement-share-preview");
        preview.src = shareUrl;
        preview.alt = text("preview");
        const download = make("a", "achievement-button", text("download"));
        download.href = shareUrl;
        download.download = `sunland-${item.id}.png`;
        actions.replaceChildren(download);
        const file = new File([blob], download.download, { type: "image/png" });
        if (navigator.share && navigator.canShare?.({ files: [file] })) {
          const share = button(text("systemShare"));
          share.onclick = () => {
            if (!getCredential()) return;
            void navigator.share({ files: [file] }).catch(error => {
              if (error?.name !== "AbortError") status.textContent = text("shareError");
            });
          };
          actions.append(share);
        }
        actions.before(preview);
        download.focus();
      } catch {
        status.textContent = text("shareError");
        create.disabled = false;
      }
    };
    dialog.append(make("p", "achievement-meta", text("shareHint")), actions, status);
    actions.append(create);
  }
  if (!dialog.open) dialog.showModal();
}

function createShareImage({ art, name, earned }) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 790;
  const context = canvas.getContext("2d");
  const background = context.createLinearGradient(0, 0, 960, 790);
  background.addColorStop(0, "#132339");
  background.addColorStop(1, "#35315c");
  context.fillStyle = background;
  context.fillRect(0, 0, 960, 790);
  context.strokeStyle = "#a5cfde";
  context.lineWidth = 2;
  context.strokeRect(35, 35, 890, 720);
  context.fillStyle = "#bde8f2";
  context.textAlign = "center";
  context.font = "650 30px system-ui, sans-serif";
  context.fillText("SUNLAND AI", 480, 111);
  if (art?.naturalWidth > 0) {
    const scale = 350 / Math.max(art.naturalWidth, art.naturalHeight);
    const width = art.naturalWidth * scale;
    const height = art.naturalHeight * scale;
    context.drawImage(art, 480 - width / 2, 345 - height / 2, width, height);
  } else {
    context.beginPath();
    context.arc(480, 345, 112, 0, 2 * Math.PI);
    context.stroke();
    context.fillText(text("artUnavailable"), 480, 355, 210);
  }
  context.fillStyle = "#fff";
  context.font = "750 59px system-ui, sans-serif";
  context.fillText(name, 480, 603, 760);
  context.fillStyle = "#bde8f2";
  context.font = "32px system-ui, sans-serif";
  if (earned) context.fillText(earned, 480, 665, 760);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG unavailable")), "image/png"));
}

async function verify(force = false) {
  const original = token();
  if (!original) return null;
  const current = () => !suspended && token() === original;
  const result = await auth.resolve({ token: original, force, retainToken: true, signal: AbortSignal.timeout(10_000), isCurrent: current });
  if (!current() || !result.ok) return null;
  const verifiedToken = getVerifiedToken(result.identity);
  localStorage.setItem("token", verifiedToken);
  identity = result.identity;
  return getCredential();
}

function refresh() {
  if (suspended || pageRefresh) return;
  pageRefresh = (async () => {
    client.syncIdentity();
    if (navigator.onLine !== false) await verify();
    if (getCredential()) await client.refresh(true);
    else {
      stale = Boolean(token());
      render();
    }
  })().finally(() => { pageRefresh = null; });
}

function localize() {
  localizeAchievements(document);
  document.title = `${text("title")} · Sunland AI`;
  byId("back").setAttribute("aria-label", text("back"));
  select.replaceChildren(...["", ...categories].map(value => {
    const option = make("option", "", text(value || "all"));
    option.value = value;
    return option;
  }));
  render();
  if (selected) showDetail(selected);
}

function theme() {
  const saved = localStorage.getItem("theme");
  const hour = new Date().getHours();
  document.documentElement.classList.toggle("dark", saved ? saved === "dark" : hour < 6 || hour >= 18);
}

for (const control of filters) control.onclick = () => { filter = control.dataset.filter; render(); };
select.onchange = () => { filter = select.value || "all"; render(); };
byId("retry").onclick = refresh;
dialog.addEventListener("close", () => { if (!dialog.open) clearDetail(); });
checkbox.onchange = async () => {
  if (!snapshot || settingsOperation) return;
  const owner = getCredential()?.userId;
  const operation = settingsOperation = {};
  checkbox.disabled = true;
  settingsStatus = "saving";
  byId("preference-status").textContent = text(settingsStatus);
  const saved = await client.settings(checkbox.checked);
  if (settingsOperation !== operation || owner !== getCredential()?.userId) return;
  settingsStatus = saved == null ? "saveError" : "";
  settingsOperation = null;
  render();
  refresh();
};

function resetIdentity() {
  auth.clear();
  identity = null;
  settingsOperation = null;
  settingsStatus = "";
  client.syncIdentity();
}

window.addEventListener("storage", event => {
  if (event.key === "theme" || event.key === null) theme();
  if (event.key === "token" || event.key === null) {
    resetIdentity();
    void Promise.resolve(pageRefresh).finally(refresh);
  }
});
window.addEventListener("site-language-change", localize);
window.addEventListener("focus", () => { theme(); refresh(); });
window.addEventListener("online", refresh);
window.addEventListener("offline", refresh);
window.addEventListener("pagehide", () => { suspended = true; resetIdentity(); });
window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  suspended = false;
  void Promise.resolve(pageRefresh).finally(refresh);
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
setInterval(() => { if (!document.hidden) refresh(); }, 180_000);
theme();
localize();
refresh();
