"use client";

import { useEffect, useRef, useState } from "react";
import { sendMessage, useThread } from "@/lib/chat/chat-store";
import {
  CHAT_GUARDIAN_NAME,
  CHAT_MAX_LENGTH,
  CHAT_TEACHER_NAME,
  threadIdForStudent,
  type ChatRole,
} from "@/lib/chat/chat-config";
import {
  QUICK_MESSAGES,
  fillQuickText,
} from "@/lib/chat/chat-quick-replies";

type Props = {
  viewer: ChatRole;
  studentName: string;
  onClose: () => void;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ChatPanel({ viewer, studentName, onClose }: Props) {
  const threadId = threadIdForStudent(studentName);
  const messages = useThread(threadId);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const categories = QUICK_MESSAGES[viewer];
  const activeCategory = categories.find((c) => c.id === openCategory);

  const author =
    viewer === "professor" ? CHAT_TEACHER_NAME : CHAT_GUARDIAN_NAME;

  const kicker =
    viewer === "professor"
      ? "COMUNICAÇÃO COM O RESPONSÁVEL"
      : "CONTATO COM A ESCOLA";
  const heading =
    viewer === "professor"
      ? `Responsável de ${studentName}`
      : `Professor · ${CHAT_TEACHER_NAME}`;
  const subheading =
    viewer === "professor"
      ? "As mensagens ficam salvas e o responsável pode responder depois."
      : `Assunto: acompanhamento de ${studentName}. O professor responde assim que possível.`;

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function pickQuick(text: string) {
    setDraft(fillQuickText(text, studentName).slice(0, CHAT_MAX_LENGTH));
    setOpenCategory(null);
    setError("");
    textareaRef.current?.focus();
  }

  function submit() {
    if (!draft.trim()) return;

    const ok = sendMessage({ threadId, from: viewer, author, text: draft });
    if (ok) {
      setDraft("");
      setError("");
    } else {
      setError("Não foi possível enviar a mensagem. Tente novamente.");
    }
  }

  return (
    <div
      className="chat-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="chat-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={`Conversa: ${heading}`}
      >
        <header className="chat-header">
          <div>
            <span className="chat-header-kicker">{kicker}</span>
            <h2>{heading}</h2>
            <p>{subheading}</p>
          </div>

          <button
            type="button"
            className="chat-close"
            onClick={onClose}
            aria-label="Fechar conversa"
          >
            ✕
          </button>
        </header>

        <div className="chat-messages" ref={listRef}>
          {messages.length === 0 && (
            <p className="chat-empty">
              Nenhuma mensagem ainda. Escreva abaixo para iniciar a conversa.
            </p>
          )}

          {messages.map((message) => (
            <article
              key={message.id}
              className={
                message.from === viewer
                  ? "chat-message mine"
                  : "chat-message"
              }
            >
              <strong className="chat-message-author">{message.author}</strong>
              <p>{message.text}</p>
              <time dateTime={message.sentAt}>{formatDate(message.sentAt)}</time>
            </article>
          ))}
        </div>

        <div className="chat-quick">
        <span className="chat-quick-title">MENSAGENS AUTOMÁTICAS</span>

        <div className="chat-quick-row">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={
                openCategory === category.id
                  ? "chat-quick-chip active"
                  : "chat-quick-chip"
              }
              aria-expanded={openCategory === category.id}
              onClick={() =>
                setOpenCategory(
                  openCategory === category.id ? null : category.id
                )
              }
            >
              {category.label}
            </button>
          ))}
        </div>

        {activeCategory && (
          <div className="chat-quick-row chat-quick-options">
            {activeCategory.options.map((option) => (
              <button
                key={option.label}
                type="button"
                className="chat-quick-option"
                onClick={() => pickQuick(option.text)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

        <form
          className="chat-form"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <textarea
            ref={textareaRef}
            value={draft}
            maxLength={CHAT_MAX_LENGTH}
            rows={draft.length > 80 ? 4 : 1}
            autoFocus
            placeholder="Escreva sua mensagem"
            aria-label="Mensagem"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                submit();
              }
            }}
          />

          <button
            type="submit"
            className="chat-send"
            disabled={!draft.trim()}
          >
            Enviar
          </button>
        </form>

        {error && <p className="chat-error">{error}</p>}
      </section>
    </div>
  );
}