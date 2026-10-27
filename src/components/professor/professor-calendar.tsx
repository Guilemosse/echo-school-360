"use client";

import Link from "next/link";

import { subscribeAcademicDataChanged } from "@/lib/academico/state-events";


import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { turmasMock } from "@/lib/turmas/mock-data";

import {
  PROFESSOR_MOCK_ID,
  addDays,
  buildProfessorWeek,
  formatDateBR,
  getMonday,
  isoDate,
  ensureProfessorDemoSchedule,
  loadAjustes,
} from "@/lib/professor/schedule";

import type {
  ProfessorAula,
  AjusteAula,
} from "@/lib/professor/schedule";

import type {
  DiaSemana,
  Turma,
} from "@/lib/turmas/types";

const TURMAS_STORAGE_KEY =
  "echo_school_turmas";

const dias: DiaSemana[] = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
];

type ViewMode =
  | "SEMANA"
  | "DIA";

function loadTurmas(): Turma[] {
  if (
    typeof window === "undefined"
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

    if (!Array.isArray(parsed)) {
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

function initialDate() {
  /*
   * Data fixa de demonstração coerente
   * com os mocks desta sprint.
   */
  return new Date(
    2026,
    8,
    28
  );
}

function sourceLabel(
  aula: ProfessorAula
) {
  if (
    aula.source ===
    "REPOSICAO"
  ) {
    return "Reposição";
  }

  if (
    aula.source ===
    "ANTECIPACAO"
  ) {
    return "Antecipação";
  }

  return "Grade regular";
}

function sourceClass(
  aula: ProfessorAula
) {
  if (
    aula.source ===
    "REPOSICAO"
  ) {
    return "reposicao";
  }

  if (
    aula.source ===
    "ANTECIPACAO"
  ) {
    return "antecipacao";
  }

  return "grade";
}

export function ProfessorCalendar() {
  const [turmas, setTurmas] =
    useState<Turma[]>(
      turmasMock
    );

  const [ajustes, setAjustes] =
    useState<AjusteAula[]>(
      []
    );

  const [
    referenceDate,
    setReferenceDate,
  ] =
    useState<Date>(
      initialDate
    );

  const [
    selectedDate,
    setSelectedDate,
  ] =
    useState<string>(
      isoDate(
        initialDate()
      )
    );

  const [view, setView] =
    useState<ViewMode>(
      "SEMANA"
    );

  useEffect(() => {
  function refreshData() {
          setTurmas(
            ensureProfessorDemoSchedule(
              loadTurmas()
            )
          );

    setAjustes(loadAjustes());
  }

  refreshData();

  return subscribeAcademicDataChanged(
    refreshData
          );
  }, []);

  const monday =
    useMemo(
      () =>
        getMonday(
          referenceDate
        ),
      [referenceDate]
    );

  const weekAulas =
    useMemo(
      () =>
        buildProfessorWeek({
          turmas,
          ajustes,
          professorId:
            PROFESSOR_MOCK_ID,
          referenceDate,
        }),
      [
        ajustes,
        referenceDate,
        turmas,
      ]
    );

  const selectedAulas =
    useMemo(
      () =>
        weekAulas.filter(
          (aula) =>
            aula.data ===
            selectedDate
        ),
      [
        selectedDate,
        weekAulas,
      ]
    );

  function goPrevious() {
    if (
      view === "SEMANA"
    ) {
      const date =
        addDays(
          referenceDate,
          -7
        );

      setReferenceDate(
        date
      );

      setSelectedDate(
        isoDate(
          getMonday(date)
        )
      );

      return;
    }

    const date =
      addDays(
        referenceDate,
        -1
      );

    setReferenceDate(date);
    setSelectedDate(
      isoDate(date)
    );
  }

  function goNext() {
    if (
      view === "SEMANA"
    ) {
      const date =
        addDays(
          referenceDate,
          7
        );

      setReferenceDate(
        date
      );

      setSelectedDate(
        isoDate(
          getMonday(date)
        )
      );

      return;
    }

    const date =
      addDays(
        referenceDate,
        1
      );

    setReferenceDate(date);
    setSelectedDate(
      isoDate(date)
    );
  }

  function goToday() {
    const date =
      initialDate();

    setReferenceDate(
      date
    );

    setSelectedDate(
      isoDate(date)
    );
  }

  function selectDay(
    date: Date
  ) {
    setSelectedDate(
      isoDate(date)
    );

    if (
      view === "DIA"
    ) {
      setReferenceDate(
        date
      );
    }
  }

  function setMode(
    mode: ViewMode
  ) {
    setView(mode);

    if (
      mode === "DIA"
    ) {
      const [
        year,
        month,
        day,
      ] =
        selectedDate
          .split("-")
          .map(Number);

      setReferenceDate(
        new Date(
          year,
          month - 1,
          day
        )
      );
    }
  }

  return (
    <div className="calendar-stack">
      <section className="calendar-toolbar">
        <div>
          <span className="turmas-kicker">
            AGENDA DOCENTE
          </span>

          <h2>
            Calendário de aulas
          </h2>

          <p>
            Grade regular e alterações
            administrativas aprovadas.
          </p>
        </div>

        <div className="calendar-mode-switch">
          <button
            type="button"
            className={
              view === "SEMANA"
                ? "active"
                : ""
            }
            onClick={() =>
              setMode(
                "SEMANA"
              )
            }
          >
            Semana
          </button>

          <button
            type="button"
            className={
              view === "DIA"
                ? "active"
                : ""
            }
            onClick={() =>
              setMode("DIA")
            }
          >
            Dia
          </button>
        </div>
      </section>

      <section className="calendar-navigation">
        <button
          type="button"
          onClick={
            goPrevious
          }
        >
          ← Anterior
        </button>

        <div>
          {view ===
          "SEMANA" ? (
            <>
              <strong>
                {formatDateBR(
                  isoDate(
                    monday
                  )
                )}
                {" — "}
                {formatDateBR(
                  isoDate(
                    addDays(
                      monday,
                      4
                    )
                  )
                )}
              </strong>

              <span>
                Semana letiva
              </span>
            </>
          ) : (
            <>
              <strong>
                {formatDateBR(
                  selectedDate
                )}
              </strong>

              <span>
                Agenda diária
              </span>
            </>
          )}
        </div>

        <div className="calendar-nav-actions">
          <button
            type="button"
            onClick={
              goToday
            }
          >
            Hoje
          </button>

          <button
            type="button"
            onClick={
              goNext
            }
          >
            Próximo →
          </button>
        </div>
      </section>

      {view ===
      "SEMANA" ? (
        <section className="calendar-week">
          {dias.map(
            (dia, index) => {
              const date =
                addDays(
                  monday,
                  index
                );

              const dateKey =
                isoDate(date);

              const aulas =
                weekAulas.filter(
                  (aula) =>
                    aula.data ===
                    dateKey
                );

              const selected =
                dateKey ===
                selectedDate;

              return (
                <div
                  key={dia}
                  className={
                    "calendar-day-column" +
                    (
                      selected
                        ? " selected"
                        : ""
                    )
                  }
                >
                  <button
                    type="button"
                    className="calendar-day-header"
                    onClick={() =>
                      selectDay(
                        date
                      )
                    }
                  >
                    <strong>
                      {dia}
                    </strong>

                    <span>
                      {formatDateBR(
                        dateKey
                      )}
                    </span>
                  </button>

                  <div className="calendar-day-body">
                    {aulas.length ===
                    0 ? (
                      <div className="calendar-empty-day">
                        Sem aulas
                      </div>
                    ) : (
                      aulas.map(
                        (
                          aula
                        ) => (
                          <CalendarEvent
                            key={
                              aula.id
                            }
                            aula={
                              aula
                            }
                          />
                        )
                      )
                    )}
                  </div>
                </div>
              );
            }
          )}
        </section>
      ) : (
        <section className="calendar-day-view">
          <header>
            <span className="turmas-kicker">
              VISÃO DIÁRIA
            </span>

            <h2>
              {formatDateBR(
                selectedDate
              )}
            </h2>
          </header>

          {selectedAulas.length ===
          0 ? (
            <div className="agenda-empty">
              Nenhuma aula encontrada
              nesta data.
            </div>
          ) : (
            <div className="calendar-day-events">
              {selectedAulas.map(
                (aula) => (
                  <CalendarEvent
                    key={
                      aula.id
                    }
                    aula={
                      aula
                    }
                    expanded
                  />
                )
              )}
            </div>
          )}
        </section>
      )}

      {view ===
        "SEMANA" && (
        <section className="calendar-selected-day">
          <div className="agenda-section-title">
            <div>
              <span className="turmas-kicker">
                DIA SELECIONADO
              </span>

              <h2>
                {formatDateBR(
                  selectedDate
                )}
              </h2>
            </div>

            <span>
              {
                selectedAulas.length
              }{" "}
              aula
              {selectedAulas
                .length === 1
                ? ""
                : "s"}
            </span>
          </div>

          {selectedAulas.length ===
          0 ? (
            <div className="agenda-empty">
              Clique em outro dia
              da semana para
              visualizar as aulas.
            </div>
          ) : (
            <div className="calendar-selected-list">
              {selectedAulas.map(
                (aula) => (
                  <CalendarEvent
                    key={
                      aula.id
                    }
                    aula={
                      aula
                    }
                    expanded
                  />
                )
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function CalendarEvent({
  aula,
  expanded = false,
}: {
  aula: ProfessorAula;
  expanded?: boolean;
}) {
  return (
    <article
      className={
        "calendar-event " +
        sourceClass(aula) +
        (
          expanded
            ? " expanded"
            : ""
        )
      }
    >
      <div className="calendar-event-top">
        <time>
          {aula.inicio}
          {" – "}
          {aula.fim}
        </time>

        <span>
          {sourceLabel(
            aula
          )}
        </span>
      </div>

      <strong>
        {
          aula.disciplinaNome
        }
      </strong>

      <p>
        {
          aula.turmaNome
        }
      </p>

      <small>
        Sala{" "}
        {aula.sala}
      </small>

      {expanded && (
        <div className="calendar-event-actions">
          <Link
            href={`/professor/diario?turma=${encodeURIComponent(
              aula.turmaId
            )}&data=${encodeURIComponent(
              aula.data
            )}&aula=${encodeURIComponent(
              aula.id
            )}`}
          >
            Abrir diário
          </Link>

          <Link
            href={`/professor/aulas-excepcionais?turma=${encodeURIComponent(
              aula.turmaId
            )}&data=${encodeURIComponent(
              aula.data
            )}&inicio=${encodeURIComponent(
              aula.inicio
            )}`}
          >
            Solicitar alteração
          </Link>
        </div>
      )}
    </article>
  );
}
