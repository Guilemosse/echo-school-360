
"use client";

import { useSyncExternalStore } from "react";
import {
  CHAT_MAX_LENGTH,
  initialChatMessages,
  type ChatMessage,
  type ChatRole,
} from "@/lib/chat/chat-config";

// Persistência mockada (sem backend).
const STORAGE_KEY = "echo-school-360:chat:v1";

type Store = Record<string, ChatMessage[]>;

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
    (m.from === "professor" || m.from === "responsavel") &&
    typeof m.author === "string" &&
    typeof m.text === "string" &&
    typeof m.sentAt === "string"
  );
}

function parseStore(raw: string | null): Store {
  if (!raw) return {};

  try {
    const parsed: unknown = JSON.parse(raw);

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const result: Store = {};

    for (const [key, list] of Object.entries(
      parsed as Record<string, unknown>
    )) {
      if (Array.isArray(list)) {
        result[key] = list.filter(isMessage);
      }
    }

    return result;
  } catch {
    return {};
  }
}

// Retorna sempre a mesma referência enquanto o conteúdo salvo não mudar.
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

  // Carrega as mensagens iniciais do JSON.
  const savedStore = parseStore(raw);

  // O histórico já salvo tem prioridade sobre as mensagens iniciais.
  cachedStore = {
    ...initialChatMessages,
    ...savedStore,
  };

  return cachedStore;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  // Atualiza quando outra aba/janela modificar o armazenamento.
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === STORAGE_KEY) {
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
