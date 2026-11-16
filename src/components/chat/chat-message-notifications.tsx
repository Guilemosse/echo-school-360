"use client";

import { useState } from "react";

import { ChatPanel } from "@/components/chat/chat-panel";
import "./chat-styles.css";
import {
  CHAT_GUARDIAN_STUDENT,
  type ChatRole,
  threadIdForStudent,
} from "@/lib/chat/chat-config";
import { useThread, useUnreadMessageCount } from "@/lib/chat/chat-store";

type Props = {
  viewer: ChatRole;
};

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function ChatMessageNotifications({ viewer }: Props) {
  const [open, setOpen] = useState(false);
  const threadId = threadIdForStudent(CHAT_GUARDIAN_STUDENT);
  const messages = useThread(threadId);
  const unreadCount = useUnreadMessageCount(threadId, viewer);
  const latestUnread = [...messages]
    .reverse()
    .find((message) => message.from !== viewer);

  return (
    <>
      {unreadCount > 0 && latestUnread && !open && (
        <aside
          className="chat-message-notification"
          aria-live="polite"
          aria-atomic="true"
        >
          <button
            type="button"
            className="chat-message-notification__open"
            onClick={() => setOpen(true)}
            aria-label={
              `Abrir conversa: ${unreadCount} ` +
              `${unreadCount === 1 ? "mensagem não lida" : "mensagens não lidas"}`
            }
          >
            <span className="chat-message-notification__icon" aria-hidden="true">
              ✉
            </span>
            <span className="chat-message-notification__content">
              <strong>
                Nova mensagem de {latestUnread.author}
              </strong>
              <span>{latestUnread.text}</span>
              <small>
                {formatTime(latestUnread.sentAt)} ·{" "}
                {unreadCount === 1
                  ? "1 mensagem não lida"
                  : `${unreadCount} mensagens não lidas`}
              </small>
            </span>
            <span
              className="chat-message-notification__count"
              aria-hidden="true"
            >
              {unreadCount}
            </span>
          </button>
        </aside>
      )}

      {open && (
        <ChatPanel
          viewer={viewer}
          studentName={CHAT_GUARDIAN_STUDENT}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
