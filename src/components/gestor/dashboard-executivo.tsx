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

import { getOcupacaoPercentual } from "@/lib/turmas/types";

import type {
  Turma,
} from "@/lib/turmas/types";

import {
  demoStudents,
  loadAssessments,
  loadAttendanceSessions,
} from "@/lib/academico/records";

import {
  ATTENDANCE_ALERT_THRESHOLD,
  getStudentAcademicConditions,
} from "@/lib/academico/conditions";

import {
  subscribeAcademicDataChanged,
} from "@/lib/academico/state-events";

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
            {card.trendSymbol}
          </strong>

          {card.trendLabel}
        </span>
      </div>

      <strong className="dashboard-trend-value">
        {card.value}
      </strong>

      <p>
        {card.supportingText}
      </p>
    </article>
  );
}

type AlertDistribution = {
  alerts: number;
  withoutAlerts: number;
  insufficient: number;
  total: number;
};

function AlertChart({
  title,
  description,
  distribution,
}: {
  title: string;
  description: string;
  distribution: AlertDistribution;
}) {
  const {
    alerts,
    withoutAlerts,
    insufficient,
    total,
  } = distribution;

  if (total === 0) {
    return (
      <article className="dashboard-alert-chart">
        <h3>{title}</h3>

        <p>{description}</p>

        <div className="dashboard-alert-empty">
          Nenhum aluno encontrado
          para os filtros selecionados.
        </div>
      </article>
    );
  }

  const segments = [
    {
      label: "Com alerta",
      value: alerts,
      className: "alert",
    },
    {
      label: "Sem alerta",
      value: withoutAlerts,
      className: "safe",
    },
    {
      label: "Dados insuficientes",
      value: insufficient,
      className: "insufficient",
    },
  ];

  return (
    <article className="dashboard-alert-chart">
      <h3>{title}</h3>

      <p>{description}</p>

      <div
        className="dashboard-alert-bar"
        role="img"
        aria-label={`${title}: ${alerts} alunos com alerta, ${withoutAlerts} sem alerta e ${insufficient} com dados insuficientes, de um total de ${total} alunos.`}
      >
        {segments.map(
          (segment) =>
            segment.value > 0 && (
              <span
                key={segment.className}
                className={
                  `dashboard-alert-segment ${segment.className}`
                }
                style={{
                  width: `${
                    (segment.value / total) *
                    100
                  }%`,
                }}
              />
            )
        )}
      </div>

      <div className="dashboard-alert-legend">
        {segments.map(
          (segment) => (
            <div
              key={segment.className}
              className="dashboard-alert-legend-item"
            >
              <span
                className={
                  `dashboard-alert-dot ${segment.className}`
                }
              />

              <span>
                {segment.label}
              </span>

              <strong>
                {segment.value}
              </strong>
            </div>
          )
        )}
      </div>

      <span className="dashboard-alert-total">
        Total de alunos: {total}
      </span>
    </article>
  );
}

