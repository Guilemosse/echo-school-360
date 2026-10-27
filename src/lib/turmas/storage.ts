import { turmasMock } from "@/lib/turmas/mock-data";

import type { Turma } from "@/lib/turmas/types";

import { writeSharedStorage } from "@/lib/shared-state";

export const TURMAS_STORAGE_KEY =
  "echo_school_turmas";

export function loadTurmas(): Turma[] {
  if (typeof window === "undefined") {
    return turmasMock;
  }

  const stored =
    window.localStorage.getItem(TURMAS_STORAGE_KEY);

  if (!stored) {
    return turmasMock;
  }

  try {
    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return turmasMock;
    }

    return parsed
      .filter(
        (value): value is Turma =>
          typeof value === "object" &&
          value !== null &&
          "id" in value &&
          "nome" in value
      )
      .map((turma) => ({
        ...turma,
        horarios: Array.isArray(turma.horarios)
          ? turma.horarios.filter(
              (horario) =>
                typeof horario === "object" &&
                horario !== null
            )
          : [],
      }));
  } catch {
    return turmasMock;
  }
}

export function saveTurmas(turmas: Turma[]) {
  writeSharedStorage(
    TURMAS_STORAGE_KEY,
    JSON.stringify(turmas)
  );
}
