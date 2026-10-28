export type StatusOcorrencia = "Pendente" | "Em andamento" | "Concluída";

export type Ocorrencia = {
  id: number;
  categoria: string;
  descricao: string;
  status: StatusOcorrencia;
  data: string;
};

export const ocorrenciasMock: Ocorrencia[] = [
  {
    id: 1,
    categoria: "Infraestrutura",
    descricao: "Ventilador com defeito na sala do 8º ano.",
    status: "Em andamento",
    data: "2026-10-10",
  },
  {
    id: 2,
    categoria: "Elétrica",
    descricao: "Lâmpada queimada no corredor.",
    status: "Pendente",
    data: "2026-10-12",
  },
];

export const contatosEmergenciaMock = [
  {
    id: 1,
    nome: "Coordenação escolar",
    telefone: "(79) 0000-0001",
    descricao: "Atendimento e orientação escolar.",
  },
  {
    id: 2,
    nome: "Secretaria escolar",
    telefone: "(79) 0000-0002",
    descricao: "Informações e suporte administrativo.",
  },
];