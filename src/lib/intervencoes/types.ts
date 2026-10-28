
export type PrioridadeAlerta = "critica" | "alta" | "atencao";

export type StatusAlerta =
  | "Novo"
  | "Reconhecido"
  | "Em acompanhamento"
  | "Concluído";

export type ClassificacaoIntervencao =
  | "Frequência"
  | "Desempenho acadêmico"
  | "Socioemocional"
  | "Outro";

export type EvidenciaAlerta = {
  descricao: string;
  valor: string;
  dataReferencia: string;
};

export type AlertaIntervencao = {
  id: string;
  estudante: string;
  turma: string;
  titulo: string;
  descricao: string;
  prioridade: PrioridadeAlerta;
  origem: "Automático";
  evidencias: EvidenciaAlerta[];
  status: StatusAlerta;
  classificacao?: ClassificacaoIntervencao;
};

export type RegistroIntervencao = {
  id: string;
  alertaId: string;
  acao: string;
  observacoes: string;
  responsavel: string;
  registradaEm: string;
  proximoAcompanhamento?: string;
};

export type RegistroHistoricoIntervencao = {
  id: string;
  alertaId: string;
  tipo: "status" | "intervencao" | "classificacao";
  descricao: string;
  responsavel: string;
  registradoEm: string;
};

export type DadosIntervencoes = {
  alertas: AlertaIntervencao[];
  intervencoes: RegistroIntervencao[];
  historico: RegistroHistoricoIntervencao[];
};
