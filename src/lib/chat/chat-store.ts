"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  CHAT_MAX_LENGTH,
  type ChatMessage,
  type ChatRole,
} from "@/lib/chat/chat-config";
import { getUnreadMessages } from "@/lib/chat/chat-notifications";

// Persistência mockada (sem backend). Para trocar por API, basta reescrever
// readStore/sendMessage mantendo as mesmas assinaturas.
const STORAGE_KEY = "echo-school-360:chat:v1";
const READ_STORAGE_KEY = "echo-school-360:chat-read:v1";
const READ_KEY = "echo-school-360:chat:read:v1";

type Store = Record<string, ChatMessage[]>;
type ReadReceipts = Record<string, Partial<Record<ChatRole, string>>>;

const EMPTY: ChatMessage[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cachedStore: Store = {};

function isMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") return false;
  const m = value as Record<string, unknown>;
  return (
    typeof m.id === "string" &&
    typeof m.threadId === "string" &&
    (m.from === "gestor" || m.from === "professor" || m.from === "responsavel") &&
    typeof m.author === "string" &&
    typeof m.text === "string" &&
    typeof m.sentAt === "string"
  );
}

function parseStore(raw: string | null): Store {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const result: Store = {};
    for (const [key, list] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(list)) result[key] = list.filter(isMessage);
    }
    return result;
  } catch {
    return {};
  }
}

// Retorna sempre a mesma referência enquanto o conteúdo salvo não mudar
// (requisito do useSyncExternalStore).
function readStore(): Store {
  if (typeof window === "undefined") return cachedStore;

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return cachedStore;
  }

  if (raw === cachedRaw) return cachedStore;

  cachedRaw = raw;
  cachedStore = parseStore(raw);
  return cachedStore;
}

function readReceipts(): ReadReceipts {
  if (typeof window === "undefined") return {};

  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return {};

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const receipts: ReadReceipts = {};
    for (const [threadId, value] of Object.entries(
      parsed as Record<string, unknown>
    )) {
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        continue;
      }

      const threadReceipts = value as Record<string, unknown>;
      const validReceipts: Partial<Record<ChatRole, string>> = {};
      if (typeof threadReceipts.professor === "string") {
        validReceipts.professor = threadReceipts.professor;
      }
      if (typeof threadReceipts.responsavel === "string") {
        validReceipts.responsavel = threadReceipts.responsavel;
      }
      receipts[threadId] = validReceipts;
    }

    return receipts;
  } catch {
    return {};
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  // Evento "storage": mensagens enviadas em outra aba/janela do mesmo navegador.
  function onStorage(event: StorageEvent) {
    if (
      event.key === null ||
      event.key === STORAGE_KEY ||
      event.key === READ_STORAGE_KEY ||
      event.key === READ_KEY
    ) {
      listener();
    }
  }
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useThread(threadId: string): ChatMessage[] {
  return useSyncExternalStore(
    subscribe,
    () => readStore()[threadId] ?? EMPTY,
    () => EMPTY
  );
}

export function useUnreadMessageCount(
  threadId: string,
  viewer: ChatRole
): number {
  return useSyncExternalStore(
    subscribe,
    () => {
      const messages = readStore()[threadId] ?? EMPTY;
      const lastReadMessageId =
        readReceipts()[threadId]?.[viewer] ?? null;

      return getUnreadMessages(
        messages,
        viewer,
        lastReadMessageId
      ).length;
    },
    () => 0
  );
}



function newId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function sendMessage(input: {
  threadId: string;
  from: ChatRole;
  author: string;
  text: string;
}): boolean {
  const text = input.text.trim();
  if (!text || text.length > CHAT_MAX_LENGTH) return false;

  const message: ChatMessage = {
    id: newId(),
    threadId: input.threadId,
    from: input.from,
    author: input.author,
    text,
    sentAt: new Date().toISOString(),
  };

  const current = readStore();
  const next: Store = {
    ...current,
    [input.threadId]: [...(current[input.threadId] ?? []), message],
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }

  emit();
  return true;
}

// Marcadores locais de leitura por perfil e conversa (demonstração).
type ReadMarkers = Record<string, string[]>;
function readMarkers(): ReadMarkers {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(READ_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].every((item: unknown) => typeof item === "string")));
  } catch { return {}; }
}
export function markThreadRead(threadId: string, viewer: ChatRole): void {
  if (typeof window === "undefined") return;
  const messages = readStore()[threadId] ?? EMPTY;
  const key = `${viewer}:${threadId}`;
  const ids = messages.filter((message) => message.from !== viewer).map((message) => message.id);
  const lastMessage = messages[messages.length - 1];
  const currentMarkers = readMarkers();
  const currentReceipts = readReceipts();

  try {
    window.localStorage.setItem(
      READ_KEY,
      JSON.stringify({ ...currentMarkers, [key]: ids })
    );
    if (lastMessage) {
      window.localStorage.setItem(
        READ_STORAGE_KEY,
        JSON.stringify({
          ...currentReceipts,
          [threadId]: { ...currentReceipts[threadId], [viewer]: lastMessage.id },
        })
      );
    }
    emit();
  } catch {
    // Armazenamento indisponível.
  }
}
export function useUnreadCount(threadId: string, viewer: ChatRole): number {
  // O evento local de leitura também precisa invalidar a contagem.
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const unsubscribe = subscribe(() => setRevision((value) => value + 1));
    queueMicrotask(() => setRevision((value) => value + 1));
    return unsubscribe;
  }, []);
  void revision;
  if (typeof window === "undefined") return 0;
  const seen = new Set(readMarkers()[`${viewer}:${threadId}`] ?? []);
  return (readStore()[threadId] ?? []).filter((m) => m.from !== viewer && !seen.has(m.id)).length;
}
