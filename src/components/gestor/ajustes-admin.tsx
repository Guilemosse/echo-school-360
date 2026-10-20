"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  getDisciplinaNome,
  getProfessorNome,
} from "@/lib/academico/mock-data";

import {
  ajustesMock,
  formatDateBR,
  loadAjustes,
  saveAjustes,
} from "@/lib/professor/schedule";

import type {
  AjusteAula,
  StatusAjusteAula,
} from "@/lib/professor/schedule";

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

    return Array.isArray(parsed)
      ? parsed
      : turmasMock;
  } catch {
    return turmasMock;
  }
}

export function AjustesAdmin() {
  const [ajustes, setAjustes] =
    useState<AjusteAula[]>(
      ajustesMock
    );

  const [turmas, setTurmas] =
    useState<Turma[]>(
      turmasMock
    );

  useEffect(() => {
    const timer =
      window.setTimeout(
        () => {
          setAjustes(
            loadAjustes()
          );

          setTurmas(
            loadTurmas()
          );
        },
        0
      );

    return () => {
      window.clearTimeout(
        timer
      );
    };
  }, []);

  function changeStatus(
    id: string,
    status: StatusAjusteAula
  ) {
    const next =
      ajustes.map(
        (ajuste) =>
          ajuste.id === id
            ? {
                ...ajuste,
                status,
              }
            : ajuste
      );

    setAjustes(next);
    saveAjustes(next);
  }

  const pending =
    ajustes.filter(
      (ajuste) =>
        ajuste.status ===
        "Pendente"
    ).length;

  const approved =
    ajustes.filter(
      (ajuste) =>
        ajuste.status ===
        "Aprovada"
    ).length;

  return (
    <div className="admin-adjustment-stack">
      <section className="admin-adjustment-summary">
        <article>
          <span>
            Pendentes
          </span>
          <strong>
            {pending}
          </strong>
        </article>

        <article>
          <span>
            Aprovadas
          </span>
          <strong>
            {approved}
          </strong>
        </article>

        <article>
          <span>
            Total
          </span>
          <strong>
            {
              ajustes.length
            }
          </strong>
        </article>
      </section>

      <section className="admin-adjustment-panel">
        <div className="agenda-section-title">
          <div>
            <span className="turmas-kicker">
              ANÁLISE ADMINISTRATIVA
            </span>

            <h2>
              Solicitações docentes
            </h2>
          </div>
        </div>

        <div className="admin-adjustment-list">
          {ajustes.map(
            (ajuste) => {
              const turma =
                turmas.find(
                  (item) =>
                    item.id ===
                    ajuste.turmaId
                );

              return (
                <article
                  key={
                    ajuste.id
                  }
                  className="admin-adjustment-card"
                >
                  <div className="admin-adjustment-data">
                    <span
                      className={
                        "exception-status " +
                        ajuste.status
                          .toLowerCase()
                      }
                    >
                      {
                        ajuste.status
                      }
                    </span>

                    <strong>
                      {
                        ajuste.tipo
                      }
                      {" · "}
                      {
                        getDisciplinaNome(
                          ajuste.disciplinaId
                        )
                      }
                    </strong>

                    <p>
                      {
                        turma?.nome ??
                        ajuste.turmaId
                      }
                      {" · "}
                      {
                        getProfessorNome(
                          ajuste.professorId
                        )
                      }
                    </p>

                    <small>
                      {
                        formatDateBR(
                          ajuste.data
                        )
                      }
                      {" · "}
                      {
                        ajuste.inicio
                      }
                      {"–"}
                      {
                        ajuste.fim
                      }
                      {" · Sala "}
                      {
                        ajuste.sala ??
                        turma?.sala ??
                        "-"
                      }
                    </small>

                    {ajuste.observacao && (
                      <em>
                        {
                          ajuste.observacao
                        }
                      </em>
                    )}
                  </div>

                  <div className="admin-adjustment-actions">
                    <button
                      type="button"
                      className="approve"
                      disabled={
                        ajuste.status ===
                        "Aprovada"
                      }
                      onClick={() =>
                        changeStatus(
                          ajuste.id,
                          "Aprovada"
                        )
                      }
                    >
                      Aprovar
                    </button>

                    <button
                      type="button"
                      className="reject"
                      disabled={
                        ajuste.status ===
                        "Rejeitada"
                      }
                      onClick={() =>
                        changeStatus(
                          ajuste.id,
                          "Rejeitada"
                        )
                      }
                    >
                      Rejeitar
                    </button>
                  </div>
                </article>
              );
            }
          )}
        </div>
      </section>
    </div>
  );
}
