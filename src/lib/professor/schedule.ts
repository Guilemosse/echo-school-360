import { notifyAcademicDataChanged } from "@/lib/academico/state-events";
import type {
  DiaSemana,
  HorarioTurma,
  Turma,
} from "@/lib/turmas/types";

import {
  getDisciplinaNome,
  getProfessorNome,
} from "@/lib/academico/mock-data";
import { writeSharedStorage } from "@/lib/shared-state";
import { findHorarioConflict } from "@/lib/turmas/conflicts";

export const PROFESSOR_MOCK_ID =
  "PROF-001";

export const PROFESSOR_MOCK_NAME =
  "Carlos Almeida";

export type TipoAjusteAula =
  | "Reposição"
  | "Antecipação";

export type StatusAjusteAula =
  | "Pendente"
  | "Aprovada"
  | "Rejeitada";

export type AjusteAula = {
  id: string;

  tipo: TipoAjusteAula;

  status: StatusAjusteAula;

  professorId: string;

  turmaId: string;

  disciplinaId: string;

  data: string;

  inicio: string;

  fim: string;

  sala?: string;

  observacao?: string;
};

export type ProfessorAula = {
  id: string;

  source:
    | "GRADE"
    | "REPOSICAO"
    | "ANTECIPACAO";

  turmaId: string;

  turmaNome: string;

  unidade: string;

  sala: string;

  disciplinaId?: string;

  disciplinaNome: string;

  professorId?: string;

  professorNome: string;

  data: string;

  diaSemana: DiaSemana;

  inicio: string;

  fim: string;

  ajusteId?: string;
};

export const AJUSTES_STORAGE_KEY =
  "echo_school_ajustes_aulas";

const diaIndex: Record<
  DiaSemana,
  number
> = {
  "Segunda-feira": 1,
  "Terça-feira": 2,
  "Quarta-feira": 3,
  "Quinta-feira": 4,
  "Sexta-feira": 5,
};

const indexDia: Record<
  number,
  DiaSemana
> = {
  1: "Segunda-feira",
  2: "Terça-feira",
  3: "Quarta-feira",
  4: "Quinta-feira",
  5: "Sexta-feira",
};

export const ajustesMock: AjusteAula[] = [
  {
    id: "AJUSTE-001",
    tipo: "Reposição",
    status: "Aprovada",
    professorId:
      PROFESSOR_MOCK_ID,
    turmaId: "TUR-001",
    disciplinaId:
      "DISC-MAT",
    data: "2026-09-30",
    inicio: "13:30",
    fim: "14:20",
    sala: "08",
    observacao:
      "Reposição aprovada pela coordenação.",
  },
  {
    id: "AJUSTE-002",
    tipo: "Antecipação",
    status: "Pendente",
    professorId:
      PROFESSOR_MOCK_ID,
    turmaId: "TUR-002",
    disciplinaId:
      "DISC-MAT",
    data: "2026-10-02",
    inicio: "10:00",
    fim: "10:50",
    sala: "05",
    observacao:
      "Solicitação aguardando análise.",
  },
];

export function isoDate(
  date: Date
) {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, "0");

  const day =
    String(
      date.getDate()
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getMonday(
  reference: Date
) {
  const date =
    new Date(reference);

  date.setHours(
    0,
    0,
    0,
    0
  );

  const weekday =
    date.getDay();

  const offset =
    weekday === 0
      ? -6
      : 1 - weekday;

  date.setDate(
    date.getDate() +
      offset
  );

  return date;
}

export function addDays(
  date: Date,
  amount: number
) {
  const result =
    new Date(date);

  result.setDate(
    result.getDate() +
      amount
  );

  return result;
}

export function formatDateBR(
  value: string
) {
  const [
    year,
    month,
    day,
  ] =
    value
      .split("-")
      .map(Number);

  return new Intl.DateTimeFormat(
    "pt-BR",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }
  ).format(
    new Date(
      year,
      month - 1,
      day
    )
  );
}

export function normalizeAjustes(
  value: unknown
): AjusteAula[] {
  if (
    !Array.isArray(value)
  ) {
    return [];
  }

  return value.filter(
    (
      item
    ): item is AjusteAula =>
      typeof item ===
        "object" &&
      item !== null &&
      "id" in item &&
      "status" in item
  );
}

