"use client";

import Link from "next/link";

import { subscribeAcademicDataChanged } from "@/lib/academico/state-events";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  academicDays,
  buildAcademicCalendarEvents,
  loadAcademicTurmas,
} from "@/lib/academico/calendar";

import { turmasMock } from "@/lib/turmas/mock-data";

import type {
  Turma,
} from "@/lib/turmas/types";

export function AcademicCalendar() {
  const [turmas, setTurmas] =
    useState<Turma[]>(
      turmasMock
    );

  const [periodo, setPeriodo] =
    useState("");

  const [turmaId, setTurmaId] =
    useState("");

  const [
    disciplinaId,
    setDisciplinaId,
  ] = useState("");

  useEffect(() => {
    function refreshData() {
      setTurmas(loadAcademicTurmas());
    }

    refreshData();

    return subscribeAcademicDataChanged(
      refreshData
    );
  }, []);

  const eventos =
    useMemo(
      () =>
        buildAcademicCalendarEvents(
          turmas
        ),
      [turmas]
    );

  const periodos =
    useMemo(
      () =>
        Array.from(
          new Set(
            turmas.map(
              (turma) =>
                turma.anoLetivo
            )
          )
        ).sort(
          (a, b) =>
            b - a
        ),
      [turmas]
    );

  const turmasDisponiveis =
    useMemo(
      () =>
        turmas
          .filter(
            (turma) =>
              !periodo ||
              String(
                turma.anoLetivo
              ) === periodo
          )
          .sort((a, b) =>
            a.nome.localeCompare(
              b.nome
            )
          ),
      [
        periodo,
        turmas,
      ]
    );

  const eventosBaseDisciplina =
    useMemo(
      () =>
        eventos.filter(
          (evento) =>
            (!periodo ||
              String(
                evento.anoLetivo
              ) ===
                periodo) &&
            (!turmaId ||
              evento.turmaId ===
                turmaId)
        ),
      [
        eventos,
        periodo,
        turmaId,
      ]
    );

  const disciplinasDisponiveis =
    useMemo(() => {
      const ids =
        new Set<string>();

      for (
        const evento of
        eventosBaseDisciplina
      ) {
        if (
          evento.disciplinaId
        ) {
          ids.add(
            evento.disciplinaId
          );
        }
      }

      return Array.from(ids)
        .map((id) => ({
          id,
          nome:
            eventosBaseDisciplina.find(
              (evento) =>
                evento.disciplinaId ===
                id
            )?.disciplinaNome ??
            id,
        }))
        .sort((a, b) =>
          a.nome.localeCompare(
            b.nome
          )
        );
    }, [
      eventosBaseDisciplina,
    ]);

  const eventosFiltrados =
    useMemo(
      () =>
        eventos.filter(
          (evento) =>
            (!periodo ||
              String(
                evento.anoLetivo
              ) ===
                periodo) &&
            (!turmaId ||
              evento.turmaId ===
                turmaId) &&
            (!disciplinaId ||
              evento.disciplinaId ===
                disciplinaId)
        ),
      [
        disciplinaId,
        eventos,
        periodo,
        turmaId,
      ]
    );

  const totalTurmas =
    useMemo(
      () =>
        new Set(
          eventosFiltrados.map(
            (evento) =>
              evento.turmaId
          )
        ).size,
      [eventosFiltrados]
    );

  const totalDisciplinas =
    useMemo(
      () =>
        new Set(
          eventosFiltrados
            .map(
              (evento) =>
                evento.disciplinaId
            )
            .filter(Boolean)
        ).size,
      [eventosFiltrados]
    );

  const conflitosCalendario =
    useMemo(() => {
      const unique =
        new Map(
          eventos
            .flatMap(
              (evento) =>
                evento.conflicts
            )
            .map(
              (conflict) => [
                conflict.id,
                conflict,
              ]
            )
        );

      return Array.from(
        unique.values()
      );
    }, [eventos]);

  const hasFilters =
    Boolean(
      periodo ||
        turmaId ||
        disciplinaId
    );

  function clearFilters() {
    setPeriodo("");
    setTurmaId("");
    setDisciplinaId("");
  }

  return (
    <div className="academic-calendar-stack">
      <section
        className={
          "academic-calendar-conflicts " +
          (
            conflitosCalendario.length
              ? "has-conflicts"
              : "no-conflicts"
          )
        }
      >
        <div>
          <span className="turmas-kicker">
            VALIDAÃ‡ÃƒO DE CONFLITOS
          </span>

          <h2>
            {conflitosCalendario.length
              ? `${conflitosCalendario.length} conflito(s) identificado(s)`
              : "Nenhum conflito identificado"}
          </h2>

          <p>
            VerificaÃ§Ã£o reutilizÃ¡vel de turma,
            sala e professor antes de alteraÃ§Ãµes
            no calendÃ¡rio.
          </p>
        </div>

        {conflitosCalendario.length > 0 && (
          <div className="academic-calendar-conflict-list">
            {conflitosCalendario
              .slice(0, 5)
              .map(
                (conflict) => (
                  <article
                    key={
                      conflict.id
                    }
                  >
                    <strong>
                      {
                        conflict.type
                      }
                    </strong>

                    <span>
                      {
                        conflict.message
                      }
                    </span>
                  </article>
                )
              )}

            {conflitosCalendario.length > 5 && (
              <small>
                +
                {conflitosCalendario.length - 5}
                {" "}
                conflito(s) adicional(is).
              </small>
            )}
          </div>
        )}
      </section>

      <section className="academic-calendar-summary">
        <article>
          <span>
            Aulas exibidas
          </span>
          <strong>
            {
              eventosFiltrados.length
            }
          </strong>
        </article>

        <article>
          <span>
            Turmas
          </span>
          <strong>
            {totalTurmas}
          </strong>
        </article>

        <article>
          <span>
            Disciplinas
          </span>
          <strong>
            {
              totalDisciplinas
            }
          </strong>
        </article>
      </section>

      <section className="academic-calendar-filters">
        <div className="academic-calendar-filters-heading">
          <div>
            <span className="turmas-kicker">
              FILTROS
            </span>

            <h2>
              CalendÃ¡rio acadÃªmico
            </h2>

            <p>
              Consulte a grade
              administrativa por
              perÃ­odo, turma e
              disciplina.
            </p>
          </div>

          <button
            type="button"
            className="academic-calendar-clear"
            onClick={
              clearFilters
            }
            disabled={
              !hasFilters
            }
          >
            Limpar filtros
          </button>
        </div>

        <div className="academic-calendar-filter-grid">
          <label>
            PerÃ­odo letivo
            <select
              value={
                periodo
              }
              onChange={(
                event
              ) => {
                setPeriodo(
                  event.target
                    .value
                );

                setTurmaId("");
                setDisciplinaId(
                  ""
                );
              }}
            >
              <option value="">
                Todos
              </option>

              {periodos.map(
                (ano) => (
                  <option
                    key={ano}
                    value={
                      ano
                    }
                  >
                    {ano}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Turma
            <select
              value={
                turmaId
              }
              onChange={(
                event
              ) => {
                setTurmaId(
                  event.target
                    .value
                );

                setDisciplinaId(
                  ""
                );
              }}
            >
              <option value="">
                Todas
              </option>

              {turmasDisponiveis.map(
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
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Disciplina
            <select
              value={
                disciplinaId
              }
              onChange={(
                event
              ) =>
                setDisciplinaId(
                  event.target
                    .value
                )
              }
            >
              <option value="">
                Todas
              </option>

              {disciplinasDisponiveis.map(
                (
                  disciplina
                ) => (
                  <option
                    key={
                      disciplina.id
                    }
                    value={
                      disciplina.id
                    }
                  >
                    {
                      disciplina.nome
                    }
                  </option>
                )
              )}
            </select>
          </label>
        </div>
      </section>

      <section className="academic-calendar-panel">
        <header className="academic-calendar-panel-header">
          <div>
            <span className="turmas-kicker">
              VISÃƒO SEMANAL
            </span>

            <h2>
              ProgramaÃ§Ã£o acadÃªmica
            </h2>
          </div>

          <span className="academic-calendar-result-count">
            {
              eventosFiltrados.length
            }{" "}
            aula
            {eventosFiltrados.length !==
            1
              ? "s"
              : ""}
          </span>
        </header>

        {eventosFiltrados.length >
        0 ? (
          <div className="academic-calendar-scroll">
            <div className="academic-calendar-week">
              {academicDays.map(
                (dia) => {
                  const aulas =
                    eventosFiltrados.filter(
                      (
                        evento
                      ) =>
                        evento.diaSemana ===
                        dia
                    );

                  return (
                    <div
                      key={dia}
                      className="academic-calendar-day"
                    >
                      <header>
                        <strong>
                          {dia}
                        </strong>
                        <span>
                          {
                            aulas.length
                          }{" "}
                          aula
                          {aulas.length !==
                          1
                            ? "s"
                            : ""}
                        </span>
                      </header>

                      <div className="academic-calendar-day-body">
                        {aulas.length ===
                        0 ? (
                          <div className="academic-calendar-day-empty">
                            Sem aulas
                          </div>
                        ) : (
                          aulas.map(
                            (
                              aula
                            ) => (
                              <article
                                key={
                                  aula.id
                                }
                                className="academic-calendar-event"
                              >
                                <time>
                                  {
                                    aula.inicio
                                  }
                                  {" â€“ "}
                                  {
                                    aula.fim
                                  }
                                </time>

                                <strong>
                                  {
                                    aula.disciplinaNome
                                  }
                                </strong>

                                <span>
                                  {
                                    aula.turmaNome
                                  }
                                </span>

                                <p>
                                  {
                                    aula.professorNome
                                  }
                                </p>

                                <small>
                                  Sala{" "}
                                  {
                                    aula.sala
                                  }
                                  {" Â· "}
                                  {
                                    aula.turno
                                  }
                                </small>

                                <small>
                                  {
                                    aula.unidade
                                  }
                                </small>
                              </article>
                            )
                          )
                        )}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        ) : (
          <div className="academic-calendar-empty">
            <strong>
              Nenhuma aula
              encontrada.
            </strong>

            <p>
              {hasFilters
                ? "NÃ£o existem aulas para a combinaÃ§Ã£o de filtros selecionada."
                : "Ainda nÃ£o existem horÃ¡rios cadastrados para exibiÃ§Ã£o no calendÃ¡rio administrativo."}
            </p>

            <Link
              href="/gestor/academico/turmas"
              className="turmas-button secondary"
            >
              Gerenciar turmas e
              horÃ¡rios
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

