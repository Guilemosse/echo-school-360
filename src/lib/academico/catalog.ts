import {
  cursosMock,
  disciplinasMock,
  ementasMock,
  matrizesCurricularesMock,
  modalidadesMock,
} from "@/lib/academico/mock-data";
import type {
  Curso,
  Disciplina,
  Ementa,
  MatrizCurricular,
  Modalidade,
} from "@/lib/academico/mock-data";
import { writeSharedStorage } from "@/lib/shared-state";

export const ACADEMIC_CATALOG_STORAGE_KEY =
  "echo_school_academic_catalog";

export type AcademicCatalog = {
  modalidades: Modalidade[];
  cursos: Curso[];
  disciplinas: Disciplina[];
  ementas: Ementa[];
  matrizes: MatrizCurricular[];
};

export const initialAcademicCatalog: AcademicCatalog = {
  modalidades: modalidadesMock,
  cursos: cursosMock,
  disciplinas: disciplinasMock,
  ementas: ementasMock,
  matrizes: matrizesCurricularesMock,
};

function isStringRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isModalidade(value: unknown): value is Modalidade {
  return (
    isStringRecord(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.nome === "string" &&
    value.nome.trim().length > 0
  );
}

function isCurso(value: unknown): value is Curso {
  return (
    isStringRecord(value) &&
    typeof value.id === "string" &&
    typeof value.nome === "string" &&
    value.id.length > 0 &&
    value.nome.trim().length > 0 &&
    typeof value.modalidadeId === "string" &&
    value.modalidadeId.length > 0
  );
}

function isDisciplina(value: unknown): value is Disciplina {
  return (
    isStringRecord(value) &&
    typeof value.id === "string" &&
    typeof value.nome === "string" &&
    typeof value.cargaHoraria === "number" &&
    Number.isInteger(value.cargaHoraria) &&
    value.cargaHoraria > 0 &&
    value.id.length > 0 &&
    value.nome.trim().length > 0 &&
    typeof value.ementaId === "string" &&
    value.ementaId.length > 0
  );
}

function isEmenta(value: unknown): value is Ementa {
  return (
    isStringRecord(value) &&
    typeof value.id === "string" &&
    typeof value.disciplinaId === "string" &&
    typeof value.anoLetivo === "number" &&
    Number.isInteger(value.anoLetivo) &&
    value.anoLetivo >= 2000 &&
    value.anoLetivo <= 2100 &&
    typeof value.descricao === "string" &&
    value.descricao.trim().length > 0
  );
}

function isMatriz(value: unknown): value is MatrizCurricular {
  return (
    isStringRecord(value) &&
    typeof value.id === "string" &&
    typeof value.cursoId === "string" &&
    typeof value.nome === "string" &&
    value.id.length > 0 &&
    value.cursoId.length > 0 &&
    value.nome.trim().length > 0 &&
    typeof value.anoLetivo === "number" &&
    Number.isInteger(value.anoLetivo) &&
    value.anoLetivo >= 2000 &&
    value.anoLetivo <= 2100 &&
    typeof value.anoSerie === "string" &&
    value.anoSerie.trim().length > 0 &&
    Array.isArray(value.disciplinaIds) &&
    value.disciplinaIds.every((id) => typeof id === "string")
  );
}

function isModalidadeArray(value: unknown): value is Modalidade[] {
  return Array.isArray(value) && value.every(isModalidade);
}

function isCursoArray(value: unknown): value is Curso[] {
  return Array.isArray(value) && value.every(isCurso);
}

function isDisciplinaArray(value: unknown): value is Disciplina[] {
  return Array.isArray(value) && value.every(isDisciplina);
}

function isEmentaArray(value: unknown): value is Ementa[] {
  return Array.isArray(value) && value.every(isEmenta);
}

function isMatrizArray(value: unknown): value is MatrizCurricular[] {
  return Array.isArray(value) && value.every(isMatriz);
}

function isAcademicCatalog(value: unknown): value is AcademicCatalog {
  if (
    !isStringRecord(value) ||
    !isModalidadeArray(value.modalidades) ||
    !isCursoArray(value.cursos) ||
    !isDisciplinaArray(value.disciplinas) ||
    !isEmentaArray(value.ementas) ||
    !isMatrizArray(value.matrizes)
  ) {
    return false;
  }

  const modalidades = value.modalidades;
  const cursos = value.cursos;
  const disciplinas = value.disciplinas;
  const ementas = value.ementas;
  const matrizes = value.matrizes;

  return (
    new Set(modalidades.map((item) => item.id)).size ===
      modalidades.length &&
    new Set(cursos.map((item) => item.id)).size ===
      cursos.length &&
    new Set(disciplinas.map((item) => item.id)).size ===
      disciplinas.length &&
    new Set(ementas.map((item) => item.id)).size ===
      ementas.length &&
    new Set(matrizes.map((item) => item.id)).size ===
      matrizes.length &&
    cursos.every((curso) =>
      modalidades.some((modalidade) => modalidade.id === curso.modalidadeId)
    ) &&
    disciplinas.every((disciplina) =>
      ementas.some((ementa) => ementa.id === disciplina.ementaId)
    ) &&
    ementas.every((ementa) =>
      disciplinas.some((disciplina) => disciplina.id === ementa.disciplinaId)
    ) &&
    matrizes.every(
      (matriz) =>
        cursos.some((curso) => curso.id === matriz.cursoId) &&
        matriz.disciplinaIds.every((id) =>
          disciplinas.some((disciplina) => disciplina.id === id)
        )
    )
  );
}

export function loadAcademicCatalog(): AcademicCatalog {
  if (typeof window === "undefined") {
    return initialAcademicCatalog;
  }

  const saved = window.localStorage.getItem(
    ACADEMIC_CATALOG_STORAGE_KEY
  );

  if (saved === null) {
    return initialAcademicCatalog;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(saved);
  } catch {
    throw new Error("O catálogo acadêmico salvo está em formato inválido.");
  }

  if (!isAcademicCatalog(parsed)) {
    throw new Error("O catálogo acadêmico salvo está inconsistente.");
  }

  return parsed;
}

export function saveAcademicCatalog(catalog: AcademicCatalog) {
  writeSharedStorage(
    ACADEMIC_CATALOG_STORAGE_KEY,
    JSON.stringify(catalog)
  );
}