export function loadAjustes():
  AjusteAula[] {
  if (
    typeof window ===
    "undefined"
  ) {
    return ajustesMock;
  }

  const raw =
    window.localStorage
      .getItem(
        AJUSTES_STORAGE_KEY
      );

  if (!raw) {
    saveAjustes(ajustesMock);

    return ajustesMock;
  }

  try {
    return normalizeAjustes(
      JSON.parse(raw)
    );
  } catch {
    return ajustesMock;
  }
}

function horarioToAula({
  turma,
  horario,
  date,
}: {
  turma: Turma;
  horario: HorarioTurma;
  date: Date;
}): ProfessorAula {
  return {
    id:
      `${turma.id}-${horario.id}-${isoDate(date)}`,

    source: "GRADE",

    turmaId:
      turma.id,

    turmaNome:
      turma.nome,

    unidade:
      turma.unidade,

    sala:
      turma.sala,

    disciplinaId:
      horario.disciplinaId,

    disciplinaNome:
      getDisciplinaNome(
        horario.disciplinaId
      ),

    professorId:
      horario.professorId,

    professorNome:
      getProfessorNome(
        horario.professorId
      ),

    data:
      isoDate(date),

    diaSemana:
      horario.diaSemana,

    inicio:
      horario.inicio,

    fim:
      horario.fim,
  };
}

export function buildProfessorWeek({
  turmas,
  ajustes,
  professorId,
  referenceDate,
}: {
  turmas: Turma[];
  ajustes: AjusteAula[];
  professorId: string;
  referenceDate: Date;
}) {
  const monday =
    getMonday(
      referenceDate
    );

  const sunday =
    addDays(
      monday,
      6
    );

  const firstDate =
    isoDate(monday);

  const lastDate =
    isoDate(sunday);

  const aulas:
    ProfessorAula[] = [];

  for (
    const turma of turmas
  ) {
    for (
      const horario of
        turma.horarios
    ) {
      if (
        horario.professorId !==
        professorId
      ) {
        continue;
      }

      const offset =
        diaIndex[
          horario.diaSemana
        ] - 1;

      const eventDate =
        addDays(
          monday,
          offset
        );

      aulas.push(
        horarioToAula({
          turma,
          horario,
          date: eventDate,
        })
      );
    }
  }

  for (
    const ajuste of ajustes
  ) {
    if (
      ajuste.professorId !==
        professorId ||
      ajuste.status !==
        "Aprovada" ||
      ajuste.data <
        firstDate ||
      ajuste.data >
        lastDate
    ) {
      continue;
    }

    const turma =
      turmas.find(
        (item) =>
          item.id ===
          ajuste.turmaId
      );

    if (!turma) {
      continue;
    }

    const [
      year,
      month,
      day,
    ] =
      ajuste.data
        .split("-")
        .map(Number);

    const date =
      new Date(
        year,
        month - 1,
        day
      );

    const weekday =
      date.getDay();

    if (
      weekday < 1 ||
      weekday > 5
    ) {
      continue;
    }

    aulas.push({
      id:
        `AJUSTE-${ajuste.id}`,

      source:
        ajuste.tipo ===
        "Reposição"
          ? "REPOSICAO"
          : "ANTECIPACAO",

      turmaId:
        turma.id,

      turmaNome:
        turma.nome,

      unidade:
        turma.unidade,

      sala:
        ajuste.sala ||
        turma.sala,

      disciplinaId:
        ajuste.disciplinaId,

      disciplinaNome:
        getDisciplinaNome(
          ajuste.disciplinaId
        ),

      professorId:
        ajuste.professorId,

      professorNome:
        getProfessorNome(
          ajuste.professorId
        ),

      data:
        ajuste.data,

      diaSemana:
        indexDia[
          weekday
        ],

      inicio:
        ajuste.inicio,

      fim:
        ajuste.fim,

      ajusteId:
        ajuste.id,
    });
  }

  return aulas.sort(
    (a, b) =>
      a.data.localeCompare(
        b.data
      ) ||
      a.inicio.localeCompare(
        b.inicio
      )
  );
}

