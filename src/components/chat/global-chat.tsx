"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChatPanel } from "@/components/chat/chat-panel";
import { CHAT_GUARDIAN_STUDENT, threadIdForChannel, type ChatChannel, type ChatRole } from "@/lib/chat/chat-config";
import { useUnreadCount } from "@/lib/chat/chat-store";
import "./chat-styles.css";

const allowed: Record<ChatRole, { id: ChatChannel; label: string }[]> = {
  gestor: [{ id: "gestor-professor", label: "Professores" }, { id: "gestor-responsavel", label: "Responsáveis" }],
  professor: [{ id: "gestor-professor", label: "Gestão escolar" }, { id: "professor-responsavel", label: "Responsáveis" }],
  responsavel: [{ id: "gestor-responsavel", label: "Gestão escolar" }, { id: "professor-responsavel", label: "Professores" }],
};

export function GlobalChat() {
  const pathname = usePathname();
  const role = (Object.keys(allowed) as ChatRole[]).find((item) => pathname === `/${item}` || pathname.startsWith(`/${item}/`));
  const [channel, setChannel] = useState<ChatChannel | null>(null);
  const [selecting, setSelecting] = useState(false);
  const effectiveRole = role ?? "gestor";
  const firstUnread = useUnreadCount(threadIdForChannel(allowed[effectiveRole][0].id, CHAT_GUARDIAN_STUDENT), effectiveRole);
  const secondUnread = useUnreadCount(threadIdForChannel(allowed[effectiveRole][1].id, CHAT_GUARDIAN_STUDENT), effectiveRole);
  const unread = firstUnread + secondUnread;
  if (!role) return null;
  const channels = allowed[role];
  const active = channels.some((item) => item.id === channel) ? channel : null;
  return <>
    <button type="button" className="chat-open-button chat-floating-button" aria-label="Abrir chat escolar" aria-expanded={selecting || Boolean(active)} onClick={() => { setChannel(null); setSelecting(true); }}><span aria-hidden="true" className="chat-floating-icon">💬</span>{unread > 0 && <span className="chat-unread-badge" aria-label={`${unread} mensagem(ns) não lida(s)`}>{unread > 99 ? "99+" : unread}</span>}</button>
    {selecting && <div className="chat-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelecting(false); }}>
      <section className="chat-channel-dialog" role="dialog" aria-modal="true" aria-label="Escolher canal de comunicação">
        <header><strong>Chat escolar</strong><button type="button" aria-label="Fechar" onClick={() => setSelecting(false)}>✕</button></header>
        <p>Escolha o canal de comunicação. Demonstração local, sem entrega de mensagens a outros usuários.</p>
        {channels.map((item) => <button type="button" key={item.id} className="chat-channel-option" onClick={() => { setChannel(item.id); setSelecting(false); }}>{item.label}</button>)}
      </section>
    </div>}
    {active && <ChatPanel key={`${role}-${active}`} viewer={role} channel={active} studentName={CHAT_GUARDIAN_STUDENT} onClose={() => setChannel(null)} />}
  </>;
}
