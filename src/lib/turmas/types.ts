export type Turno =
  | "Matutino"
  | "Vespertino"
  | "Noturno";

export type TurmaStatus =
  | "Ativa"
  | "Planejada"
  | "Encerrada";

export type Turma = {
  id: string;
  nome: string;
  anoSerie: string;
  curso: string;
  unidade: string;
  turno: Turno;
  anoLetivo: number;
  sala: string;
  status: TurmaStatus;

  /*
   * Campos preparados para as próximas tasks.
   * #152 utilizará limiteVagas/matriculados.
   * #153 utilizará horarios.
   */
  limiteVagas: number;
  matriculados: number;
  horarios: string[];
};

export type TurmaFormData = {
  nome: string;
  anoSerie: string;
  curso: string;
  unidade: string;
  turno: Turno;
  anoLetivo: string;
  sala: string;
  status: TurmaStatus;
};
