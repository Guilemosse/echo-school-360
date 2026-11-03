/**
 * Dados demonstrativos derivados da contribuição da PR #66.
 *
 * Este catálogo é somente de leitura.
 * Não substitui as ementas persistidas nem altera o calendário.
 */

export type DemoEmentaStatus =
  | "Aprovada"
  | "Pendente de validação"
  | "Em análise"
  | "Incompleta";

export type DemoEmenta = {
  codigo: string;
  disciplina: string;
  professor: string | null;
  turma: string;
  cargaHoraria: number | null;
  anoLetivo: number;
  status: DemoEmentaStatus;
  descricao: string | null;
  conteudosProgramaticos: string[];
};

export const demoEmentas: readonly DemoEmenta[] = [
  {
    codigo: "MAT001",
    disciplina: "Matemática",
    professor: "Carlos Henrique Silva",
    turma: "1º Ano A",
    cargaHoraria: 80,
    anoLetivo: 2026,
    status: "Aprovada",
    descricao:
      "Estudo de operações algébricas, equações, funções e resolução de problemas cotidianos.",
    conteudosProgramaticos: [
      "Expressões algébricas e operações",
      "Equações do primeiro e segundo grau",
      "Funções e gráficos",
      "Aplicações matemáticas no cotidiano",
    ],
  },
  {
    codigo: "POR002",
    disciplina: "Língua Portuguesa",
    professor: "Ana Paula Santos",
    turma: "1º Ano A",
    cargaHoraria: 80,
    anoLetivo: 2026,
    status: "Aprovada",
    descricao:
      "Desenvolvimento da leitura, interpretação textual, produção escrita e compreensão de regras gramaticais.",
    conteudosProgramaticos: [
      "Interpretação de textos",
      "Classes gramaticais",
      "Produção textual e redação",
      "Literatura brasileira",
    ],
  },
  {
    codigo: "HIS003",
    disciplina: "História",
    professor: "Roberto Almeida",
    turma: "1º Ano B",
    cargaHoraria: 60,
    anoLetivo: 2026,
    status: "Pendente de validação",
    descricao:
      "Estudo dos principais acontecimentos históricos e das transformações políticas, econômicas, sociais e culturais.",
    conteudosProgramaticos: [
      "Civilizações antigas",
      "Idade Média",
      "Renascimento cultural",
      "Formação das sociedades modernas",
    ],
  },
  {
    codigo: "BIO004",
    disciplina: "Biologia",
    professor: null,
    turma: "2º Ano A",
    cargaHoraria: null,
    anoLetivo: 2026,
    status: "Em análise",
    descricao: null,
    conteudosProgramaticos: [],
  },
  {
    codigo: "GEO005",
    disciplina: "Geografia",
    professor: null,
    turma: "2º Ano B",
    cargaHoraria: null,
    anoLetivo: 2026,
    status: "Incompleta",
    descricao: null,
    conteudosProgramaticos: [],
  },
];

export function buscarDemoEmenta(
  codigo: string,
): DemoEmenta | null {
  return demoEmentas.find(
    (item) => item.codigo === codigo,
  ) ?? null;
}

export function listarDemoPendencias(): DemoEmenta[] {
  return demoEmentas.filter(
    (item) => item.status !== "Aprovada",
  );
}
