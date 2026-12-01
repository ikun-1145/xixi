export function getAssistantReasoning(message) {
  if (message?.role !== "assistant") return "";
  const content = message.reasoningContent ?? message.reasoning;
  return typeof content === "string" && content.trim() ? content : "";
}

export function createAssistantHistoryMessage(content, reasoningContent = "") {
  const message = {
    role: "assistant",
    content: String(content ?? ""),
  };
  const reasoning = typeof reasoningContent === "string" ? reasoningContent : "";
  if (reasoning.trim()) message.reasoningContent = reasoning;
  return message;
}
