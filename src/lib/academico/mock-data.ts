export type Modalidade = {
  id: string;
  nome: string;
};

export type Curso = {
  id: string;
  nome: string;
  modalidadeId: string;
};

export type MatrizCurricular = {
  id: string;
  cursoId: string;
  nome: string;
  anoLetivo: number;
  anoSerie: string;
  disciplinaIds: string[];
};

export type Ementa = {
  id: string;
  disciplinaId: string;
  anoLetivo: number;
  descricao: string;
};

export type Disciplina = {
  id: string;
  codigo?: string;
  nome: string;
  cargaHoraria: number;
  ementaId: string;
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

export const modalidadesMock: Modalidade[] = [
  { id: "MOD-REG", nome: "Regular" },
  { id: "MOD-EJA", nome: "Educação de Jovens e Adultos" },
];

export const cursosMock: Curso[] = [
  { id: "CUR-EF", nome: "Ensino Fundamental", modalidadeId: "MOD-REG" },
  { id: "CUR-EI", nome: "Educação Infantil", modalidadeId: "MOD-REG" },
  { id: "CUR-EJA", nome: "Educação de Jovens e Adultos", modalidadeId: "MOD-EJA" },
];

export const disciplinasMock: Disciplina[] = [
  {
    id: "DISC-MAT",
    nome: "Matemática",
    cargaHoraria: 80,
    ementaId: "EMT-MAT-2026",

    codigo: "MAT-001",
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
    nome: "Português",
    cargaHoraria: 80,
    ementaId: "EMT-POR-2026",

    codigo: "POR-001",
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
    nome: "Ciências",
    cargaHoraria: 60,
    ementaId: "EMT-CIE-2026",

    codigo: "CIE-001",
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
    nome: "História",
    cargaHoraria: 60,
    ementaId: "EMT-HIS-2026",

    codigo: "HIS-001",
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
    nome: "Geografia",
    cargaHoraria: 60,
    ementaId: "EMT-GEO-2026",

    codigo: "GEO-001",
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
    nome: "Educação Física",
    cargaHoraria: 40,
    ementaId: "EMT-EDF-2026",

    codigo: "EDF-001",
    cursoId: "CUR-EF",
    curso: "Ensino Fundamental",
    etapa: "6º Ano",
    status: "Ativa",
    ementa: "Práticas corporais, esportes, jogos e hábitos relacionados à saúde e qualidade de vida.",
    conteudos: "Jogos; esportes; ginásticas; práticas corporais; saúde; cooperação e cidadania.",
    preRequisitos: "Não possui.",
  },
];

export const ementasMock: Ementa[] = [
  {
    id: "EMT-MAT-2026",
    disciplinaId: "DISC-MAT",
    anoLetivo: 2026,
    descricao: "Números racionais, proporcionalidade, álgebra, equações e resolução de problemas.",
  },
  {
    id: "EMT-POR-2026",
    disciplinaId: "DISC-POR",
    anoLetivo: 2026,
    descricao: "Leitura e interpretação, gêneros textuais, produção escrita e análise linguística.",
  },
  {
    id: "EMT-CIE-2026",
    disciplinaId: "DISC-CIE",
    anoLetivo: 2026,
    descricao: "Matéria e energia, vida e evolução, Terra e universo e práticas de investigação.",
  },
  {
    id: "EMT-HIS-2026",
    disciplinaId: "DISC-HIS",
    anoLetivo: 2026,
    descricao: "Processos históricos, diversidade cultural, cidadania e relações entre passado e presente.",
  },
  {
    id: "EMT-GEO-2026",
    disciplinaId: "DISC-GEO",
    anoLetivo: 2026,
    descricao: "Espaço geográfico, paisagens, cartografia, sociedade e natureza.",
  },
  {
    id: "EMT-EDF-2026",
    disciplinaId: "DISC-EDF",
    anoLetivo: 2026,
    descricao: "Práticas corporais, jogos, esportes, saúde e cultura do movimento.",
  },
];

export const matrizesCurricularesMock: MatrizCurricular[] = [
  {
    id: "MATRIZ-EF-8-2026",
    cursoId: "CUR-EF",
    nome: "Ensino Fundamental · 8º Ano · 2026",
    anoLetivo: 2026,
    anoSerie: "8º Ano",
    disciplinaIds: disciplinasMock.map((disciplina) => disciplina.id),
  },
  {
    id: "MATRIZ-EF-9-2026",
    cursoId: "CUR-EF",
    nome: "Ensino Fundamental · 9º Ano · 2026",
    anoLetivo: 2026,
    anoSerie: "9º Ano",
    disciplinaIds: disciplinasMock.map((disciplina) => disciplina.id),
  },
  {
    id: "MATRIZ-EI-2026",
    cursoId: "CUR-EI",
    nome: "Educação Infantil · Pré-escola · 2026",
    anoLetivo: 2026,
    anoSerie: "Pré-escola",
    disciplinaIds: ["DISC-POR", "DISC-MAT", "DISC-CIE"],
  },
  {
    id: "MATRIZ-EJA-2026",
    cursoId: "CUR-EJA",
    nome: "EJA · Etapa I · 2026",
    anoLetivo: 2026,
    anoSerie: "EJA · Etapa I",
    disciplinaIds: disciplinasMock.map((disciplina) => disciplina.id),
  },
];

export function getEmentaDescricao(ementaId: string) {
  return ementasMock.find((ementa) => ementa.id === ementaId)?.descricao;
}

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
