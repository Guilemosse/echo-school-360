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
