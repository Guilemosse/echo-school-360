"use client";

import { useCallback, useState } from "react";
import "./chat-styles.css";
import { ChatPanel } from "@/components/chat/chat-panel";
import { useThread } from "@/lib/chat/chat-store";
import { threadIdForStudent, threadIdForManagerGuardian, type ChatRole } from "@/lib/chat/chat-config";
import { getChatTriggers } from "@/lib/chat/chat-triggers";

type Props = {
  viewer: ChatRole;
  studentName: string;
  channel?: "professor" | "gestor";
};

export function ChatLauncher({ viewer, studentName, channel = "professor" }: Props) {
  const [open, setOpen] = useState(false);
  const threadId = channel === "gestor"
    ? threadIdForManagerGuardian(studentName)
    : threadIdForStudent(studentName);
  const count = useThread(threadId).length;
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
        className="chat-open-button"
        title={trigger?.description}
        onClick={() => setOpen(true)}
      >
        {label}
      </button>

      {open && (
        <ChatPanel
          viewer={viewer}
          studentName={studentName}
          channel={channel}
          onClose={close}
        />
      )}
    </>
  );
}