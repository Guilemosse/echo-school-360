import type {
  DiaSemana,
  Turma,
} from "./types";

export type HorarioCandidate = {
  diaSemana: DiaSemana;
  inicio: string;
  fim: string;
  professorId?: string;
};

export type ConflictType =
  | "TURMA"
  | "SALA"
  | "PROFESSOR";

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
   * Intervalos apenas encostados são válidos:
   *
   * 08:00-08:50
   * 08:50-09:40
   */
  return (
    inicioA < fimB &&
    fimA > inicioB
  );
}

function normalize(
  value: string
) {
  return value
    .trim()
    .toLowerCase();
}

function sameRoomContext(
  turmaA: Turma,
  turmaB: Turma
) {
  return (
    turmaA.anoLetivo ===
      turmaB.anoLetivo &&
    normalize(
      turmaA.unidade
    ) ===
      normalize(
        turmaB.unidade
      ) &&
    normalize(
      turmaA.sala
    ) ===
      normalize(
        turmaB.sala
      )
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
   * 1. A própria turma não pode ter
   * dois blocos simultâneos.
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
      turmaId:
        turma.id,
      turmaNome:
        turma.nome,
      horarioId:
        ownConflict.id,
      message:
        `${turma.nome} já possui uma aula ` +
        `${ownConflict.diaSemana}, ` +
        `${ownConflict.inicio}–${ownConflict.fim}.`,
    };
  }

  /*
   * 2. Analisa outras turmas.
   */
  for (
    const otherTurma of turmas
  ) {
    if (
      otherTurma.id === turma.id
    ) {
      continue;
    }

    /*
     * Conflitos de grade são avaliados
     * dentro do mesmo ano letivo.
     */
    if (
      otherTurma.anoLetivo !==
      turma.anoLetivo
    ) {
      continue;
    }

    for (
      const horario of
        otherTurma.horarios
    ) {
      if (
        horario.diaSemana !==
        candidate.diaSemana
      ) {
        continue;
      }

      if (
        !overlaps(
          candidate.inicio,
          candidate.fim,
          horario.inicio,
          horario.fim
        )
      ) {
        continue;
      }

      /*
       * 2A. Professor não pode estar
       * em duas turmas simultaneamente.
       */
      if (
        candidate.professorId &&
        horario.professorId &&
        candidate.professorId ===
          horario.professorId
      ) {
        return {
          type:
            "PROFESSOR",
          turmaId:
            otherTurma.id,
          turmaNome:
            otherTurma.nome,
          horarioId:
            horario.id,
          message:
            `O professor selecionado já está alocado em ` +
            `${otherTurma.nome} em ${candidate.diaSemana}, ` +
            `${horario.inicio}–${horario.fim}.`,
        };
      }

      /*
       * 2B. A mesma sala da mesma
       * unidade não pode receber duas
       * turmas simultaneamente.
       */
      if (
        sameRoomContext(
          turma,
          otherTurma
        )
      ) {
        return {
          type: "SALA",
          turmaId:
            otherTurma.id,
          turmaNome:
            otherTurma.nome,
          horarioId:
            horario.id,
          message:
            `A sala ${turma.sala} já está ocupada por ` +
            `${otherTurma.nome} em ${candidate.diaSemana}, ` +
            `${horario.inicio}–${horario.fim}.`,
        };
      }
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
    const horario of
      turma.horarios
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
          professorId:
            horario.professorId,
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
