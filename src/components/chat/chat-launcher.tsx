"use client";

import { useCallback, useState } from "react";
import { ChatPanel } from "@/components/chat/chat-panel";
import { useThread } from "@/lib/chat/chat-store";
import { threadIdForStudent, type ChatRole } from "@/lib/chat/chat-config";

type Props = {
  viewer: ChatRole;
  studentName: string;
};

export function ChatLauncher({ viewer, studentName }: Props) {
  const [open, setOpen] = useState(false);
  const count = useThread(threadIdForStudent(studentName)).length;
  const close = useCallback(() => setOpen(false), []);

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
        className="chat-open-button"
        onClick={() => setOpen(true)}
      >
        {label}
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