export function DashboardExecutivo() {
  const [showCharts, setShowCharts] = useState(false);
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

  const [attendanceSessions, setAttendanceSessions] =
    useState<ReturnType<typeof loadAttendanceSessions>>(
      []
    );

  const [assessments, setAssessments] =
    useState<ReturnType<typeof loadAssessments>>(
      []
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

  useEffect(() => {
    function refreshAcademicData() {
      setAttendanceSessions(
        loadAttendanceSessions()
      );

      setAssessments(
        loadAssessments()
      );
    }

    refreshAcademicData();

    return subscribeAcademicDataChanged(
      refreshAcademicData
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

  const chartData = useMemo(
    () =>
      filteredTurmas
        .map((turma) => ({
          ...turma,
          ocupacao: getOcupacaoPercentual(turma),
        }))
        .sort(
          (a, b) =>
            b.ocupacao - a.ocupacao
        ),
    [filteredTurmas]
  );

  const filteredStudents =
    useMemo(() => {
      const classIds = new Set(
        filteredTurmas.map(
          (turma) => turma.id
        )
      );

      return demoStudents.filter(
        (student) =>
          classIds.has(student.classId)
      );
    }, [filteredTurmas]);

  const academicConditions =
    useMemo(
      () =>
        getStudentAcademicConditions(
          filteredStudents,
          attendanceSessions,
          assessments
        ),
      [
        filteredStudents,
        attendanceSessions,
        assessments,
      ]
    );

  const alertDistributions =
    useMemo(() => {
      const attendance: AlertDistribution = {
        alerts: 0,
        withoutAlerts: 0,
        insufficient: 0,
        total: academicConditions.length,
      };

      const performance: AlertDistribution = {
        alerts: 0,
        withoutAlerts: 0,
        insufficient: 0,
        total: academicConditions.length,
      };

      academicConditions.forEach(
        (condition) => {
          if (!condition.attendance) {
            attendance.insufficient++;
          } else if (
            condition.attendance.percentage <
            ATTENDANCE_ALERT_THRESHOLD
          ) {
            attendance.alerts++;
          } else {
            attendance.withoutAlerts++;
          }

          if (!condition.performance) {
            performance.insufficient++;
          } else if (
            condition.performance.dropped
          ) {
            performance.alerts++;
          } else {
            performance.withoutAlerts++;
          }
        }
      );

      return {
        attendance,
        performance,
      };
    }, [academicConditions]);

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
              {filteredTurmas.length}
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
              value={filters.escola}
              onChange={(event) =>
                setEscola(
                  event.target.value
                )
              }
            >
              <option value="">
                Todas as escolas
              </option>

              {options.escolas.map(
                (escola) => (
                  <option
                    key={escola}
                    value={escola}
                  >
                    {escola}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Turma
            <select
              value={filters.turmaId}
              onChange={(event) =>
                setTurma(
                  event.target.value
                )
              }
            >
              <option value="">
                Todas as turmas
              </option>

              {options.turmasDisponiveis.map(
                (turma) => (
                  <option
                    key={turma.id}
                    value={turma.id}
                  >
                    {turma.nome}
                    {" · "}
                    {turma.turno}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Período letivo
            <select
              value={filters.periodo}
              onChange={(event) =>
                setPeriodo(
                  event.target.value
                )
              }
            >
              <option value="">
                Todos os períodos
              </option>

              {options.periodos.map(
                (periodo) => (
                  <option
                    key={periodo}
                    value={periodo}
                  >
                    {periodo}
                  </option>
                )
              )}
            </select>
          </label>

          <button
            type="button"
            className="dashboard-clear-filters"
            disabled={!hasFilters}
            onClick={clearFilters}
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
        <div className="dashboard-chart-toggle">
          <button
            type="button"
            className="dashboard-clear-filters"
            aria-pressed={showCharts}
            aria-controls="dashboard-occupancy-chart"
            onClick={() =>
              setShowCharts((current) => !current)
            }
          >
            {showCharts
              ? "Ocultar gráficos"
              : "Exibir gráficos"}
          </button>
        </div>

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
              onClick={clearFilters}
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="dashboard-trend-grid">
            {cards.map(
              (card) => (
                <TrendCard
                  key={card.id}
                  card={card}
                />
              )
            )}
          </div>
        )}

        {showCharts && (
          <div
            id="dashboard-occupancy-chart"
            className="dashboard-occupancy-chart"
          >
            <div className="dashboard-chart-heading">
              <h3>Ocupação por turma</h3>

              <p>
                Percentual de vagas ocupadas
                em cada turma do recorte.
              </p>
            </div>

            {chartData.length === 0 ? (
              <div className="dashboard-empty-state">
                <strong>
                  Não há turmas para exibir
                </strong>

                <p>
                  Ajuste os filtros para visualizar
                  o gráfico de ocupação.
                </p>
              </div>
            ) : (
              <div className="dashboard-chart-list">
                {chartData.map((turma) => (
                  <div
                    className="dashboard-chart-item"
                    key={turma.id}
                  >
                    <div className="dashboard-chart-item-heading">
                      <div>
                        <strong>{turma.nome}</strong>
                        <span>{turma.unidade}</span>
                      </div>

                      <strong>
                        {turma.ocupacao}%
                      </strong>
                    </div>

                    <div
                      className="dashboard-chart-track"
                      role="progressbar"
                      aria-label={`Ocupação da turma ${turma.nome}`}
                      aria-valuenow={turma.ocupacao}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="dashboard-chart-bar"
                        style={{
                          width: `${turma.ocupacao}%`,
                        }}
                      />
                    </div>

                    <span className="dashboard-chart-detail">
                      {turma.matriculados} de{" "}
                      {turma.limiteVagas} vagas ocupadas
                    </span>
                  </div>
                ))}
              </div>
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

      <section className="dashboard-alerts-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="turmas-kicker">
              MONITORAMENTO ACADÊMICO
            </span>

            <h2>
              Condições de alerta da unidade
            </h2>

            <p>
              Distribuição dos alunos conforme
              os registros de frequência
              e desempenho no recorte selecionado.
            </p>
          </div>

          <span className="dashboard-data-tag">
            Dados acadêmicos
          </span>
        </div>

        {filters.escola ? (
          <p className="dashboard-alert-unit">
            Unidade selecionada:{" "}
            <strong>{filters.escola}</strong>
          </p>
        ) : (
          <p className="dashboard-alert-unit">
            Exibindo as unidades presentes
            no recorte atual.
          </p>
        )}

        <div className="dashboard-alert-grid">
          <AlertChart
            title="Frequência"
            description={`Alunos com frequência inferior a ${ATTENDANCE_ALERT_THRESHOLD}% são classificados com alerta.`}
            distribution={
              alertDistributions.attendance
            }
          />

          <AlertChart
            title="Desempenho"
            description="Identifica alunos com queda de nota entre duas avaliações da mesma disciplina."
            distribution={
              alertDistributions.performance
            }
          />
        </div>

        <div className="dashboard-alert-note">
          <strong>
            Sobre os indicadores:
          </strong>

          <span>
            Dados insuficientes não significam
            ausência de alertas. Eles indicam
            que ainda não existem registros
            suficientes para avaliar aquela condição.
          </span>
        </div>
      </section>
    </div>
  );
}
