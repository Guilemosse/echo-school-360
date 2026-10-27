import { notifyAcademicDataChanged } from "./state-events";
export type ConteudoMinistrado = {
  id: string;
  turmaId: string;
  professorId: string;
  data: string;
  descricao: string;
  aulaId?: string;
  criadoEm: string;
  atualizadoEm: string;
};

export const CONTEUDO_MINISTRADO_STORAGE_KEY =
  "echo_school_conteudo_ministrado";

export function validarDataAula(data: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() + 1 === month &&
    parsed.getUTCDate() === day
  );
}

export function validarConteudoMinistrado(
  turmaId: string,
  data: string,
  descricao: string,
): string | null {
  if (!turmaId.trim()) {
    return "Selecione uma turma.";
  }

  if (!validarDataAula(data)) {
    return "Informe uma data válida.";
  }

  if (!descricao.trim()) {
    return "Informe o conteúdo ministrado.";
  }

  return null;
}

function isConteudoMinistrado(
  value: unknown,
): value is ConteudoMinistrado {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Partial<ConteudoMinistrado>;

  return (
    typeof item.id === "string" &&
    typeof item.turmaId === "string" &&
    typeof item.professorId === "string" &&
    typeof item.data === "string" &&
    validarDataAula(item.data) &&
    typeof item.descricao === "string" &&
    typeof item.criadoEm === "string" &&
    typeof item.atualizadoEm === "string" &&
    (item.aulaId === undefined ||
      typeof item.aulaId === "string")
  );
}

export function carregarConteudosMinistrados():
  ConteudoMinistrado[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(
    CONTEUDO_MINISTRADO_STORAGE_KEY,
  );

  if (!raw) {
    return [];
  }

  const parsed: unknown = JSON.parse(raw);

  if (
    !Array.isArray(parsed) ||
    !parsed.every(isConteudoMinistrado)
  ) {
    throw new Error(
      "Os registros de conteúdo armazenados são inválidos.",
    );
  }

  return parsed;
}

export function salvarConteudosMinistrados(
  registros: ConteudoMinistrado[],
): void {
  if (!registros.every(isConteudoMinistrado)) {
    throw new Error(
      "Não é possível salvar registros de conteúdo inválidos.",
    );
  }

  window.localStorage.setItem(
    CONTEUDO_MINISTRADO_STORAGE_KEY,
    JSON.stringify(registros),
  );

  notifyAcademicDataChanged();
}
