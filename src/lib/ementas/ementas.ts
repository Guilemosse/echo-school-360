import {
  disciplinasMock,
} from "@/lib/curriculo/mock-data";

import type {
  Disciplina,
} from "@/lib/curriculo/mock-data";

export type Ementa = {
  id: string;
  disciplinaId: string;
  ementa: string;
  conteudoProgramatico: string;
};

export type EmentaFormData = {
  disciplinaId: string;
  ementa: string;
  conteudoProgramatico: string;
};

export const emptyEmentaForm:
  EmentaFormData = {
  disciplinaId: "",
  ementa: "",
  conteudoProgramatico: "",
};

export type EmentaValidationResult =
  | {
      valid: true;
    }
  | {
      valid: false;
      message: string;
    };

export function validateEmenta(
  form: EmentaFormData,
  existing: Ementa[],
  editingId?: string,
  availableDisciplinas:
    Disciplina[] = disciplinasMock
): EmentaValidationResult {
  const disciplina =
    availableDisciplinas.find(
      (item) =>
        item.id ===
        form.disciplinaId
    );

  if (!form.disciplinaId) {
    return {
      valid: false,
      message:
        "Selecione uma disciplina.",
    };
  }

  if (!disciplina) {
    return {
      valid: false,
      message:
        "A disciplina selecionada não é válida.",
    };
  }

  const ementa =
    form.ementa.trim();

  if (!ementa) {
    return {
      valid: false,
      message:
        "Informe a ementa da disciplina.",
    };
  }

  if (ementa.length < 30) {
    return {
      valid: false,
      message:
        "A ementa deve possuir pelo menos 30 caracteres.",
    };
  }

  if (ementa.length > 2000) {
    return {
      valid: false,
      message:
        "A ementa deve possuir no máximo 2.000 caracteres.",
    };
  }

  const conteudo =
    form.conteudoProgramatico.trim();

  if (!conteudo) {
    return {
      valid: false,
      message:
        "Informe o conteúdo programático.",
    };
  }

  if (conteudo.length < 30) {
    return {
      valid: false,
      message:
        "O conteúdo programático deve possuir pelo menos 30 caracteres.",
    };
  }

  if (conteudo.length > 4000) {
    return {
      valid: false,
      message:
        "O conteúdo programático deve possuir no máximo 4.000 caracteres.",
    };
  }

  const duplicate =
    existing.some(
      (item) =>
        item.disciplinaId ===
          form.disciplinaId &&
        item.id !== editingId
    );

  if (duplicate) {
    return {
      valid: false,
      message:
        "Já existe uma ementa cadastrada para esta disciplina.",
    };
  }

  return {
    valid: true,
  };
}

export function createEmenta(
  form: EmentaFormData
): Ementa {
  return {
    id:
      "EM-" +
      Date.now().toString(36),
    disciplinaId:
      form.disciplinaId,
    ementa:
      form.ementa.trim(),
    conteudoProgramatico:
      form.conteudoProgramatico.trim(),
  };
}
