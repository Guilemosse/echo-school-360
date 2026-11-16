"use client";

import Link from "next/link";

import { RequestChat } from "@/components/chat/request-chat";
import { CHAT_MANAGER_NAME } from "@/lib/chat/chat-config";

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
} from "@/lib/professor/schedule";

import type {
  AjusteAula,
} from "@/lib/professor/schedule";

import {
  formatDecisionDateTime,
  getDecisionHistoryFor,
} from "@/lib/professor/decision-history";

import type {
  DecisionHistoryEntry,
} from "@/lib/professor/decision-history";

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

type Props = {
  solicitacaoId: string;
};

export function SolicitacaoDetail({
  solicitacaoId,
}: Props) {
  const [ajustes, setAjustes] =
    useState<AjusteAula[]>(
      ajustesMock
    );

  const [turmas, setTurmas] =
    useState<Turma[]>(
      turmasMock
    );

  const [loaded, setLoaded] =
    useState(false);

  const [
    decisionHistory,
    setDecisionHistory,
  ] =
    useState<
      DecisionHistoryEntry[]
    >([]);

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

          setDecisionHistory(
            getDecisionHistoryFor(
              solicitacaoId
            )
          );

          setLoaded(true);
        },
        0
      );

    return () =>
      window.clearTimeout(
        timer
      );
  }, [solicitacaoId]);

  const solicitacao =
    ajustes.find(
      (ajuste) =>
        ajuste.id ===
        solicitacaoId
    );

  const turma =
    solicitacao
      ? turmas.find(
          (item) =>
            item.id ===
            solicitacao.turmaId
        )
      : undefined;

  if (!loaded) {
    return (
      <div className="request-detail-loading">
        Carregando solicitação...
      </div>
    );
  }

  if (!solicitacao) {
    return (
      <section className="request-detail-not-found">
        <span className="turmas-kicker">
          SOLICITAÇÃO
        </span>

        <h2>
          Solicitação não encontrada
        </h2>

        <p>
          O registro pode ter sido
          removido ou o identificador
          informado não existe.
        </p>

        <Link
          href="/gestor/academico/aulas-excepcionais"
          className="turmas-button secondary"
        >
          Voltar para fila
        </Link>
      </section>
    );
  }

  return (
    <div className="request-detail-stack">
      <div className="request-detail-toolbar">
        <Link
          href="/gestor/academico/aulas-excepcionais"
          className="request-back-link"
        >
          ← Voltar para fila
        </Link>

        <span
          className={
            "exception-status " +
            solicitacao.status
              .toLowerCase()
          }
        >
          {
            solicitacao.status
          }
        </span>
      </div>

      <section className="request-detail-hero">
        <div>
          <span className="turmas-kicker">
            SOLICITAÇÃO{" "}
            {
              solicitacao.id
            }
          </span>

          <h2>
            {
              solicitacao.tipo
            }{" "}
            de aula
          </h2>

          <p>
            {
              getDisciplinaNome(
                solicitacao.disciplinaId
              )
            }
            {" · "}
            {
              turma?.nome ??
              solicitacao.turmaId
            }
          </p>
        </div>
      </section>

      <section className="request-detail-grid">
        <article>
          <span>
            Professor
          </span>

          <strong>
            {
              getProfessorNome(
                solicitacao.professorId
              )
            }
          </strong>
        </article>

        <article>
          <span>
            Turma
          </span>

          <strong>
            {
              turma?.nome ??
              solicitacao.turmaId
            }
          </strong>

          {turma && (
            <small>
              {
                turma.unidade
              }
            </small>
          )}
        </article>

        <article>
          <span>
            Disciplina
          </span>

          <strong>
            {
              getDisciplinaNome(
                solicitacao.disciplinaId
              )
            }
          </strong>
        </article>

        <article>
          <span>
            Tipo
          </span>

          <strong>
            {
              solicitacao.tipo
            }
          </strong>
        </article>

        <article>
          <span>
            Data
          </span>

          <strong>
            {
              formatDateBR(
                solicitacao.data
              )
            }
          </strong>
        </article>

        <article>
          <span>
            Horário
          </span>

          <strong>
            {
              solicitacao.inicio
            }
            {" – "}
            {
              solicitacao.fim
            }
          </strong>
        </article>

        <article>
          <span>
            Sala
          </span>

          <strong>
            {
              solicitacao.sala ??
              turma?.sala ??
              "-"
            }
          </strong>
        </article>

        <article>
          <span>
            Status atual
          </span>

          <strong>
            {
              solicitacao.status
            }
          </strong>
        </article>
      </section>

      <section className="request-observation-panel">
        <span className="turmas-kicker">
          JUSTIFICATIVA / OBSERVAÇÃO
        </span>

        <h3>
          Motivo informado pelo
          professor
        </h3>

        <p>
          {
            solicitacao.observacao ??
            "Nenhuma observação foi informada para esta solicitação."
          }
        </p>
      </section>

      <section className="request-observation-panel">
        <span className="turmas-kicker">
          COMUNICAÇÃO
        </span>

        <h3>
          Conversa com o professor
        </h3>

        <p>
          Utilize este espaço para esclarecer dúvidas
          sobre a solicitação de aula excepcional.
        </p>

        <RequestChat
          solicitacaoId={solicitacao.id}
          viewer="gestor"
          author={CHAT_MANAGER_NAME}
          otherParticipantName={
            getProfessorNome(solicitacao.professorId) ?? "Professor"
          }
        />
      </section>

      <section className="request-decision-placeholder">

        <div>
          <span className="turmas-kicker">
            DECISÃO ADMINISTRATIVA
          </span>

          <h3>
            Estado da análise
          </h3>

          <p>
            O status abaixo representa
            a decisão administrativa
            atualmente registrada para
            esta solicitação.
          </p>
        </div>

        <span
          className={
            "exception-status " +
            solicitacao.status
              .toLowerCase()
          }
        >
          {
            solicitacao.status
          }
        </span>
      </section>

      <section className="request-observation-panel">
        <span className="turmas-kicker">
          HISTÓRICO / STATUS
        </span>

        <h3>
          Movimentações da decisão
        </h3>

        {decisionHistory.length ===
        0 ? (
          <p>
            Nenhuma transição foi
            registrada após a ativação
            do histórico. O status atual{" "}
            <strong>
              {solicitacao.status}
            </strong>{" "}
            foi migrado do registro
            demonstrativo já existente.
          </p>
        ) : (
          <div className="request-detail-grid">
            {decisionHistory.map(
              (entry) => (
                <article
                  key={
                    entry.id
                  }
                >
                  <span>
                    {
                      formatDecisionDateTime(
                        entry.decidedAt
                      )
                    }
                  </span>

                  <strong>
                    {
                      entry.fromStatus
                    }
                    {" → "}
                    {
                      entry.toStatus
                    }
                  </strong>

                  <small>
                    Decisão registrada por{" "}
                    {
                      entry.decidedBy
                    }
                  </small>
                </article>
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
}
