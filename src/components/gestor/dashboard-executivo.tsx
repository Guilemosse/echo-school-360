"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  buildDashboardCards,
  emptyDashboardFilters,
  filterDashboardTurmas,
  getDashboardFilterOptions,
} from "@/lib/dashboard/dashboard-data";

import type {
  DashboardFilters,
  DashboardTrendCard,
} from "@/lib/dashboard/dashboard-data";

import {
  turmasMock,
} from "@/lib/turmas/mock-data";

import type {
  Turma,
} from "@/lib/turmas/types";

const TURMAS_STORAGE_KEY =
  "echo_school_turmas";

function loadTurmas(): Turma[] {
  if (
    typeof window ===
    "undefined"
  ) {
    return turmasMock;
  }

  const raw =
    window.localStorage.getItem(
      TURMAS_STORAGE_KEY
    );

  if (!raw) {
    return turmasMock;
  }

  try {
    const parsed =
      JSON.parse(raw);

    if (
      !Array.isArray(parsed)
    ) {
      return turmasMock;
    }

    return parsed.map(
      (turma) => ({
        ...turma,
        horarios:
          Array.isArray(
            turma.horarios
          )
            ? turma.horarios
            : [],
      })
    );
  } catch {
    return turmasMock;
  }
}

function TrendCard({
  card,
}: {
  card: DashboardTrendCard;
}) {
  return (
    <article className="dashboard-trend-card">
      <div className="dashboard-trend-card-top">
        <span>
          {card.label}
        </span>

        <span
          className={
            "dashboard-trend-badge " +
            card.trendTone
          }
        >
          <strong>
            {
              card.trendSymbol
            }
          </strong>

          {
            card.trendLabel
          }
        </span>
      </div>

      <strong className="dashboard-trend-value">
        {card.value}
      </strong>

      <p>
        {
          card.supportingText
        }
      </p>
    </article>
  );
}

export function DashboardExecutivo() {
  const [turmas, setTurmas] =
    useState<Turma[]>(
      turmasMock
    );

  const [
    filters,
    setFilters,
  ] =
    useState<DashboardFilters>(
      emptyDashboardFilters
    );

  useEffect(() => {
    const timer =
      window.setTimeout(
        () => {
          setTurmas(
            loadTurmas()
          );
        },
        0
      );

    return () =>
      window.clearTimeout(
        timer
      );
  }, []);

  const options =
    useMemo(
      () =>
        getDashboardFilterOptions(
          turmas,
          filters
        ),
      [turmas, filters]
    );

  const filteredTurmas =
    useMemo(
      () =>
        filterDashboardTurmas(
          turmas,
          filters
        ),
      [turmas, filters]
    );

  const cards =
    useMemo(
      () =>
        buildDashboardCards(
          filteredTurmas
        ),
      [filteredTurmas]
    );

  const hasFilters =
    Boolean(
      filters.escola ||
        filters.turmaId ||
        filters.periodo
    );

  function setEscola(
    value: string
  ) {
    setFilters(
      (current) => ({
        ...current,
        escola: value,
        turmaId: "",
      })
    );
  }

  function setPeriodo(
    value: string
  ) {
    setFilters(
      (current) => ({
        ...current,
        periodo: value,
        turmaId: "",
      })
    );
  }

  function setTurma(
    value: string
  ) {
    setFilters(
      (current) => ({
        ...current,
        turmaId: value,
      })
    );
  }

  function clearFilters() {
    setFilters(
      emptyDashboardFilters
    );
  }

  return (
    <div className="dashboard-executive-stack">
      <section className="dashboard-filter-panel">
        <div className="dashboard-filter-heading">
          <div>
            <span className="turmas-kicker">
              RECORTE EXECUTIVO
            </span>

            <h2>
              Filtros do dashboard
            </h2>

            <p>
              Refine a visão por
              escola, turma e período
              letivo.
            </p>
          </div>

          <div className="dashboard-filter-context">
            <strong>
              {
                filteredTurmas.length
              }
            </strong>

            <span>
              turma
              {filteredTurmas.length !==
              1
                ? "s"
                : ""}{" "}
              no recorte
            </span>
          </div>
        </div>

        <div className="dashboard-filter-grid">
          <label>
            Escola
            <select
              value={
                filters.escola
              }
              onChange={(
                event
              ) =>
                setEscola(
                  event.target
                    .value
                )
              }
            >
              <option value="">
                Todas as escolas
              </option>

              {options.escolas.map(
                (escola) => (
                  <option
                    key={
                      escola
                    }
                    value={
                      escola
                    }
                  >
                    {
                      escola
                    }
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Turma
            <select
              value={
                filters.turmaId
              }
              onChange={(
                event
              ) =>
                setTurma(
                  event.target
                    .value
                )
              }
            >
              <option value="">
                Todas as turmas
              </option>

              {options.turmasDisponiveis.map(
                (turma) => (
                  <option
                    key={
                      turma.id
                    }
                    value={
                      turma.id
                    }
                  >
                    {
                      turma.nome
                    }
                    {" · "}
                    {
                      turma.turno
                    }
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Período letivo
            <select
              value={
                filters.periodo
              }
              onChange={(
                event
              ) =>
                setPeriodo(
                  event.target
                    .value
                )
              }
            >
              <option value="">
                Todos os períodos
              </option>

              {options.periodos.map(
                (periodo) => (
                  <option
                    key={
                      periodo
                    }
                    value={
                      periodo
                    }
                  >
                    {
                      periodo
                    }
                  </option>
                )
              )}
            </select>
          </label>

          <button
            type="button"
            className="dashboard-clear-filters"
            disabled={
              !hasFilters
            }
            onClick={
              clearFilters
            }
          >
            Limpar filtros
          </button>
        </div>

        {hasFilters && (
          <div className="dashboard-active-filter">
            <span>
              Visão filtrada
            </span>

            <strong>
              {filters.escola ||
                "Todas as escolas"}
              {" · "}
              {filters.turmaId
                ? turmas.find(
                    (turma) =>
                      turma.id ===
                      filters.turmaId
                  )?.nome ??
                  filters.turmaId
                : "Todas as turmas"}
              {" · "}
              {filters.periodo ||
                "Todos os períodos"}
            </strong>
          </div>
        )}
      </section>

      <section className="dashboard-trend-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="turmas-kicker">
              CARDS E TENDÊNCIAS
            </span>

            <h2>
              Visão do recorte
            </h2>

            <p>
              Indicadores derivados
              das turmas disponíveis
              no ambiente demonstrativo.
            </p>
          </div>

          <span className="dashboard-data-tag">
            Dados mockados
          </span>
        </div>

        {filteredTurmas.length ===
        0 ? (
          <div className="dashboard-empty-state">
            <strong>
              Nenhum dado encontrado
            </strong>

            <p>
              Ajuste ou limpe os
              filtros para visualizar
              os indicadores.
            </p>

            <button
              type="button"
              className="dashboard-clear-filters"
              onClick={
                clearFilters
              }
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="dashboard-trend-grid">
            {cards.map(
              (card) => (
                <TrendCard
                  key={
                    card.id
                  }
                  card={card}
                />
              )
            )}
          </div>
        )}

        <div className="dashboard-legend">
          <span>
            <i className="positive" />
            Situação adequada
          </span>

          <span>
            <i className="attention" />
            Ponto de atenção
          </span>

          <span>
            <i className="neutral" />
            Informação do recorte
          </span>
        </div>
      </section>
    </div>
  );
}
