const PUBLIC_URL = "https://api.sunland.dev/v1/announcements";
const INBOX_URL = PUBLIC_URL + "/inbox?platform=web";
const CHECK_INTERVAL = 180_000;

export const announcementKey = ({ id, version }) => JSON.stringify([id, version]);

export function announcementUserId(token) {
  // This value only selects the Realtime subscription. The API and RLS verify identity.
  try {
    const claims = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return claims.id || claims.sub || null;
  } catch {
    return null;
  }
}

export function normalizeAnnouncements(payload, personal) {
  if (!Array.isArray(payload?.items)) throw new TypeError("Invalid announcements response");
  const items = payload.items.filter(item => (
    item && typeof item.id === "string" && typeof item.title === "string" && typeof item.content === "string"
  )).map(item => ({
    ...item,
    version: Number.isInteger(item.version) && item.version > 0 ? item.version : 1,
    mode: ["banner", "modal", "confirm"].includes(item.mode) ? item.mode : "dot",
    priority: Number.isInteger(item.priority) ? item.priority : 0,
  }));
  return {
    items, personal,
    unreadCount: personal ? Math.max(0, Number(payload.unreadCount) || 0) : 0,
    nextChangeAt: payload.nextChangeAt,
    serverTime: payload.serverTime,
  };
}

