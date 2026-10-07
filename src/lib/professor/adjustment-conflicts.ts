import type {
  AjusteAula,
} from "@/lib/professor/schedule";

import type {
  Turma,
} from "@/lib/turmas/types";

export type ExceptionalAdjustmentConflict = {
  code:
    | "PROFESSOR_SCHEDULE"
    | "PROFESSOR_ADJUSTMENT"
    | "TURMA_ADJUSTMENT"
    | "ROOM_ADJUSTMENT";
  message: string;
};

function overlaps(
  inicioA: string,
  fimA: string,
  inicioB: string,
  fimB: string
) {
  return (
    inicioA < fimB &&
    fimA > inicioB
  );
}

function getDiaSemana(
  isoDate: string
) {
  const [
    year,
    month,
    day,
  ] =
    isoDate
      .split("-")
      .map(Number);

  if (
    !year ||
    !month ||
    !day
  ) {
    return "";
  }

  const date =
    new Date(
      Date.UTC(
        year,
        month - 1,
        day
      )
    );

  const dias = [
    "Domingo",
    "Segunda-feira",
    "Terça-feira",
    "Quarta-feira",
    "Quinta-feira",
    "Sexta-feira",
    "Sábado",
  ];

  return dias[
    date.getUTCDay()
  ];
}

export function findExceptionalAdjustmentConflict({
  ajuste,
  ajustes,
  turmas,
}: {
  ajuste: AjusteAula;
  ajustes: AjusteAula[];
  turmas: Turma[];
}):
  ExceptionalAdjustmentConflict | null {
  const diaSemana =
    getDiaSemana(
      ajuste.data
    );

  /*
   * 1. Conflito do professor com
   *    a grade regular da rede.
   */
  for (
    const turma of turmas
  ) {
    for (
      const horario of
        turma.horarios
    ) {
      if (
        horario.professorId !==
          ajuste.professorId ||
        horario.diaSemana !==
          diaSemana ||
        !overlaps(
          ajuste.inicio,
          ajuste.fim,
          horario.inicio,
          horario.fim
        )
      ) {
        continue;
      }

      return {
        code:
          "PROFESSOR_SCHEDULE",
        message:
          `O professor já possui aula regular em ${turma.nome}, das ${horario.inicio} às ${horario.fim}.`,
      };
    }
  }

  /*
   * 2. Conflitos com outras
   *    aulas excepcionais aprovadas.
   */
  for (
    const existing of ajustes
  ) {
    if (
      existing.id ===
        ajuste.id ||
      existing.status !==
        "Aprovada" ||
      existing.data !==
        ajuste.data ||
      !overlaps(
        ajuste.inicio,
        ajuste.fim,
        existing.inicio,
        existing.fim
      )
    ) {
      continue;
    }

    if (
      existing.professorId ===
      ajuste.professorId
    ) {
      return {
        code:
          "PROFESSOR_ADJUSTMENT",
        message:
          `O professor já possui outra aula excepcional aprovada das ${existing.inicio} às ${existing.fim}.`,
      };
    }

    if (
      existing.turmaId ===
      ajuste.turmaId
    ) {
      return {
        code:
          "TURMA_ADJUSTMENT",
        message:
          `A turma já possui outra aula excepcional aprovada das ${existing.inicio} às ${existing.fim}.`,
      };
    }

    if (
      ajuste.sala &&
      existing.sala &&
      ajuste.sala ===
        existing.sala
    ) {
      return {
        code:
          "ROOM_ADJUSTMENT",
        message:
          `A sala ${ajuste.sala} já está vinculada a outra aula excepcional nesse horário.`,
      };
    }
  }

  return null;
}
