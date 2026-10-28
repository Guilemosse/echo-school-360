
import type { AlertaIntervencao } from "./types";

export const alertasIntervencaoMock: AlertaIntervencao[] = [
  {
    id: "ALT-INT-001",
    estudante: "Estudante demonstrativo A",
    turma: "8º Ano A",
    titulo: "Frequência abaixo do esperado",
    descricao:
      "O sistema identificou um padrão de ausências que merece análise da equipe escolar.",
    prioridade: "critica",
    origem: "Automático",
    evidencias: [
      {
        descricao: "Frequência registrada",
        valor: "68%",
        dataReferencia: "2026-10-20",
      },
      {
        descricao: "Ausências consecutivas registradas",
        valor: "8 dias letivos",
        dataReferencia: "2026-10-20",
      },
    ],
    status: "Novo",
  },
  {
    id: "ALT-INT-002",
    estudante: "Estudante demonstrativo B",
    turma: "8º Ano B",
    titulo: "Queda no desempenho acadêmico",
    descricao:
      "Os registros demonstrativos indicam redução no desempenho e recomendam acompanhamento.",
    prioridade: "alta",
    origem: "Automático",
    evidencias: [
      {
        descricao: "Variação da média",
        valor: "Queda de 1,8 ponto",
        dataReferencia: "2026-10-20",
      },
      {
        descricao: "Atividades pendentes",
        valor: "3 atividades",
        dataReferencia: "2026-10-20",
      },
    ],
    status: "Novo",
  },
  {
    id: "ALT-INT-003",
    estudante: "Estudante demonstrativo C",
    turma: "9º Ano A",
    titulo: "Frequência requer atenção",
    descricao:
      "O indicador de frequência está abaixo do parâmetro demonstrativo definido para acompanhamento.",
    prioridade: "atencao",
    origem: "Automático",
    evidencias: [
      {
        descricao: "Frequência registrada",
        valor: "74%",
        dataReferencia: "2026-10-20",
      },
    ],
    status: "Novo",
  },
];
