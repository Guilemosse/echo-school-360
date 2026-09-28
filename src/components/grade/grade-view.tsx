"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getDisciplinaNome,
  getProfessorNome,
} from "@/lib/academico/mock-data";

import { turmasMock } from "@/lib/turmas/mock-data";

import type {
  DiaSemana,
  Turma,
} from "@/lib/turmas/types";

const STORAGE_KEY =
  "echo_school_turmas";

const dias: DiaSemana[] = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
];

function loadTurmas(): Turma[] {
  if (
    typeof window ===
    "undefined"
  ) {
    return turmasMock;
  }

  const raw =
    window.localStorage.getItem(
      STORAGE_KEY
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

export function GradeView() {
  const [turmas, setTurmas] =
    useState<Turma[]>(
      turmasMock
    );

  const [unidade, setUnidade] =
    useState("");

  const [turmaId, setTurmaId] =
    useState("");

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

  const unidades =
    useMemo(
      () =>
        Array.from(
          new Set(
            turmas.map(
              (turma) =>
                turma.unidade
            )
          )
        ).sort(),
      [turmas]
    );

  const turmasFiltradas =
    useMemo(
      () =>
        turmas.filter(
          (turma) =>
            (!unidade ||
              turma.unidade ===
                unidade) &&
            (!turmaId ||
              turma.id ===
                turmaId)
        ),
      [
        turmaId,
        turmas,
        unidade,
      ]
    );

  const totalAulas =
    turmasFiltradas.reduce(
      (total, turma) =>
        total +
        turma.horarios.length,
      0
    );

  return (
    <div className="grade-page-stack">
      <section className="grade-summary">
        <article>
          <span>
            Turmas exibidas
          </span>

          <strong>
            {
              turmasFiltradas.length
            }
          </strong>
        </article>

        <article>
          <span>
            Aulas na grade
          </span>

          <strong>
            {totalAulas}
          </strong>
        </article>

        <article>
          <span>
            Unidades
          </span>

          <strong>
            {
              unidades.length
            }
          </strong>
        </article>
      </section>

      <section className="grade-filters">
        <div>
          <span className="turmas-kicker">
            FILTROS
          </span>

          <h2>
            Grade curricular
          </h2>
        </div>

        <label>
          Unidade
          <select
            value={unidade}
            onChange={(event) => {
              setUnidade(
                event.target.value
              );

              setTurmaId("");
            }}
          >
            <option value="">
              Todas
            </option>

            {unidades.map(
              (item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>
              )
            )}
          </select>
        </label>

        <label>
          Turma
          <select
            value={turmaId}
            onChange={(event) =>
              setTurmaId(
                event.target.value
              )
            }
          >
            <option value="">
              Todas
            </option>

            {turmas
              .filter(
                (turma) =>
                  !unidade ||
                  turma.unidade ===
                    unidade
              )
              .map(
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
      </section>

      {turmasFiltradas.map(
        (turma) => (
          <section
            key={turma.id}
            className="grade-turma"
          >
            <header className="grade-turma-header">
              <div>
                <span className="turmas-kicker">
                  {
                    turma.unidade
                  }
                </span>

                <h2>
                  {
                    turma.nome
                  }
                </h2>

                <p>
                  {
                    turma.anoSerie
                  }
                  {" · "}
                  {
                    turma.turno
                  }
                  {" · Sala "}
                  {
                    turma.sala
                  }
                </p>
              </div>

              <span className="grade-aulas-count">
                {
                  turma.horarios
                    .length
                }{" "}
                aulas
              </span>
            </header>

            <div className="grade-week">
              {dias.map(
                (dia) => {
                  const aulas =
                    turma.horarios
                      .filter(
                        (horario) =>
                          horario
                            .diaSemana ===
                          dia
                      )
                      .sort(
                        (a, b) =>
                          a.inicio.localeCompare(
                            b.inicio
                          )
                      );

                  return (
                    <div
                      key={dia}
                      className="grade-day"
                    >
                      <div className="grade-day-title">
                        {dia}
                      </div>

                      {aulas.length ===
                      0 ? (
                        <div className="grade-day-empty">
                          Sem aulas
                        </div>
                      ) : (
                        aulas.map(
                          (
                            horario
                          ) => (
                            <article
                              key={
                                horario.id
                              }
                              className="grade-class"
                            >
                              <time>
                                {
                                  horario.inicio
                                }
                                {" – "}
                                {
                                  horario.fim
                                }
                              </time>

                              <strong>
                                {
                                  getDisciplinaNome(
                                    horario.disciplinaId
                                  )
                                }
                              </strong>

                              <span>
                                {
                                  getProfessorNome(
                                    horario.professorId
                                  )
                                }
                              </span>

                              <small>
                                {
                                  turma.nome
                                }
                                {" · Sala "}
                                {
                                  turma.sala
                                }
                              </small>
                            </article>
                          )
                        )
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </section>
        )
      )}

      {turmasFiltradas.length ===
        0 && (
        <section className="grade-empty">
          Nenhuma turma encontrada
          para os filtros
          selecionados.
        </section>
      )}
    </div>
  );
}
