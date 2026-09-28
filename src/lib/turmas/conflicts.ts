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
   * Horários apenas encostados são permitidos:
   *
   * 08:00-08:50
   * 08:50-09:40
   */
  return (
    inicioA < fimB &&
    fimA > inicioB
  );
}

function sameRoomContext(
  turmaA: Turma,
  turmaB: Turma
) {
  return (
    turmaA.anoLetivo ===
      turmaB.anoLetivo &&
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
   * 2. Conflito de sala.
   *
   * Mesmo ano letivo
   * + mesma unidade
   * + mesma sala
   * + mesmo dia
   * + horários sobrepostos.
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
      !sameRoomContext(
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

export function findTurmaScheduleConflict({
  turma,
  turmas,
}: {
  turma: Turma;
  turmas: Turma[];
}): HorarioConflict | null {
  for (
    const horario of turma.horarios
  ) {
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
        },
        ignoreHorarioId:
          horario.id,
      });

    if (conflict) {
      return conflict;
    }
  }

  return null;
}
