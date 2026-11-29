import { createAnnouncementInbox, getStoredAnnouncementCredential } from "./announcement-client.js";
import { updateAnnouncementBadge } from "./announcement-reminders.js";

const inbox = createAnnouncementInbox({
  getCredential: getStoredAnnouncementCredential,
  allowPublic: false,
  onChange: snapshot => updateAnnouncementBadge(snapshot?.unreadCount ?? 0),
});
void inbox.refresh();
