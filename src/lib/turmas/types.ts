export type Turno =
  | "Matutino"
  | "Vespertino"
  | "Noturno";

export type TurmaStatus =
  | "Ativa"
  | "Planejada"
  | "Encerrada";

export type VagaStatus =
  | "Disponível"
  | "Quase lotada"
  | "Lotada";

export type DiaSemana =
  | "Segunda-feira"
  | "Terça-feira"
  | "Quarta-feira"
  | "Quinta-feira"
  | "Sexta-feira";

export type HorarioTurma = {
  id: string;
  diaSemana: DiaSemana;
  inicio: string;
  fim: string;

  /*
   * Preparação para integração com a #154,
   * que tratará disciplina/professor.
   */
  disciplinaId?: string;
  professorId?: string;
};

export type Turma = {
  id: string;
  nome: string;
  anoSerie: string;
  curso: string;
  cursoId?: string;
  matrizId?: string;
  unidade: string;
  turno: Turno;
  anoLetivo: number;
  sala: string;
  status: TurmaStatus;

  limiteVagas: number;
  matriculados: number;

  horarios: HorarioTurma[];
};

export type TurmaFormData = {
  nome: string;
  anoSerie: string;
  curso: string;
  cursoId: string;
  matrizId: string;
  unidade: string;
  turno: Turno;
  anoLetivo: string;
  sala: string;
  status: TurmaStatus;
  limiteVagas: string;
  matriculados: string;
};

export function getVagasDisponiveis(
  turma: Pick<
    Turma,
    "limiteVagas" | "matriculados"
  >
) {
  return Math.max(
    turma.limiteVagas - turma.matriculados,
    0
  );
}

export function getOcupacaoPercentual(
  turma: Pick<
    Turma,
    "limiteVagas" | "matriculados"
  >
) {
  if (turma.limiteVagas <= 0) {
    return 0;
  }

  return Math.min(
    Math.round(
      (turma.matriculados /
        turma.limiteVagas) *
        100
    ),
    100
  );
}

export function getVagaStatus(
  turma: Pick<
    Turma,
    "limiteVagas" | "matriculados"
  >
): VagaStatus {
  const disponiveis =
    getVagasDisponiveis(turma);

  const ocupacao =
    getOcupacaoPercentual(turma);

  if (disponiveis === 0) {
    return "Lotada";
  }

  if (ocupacao >= 90) {
    return "Quase lotada";
  }

  return "Disponível";
}
