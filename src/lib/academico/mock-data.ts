export type Disciplina = {
  id: string;
  nome: string;
  cargaHoraria: number;
};

export type Professor = {
  id: string;
  nome: string;
  disciplinas: string[];
};

export const disciplinasMock: Disciplina[] = [
  {
    id: "DISC-MAT",
    nome: "Matemática",
    cargaHoraria: 80,
  },
  {
    id: "DISC-POR",
    nome: "Português",
    cargaHoraria: 80,
  },
  {
    id: "DISC-CIE",
    nome: "Ciências",
    cargaHoraria: 60,
  },
  {
    id: "DISC-HIS",
    nome: "História",
    cargaHoraria: 60,
  },
  {
    id: "DISC-GEO",
    nome: "Geografia",
    cargaHoraria: 60,
  },
  {
    id: "DISC-EDF",
    nome: "Educação Física",
    cargaHoraria: 40,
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
