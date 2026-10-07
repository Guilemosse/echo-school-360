"use client";

import Link from "next/link";

import {
  useEffect,
  useMemo,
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

import {
  findExceptionalAdjustmentConflict,
} from "@/lib/professor/adjustment-conflicts";

import {
  appendDecisionHistory,
  getCurrentDecisionActor,
} from "@/lib/professor/decision-history";

import type {
  AjusteAula,
  StatusAjusteAula,
  TipoAjusteAula,
} from "@/lib/professor/schedule";

import {
  turmasMock,
} from "@/lib/turmas/mock-data";

import type {
  Turma,
} from "@/lib/turmas/types";

const TURMAS_STORAGE_KEY =
  "echo_school_turmas";

type StatusFilter =
  | "Todos"
  | StatusAjusteAula;

type TipoFilter =
  | "Todos"
  | TipoAjusteAula;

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

function normalizeSearch(
  value: string
) {
  return value
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .toLowerCase()
    .trim();
}

const statusPriority:
  Record<
    StatusAjusteAula,
    number
  > = {
    Pendente: 0,
    Aprovada: 1,
    Rejeitada: 2,
  };

export function AjustesAdmin() {
  const [ajustes, setAjustes] =
    useState<AjusteAula[]>(
      ajustesMock
    );

  const [turmas, setTurmas] =
    useState<Turma[]>(
      turmasMock
    );

  const [
    statusFilter,
    setStatusFilter,
  ] =
    useState<StatusFilter>(
      "Todos"
    );

  const [
    tipoFilter,
    setTipoFilter,
  ] =
    useState<TipoFilter>(
      "Todos"
    );

  const [search, setSearch] =
    useState("");

  const [
    conflictMessage,
    setConflictMessage,
  ] = useState<{
    id: string;
    message: string;
  } | null>(null);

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
    const target =
      ajustes.find(
        (ajuste) =>
          ajuste.id === id
      );

    if (!target) {
      return;
    }

    if (
      target.status ===
      status
    ) {
      return;
    }

    /*
     * #168
     * Antes de deferir, valida
     * conflitos da aula excepcional.
     *
     * Indeferimento não depende
     * dessa validação.
     */
    if (
      status ===
      "Aprovada"
    ) {
      const conflict =
        findExceptionalAdjustmentConflict({
          ajuste: target,
          ajustes,
          turmas,
        });

      if (conflict) {
        setConflictMessage({
          id,
          message:
            conflict.message,
        });

        return;
      }
    }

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

    /*
     * #169
     * Registra somente decisões efetivadas.
     * Tentativas bloqueadas por conflito
     * não entram no histórico.
     */
    appendDecisionHistory({
      ajusteId: id,
      fromStatus:
        target.status,
      toStatus: status,
      decidedBy:
        getCurrentDecisionActor(),
    });

    setConflictMessage(null);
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

  const rejected =
    ajustes.filter(
      (ajuste) =>
        ajuste.status ===
        "Rejeitada"
    ).length;

  const filteredAjustes =
    useMemo(() => {
      const term =
        normalizeSearch(
          search
        );

      return [...ajustes]
        .filter(
          (ajuste) => {
            if (
              statusFilter !==
                "Todos" &&
              ajuste.status !==
                statusFilter
            ) {
              return false;
            }

            if (
              tipoFilter !==
                "Todos" &&
              ajuste.tipo !==
                tipoFilter
            ) {
              return false;
            }

            if (!term) {
              return true;
            }

            const turma =
              turmas.find(
                (item) =>
                  item.id ===
                  ajuste.turmaId
              );

            const searchable =
              normalizeSearch(
                [
                  ajuste.id,
                  ajuste.tipo,
                  ajuste.status,
                  turma?.nome ??
                    ajuste.turmaId,
                  getDisciplinaNome(
                    ajuste.disciplinaId
                  ),
                  getProfessorNome(
                    ajuste.professorId
                  ),
                  ajuste.data,
                  ajuste.observacao ??
                    "",
                ].join(" ")
              );

            return searchable.includes(
              term
            );
          }
        )
        .sort((a, b) => {
          const priority =
            statusPriority[
              a.status
            ] -
            statusPriority[
              b.status
            ];

          if (
            priority !== 0
          ) {
            return priority;
          }

          return (
            a.data.localeCompare(
              b.data
            ) ||
            a.inicio.localeCompare(
              b.inicio
            )
          );
        });
    }, [
      ajustes,
      search,
      statusFilter,
      tipoFilter,
      turmas,
    ]);

  const hasFilters =
    Boolean(
      search ||
        statusFilter !==
          "Todos" ||
        tipoFilter !==
          "Todos"
    );

  function clearFilters() {
    setSearch("");
    setStatusFilter("Todos");
    setTipoFilter("Todos");
  }

  return (
    <div className="admin-adjustment-stack">
      <section className="admin-adjustment-summary request-summary-grid">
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
            Rejeitadas
          </span>

          <strong>
            {rejected}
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
        <div className="request-queue-heading">
          <div>
            <span className="turmas-kicker">
              FILA ADMINISTRATIVA
            </span>

            <h2>
              Solicitações docentes
            </h2>

            <p>
              Consulte e priorize
              reposições e
              antecipações enviadas
              pelos professores.
            </p>
          </div>

          <span className="request-result-count">
            {
              filteredAjustes.length
            }{" "}
            solicitação
            {filteredAjustes.length !==
            1
              ? "ões"
              : ""}
          </span>
        </div>

        <div className="request-filters">
          <label>
            Buscar
            <input
              type="search"
              placeholder="Professor, turma, disciplina..."
              value={search}
              onChange={(
                event
              ) =>
                setSearch(
                  event.target
                    .value
                )
              }
            />
          </label>

          <label>
            Status
            <select
              value={
                statusFilter
              }
              onChange={(
                event
              ) =>
                setStatusFilter(
                  event.target
                    .value as StatusFilter
                )
              }
            >
              <option>
                Todos
              </option>
              <option>
                Pendente
              </option>
              <option>
                Aprovada
              </option>
              <option>
                Rejeitada
              </option>
            </select>
          </label>

          <label>
            Tipo
            <select
              value={
                tipoFilter
              }
              onChange={(
                event
              ) =>
                setTipoFilter(
                  event.target
                    .value as TipoFilter
                )
              }
            >
              <option>
                Todos
              </option>
              <option>
                Reposição
              </option>
              <option>
                Antecipação
              </option>
            </select>
          </label>

          <button
            type="button"
            className="request-clear-button"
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

        {filteredAjustes.length ===
        0 ? (
          <div className="request-empty-state">
            <strong>
              Nenhuma solicitação
              encontrada.
            </strong>

            <p>
              {hasFilters
                ? "Não existem solicitações compatíveis com os filtros selecionados."
                : "Ainda não existem solicitações docentes registradas."}
            </p>

            {hasFilters && (
              <button
                type="button"
                className="turmas-button secondary"
                onClick={
                  clearFilters
                }
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="admin-adjustment-list request-queue-list">
            {filteredAjustes.map(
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
                    className="admin-adjustment-card request-queue-card"
                  >
                    <div className="admin-adjustment-data">
                      <div className="request-card-top">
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

                        <span className="request-id">
                          {
                            ajuste.id
                          }
                        </span>
                      </div>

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

                    {conflictMessage?.id ===
                      ajuste.id && (
                      <div
                        className="turmas-message error"
                        role="alert"
                      >
                        <strong>
                          Aprovação bloqueada.
                        </strong>{" "}
                        {
                          conflictMessage.message
                        }
                      </div>
                    )}

                    <div className="admin-adjustment-actions request-queue-actions">
                      <Link
                        href={
                          `/gestor/academico/aulas-excepcionais/${encodeURIComponent(
                            ajuste.id
                          )}`
                        }
                        className="request-detail-link"
                      >
                        Ver detalhe
                      </Link>

                      {/*
                        Comportamento existente
                        preservado.

                        A task #166 deverá
                        evoluir formalmente
                        deferimento e
                        indeferimento.
                      */}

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
        )}
      </section>
    </div>
  );
}
