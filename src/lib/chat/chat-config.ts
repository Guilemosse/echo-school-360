
import mockConversations from "./mock-conversations.json";

export type ChatRole = "professor" | "responsavel";

export type ChatMessage = {
  id: string;
  threadId: string;
  from: ChatRole;
  author: string;
  text: string;
  sentAt: string;
};

type MockConversation = {
  id: string;
  studentName: string;
  teacherName: string;
  guardianName: string;
  messages: {
    id: string;
    from: ChatRole;
    text: string;
    sentAt: string;
  }[];
};

export const CHAT_MAX_LENGTH = 1000;

export const CHAT_TEACHER_NAME = "Carlos Almeida";
export const CHAT_GUARDIAN_NAME = "Ana Santos";
export const CHAT_GUARDIAN_STUDENT = "João Pedro Santos";

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Professor e responsável compartilham o mesmo identificador de conversa.
export function threadIdForStudent(studentName: string) {
  return `aluno-${slugify(studentName)}`;
}

export function studentFromCardTitle(title: string) {
  return title.split("·")[0].trim();
}

// Converte as conversas do JSON para o formato utilizado pelo chat atual.
const mockThreads = mockConversations.threads as unknown as MockConversation[];

export const initialChatMessages: Record<string, ChatMessage[]> =
  Object.fromEntries(
    mockThreads.map((thread) => {
      const threadId = threadIdForStudent(thread.studentName);

      const messages: ChatMessage[] = thread.messages.map((message) => ({
        id: message.id,
        threadId,
        from: message.from,
        author:
          message.from === "professor"
            ? thread.teacherName
            : thread.guardianName,
        text: message.text,
        sentAt: message.sentAt,
      }));

      return [threadId, messages];
    })
  );
