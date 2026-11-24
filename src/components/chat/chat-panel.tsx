"use client";

import { QuickReplyPicker } from "@/components/chat/quick-reply-picker";

import { useEffect, useRef, useState } from "react";
import { markThreadRead, sendMessage, useThread } from "@/lib/chat/chat-store";
import {
  CHAT_TOPICS,
  getChatMessageTemplates,
  type ChatTopicId,
} from "@/lib/chat/chat-templates";
import {
  CHAT_GUARDIAN_NAME,
  CHAT_MAX_LENGTH,
  CHAT_TEACHER_NAME,
  threadIdForStudent,
  threadIdForChannel,
  type ChatChannel,
  type ChatRole,
} from "@/lib/chat/chat-config";

type Props = {
  viewer: ChatRole;
  studentName: string;
  onClose: () => void;
  channel?: ChatChannel;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ChatPanel({ viewer, studentName, onClose, channel }: Props) {
  const threadId = channel ? threadIdForChannel(channel, studentName) : threadIdForStudent(studentName);
  const messages = useThread(threadId);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [quickMessagesOpen, setQuickMessagesOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<ChatTopicId | "">("");
  const listRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const availableTemplates = selectedTopic
    ? getChatMessageTemplates(selectedTopic, viewer)
    : [];

  const author =
    viewer === "gestor" ? "Gestão escolar" : viewer === "professor" ? CHAT_TEACHER_NAME : CHAT_GUARDIAN_NAME;

  const kicker = channel ? "CHAT ESCOLAR · DEMONSTRAÇÃO" :
    viewer === "professor"
      ? "COMUNICAÇÃO COM O RESPONSÁVEL"
      : "CONTATO COM A ESCOLA";
  const heading = channel === "gestor-professor" ? "Gestor ↔ Professor" : channel === "gestor-responsavel" ? "Gestor ↔ Responsável" : channel === "professor-responsavel" ? "Professor ↔ Responsável" :
    viewer === "professor"
      ? `Responsável de ${studentName}`
      : `Professor · ${CHAT_TEACHER_NAME}`;
  const subheading = channel ? "Mensagens demonstrativas salvas somente neste navegador; não são entregues a outros usuários." :
    viewer === "professor"
      ? "Demonstração: mensagens salvas apenas neste navegador, sem envio ao responsável."
      : `Assunto: acompanhamento de ${studentName}. Demonstração: mensagens locais, sem envio ao professor.`;

  useEffect(() => {
    markThreadRead(threadId, viewer);
  }, [threadId, viewer, messages]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  useEffect(() => {
    markThreadRead(threadId, viewer);
  }, [messages, threadId, viewer]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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

  function applyTemplate(text: string) {
    if (
      draft.trim() &&
      draft !== text &&
      !window.confirm(
        "Você já escreveu uma mensagem. Deseja substituí-la pelo modelo selecionado?"
      )
    ) {
      return;
    }

    setDraft(text);
    setError("");
    setQuickMessagesOpen(false);
    messageInputRef.current?.focus();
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

        <div className="border-t border-[var(--echo-border)] bg-white px-4 py-2.5">
          {viewer !== "gestor" && <button
            type="button"
            className="rounded-lg border border-[var(--echo-border)] bg-white px-3 py-2 text-xs font-bold text-[var(--echo-primary-light)] hover:bg-[var(--echo-bg)]"
            aria-expanded={quickMessagesOpen}
            aria-controls="chat-quick-messages"
            onClick={() => setQuickMessagesOpen((previous) => !previous)}
          >
            Mensagem rápida {quickMessagesOpen ? "▴" : "▾"}
          </button>}

          {viewer !== "gestor" && quickMessagesOpen && (
            <div id="chat-quick-messages" className="mt-3 grid max-h-44 gap-2 overflow-y-auto">
              <label htmlFor="chat-topic" className="text-xs font-bold text-[var(--echo-text)]">
                Tema da mensagem
              </label>
              <select
                id="chat-topic"
                className="w-full rounded-lg border border-[var(--echo-border)] bg-white px-3 py-2 text-xs text-[var(--echo-text)]"
                value={selectedTopic}
                onChange={(event) => setSelectedTopic(event.target.value as ChatTopicId | "")}
              >
                <option value="">Selecione um tema</option>
                {CHAT_TOPICS.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.label}
                  </option>
                ))}
              </select>
              {selectedTopic && (
                <div className="grid gap-2">
                  <span className="text-xs font-bold text-[var(--echo-text)]">
                    Escolha uma mensagem pronta
                  </span>
                  {availableTemplates.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      className="rounded-lg border border-[var(--echo-border)] bg-[var(--echo-bg)] px-3 py-2 text-left text-xs text-[var(--echo-primary-light)] hover:border-[var(--echo-primary-light)]"
                      onClick={() => applyTemplate(template.text)}
                    >
                      {template.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {viewer !== "gestor" && <QuickReplyPicker
        viewer={viewer}
        studentName={studentName}
        onSelect={applyTemplate}
      />}
      <form
          className="chat-form"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <textarea
            ref={messageInputRef}
            value={draft}
            maxLength={CHAT_MAX_LENGTH}
            rows={1}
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