export function getProfessorTurmas(
  turmas: Turma[],
  professorId: string
) {
  return turmas.filter(
    (turma) =>
      turma.horarios.some(
        (horario) =>
          horario.professorId ===
          professorId
      )
  );
}

export function findAjusteConflict({
  candidate,
  turma,
  turmas,
  ajustes,
  ignoreAjusteId,
}: {
  candidate: Pick<
    AjusteAula,
    "professorId" | "turmaId" | "data" | "inicio" | "fim" | "sala"
  >;
  turma: Turma;
  turmas: Turma[];
  ajustes: AjusteAula[];
  ignoreAjusteId?: string;
}): string | null {
  const [year, month, day] = candidate.data.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    Number.isNaN(date.getTime()) ||
    isoDate(date) !== candidate.data ||
    date.getDay() === 0 ||
    date.getDay() === 6
  ) {
    return "A aula deve ser marcada em uma data letiva válida, de segunda a sexta-feira.";
  }

  const recurringConflict = findHorarioConflict({
    turma,
    turmas,
    candidate: {
      diaSemana: indexDia[date.getDay()],
      inicio: candidate.inicio,
      fim: candidate.fim,
      professorId: candidate.professorId,
    },
  });

  if (recurringConflict) {
    return recurringConflict.message;
  }

  for (const other of ajustes) {
    if (
      other.id === ignoreAjusteId ||
      other.status === "Rejeitada" ||
      other.data !== candidate.data ||
      candidate.inicio >= other.fim ||
      candidate.fim <= other.inicio
    ) {
      continue;
    }

    const otherTurma = turmas.find(
      (item) => item.id === other.turmaId
    );
    const otherRoom = other.sala ?? otherTurma?.sala;
    const sameRoom = Boolean(
      otherTurma &&
      otherRoom &&
      otherTurma.unidade.trim().toLowerCase() ===
        turma.unidade.trim().toLowerCase() &&
      otherRoom.trim().toLowerCase() ===
        (candidate.sala ?? turma.sala).trim().toLowerCase()
    );

    if (
      other.turmaId === candidate.turmaId ||
      other.professorId === candidate.professorId ||
      sameRoom
    ) {
      return `A solicitação conflita com outra aula excepcional de ${otherTurma?.nome ?? other.turmaId} no mesmo horário.`;
    }
  }

  return null;
}


export function ensureProfessorDemoSchedule(
  turmas: Turma[]
): Turma[] {
  const alreadyLinked =
    turmas.some(
      (turma) =>
        turma.horarios.some(
          (horario) =>
            horario.professorId ===
            PROFESSOR_MOCK_ID
        )
    );

  if (alreadyLinked) {
    return turmas;
  }

  if (turmas.length === 0) {
    return turmas;
  }

  const first =
    turmas[0];

  const second =
    turmas[1] ??
    null;

  const firstHorario =
    {
      id:
        "DEMO-PROF-001-A",
      diaSemana:
        "Segunda-feira" as const,
      inicio:
        "08:00",
      fim:
        "08:50",
      disciplinaId:
        "DISC-MAT",
      professorId:
        PROFESSOR_MOCK_ID,
    };

  const secondHorario =
    {
      id:
        "DEMO-PROF-001-B",
      diaSemana:
        "Quarta-feira" as const,
      inicio:
        "09:00",
      fim:
        "09:50",
      disciplinaId:
        "DISC-MAT",
      professorId:
        PROFESSOR_MOCK_ID,
    };

  return turmas.map(
    (turma) => {
      if (
        turma.id ===
        first.id
      ) {
        return {
          ...turma,
          horarios: [
            ...turma.horarios,
            firstHorario,
          ],
        };
      }

      if (
        second &&
        turma.id ===
          second.id
      ) {
        return {
          ...turma,
          horarios: [
            ...turma.horarios,
            secondHorario,
          ],
        };
      }

      return turma;
    }
  );
}

export function saveAjustes(
  ajustes: AjusteAula[]
) {
  if (
    typeof window ===
    "undefined"
  ) {
    return;
  }

  writeSharedStorage(
    AJUSTES_STORAGE_KEY,
    JSON.stringify(ajustes)
  );

  notifyAcademicDataChanged();
}
