
export type ChatRole = "professor" | "responsavel" | "gestor";

export type RequestChatRole = "gestor" | "professor";

export type ChatParticipantRole = ChatRole;

export type ChatMessage = {
  id: string;
  threadId: string;
  from: ChatParticipantRole;
  author: string;
  text: string;
  sentAt: string;
};

export const CHAT_MAX_LENGTH = 1000;

// Perfis de demonstração.
export const CHAT_TEACHER_NAME = "Carlos Almeida";
export const CHAT_GUARDIAN_NAME = "Ana Santos";
export const CHAT_GUARDIAN_STUDENT = "João Pedro Santos";
export const CHAT_MANAGER_NAME = "Mariana Oliveira";

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Uma conversa por aluno: professor e responsável compartilham o mesmo threadId.
export function threadIdForStudent(studentName: string) {
  return `aluno-${slugify(studentName)}`;
}

// Uma conversa independente para cada solicitação de aula excepcional.
// Conversa independente entre Gestor e Respons?vel.
export function threadIdForManagerGuardian(studentName: string) {
  return `gestor-responsavel-${slugify(studentName)}`;
}

export function threadIdForRequest(solicitacaoId: string) {
  return `solicitacao-${slugify(solicitacaoId)}`;
}

// Os cards de "Alunos em Atenção" têm o formato "Nome do Aluno · Turma".
export function studentFromCardTitle(title: string) {
  return title.split("·")[0].trim();
}
