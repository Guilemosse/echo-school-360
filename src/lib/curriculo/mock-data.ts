import type { Disciplina } from "@/lib/academico/mock-data";

import {
  disciplinasMock,
  professoresMock,
  getDisciplinaNome,
  getProfessorNome,
} from "@/lib/academico/mock-data";

export {
  disciplinasMock,
  professoresMock,
  getDisciplinaNome,
  getProfessorNome,
};

export type {
  Disciplina,
  Professor,
} from "@/lib/academico/mock-data";

/*
 * Fonte integrada de dados curriculares demonstrativos.
 *
 * As disciplinas/professores continuam reutilizando o dataset
 * acadêmico já existente para evitar duplicação e divergência.
 *
 * Estes dados são MOCK/DEMO e não representam dados reais.
 */

export type EmentaMock = {
  id: string;
  disciplinaId: string;
  ementa: string;
  conteudoProgramatico: string;
};

export const ementasMock:
  EmentaMock[] = [
  {
    id: "EM-DISC-MAT",
    disciplinaId: "DISC-MAT",
    ementa:
      "Estudo dos fundamentos matemáticos aplicados à resolução de problemas, raciocínio lógico e interpretação de situações do cotidiano.",
    conteudoProgramatico:
      "Números e operações; expressões algébricas; equações; proporcionalidade; geometria plana; grandezas e medidas; estatística básica e resolução de problemas.",
  },
  {
    id: "EM-DISC-POR",
    disciplinaId: "DISC-POR",
    ementa:
      "Estudo da língua portuguesa com foco em leitura, interpretação, produção textual, análise linguística e práticas de comunicação.",
    conteudoProgramatico:
      "Leitura e interpretação de textos; gêneros textuais; produção escrita; ortografia; morfologia; sintaxe; coesão; coerência e práticas de oralidade.",
  },
];

export function cloneEmentasMock() {
  return ementasMock.map(
    (item) => ({
      ...item,
    })
  );
}

export function getDisciplinaById(
  disciplinaId?: string
) {
  return disciplinasMock.find(
    (item) =>
      item.id ===
      disciplinaId
  );
}

export function getEmentaMockByDisciplinaId(
  disciplinaId?: string
) {
  return ementasMock.find(
    (item) =>
      item.disciplinaId ===
      disciplinaId
  );
}

export function validateCurriculoMockRelations() {
  const invalidEmentaIds =
    ementasMock
      .filter(
        (ementa) =>
          !getDisciplinaById(
            ementa.disciplinaId
          )
      )
      .map(
        (ementa) =>
          ementa.id
      );

  return {
    valid:
      invalidEmentaIds.length ===
      0,
    invalidEmentaIds,
  };
}

/*
 * Task #144 — Cursos e modalidades
 *
 * Dados MOCK/DEMO para o fluxo acadêmico.
 * Não representam dados reais da SEDUC.
 */

export type CursoModalidadeStatus =
  | "Ativo"
  | "Inativo";

export type CursoModalidadeTipo =
  | "Curso"
  | "Modalidade";

export type CursoModalidade = {
  id: string;
  codigo: string;
  nome: string;
  tipo: CursoModalidadeTipo;
  etapas: string[];
  status: CursoModalidadeStatus;
};

export const cursosModalidadesMock:
  CursoModalidade[] = [
  {
    id: "CUR-EF",
    codigo: "EF",
    nome: "Ensino Fundamental",
    tipo: "Curso",
    etapas: [
      "6º Ano",
      "7º Ano",
      "8º Ano",
      "9º Ano",
    ],
    status: "Ativo",
  },
  {
    id: "CUR-EI",
    codigo: "EI",
    nome: "Educação Infantil",
    tipo: "Curso",
    etapas: [
      "Pré-escola",
    ],
    status: "Ativo",
  },
  {
    id: "MOD-EJA",
    codigo: "EJA",
    nome:
      "Educação de Jovens e Adultos",
    tipo: "Modalidade",
    etapas: [
      "Etapa I",
      "Etapa II",
    ],
    status: "Ativo",
  },
  {
    id: "CUR-EM",
    codigo: "EM",
    nome: "Ensino Médio",
    tipo: "Curso",
    etapas: [
      "1º Ano",
      "2º Ano",
      "3º Ano",
    ],
    status: "Ativo",
  },
];

export function cloneCursosModalidadesMock() {
  return cursosModalidadesMock.map(
    (item) => ({
      ...item,
      etapas: [...item.etapas],
    })
  );
}

export function getCursoModalidadeById(
  id?: string
) {
  return cursosModalidadesMock.find(
    (item) =>
      item.id === id
  );
}

export function getCursoModalidadeByNome(
  nome?: string
) {
  const normalized =
    nome
      ?.trim()
      .toLowerCase();

  if (!normalized) {
    return undefined;
  }

  return cursosModalidadesMock.find(
    (item) =>
      item.nome
        .toLowerCase() ===
      normalized
  );
}

/*
 * Task #145 — Matriz Curricular
 *
 * Dados MOCK/DEMO.
 * Não representam dados reais da SEDUC.
 */

export type MatrizCurricularStatus =
  | "Ativa"
  | "Inativa";

export type MatrizCurricular = {
  id: string;
  codigo: string;
  nome: string;
  cursoId: string;
  etapa: string;
  disciplinaIds: string[];
  status: MatrizCurricularStatus;
};

export const matrizesCurricularesMock:
  MatrizCurricular[] = [
  {
    id: "MAT-EF-6",
    codigo: "EF-6",
    nome: "Matriz do 6º Ano",
    cursoId: "CUR-EF",
    etapa: "6º Ano",
    disciplinaIds: [
      "DISC-MAT",
      "DISC-POR",
      "DISC-CIE",
      "DISC-HIS",
      "DISC-GEO",
      "DISC-EDF",
    ],
    status: "Ativa",
  },
];

export function cloneMatrizesCurricularesMock() {
  return matrizesCurricularesMock.map(
    (item) => ({
      ...item,
      disciplinaIds: [
        ...item.disciplinaIds,
      ],
    })
  );
}

export function getMatrizCurricularById(
  id?: string
) {
  return matrizesCurricularesMock.find(
    (item) =>
      item.id === id
  );
}

export function getMatrizCargaHoraria(
  matriz: MatrizCurricular,
  disciplinas:
    Disciplina[] = disciplinasMock
) {
  return matriz.disciplinaIds.reduce(
    (total, disciplinaId) => {
      const disciplina =
        disciplinas.find(
          (item) =>
            item.id ===
            disciplinaId
        );

      return (
        total +
        (
          disciplina
            ?.cargaHoraria ??
          0
        )
      );
    },
    0
  );
}

