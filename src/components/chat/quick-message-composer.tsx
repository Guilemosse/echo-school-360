"use client";

import { useId, useState } from "react";
import {
  CHAT_TOPICS,
  getChatMessageTemplates,
  type ChatRole,
  type ChatTopicId,
} from "@/lib/chat/chat-templates";
import { getChatTriggers } from "@/lib/chat/chat-triggers";

type Props = {
  viewer: ChatRole;
  studentName?: string;
};

// Compositor independente: não envia mensagens e não depende do chat ainda não integrado.
export function QuickMessageComposer({ viewer, studentName }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<ChatTopicId | "">("");
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState("");
  const templates = topic ? getChatMessageTemplates(topic, viewer) : [];
  const trigger = getChatTriggers(viewer)[0];

  function chooseTemplate(text: string) {
    if (
      draft.trim() &&
      draft !== text &&
      !window.confirm("Substituir o texto já digitado pela mensagem pronta?")
    ) {
      return;
    }
    setDraft(text);
    setFeedback("");
  }

  async function copyMessage() {
    if (!draft.trim()) return;
    try {
      await navigator.clipboard.writeText(draft.trim());
      setFeedback("Mensagem copiada. Você pode colá-la onde desejar.");
    } catch {
      setFeedback("Não foi possível copiar automaticamente. Selecione e copie o texto acima.");
    }
  }

  return (
    <div className="grid gap-3 text-xs">
      <button
        type="button"
        className="w-fit rounded-lg border border-[var(--echo-border)] bg-white px-3 py-2 font-bold text-[var(--echo-primary-light)] hover:bg-[var(--echo-bg)]"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={`${id}-composer`}
        title={trigger?.description}
      >
        Mensagem rápida {open ? "▴" : "▾"}
      </button>
      {open && (
        <div id={`${id}-composer`} className="grid gap-3 rounded-xl border border-[var(--echo-border)] bg-[var(--echo-bg)] p-3">
          <p className="m-0 text-[var(--echo-muted)]">
            {studentName ? `Mensagem sobre ${studentName}. ` : ""}
            Escolha um tema e personalize uma mensagem. O envio estará disponível quando o chat da equipe for integrado.
          </p>
          <label htmlFor={`${id}-topic`} className="font-bold text-[var(--echo-text)]">Tema da mensagem</label>
          <select
            id={`${id}-topic`}
            value={topic}
            onChange={(event) => setTopic(event.target.value as ChatTopicId | "")}
            className="w-full min-w-0 rounded-lg border border-[var(--echo-border)] bg-white p-2 text-[var(--echo-text)]"
          >
            <option value="">Selecione um tema</option>
            {CHAT_TOPICS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          {topic && (
            <div className="grid gap-2">
              <span className="font-bold text-[var(--echo-text)]">Mensagens disponíveis</span>
              {templates.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  className="rounded-lg border border-[var(--echo-border)] bg-white px-3 py-2 text-left text-[var(--echo-primary-light)] hover:border-[var(--echo-primary-light)]"
                  onClick={() => chooseTemplate(template.text)}
                >
                  {template.label}
                </button>
              ))}
            </div>
          )}
          <label htmlFor={`${id}-draft`} className="font-bold text-[var(--echo-text)]">Mensagem (editável)</label>
          <textarea
            id={`${id}-draft`}
            rows={4}
            maxLength={1000}
            className="w-full min-w-0 resize-y rounded-lg border border-[var(--echo-border)] bg-white p-3 text-[var(--echo-text)]"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setFeedback("");
            }}
            placeholder="Selecione um modelo ou escreva sua mensagem"
          />
          <button
            type="button"
            disabled={!draft.trim()}
            onClick={copyMessage}
            className="w-fit rounded-lg bg-[var(--echo-primary)] px-4 py-2 font-bold text-white disabled:opacity-50"
          >
            Copiar mensagem
          </button>
          {feedback && <p role="status" className="m-0 text-[var(--echo-primary-light)]">{feedback}</p>}
        </div>
      )}
    </div>
  );
}
