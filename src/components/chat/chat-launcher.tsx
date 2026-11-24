"use client";

import { useCallback, useState } from "react";
import "./chat-styles.css";
import { ChatPanel } from "@/components/chat/chat-panel";
import { useThread } from "@/lib/chat/chat-store";
import { threadIdForStudent, type ChatRole } from "@/lib/chat/chat-config";
import { getChatTriggers } from "@/lib/chat/chat-triggers";

type Props = {
  viewer: ChatRole;
  studentName: string;
  floating?: boolean;
};

export function ChatLauncher({ viewer, studentName, floating = false }: Props) {
  const [open, setOpen] = useState(false);
  const count = useThread(threadIdForStudent(studentName)).length;
  const close = useCallback(() => setOpen(false), []);
  const trigger = getChatTriggers(viewer)[0];

  const label =
    count === 0
      ? viewer === "professor"
        ? "Iniciar conversa com o responsável"
        : "Iniciar conversa"
      : `Abrir conversa (${count})`;

  return (
    <>
      <button
        type="button"
        className={floating ? "chat-open-button chat-floating-button" : "chat-open-button"}
        aria-label={label}
        aria-expanded={open}
        title={trigger?.description}
        onClick={() => setOpen(true)}
      >
        {floating ? <span aria-hidden="true" className="chat-floating-icon">💬</span> : label}
      </button>

      {open && (
        <ChatPanel
          viewer={viewer}
          studentName={studentName}
          onClose={close}
        />
      )}
    </>
  );
}