async function request(url, credential, action) {
  const response = await fetch(url, {
    method: action ? "POST" : "GET",
    headers: {
      Accept: "application/json",
      ...(credential ? { Authorization: "Bearer " + credential.token } : {}),
      ...(action ? { "Content-Type": "application/json" } : {}),
    },
    body: action ? JSON.stringify(action) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Object.assign(new Error("Announcement request failed"), { status: response.status });
  return response.json();
}

export function createAnnouncementInbox({ getCredential, onChange, allowPublic = true, preserveForSameUser = false }) {
  let token;
  let owner;
  let generation = 0;
  let snapshot = null;
  let pending = null;
  let needsRefresh = false;
  let boundary;
  let recheck;
  let realtime = null;
  let connecting = null;
  let suspended = false;
  let serverOffset = 0;
  const lifetime = new AbortController();
  const listener = { signal: lifetime.signal };

  function closeRealtime() {
    connecting = null;
    const subscription = realtime;
    realtime = null;
    if (subscription) void subscription.client.removeChannel(subscription.channel).catch(() => {});
  }

  function current(captured) {
    return !suspended && captured === generation && token === (getCredential()?.token ?? null);
  }

  function clearTimers() {
    clearTimeout(recheck);
    clearTimeout(boundary);
  }

  function setCredential() {
    const credential = getCredential();
    const next = credential?.token ?? null;
    if (next === token) return;
    const sameUser = preserveForSameUser && credential?.userId && credential.userId === owner;
    owner = credential?.userId;
    token = next;
    generation++;
    pending = null;
    needsRefresh = false;
    closeRealtime();
    clearTimers();
    if (sameUser) {
      onChange(snapshot, true);
    } else {
      snapshot = null;
      serverOffset = 0;
      onChange(null);
    }
  }

  async function subscribe(credential, captured) {
    if (!credential?.userId || realtime || connecting || !window.SunlandDatabaseToken) return;
    const attempt = {};
    connecting = attempt;
    try {
      const { createDataClient } = await import("../p/js/supabaseClient.js?v=20261124-history-sync");
      if (!current(captured) || connecting !== attempt) return;
      const currentDatabaseToken = () => current(captured)
        ? window.SunlandDatabaseToken.get(credential.userId)
        : null;
      if (!await currentDatabaseToken() || !current(captured) || connecting !== attempt) return;
      const client = createDataClient(currentDatabaseToken);
      const invalidate = () => {
        if (current(captured)) void refresh(true);
      };
      const channel = client.channel("sunland-announcements")
        .on("postgres_changes", { event: "*", schema: "public", table: "announcement_revision" }, invalidate)
        .on("postgres_changes", { event: "*", schema: "public", table: "announcement_state_revision", filter: "user_id=eq." + credential.userId }, invalidate);
      realtime = { client, channel };
      channel.subscribe(status => {
        if (realtime?.channel !== channel) return;
        if (status === "SUBSCRIBED") invalidate();
        if (status === "CLOSED") closeRealtime();
      });
    } catch {
      if (connecting === attempt) closeRealtime();
    } finally {
      if (connecting === attempt) connecting = null;
    }
  }

  function schedule(captured) {
    clearTimers();
    if (!current(captured) || document.hidden) return;
    recheck = setTimeout(() => void refresh(), CHECK_INTERVAL);
    const now = Date.now() + serverOffset;
    const next = [snapshot?.nextChangeAt, ...(snapshot?.items || []).map(item => item.endsAt)]
      .map(value => Date.parse(value)).filter(value => value > now).sort((a, b) => a - b)[0];
    if (next) {
      boundary = setTimeout(() => {
        if (!current(captured)) return;
        void refresh(true);
      }, Math.min(2_147_483_647, next - now + 25));
    }
  }

  function expired(item) {
    return Date.parse(item.endsAt) <= Date.now() + serverOffset;
  }

  function removeExpired() {
    if (!snapshot) return;
    let unreadCount = snapshot.unreadCount;
    const items = snapshot.items.filter(item => {
      if (!expired(item)) return true;
      if (!item.readAt) unreadCount--;
      return false;
    });
    if (items.length === snapshot.items.length) return;
    snapshot = { ...snapshot, items, unreadCount: Math.max(0, unreadCount) };
    onChange(snapshot, navigator.onLine === false);
  }

  function refresh(invalidate = false) {
    if (suspended) return Promise.resolve();
    setCredential();
    removeExpired();
    if (document.hidden) return Promise.resolve();
    if (navigator.onLine === false) {
      schedule(generation);
      return Promise.resolve();
    }
    if (pending) {
      needsRefresh ||= invalidate;
      return pending;
    }
    const credential = getCredential();
    const captured = generation;
    if (!credential && !allowPublic) return Promise.resolve();

    pending = (async () => {
      try {
        let personal = Boolean(credential);
        let payload;
        try {
          payload = await request(personal ? INBOX_URL : PUBLIC_URL, credential);
        } catch (error) {
          if (!personal || !allowPublic || ![401, 404].includes(error.status)) throw error;
          personal = false;
          payload = await request(PUBLIC_URL);
        }
        if (!current(captured)) return;
        snapshot = normalizeAnnouncements(payload, personal);
        const serverTime = Date.parse(snapshot.serverTime);
        if (Number.isFinite(serverTime)) serverOffset = serverTime - Date.now();
        onChange(snapshot);
        if (personal) void subscribe(credential, captured);
      } catch (error) {
        if (current(captured)) {
          if (error.status === 401 || error.status === 403) {
            snapshot = null;
            closeRealtime();
          }
          onChange(snapshot, true);
        }
      } finally {
        if (current(captured)) {
          pending = null;
          if (needsRefresh) {
            needsRefresh = false;
            void refresh();
          } else {
            schedule(captured);
          }
        }
      }
    })();
    return pending;
  }

  async function act(action, item) {
    const credential = getCredential();
    const captured = generation;
    if (!credential || !snapshot?.personal || !current(captured)) return false;
    let result;
    try {
      result = await request(INBOX_URL, credential, {
        action,
        ...(item ? { id: item.id, version: item.version } : {}),
      });
    } catch (error) {
      if (current(captured) && [401, 403].includes(error.status)) {
        snapshot = null;
        closeRealtime();
        onChange(null, true);
        void refresh(true);
      }
      throw error;
    }
    if (!current(captured)) return false;
    if (action !== "claim" || result.applied !== true) void refresh(true);
    return result.applied === true;
  }

  function resume() {
    suspended = false;
    void refresh();
  }

  window.addEventListener("online", resume, listener);
  window.addEventListener("focus", () => void refresh(), listener);
  window.addEventListener("pageshow", resume, listener);
  window.addEventListener("storage", event => {
    if (event.key === "token" || event.key === null) void refresh(true);
  }, listener);
  window.addEventListener("pagehide", () => {
    suspended = true;
    generation++;
    pending = null;
    needsRefresh = false;
    clearTimers();
    closeRealtime();
  }, listener);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimers();
    else void refresh();
  }, listener);

  return {
    refresh, act, expired,
    dispose() {
      suspended = true;
      lifetime.abort();
      closeRealtime();
      clearTimers();
    },
  };
}

export function getStoredAnnouncementCredential() {
  try {
    const token = localStorage.getItem("token");
    return token ? { token, userId: announcementUserId(token) } : null;
  } catch {
    return null;
  }
}
