import type {
  DiaSemana,
  HorarioTurma,
  Turma,
} from "./types";

export type HorarioCandidate = {
  diaSemana: DiaSemana;
  inicio: string;
  fim: string;
};

export type ConflictType =
  | "TURMA"
  | "SALA";

export type HorarioConflict = {
  type: ConflictType;
  message: string;
  turmaId: string;
  turmaNome: string;
  horarioId: string;
};

function overlaps(
  inicioA: string,
  fimA: string,
  inicioB: string,
  fimB: string
) {
  /*
   * Intervalos que apenas se encostam
   * não são conflito.
   *
   * 08:00-08:50
   * 08:50-09:40
   * => permitido
   */
  return (
    inicioA < fimB &&
    fimA > inicioB
  );
}

function sameRoom(
  turmaA: Turma,
  turmaB: Turma
) {
  return (
    turmaA.unidade
      .trim()
      .toLowerCase() ===
      turmaB.unidade
        .trim()
        .toLowerCase() &&
    turmaA.sala
      .trim()
      .toLowerCase() ===
      turmaB.sala
        .trim()
        .toLowerCase()
  );
}

export function findHorarioConflict({
  turma,
  turmas,
  candidate,
  ignoreHorarioId,
}: {
  turma: Turma;
  turmas: Turma[];
  candidate: HorarioCandidate;
  ignoreHorarioId?: string | null;
}): HorarioConflict | null {
  /*
   * 1. Conflito dentro da própria turma.
   */
  const ownConflict =
    turma.horarios.find(
      (horario) =>
        horario.id !==
          ignoreHorarioId &&
        horario.diaSemana ===
          candidate.diaSemana &&
        overlaps(
          candidate.inicio,
          candidate.fim,
          horario.inicio,
          horario.fim
        )
    );

  if (ownConflict) {
    return {
      type: "TURMA",
      turmaId: turma.id,
      turmaNome: turma.nome,
      horarioId:
        ownConflict.id,
      message:
        `${turma.nome} já possui horário ` +
        `${ownConflict.diaSemana}, ` +
        `${ownConflict.inicio}–${ownConflict.fim}.`,
    };
  }

  /*
   * 2. Conflito de sala:
   * mesma unidade + mesma sala +
   * mesmo dia + intervalo sobreposto.
   */
  for (
    const otherTurma of turmas
  ) {
    if (
      otherTurma.id === turma.id
    ) {
      continue;
    }

    if (
      !sameRoom(
        turma,
        otherTurma
      )
    ) {
      continue;
    }

    const roomConflict =
      otherTurma.horarios.find(
        (horario) =>
          horario.diaSemana ===
            candidate.diaSemana &&
          overlaps(
            candidate.inicio,
            candidate.fim,
            horario.inicio,
            horario.fim
          )
      );

    if (roomConflict) {
      return {
        type: "SALA",
        turmaId:
          otherTurma.id,
        turmaNome:
          otherTurma.nome,
        horarioId:
          roomConflict.id,
        message:
          `A sala ${turma.sala} já está ocupada por ` +
          `${otherTurma.nome} em ${candidate.diaSemana}, ` +
          `${roomConflict.inicio}–${roomConflict.fim}.`,
      };
    }
  }

  return null;
}
