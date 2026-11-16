
"use client";

import { useEffect, useRef, useState } from "react";

import {
    sendMessage,
    useThread,
} from "@/lib/chat/chat-store";

import {
    CHAT_MAX_LENGTH,
    CHAT_MANAGER_NAME,
    CHAT_TEACHER_NAME,
    threadIdForRequest,
    type RequestChatRole,
} from "@/lib/chat/chat-config";

type Props = {
    solicitacaoId: string;
    viewer: RequestChatRole;
    author: string;
    otherParticipantName: string;
};

function formatDate(iso: string) {
    return new Date(iso).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function RequestChat({
    solicitacaoId,
    viewer,
    author,
    otherParticipantName,
}: Props) {
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState("");
    const [error, setError] = useState("");

    const listRef = useRef<HTMLDivElement>(null);

    const threadId = threadIdForRequest(solicitacaoId);
    const messages = useThread(threadId);

    useEffect(() => {
        const element = listRef.current;

        if (element) {
            element.scrollTop = element.scrollHeight;
        }
    }, [messages.length, open]);

    useEffect(() => {
        if (!open) return;

        function onKey(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setOpen(false);
            }
        }

        window.addEventListener("keydown", onKey);

        return () => {
            window.removeEventListener("keydown", onKey);
        };
    }, [open]);

    function submit() {
        if (!draft.trim()) return;

        const ok = sendMessage({
            threadId,
            from: viewer,
            author,
            text: draft,
        });

        if (ok) {
            setDraft("");
            setError("");
        } else {
            setError("Não foi possível enviar a mensagem. Tente novamente.");
        }
    }

    return (
        <>
            <button
                type="button"
                className="chat-open-button"
                onClick={() => setOpen(true)}
            >
                {messages.length === 0
                    ? "Iniciar conversa"
                    : `Abrir conversa (${messages.length})`}
            </button>

            {open && (
                <div
                    className="chat-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setOpen(false);
                        }
                    }}
                >
                    <section
                        className="chat-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-label={`Conversa da solicitação ${solicitacaoId}`}
                    >
                        <header className="chat-header">
                            <div>
                                <span className="chat-header-kicker">
                                    COMUNICAÇÃO ADMINISTRATIVA
                                </span>

                                <h2>Solicitação de aula excepcional</h2>

                                <p>
                                    Conversa com {otherParticipantName}
                                </p>

                                <p>
                                    Solicitação: {solicitacaoId}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="chat-close"
                                onClick={() => setOpen(false)}
                                aria-label="Fechar conversa"
                            >
                                ×
                            </button>
                        </header>

                        <div className="chat-messages" ref={listRef}>
                            {messages.length === 0 && (
                                <p className="chat-empty">
                                    Nenhuma mensagem ainda. Escreva abaixo para iniciar
                                    a conversa.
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
                                    <strong className="chat-message-author">
                                        {message.author}
                                    </strong>

                                    <p>{message.text}</p>

                                    <time dateTime={message.sentAt}>
                                        {formatDate(message.sentAt)}
                                    </time>
                                </article>
                            ))}
                        </div>

                        <form
                            className="chat-form"
                            onSubmit={(event) => {
                                event.preventDefault();
                                submit();
                            }}
                        >
                            <textarea
                                value={draft}
                                maxLength={CHAT_MAX_LENGTH}
                                rows={1}
                                autoFocus
                                placeholder="Escreva sua mensagem..."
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
            )}
        </>
    );
}
