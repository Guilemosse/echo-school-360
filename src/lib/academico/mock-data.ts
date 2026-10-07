export type Disciplina = {
  id: string;
  codigo?: string;
  nome: string;
  cargaHoraria: number;
  cursoId?: string;
  curso?: string;
  etapa?: string;
  status?: "Ativa" | "Inativa";
  ementa?: string;
  conteudos?: string;
  preRequisitos?: string;
};

export type Professor = {
  id: string;
  nome: string;
  disciplinas: string[];
};

export const disciplinasMock: Disciplina[] = [
  {
    id: "DISC-MAT",
    codigo: "MAT-001",
    nome: "Matemática",
    cargaHoraria: 80,
    cursoId: "CUR-EF",
    curso: "Ensino Fundamental",
    etapa: "6º Ano",
    status: "Ativa",
    ementa: "Números, operações, álgebra, geometria e resolução de problemas aplicados ao cotidiano.",
    conteudos: "Números inteiros e racionais; operações; expressões algébricas; geometria plana; grandezas e medidas.",
    preRequisitos: "Conhecimentos básicos de aritmética.",
  },
  {
    id: "DISC-POR",
    codigo: "POR-001",
    nome: "Português",
    cargaHoraria: 80,
    cursoId: "CUR-EF",
    curso: "Ensino Fundamental",
    etapa: "6º Ano",
    status: "Ativa",
    ementa: "Leitura, produção textual, oralidade e análise linguística em diferentes gêneros.",
    conteudos: "Gêneros textuais; leitura e interpretação; produção escrita; gramática contextualizada; oralidade.",
    preRequisitos: "Conhecimentos básicos de leitura e escrita.",
  },
  {
    id: "DISC-CIE",
    codigo: "CIE-001",
    nome: "Ciências",
    cargaHoraria: 60,
    cursoId: "CUR-EF",
    curso: "Ensino Fundamental",
    etapa: "6º Ano",
    status: "Ativa",
    ementa: "Introdução aos conceitos de vida, matéria, energia, Terra e ambiente.",
    conteudos: "Matéria e energia; células; ecossistemas; Terra e universo; saúde e sustentabilidade.",
    preRequisitos: "Não possui.",
  },
  {
    id: "DISC-HIS",
    codigo: "HIS-001",
    nome: "História",
    cargaHoraria: 60,
    cursoId: "CUR-EF",
    curso: "Ensino Fundamental",
    etapa: "6º Ano",
    status: "Ativa",
    ementa: "Estudo das sociedades antigas e das transformações históricas que formaram o mundo contemporâneo.",
    conteudos: "Antiguidade; civilizações; formação das sociedades; fontes históricas; diversidade cultural.",
    preRequisitos: "Não possui.",
  },
  {
    id: "DISC-GEO",
    codigo: "GEO-001",
    nome: "Geografia",
    cargaHoraria: 60,
    cursoId: "CUR-EF",
    curso: "Ensino Fundamental",
    etapa: "6º Ano",
    status: "Ativa",
    ementa: "Espaço geográfico, cartografia, território, paisagem e relações sociedade-natureza.",
    conteudos: "Cartografia; território; paisagem; relevo; clima; população e organização do espaço.",
    preRequisitos: "Não possui.",
  },
  {
    id: "DISC-EDF",
    codigo: "EDF-001",
    nome: "Educação Física",
    cargaHoraria: 40,
    cursoId: "CUR-EF",
    curso: "Ensino Fundamental",
    etapa: "6º Ano",
    status: "Ativa",
    ementa: "Práticas corporais, esportes, jogos e hábitos relacionados à saúde e qualidade de vida.",
    conteudos: "Jogos; esportes; ginásticas; práticas corporais; saúde; cooperação e cidadania.",
    preRequisitos: "Não possui.",
  },
];

export const professoresMock: Professor[] = [
  {
    id: "PROF-001",
    nome: "Carlos Almeida",
    disciplinas: [
      "DISC-MAT",
    ],
  },
  {
    id: "PROF-002",
    nome: "Fernanda Souza",
    disciplinas: [
      "DISC-POR",
    ],
  },
  {
    id: "PROF-003",
    nome: "Ricardo Lima",
    disciplinas: [
      "DISC-CIE",
    ],
  },
  {
    id: "PROF-004",
    nome: "Paula Mendes",
    disciplinas: [
      "DISC-HIS",
      "DISC-GEO",
    ],
  },
  {
    id: "PROF-005",
    nome: "Marcos Santos",
    disciplinas: [
      "DISC-EDF",
    ],
  },
];

export function getDisciplinaNome(
  disciplinaId?: string
) {
  return (
    disciplinasMock.find(
      (item) =>
        item.id === disciplinaId
    )?.nome ??
    "Não definida"
  );
}

export function getProfessorNome(
  professorId?: string
) {
  return (
    professoresMock.find(
      (item) =>
        item.id === professorId
    )?.nome ??
    "Não definido"
  );
}
