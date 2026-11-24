export type ChatRole = "gestor" | "professor" | "responsavel";

export type ChatMessage = {
  id: string;
  threadId: string;
  from: ChatRole;
  author: string;
  text: string;
  sentAt: string;
};

export const CHAT_MAX_LENGTH = 1000;

// Perfis de demonstração (iguais aos usados em ProfessorModulePage e ResponsavelModulePage)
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

// Uma conversa por aluno: professor e responsável compartilham o mesmo threadId.
export type ChatChannel = "professor-responsavel" | "gestor-professor" | "gestor-responsavel";
export function threadIdForChannel(channel: ChatChannel, studentName: string) {
  return `${channel}-${slugify(studentName)}`;
}

export function threadIdForStudent(studentName: string) {
  return `aluno-${slugify(studentName)}`;
}

// Os cards de "Alunos em Atenção" têm o formato "Nome do Aluno · Turma".
export function studentFromCardTitle(title: string) {
  return title.split("·")[0].trim();
}