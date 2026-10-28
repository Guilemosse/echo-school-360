import {
  findHorarioConflict,
} from "@/lib/turmas/conflicts";

import type {
  HorarioCandidate,
  HorarioConflict,
  ConflictType,
} from "@/lib/turmas/conflicts";

import type {
  Turma,
} from "@/lib/turmas/types";

export type AcademicCalendarConflict = {
  id: string;
  type: ConflictType;

  sourceTurmaId: string;
  sourceTurmaNome: string;
  sourceHorarioId: string;

  targetTurmaId: string;
  targetTurmaNome: string;
  targetHorarioId: string;

  message: string;
};

export type AcademicCalendarCandidateValidation = {
  valid: boolean;
  conflict: HorarioConflict | null;
};

export function validateAcademicCalendarCandidate({
  turma,
  turmas,
  candidate,
  ignoreHorarioId,
}: {
  turma: Turma;
  turmas: Turma[];
  candidate: HorarioCandidate;
  ignoreHorarioId?: string | null;
}): AcademicCalendarCandidateValidation {
  const conflict =
    findHorarioConflict({
      turma,
      turmas,
      candidate,
      ignoreHorarioId,
    });

  return {
    valid: !conflict,
    conflict,
  };
}

export function findAcademicCalendarConflicts(
  turmas: Turma[]
): AcademicCalendarConflict[] {
  const conflicts =
    new Map<
      string,
      AcademicCalendarConflict
    >();

  for (const turma of turmas) {
    for (const horario of turma.horarios) {
      const conflict =
        findHorarioConflict({
          turma,
          turmas,
          candidate: {
            diaSemana:
              horario.diaSemana,
            inicio:
              horario.inicio,
            fim:
              horario.fim,
            professorId:
              horario.professorId,
          },
          ignoreHorarioId:
            horario.id,
        });

      if (!conflict) {
        continue;
      }

      const sourceKey =
        `${turma.id}:${horario.id}`;

      const targetKey =
        `${conflict.turmaId}:${conflict.horarioId}`;

      const pair =
        [
          sourceKey,
          targetKey,
        ].sort();

      const id =
        `${conflict.type}:` +
        pair.join("|");

      if (conflicts.has(id)) {
        continue;
      }

      conflicts.set(
        id,
        {
          id,
          type:
            conflict.type,

          sourceTurmaId:
            turma.id,

          sourceTurmaNome:
            turma.nome,

          sourceHorarioId:
            horario.id,

          targetTurmaId:
            conflict.turmaId,

          targetTurmaNome:
            conflict.turmaNome,

          targetHorarioId:
            conflict.horarioId,

          message:
            conflict.message,
        }
      );
    }
  }

  return Array.from(
    conflicts.values()
  );
}

export function getAcademicCalendarEventConflicts({
  conflicts,
  turmaId,
  horarioId,
}: {
  conflicts:
    AcademicCalendarConflict[];
  turmaId: string;
  horarioId: string;
}) {
  return conflicts.filter(
    (conflict) =>
      (
        conflict.sourceTurmaId ===
          turmaId &&
        conflict.sourceHorarioId ===
          horarioId
      ) ||
      (
        conflict.targetTurmaId ===
          turmaId &&
        conflict.targetHorarioId ===
          horarioId
      )
  );
}
