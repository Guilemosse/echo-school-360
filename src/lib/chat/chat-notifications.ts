import type { ChatMessage, ChatRole } from "./chat-config";

export function getUnreadMessages(
  messages: ChatMessage[],
  viewer: ChatRole,
  lastReadMessageId: string | null
) {
  const lastReadIndex = lastReadMessageId
    ? messages.findIndex((message) => message.id === lastReadMessageId)
    : -1;

  return messages
    .slice(lastReadIndex + 1)
    .filter((message) => message.from !== viewer);
}
