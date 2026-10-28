import {
  cloneCursosModalidadesMock,
  cloneEmentasMock,
  cloneMatrizesCurricularesMock,
  disciplinasMock,
} from "@/lib/curriculo/mock-data";

import type {
  CursoModalidade,
  Disciplina,
  EmentaMock,
  MatrizCurricular,
} from "@/lib/curriculo/mock-data";

export const CURRICULO_STORAGE_KEYS = {
  cursos:
    "echo_school_cursos_modalidades",
  disciplinas:
    "echo_school_disciplinas",
  matrizes:
    "echo_school_matrizes_curriculares",
  ementas:
    "echo_school_ementas",
} as const;

function readCollection<T>(
  key: string,
  fallback: T[]
): T[] {
  if (
    typeof window ===
    "undefined"
  ) {
    return fallback;
  }

  const raw =
    window.localStorage.getItem(
      key
    );

  if (!raw) {
    return fallback;
  }

  try {
    const parsed =
      JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed
      : fallback;
  } catch {
    return fallback;
  }
}

function saveCollection<T>(
  key: string,
  items: T[]
) {
  if (
    typeof window ===
    "undefined"
  ) {
    return;
  }

  window.localStorage.setItem(
    key,
    JSON.stringify(items)
  );
}

export function loadCursosModalidades():
  CursoModalidade[] {
  return readCollection(
    CURRICULO_STORAGE_KEYS.cursos,
    cloneCursosModalidadesMock()
  );
}

export function saveCursosModalidades(
  items: CursoModalidade[]
) {
  saveCollection(
    CURRICULO_STORAGE_KEYS.cursos,
    items
  );
}

export function loadDisciplinas():
  Disciplina[] {
  return readCollection(
    CURRICULO_STORAGE_KEYS.disciplinas,
    disciplinasMock.map(
      (item) => ({
        ...item,
      })
    )
  );
}

export function saveDisciplinas(
  items: Disciplina[]
) {
  saveCollection(
    CURRICULO_STORAGE_KEYS.disciplinas,
    items
  );
}

export function loadMatrizesCurriculares():
  MatrizCurricular[] {
  return readCollection(
    CURRICULO_STORAGE_KEYS.matrizes,
    cloneMatrizesCurricularesMock()
  );
}

export function saveMatrizesCurriculares(
  items: MatrizCurricular[]
) {
  saveCollection(
    CURRICULO_STORAGE_KEYS.matrizes,
    items
  );
}

export function loadEmentas():
  EmentaMock[] {
  return readCollection(
    CURRICULO_STORAGE_KEYS.ementas,
    cloneEmentasMock()
  );
}

export function saveEmentas(
  items: EmentaMock[]
) {
  saveCollection(
    CURRICULO_STORAGE_KEYS.ementas,
    items
  );
}
