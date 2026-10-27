"use client";

import {
  useState,
} from "react";

import { getProfessorNome } from "@/lib/academico/mock-data";
import {
  ACADEMIC_CATALOG_STORAGE_KEY,
  initialAcademicCatalog,
  loadAcademicCatalog,
} from "@/lib/academico/catalog";

import {
  AJUSTES_STORAGE_KEY,
  ajustesMock,
  findAjusteConflict,
  formatDateBR,
  loadAjustes,
  saveAjustes,
} from "@/lib/professor/schedule";
import {
  loadTurmas,
  TURMAS_STORAGE_KEY,
} from "@/lib/turmas/storage";
import { useSharedState } from "@/hooks/use-shared-state";
import { turmasMock } from "@/lib/turmas/mock-data";

import type {
  StatusAjusteAula,
} from "@/lib/professor/schedule";

export function AjustesAdmin() {
  const { value: ajustes } =
    useSharedState(
      AJUSTES_STORAGE_KEY,
      loadAjustes,
      ajustesMock
    );
  const { value: turmas } =
    useSharedState(
      TURMAS_STORAGE_KEY,
      loadTurmas,
      turmasMock
    );
  const { value: catalog } = useSharedState(
    ACADEMIC_CATALOG_STORAGE_KEY,
    loadAcademicCatalog,
    initialAcademicCatalog
  );
  const [error, setError] =
    useState<string | null>(null);

  function changeStatus(
    id: string,
    status: StatusAjusteAula
  ) {
    const ajuste = ajustes.find((item) => item.id === id);

    if (!ajuste) {
      setError("A solicitação não foi encontrada.");
      return;
    }

    if (status === "Aprovada") {
      const turma = turmas.find((item) => item.id === ajuste.turmaId);

      if (!turma) {
        setError("Não foi possível aprovar: a turma vinculada não existe.");
        return;
      }

      const conflict = findAjusteConflict({
        candidate: ajuste,
        turma,
        turmas,
        ajustes,
        ignoreAjusteId: ajuste.id,
      });

      if (conflict) {
        setError(`Não foi possível aprovar. ${conflict}`);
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

    try {
      saveAjustes(next);
      setError(null);
    } catch (cause) {
      console.error(
        "Não foi possível salvar a decisão sobre a aula excepcional.",
        cause
      );
      setError(
        "Não foi possível salvar a decisão. Tente novamente."
      );
    }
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
        {error && (
          <div
            className="turmas-message error"
            role="alert"
          >
            {error}
          </div>
        )}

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
                        catalog.disciplinas.find(
                          (item) => item.id === ajuste.disciplinaId
                        )?.nome ?? "Disciplina não encontrada"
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
