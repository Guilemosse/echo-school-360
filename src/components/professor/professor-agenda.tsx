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
  loadTurmas,
  TURMAS_STORAGE_KEY,
} from "@/lib/turmas/storage";
import { useSharedState } from "@/hooks/use-shared-state";

import type { ProfessorAula } from "@/lib/professor/schedule";

import {
  AJUSTES_STORAGE_KEY,
  PROFESSOR_MOCK_ID,
  PROFESSOR_MOCK_NAME,
  addDays,
  buildProfessorWeek,
  formatDateBR,
  getMonday,
  getProfessorTurmas,
  isoDate,
  ensureProfessorDemoSchedule,
  ajustesMock,
  loadAjustes,
} from "@/lib/professor/schedule";

import type { DiaSemana } from "@/lib/turmas/types";

const dias: DiaSemana[] = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
];

function initialReferenceDate() {
  const today =
    new Date();

  today.setHours(
    0,
    0,
    0,
    0
  );

  /*
   * Para demonstração em fim de semana,
   * posiciona na próxima segunda-feira.
   */
  if (today.getDay() === 0) {
    return addDays(
      today,
      1
    );
  }

  if (today.getDay() === 6) {
    return addDays(
      today,
      2
    );
  }

  return today;
}

function aulaSourceLabel(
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

  return "Grade";
}

