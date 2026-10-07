import {
  getDisciplinaNome,
  getProfessorNome,
} from "@/lib/curriculo/mock-data";

import {
  loadDisciplinas,
} from "@/lib/curriculo/storage";

import {
  findAcademicCalendarConflicts,
  getAcademicCalendarEventConflicts,
} from "@/lib/academico/calendar-conflicts";

import type {
  AcademicCalendarConflict,
} from "@/lib/academico/calendar-conflicts";

import { turmasMock } from "@/lib/turmas/mock-data";

import type {
  DiaSemana,
  Turma,
} from "@/lib/turmas/types";

export const ACADEMIC_TURMAS_STORAGE_KEY =
  "echo_school_turmas";

export const academicDays: DiaSemana[] = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
];

export type AcademicCalendarEvent = {
  id: string;
  turmaId: string;
  turmaNome: string;
  anoLetivo: number;
  unidade: string;
  sala: string;
  turno: Turma["turno"];
  diaSemana: DiaSemana;
  inicio: string;
  fim: string;
  disciplinaId?: string;
  disciplinaNome: string;
  professorId?: string;
  professorNome: string;
  conflicts: AcademicCalendarConflict[];
};

function normalizeTurmas(
  value: unknown
): Turma[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  return value.map((item) => {
    const turma = item as Turma;

    return {
      ...turma,
      horarios: Array.isArray(
        turma.horarios
      )
        ? turma.horarios
        : [],
    };
  });
}

export function loadAcademicTurmas(): Turma[] {
  if (
    typeof window ===
    "undefined"
  ) {
    return turmasMock;
  }

  const raw =
    window.localStorage.getItem(
      ACADEMIC_TURMAS_STORAGE_KEY
    );

  if (!raw) {
    return turmasMock;
  }

  try {
    const parsed =
      JSON.parse(raw);

    return (
      normalizeTurmas(parsed) ??
      turmasMock
    );
  } catch {
    return turmasMock;
  }
}

export function buildAcademicCalendarEvents(
  turmas: Turma[]
): AcademicCalendarEvent[] {
  const disciplinas =
    loadDisciplinas();

  const conflicts =
    findAcademicCalendarConflicts(
      turmas
    );

  return turmas
    .flatMap((turma) =>
      turma.horarios.map(
        (horario) => ({
          id:
            `${turma.id}:${horario.id}`,
          turmaId: turma.id,
          turmaNome:
            turma.nome,
          anoLetivo:
            turma.anoLetivo,
          unidade:
            turma.unidade,
          sala:
            turma.sala,
          turno:
            turma.turno,
          diaSemana:
            horario.diaSemana,
          inicio:
            horario.inicio,
          fim:
            horario.fim,
          disciplinaId:
            horario.disciplinaId,
          disciplinaNome:
            disciplinas.find(
              (item) =>
                item.id ===
                horario.disciplinaId
            )?.nome ??
            getDisciplinaNome(
              horario.disciplinaId
            ),
          professorId:
            horario.professorId,
          professorNome:
            getProfessorNome(
              horario.professorId
            ),

          conflicts:
            getAcademicCalendarEventConflicts({
              conflicts,
              turmaId:
                turma.id,
              horarioId:
                horario.id,
            }),
        })
      )
    )
    .sort((a, b) => {
      const dayDiff =
        academicDays.indexOf(
          a.diaSemana
        ) -
        academicDays.indexOf(
          b.diaSemana
        );

      if (dayDiff !== 0) {
        return dayDiff;
      }

      return a.inicio.localeCompare(
        b.inicio
      );
    });
}
