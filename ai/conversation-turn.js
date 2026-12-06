import { createFurryEventCardMessage } from './furry-events.js';

const messageId = message => message?.id ?? message?.message_id ?? null;

export function conversationTurn(conversation, { id, message, model = conversation.model, hasAttachments = false, replace = null } = {}) {
  const history = conversation.history.filter(item => item?.role !== 'system');
  const parent = replace ? history.at(-2) : history.at(-1);
  if ((parent && !messageId(parent)) || (replace && (parent?.role !== 'user' || !messageId(replace)))) return null;
  const text = message?.content?.trim() || '';
  const title = conversation.title && conversation.title !== '新对话' ? conversation.title
    : text.length > 15 ? text.slice(0, 15) + '…' : text || '新对话';
  return {
    requestId: id,
    wire: {
      id: String(conversation.id),
      parent_id: messageId(parent),
      title,
      ...(typeof model === 'string' && model ? { model } : {}),
      ...(replace ? { mode: 'regenerate', replace_id: messageId(replace) }
        : { message_id: 'user-' + id, user_text: text, has_attachments: hasAttachments }),
    },
  };
}

export function historyHasTurnMessage(conversation, id) {
  return [conversation?.history, ...(conversation?.history_branches || [])]
    .some(path => Array.isArray(path) && path.some(message => messageId(message) === id));
}

export function historyAcknowledgesTurn(conversation, turn) {
  if (!conversation?.authority || !turn.requestId) return false;
  if (conversation.generation?.id === turn.requestId) return true;
  if (turn.wire.mode === 'regenerate') {
    return historyHasTurnMessage(conversation, 'assistant-' + turn.requestId);
  }
  return historyHasTurnMessage(conversation, turn.wire.message_id);
}

export function runningGeneration(conversation) {
  const generation = conversation?.generation;
  return generation?.state === 'running' && typeof generation.id === 'string' &&
    Date.parse(generation.expires_at) > Date.now() ? generation : null;
}

export function withStoppedFurryReplies(history, previews) {
  if (!previews?.size) return history;
  for (const message of history) {
    if (message.role === 'assistant') previews.delete(message.parent_id);
  }
  return history.flatMap(message => {
    const preview = message.role === 'user' && previews.get(messageId(message));
    return preview ? [message, preview] : [message];
  });
}

export function savedFurryCard(message, translate = text => text) {
  const result = message?.furryResult;
  if (result?.type !== 'furry_event_result' || ['searching', 'ordinary'].includes(result.status)) {
    if (message?.isFurryCard === true) return message;
    return Array.isArray(message?.furryEvents) ? createFurryEventCardMessage({ events: message.furryEvents, preserveOrder: true }) : null;
  }
  const success = result.status === 'success' && Array.isArray(result.events);
  const normal = success || result.status === 'no_results';
  const card = createFurryEventCardMessage({
    events: success ? result.events : [], preserveOrder: true,
    error: normal ? null : translate(result.status === 'coverage_unknown'
      ? 'FCC 的记录不足以确认这个范围内是否有活动' : '兽聚查询失败'),
  });
  if (result.pageQuery && (normal || result.status === 'coverage_unknown')) {
    card.furryPage = { query: result.pageQuery, nextCursor: result.nextCursor ?? null,
      ...(typeof result.eventReference === 'string' ? { eventReference: result.eventReference } : {}) };
  }
  return card;
}

export function latestSavedFurryCard(history, translate) {
  for (let index = history.length - 1; index >= 0; index--) {
    const card = savedFurryCard(history[index], translate);
    if (card) return card;
  }
  return null;
}