function aulaSourceClass(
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

type ViewMode =
  | "DIA"
  | "SEMANA";

export function ProfessorAgenda() {
  const { value: storedTurmas } =
    useSharedState(
      TURMAS_STORAGE_KEY,
      loadTurmas,
      turmasMock
    );
  const { value: storedAjustes } =
    useSharedState(
      AJUSTES_STORAGE_KEY,
      loadAjustes,
      ajustesMock
    );

  // Mantém a atualização compartilhada da main e reage aos
  // eventos acadêmicos introduzidos na dev.
  const [academicRevision, setAcademicRevision] = useState(0);
  useEffect(() =>
    subscribeAcademicDataChanged(() => {
      setAcademicRevision((revision) => revision + 1);
    }),
  []);

  const turmas = useMemo(
    () => ensureProfessorDemoSchedule(
      academicRevision > 0 ? loadTurmas() : storedTurmas
    ),
    [academicRevision, storedTurmas]
  );
  const ajustes = useMemo(
    () => academicRevision > 0 ? loadAjustes() : storedAjustes,
    [academicRevision, storedAjustes]
  );

  const [
    referenceDate,
    setReferenceDate,
  ] =
    useState<Date>(
      initialReferenceDate
    );

  const [view, setView] =
    useState<ViewMode>(
      "DIA"
    );

  const professorTurmas =
    useMemo(
      () =>
        getProfessorTurmas(
          turmas,
          PROFESSOR_MOCK_ID
        ),
      [turmas]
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

  const selectedDate =
    isoDate(
      referenceDate
    );

  const dailyAulas =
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

  const approvedChanges =
    weekAulas.filter(
      (aula) =>
        aula.source !==
        "GRADE"
    ).length;

  const nextAula =
    dailyAulas[0] ??
    null;

  function previous() {
    setReferenceDate(
      (current) =>
        addDays(
          current,
          view ===
          "SEMANA"
            ? -7
            : -1
        )
    );
  }

  function next() {
    setReferenceDate(
      (current) =>
        addDays(
          current,
          view ===
          "SEMANA"
            ? 7
            : 1
        )
    );
  }

  function goToday() {
    setReferenceDate(
      initialReferenceDate()
    );
  }

  return (
    <div className="professor-agenda-stack">
      <section className="professor-agenda-hero">
        <div>
          <span className="turmas-kicker">
            AGENDA DOCENTE
          </span>

          <h2>
            Olá,{" "}
            {
              PROFESSOR_MOCK_NAME
            }
          </h2>

          <p>
            Visualize suas turmas,
            aulas e alterações
            administrativas.
          </p>
        </div>

        <div className="agenda-view-switch">
          <button
            type="button"
            className={
              view === "DIA"
                ? "active"
                : ""
            }
            onClick={() =>
              setView("DIA")
            }
          >
            Visão diária
          </button>

          <button
            type="button"
            className={
              view ===
              "SEMANA"
                ? "active"
                : ""
            }
            onClick={() =>
              setView(
                "SEMANA"
              )
            }
          >
            Visão semanal
          </button>
        </div>
      </section>

      <section className="professor-summary-grid">
        <article>
          <span>
            Turmas vinculadas
          </span>

          <strong>
            {
              professorTurmas.length
            }
          </strong>

          <small>
            Somente do perfil
            mockado
          </small>
        </article>

        <article>
          <span>
            Aulas no dia
          </span>

          <strong>
            {
              dailyAulas.length
            }
          </strong>

          <small>
            {
              formatDateBR(
                selectedDate
              )
            }
          </small>
        </article>

        <article>
          <span>
            Aulas na semana
          </span>

          <strong>
            {
              weekAulas.length
            }
          </strong>

          <small>
            Grade + ajustes
          </small>
        </article>

        <article>
          <span>
            Ajustes aprovados
          </span>

          <strong>
            {
              approvedChanges
            }
          </strong>

          <small>
            Reposição /
            antecipação
          </small>
        </article>
      </section>

      <section className="agenda-navigation">
        <button
          type="button"
          onClick={previous}
        >
          ← Anterior
        </button>

        <div>
          <strong>
            {view === "DIA"
              ? formatDateBR(
                  selectedDate
                )
              : `${formatDateBR(
                  isoDate(
                    getMonday(
                      referenceDate
                    )
                  )
                )} — ${formatDateBR(
                  isoDate(
                    addDays(
                      getMonday(
                        referenceDate
                      ),
                      4
                    )
                  )
                )}`}
          </strong>

          <span>
            {view === "DIA"
              ? "Agenda do dia"
              : "Agenda semanal"}
          </span>
        </div>

        <div className="agenda-navigation-actions">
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
            onClick={next}
          >
            Próximo →
          </button>
        </div>
      </section>

      {view === "DIA" ? (
        <DailyView
          aulas={
            dailyAulas
          }
          nextAula={
            nextAula
          }
        />
      ) : (
        <WeeklyView
          aulas={
            weekAulas
          }
          referenceDate={
            referenceDate
          }
        />
      )}

      <section className="professor-linked-turmas">
        <div className="agenda-section-title">
          <div>
            <span className="turmas-kicker">
              MINHAS TURMAS
            </span>

            <h2>
              Turmas vinculadas
            </h2>
          </div>

          <span>
            {
              professorTurmas.length
            }{" "}
            turma
            {professorTurmas
              .length === 1
              ? ""
              : "s"}
          </span>
        </div>

        {professorTurmas.length ===
        0 ? (
          <div className="agenda-empty">
            Nenhuma turma vinculada
            ao professor mockado.
          </div>
        ) : (
          <div className="professor-turma-grid">
            {professorTurmas.map(
              (turma) => {
                const professorAulas =
                  turma.horarios.filter(
                    (horario) =>
                      horario.professorId ===
                      PROFESSOR_MOCK_ID
                  );

                return (
                  <article
                    key={
                      turma.id
                    }
                    className="professor-turma-card"
                  >
                    <span>
                      {
                        turma.unidade
                      }
                    </span>

                    <strong>
                      {
                        turma.nome
                      }
                    </strong>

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

                    <small>
                      {
                        professorAulas.length
                      }{" "}
                      horário
                      {professorAulas
                        .length === 1
                        ? ""
                        : "s"}{" "}
                      vinculado
                      {professorAulas
                        .length === 1
                        ? ""
                        : "s"}
                    </small>

                    <div className="professor-turma-actions">
                      <Link
                        href={`/professor/diario?turma=${encodeURIComponent(
                          turma.id
                        )}`}
                      >
                        Abrir diário
                      </Link>

                      <Link
                        href={`/professor/turmas?turma=${encodeURIComponent(
                          turma.id
                        )}`}
                      >
                        Ver turma
                      </Link>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function DailyView({
  aulas,
  nextAula,
}: {
  aulas: ProfessorAula[];
  nextAula:
    | ProfessorAula
    | null;
}) {
  return (
    <section className="agenda-view-panel">
      <div className="agenda-section-title">
        <div>
          <span className="turmas-kicker">
            RESUMO DIÁRIO
          </span>

          <h2>
            Aulas do dia
          </h2>
        </div>

        {nextAula && (
          <span>
            Próxima:{" "}
            {
              nextAula.inicio
            }
          </span>
        )}
      </div>

      {aulas.length === 0 ? (
        <div className="agenda-empty">
          Nenhuma aula encontrada
          para esta data.
        </div>
      ) : (
        <div className="agenda-class-list">
          {aulas.map(
            (aula) => (
              <AulaCard
                key={
                  aula.id
                }
                aula={
                  aula
                }
              />
            )
          )}
        </div>
      )}
    </section>
  );
}

function WeeklyView({
  aulas,
  referenceDate,
}: {
  aulas: ProfessorAula[];
  referenceDate: Date;
}) {
  const monday =
    getMonday(
      referenceDate
    );

  return (
    <section className="agenda-view-panel">
      <div className="agenda-section-title">
        <div>
          <span className="turmas-kicker">
            CALENDÁRIO SEMANAL
          </span>

          <h2>
            Semana docente
          </h2>
        </div>

        <Link
          href="/professor/calendario"
          className="agenda-full-calendar-link"
        >
          Abrir calendário
        </Link>
      </div>

      <div className="professor-week-grid">
        {dias.map(
          (dia, index) => {
            const date =
              addDays(
                monday,
                index
              );

            const dateKey =
              isoDate(date);

            const dayAulas =
              aulas.filter(
                (aula) =>
                  aula.data ===
                  dateKey
              );

            return (
              <div
                key={dia}
                className="professor-week-day"
              >
                <header>
                  <strong>
                    {dia}
                  </strong>

                  <span>
                    {
                      formatDateBR(
                        dateKey
                      )
                    }
                  </span>
                </header>

                {dayAulas.length ===
                0 ? (
                  <div className="professor-week-empty">
                    Sem aulas
                  </div>
                ) : (
                  dayAulas.map(
                    (aula) => (
                      <AulaMiniCard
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
            );
          }
        )}
      </div>
    </section>
  );
}

function AulaCard({
  aula,
}: {
  aula: ProfessorAula;
}) {
  return (
    <article className="professor-aula-card">
      <div className="professor-aula-time">
        <strong>
          {aula.inicio}
        </strong>

        <span>
          {aula.fim}
        </span>
      </div>

      <div className="professor-aula-main">
        <div className="professor-aula-title-row">
          <div>
            <span
              className={
                "agenda-source-badge " +
                aulaSourceClass(
                  aula
                )
              }
            >
              {
                aulaSourceLabel(
                  aula
                )
              }
            </span>

            <h3>
              {
                aula.disciplinaNome
              }
            </h3>
          </div>

          <span className="professor-aula-room">
            Sala{" "}
            {aula.sala}
          </span>
        </div>

        <p>
          <strong>
            {
              aula.turmaNome
            }
          </strong>
          {" · "}
          {
            aula.unidade
          }
        </p>

        <div className="professor-aula-actions">
          <Link
            href={`/professor/diario?turma=${encodeURIComponent(
              aula.turmaId
            )}&data=${encodeURIComponent(
              aula.data
            )}&aula=${encodeURIComponent(
              aula.id
            )}&disciplina=${encodeURIComponent(
              aula.disciplinaId ?? ""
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
      </div>
    </article>
  );
}

function AulaMiniCard({
  aula,
}: {
  aula: ProfessorAula;
}) {
  return (
    <article
      className={
        "professor-mini-aula " +
        aulaSourceClass(
          aula
        )
      }
    >
      <time>
        {aula.inicio}
        {"–"}
        {aula.fim}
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

      <small>
        Sala{" "}
        {aula.sala}
      </small>

      {aula.source !==
        "GRADE" && (
        <em>
          {
            aulaSourceLabel(
              aula
            )
          }
        </em>
      )}

      <Link
        href={`/professor/diario?turma=${encodeURIComponent(
          aula.turmaId
        )}&data=${encodeURIComponent(
          aula.data
        )}&disciplina=${encodeURIComponent(
          aula.disciplinaId ?? ""
        )}`}
      >
        Diário
      </Link>
    </article>
  );
}
