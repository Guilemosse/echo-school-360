import {
  getOcupacaoPercentual,
} from "@/lib/turmas/types";

import type {
  Turma,
} from "@/lib/turmas/types";

export type DashboardFilters = {
  escola: string;
  turmaId: string;
  periodo: string;
};

export type TrendTone =
  | "positive"
  | "attention"
  | "neutral";

export type DashboardTrendCard = {
  id: string;
  label: string;
  value: string;
  supportingText: string;
  trendLabel: string;
  trendTone: TrendTone;
  trendSymbol: string;
};

export const emptyDashboardFilters:
  DashboardFilters = {
  escola: "",
  turmaId: "",
  periodo: "",
};

export function filterDashboardTurmas(
  turmas: Turma[],
  filters: DashboardFilters
) {
  return turmas.filter(
    (turma) => {
      if (
        filters.escola &&
        turma.unidade !==
          filters.escola
      ) {
        return false;
      }

      if (
        filters.turmaId &&
        turma.id !==
          filters.turmaId
      ) {
        return false;
      }

      if (
        filters.periodo &&
        String(
          turma.anoLetivo
        ) !== filters.periodo
      ) {
        return false;
      }

      return true;
    }
  );
}

export function getDashboardFilterOptions(
  turmas: Turma[],
  filters: DashboardFilters
) {
  const escolas =
    Array.from(
      new Set(
        turmas.map(
          (turma) =>
            turma.unidade
        )
      )
    ).sort();

  const periodos =
    Array.from(
      new Set(
        turmas.map(
          (turma) =>
            String(
              turma.anoLetivo
            )
        )
      )
    ).sort(
      (a, b) =>
        Number(b) -
        Number(a)
    );

  const turmasDisponiveis =
    turmas
      .filter(
        (turma) =>
          (!filters.escola ||
            turma.unidade ===
              filters.escola) &&
          (!filters.periodo ||
            String(
              turma.anoLetivo
            ) ===
              filters.periodo)
      )
      .sort(
        (a, b) =>
          a.nome.localeCompare(
            b.nome,
            "pt-BR"
          )
      );

  return {
    escolas,
    periodos,
    turmasDisponiveis,
  };
}

function formatNumber(
  value: number
) {
  return new Intl.NumberFormat(
    "pt-BR"
  ).format(value);
}

export function buildDashboardCards(
  turmas: Turma[]
): DashboardTrendCard[] {
  const escolas =
    new Set(
      turmas.map(
        (turma) =>
          turma.unidade
      )
    ).size;

  const matriculados =
    turmas.reduce(
      (total, turma) =>
        total +
        turma.matriculados,
      0
    );

  const capacidade =
    turmas.reduce(
      (total, turma) =>
        total +
        turma.limiteVagas,
      0
    );

  const vagas =
    Math.max(
      capacidade -
        matriculados,
      0
    );

  const ocupacao =
    capacidade > 0
      ? Math.round(
          (matriculados /
            capacidade) *
            100
        )
      : 0;

  const ativas =
    turmas.filter(
      (turma) =>
        turma.status ===
        "Ativa"
    ).length;

  const taxaAtivas =
    turmas.length > 0
      ? Math.round(
          (ativas /
            turmas.length) *
            100
        )
      : 0;

  const ocupacaoTone:
    TrendTone =
      ocupacao >= 90
        ? "attention"
        : ocupacao >= 75
          ? "positive"
          : "neutral";

  const ocupacaoSymbol =
    ocupacao >= 90
      ? "↑"
      : ocupacao >= 75
        ? "→"
        : "↓";

  return [
    {
      id: "escolas",
      label:
        "Escolas no recorte",
      value:
        formatNumber(escolas),
      supportingText:
        turmas.length === 0
          ? "Nenhuma unidade encontrada"
          : `${formatNumber(
              turmas.length
            )} turma${
              turmas.length !==
              1
                ? "s"
                : ""
            } no recorte`,
      trendLabel:
        "Escopo filtrado",
      trendTone:
        "neutral",
      trendSymbol: "◎",
    },
    {
      id: "matriculas",
      label:
        "Matrículas no recorte",
      value:
        formatNumber(
          matriculados
        ),
      supportingText:
        capacidade > 0
          ? `Capacidade de ${formatNumber(
              capacidade
            )} vagas`
          : "Sem capacidade cadastrada",
      trendLabel:
        `${ocupacao}% de ocupação`,
      trendTone:
        ocupacaoTone,
      trendSymbol:
        ocupacaoSymbol,
    },
    {
      id: "ocupacao",
      label:
        "Ocupação média",
      value:
        `${ocupacao}%`,
      supportingText:
        "Relação entre matrículas e capacidade",
      trendLabel:
        ocupacao >= 90
          ? "Atenção à capacidade"
          : ocupacao >= 75
            ? "Faixa adequada"
            : "Capacidade disponível",
      trendTone:
        ocupacaoTone,
      trendSymbol:
        ocupacaoSymbol,
    },
    {
      id: "vagas",
      label:
        "Vagas disponíveis",
      value:
        formatNumber(vagas),
      supportingText:
        `${formatNumber(
          ativas
        )} turma${
          ativas !== 1
            ? "s"
            : ""
        } ativa${
          ativas !== 1
            ? "s"
            : ""
        }`,
      trendLabel:
        `${taxaAtivas}% das turmas ativas`,
      trendTone:
        taxaAtivas === 100
          ? "positive"
          : "attention",
      trendSymbol:
        taxaAtivas === 100
          ? "↑"
          : "!",
    },
  ];
}

export function getAverageOccupancy(
  turmas: Turma[]
) {
  if (
    turmas.length === 0
  ) {
    return 0;
  }

  const total =
    turmas.reduce(
      (sum, turma) =>
        sum +
        getOcupacaoPercentual(
          turma
        ),
      0
    );

  return Math.round(
    total /
      turmas.length
  );
}
