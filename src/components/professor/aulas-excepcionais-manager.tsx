
"use client";

import {
  FormEvent,
  useMemo,
  useState,
} from "react";

import { RequestChat } from "@/components/chat/request-chat";

import {
  CHAT_MANAGER_NAME,
  CHAT_TEACHER_NAME,
} from "@/lib/chat/chat-config";

import {
  getDisciplinaNome,
} from "@/lib/academico/mock-data";

import {
  AJUSTES_STORAGE_KEY,
  PROFESSOR_MOCK_ID,
  ajustesMock,
  ensureProfessorDemoSchedule,
  formatDateBR,
  findAjusteConflict,
  getProfessorTurmas,
  loadAjustes,
  saveAjustes,
} from "@/lib/professor/schedule";

import {
  loadTurmas,
  TURMAS_STORAGE_KEY,
} from "@/lib/turmas/storage";

import { useSharedState } from "@/hooks/use-shared-state";

import type {
  AjusteAula,
  TipoAjusteAula,
} from "@/lib/professor/schedule";

import {
  turmasMock,
} from "@/lib/turmas/mock-data";

type Props = {
  initialTurma?: string;
  initialData?: string;
  initialInicio?: string;
};

export function AulasExcepcionaisManager({
  initialTurma = "",
  initialData = "",
  initialInicio = "",
}: Props) {
  const { value: storedTurmas } =
    useSharedState(
      TURMAS_STORAGE_KEY,
      loadTurmas,
      turmasMock
    );

  const { value: ajustes } =
    useSharedState(
      AJUSTES_STORAGE_KEY,
      loadAjustes,
      ajustesMock
    );

  const turmas = useMemo(
    () => ensureProfessorDemoSchedule(storedTurmas),
    [storedTurmas]
  );

  const [turmaId, setTurmaId] =
    useState(initialTurma);

  const [
    disciplinaId,
    setDisciplinaId,
  ] =
    useState("");

  const [tipo, setTipo] =
    useState<TipoAjusteAula>(
      "Reposição"
    );

  const [data, setData] =
    useState(initialData);

  const [inicio, setInicio] =
    useState(
      initialInicio || "08:00"
    );

  const [fim, setFim] =
    useState("08:50");

  const [observacao, setObservacao] =
    useState("");

  const [error, setError] =
    useState<string | null>(null);

  const [success, setSuccess] =
    useState<string | null>(null);

  const professorTurmas =
    useMemo(
      () =>
        getProfessorTurmas(
          turmas,
          PROFESSOR_MOCK_ID
        ),
      [turmas]
    );

  const selectedTurma =
    professorTurmas.find(
      (turma) => turma.id === turmaId
    ) ?? null;

  const disciplinas =
    useMemo(() => {
      if (!selectedTurma) {
        return [];
      }

      return Array.from(
        new Set(
          selectedTurma.horarios
            .filter(
              (horario) =>
                horario.professorId ===
                  PROFESSOR_MOCK_ID &&
                horario.disciplinaId
            )
            .map(
              (horario) =>
                horario.disciplinaId as string
            )
        )
      );
    }, [selectedTurma]);

  const meusAjustes =
    useMemo(
      () =>
        ajustes
          .filter(
            (ajuste) =>
              ajuste.professorId ===
              PROFESSOR_MOCK_ID
          )
          .sort(
            (a, b) =>
              b.data.localeCompare(a.data)
          ),
      [ajustes]
    );

  function handleTurma(value: string) {
    setTurmaId(value);
    setDisciplinaId("");
    setError(null);
    setSuccess(null);
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError(null);
    setSuccess(null);

    if (!selectedTurma) {
      setError(
        "Selecione uma turma vinculada ao seu perfil."
      );
      return;
    }

    if (!disciplinaId) {
      setError("Selecione a disciplina.");
      return;
    }

    if (!data) {
      setError(
        "Informe a data da alteraÃ§Ã£o."
      );
      return;
    }

    if (!inicio || !fim) {
      setError(
        "Informe o horÃ¡rio inicial e final."
      );
      return;
    }

    if (fim <= inicio) {
      setError(
        "O horÃ¡rio final deve ser posterior ao horÃ¡rio inicial."
      );
      return;
    }

    if (!observacao.trim()) {
      setError(
        "Informe o motivo da solicitaÃ§Ã£o."
      );
      return;
    }

    const conflict = findAjusteConflict({
      candidate: {
        turmaId: selectedTurma.id,
        professorId: PROFESSOR_MOCK_ID,
        data,
        inicio,
        fim,
        sala: selectedTurma.sala,
      },
      turma: selectedTurma,
      turmas,
      ajustes,
    });

    if (conflict) {
      setError(conflict);
      return;
    }

    const novoAjuste: AjusteAula = {
      id: `AJUSTE-${Date.now()}`,
      tipo,
      status: "Pendente",
      professorId: PROFESSOR_MOCK_ID,
      turmaId: selectedTurma.id,
      disciplinaId,
      data,
      inicio,
      fim,
      sala: selectedTurma.sala,
      observacao: observacao.trim() || undefined,
    };

    const next = [
      ...ajustes,
      novoAjuste,
    ];

    saveAjustes(next);

    setSuccess(
      "SolicitaÃ§Ã£o enviada para anÃ¡lise administrativa."
    );

    setObservacao("");
  }

  return (
    <div className="exception-stack">
      <section className="exception-form-panel">
        <div className="exception-heading">
          <span className="turmas-kicker">
            SOLICITAÃ‡ÃƒO DOCENTE
          </span>

          <h2>
            Nova alteraÃ§Ã£o de aula
          </h2>

          <p>
            Solicite uma reposiÃ§Ã£o ou antecipaÃ§Ã£o.
            A mudanÃ§a sÃ³ entra no calendÃ¡rio
            apÃ³s aprovaÃ§Ã£o administrativa.
          </p>
        </div>

        <form
          className="exception-form"
          onSubmit={handleSubmit}
        >
          <label>
            Tipo *
            <select
              value={tipo}
              onChange={(event) =>
                setTipo(
                  event.target.value as TipoAjusteAula
                )
              }
            >
              <option>
                ReposiÃ§Ã£o
              </option>

              <option>
                AntecipaÃ§Ã£o
              </option>
            </select>
          </label>

          <label>
            Turma *
            <select
              value={turmaId}
              onChange={(event) =>
                handleTurma(event.target.value)
              }
            >
              <option value="">
                Selecione...
              </option>

              {professorTurmas.map((turma) => (
                <option
                  key={turma.id}
                  value={turma.id}
                >
                  {turma.nome}
                </option>
              ))}
            </select>
          </label>

          <label>
            Disciplina *
            <select
              value={disciplinaId}
              disabled={!selectedTurma}
              onChange={(event) =>
                setDisciplinaId(event.target.value)
              }
            >
              <option value="">
                Selecione...
              </option>

              {disciplinas.map((id) => (
                <option
                  key={id}
                  value={id}
                >
                  {getDisciplinaNome(id)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Data *
            <input
              type="date"
              value={data}
              onChange={(event) =>
                setData(event.target.value)
              }
            />
          </label>

          <label>
            InÃcio *
            <input
              type="time"
              value={inicio}
              onChange={(event) =>
                setInicio(event.target.value)
              }
            />
          </label>

          <label>
            Fim *
            <input
              type="time"
              value={fim}
              onChange={(event) =>
                setFim(event.target.value)
              }
            />
          </label>

          <label className="exception-observation">
            Motivo da solicitaÃ§Ã£o *
            <textarea
              required
              value={observacao}
              placeholder="Descreva o motivo da solicitaÃ§Ã£o..."
              onChange={(event) =>
                setObservacao(event.target.value)
              }
            />
          </label>

          <div className="exception-form-actions">
            {error && (
              <div
                className="turmas-message error"
                role="alert"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                className="turmas-message success"
                role="status"
              >
                {success}
              </div>
            )}

            <button
              type="submit"
              className="turmas-button primary"
            >
              Enviar solicitaÃ§Ã£o
            </button>
          </div>
        </form>
      </section>

      <section className="exception-list-panel">
        <div className="agenda-section-title">
          <div>
            <span className="turmas-kicker">
              ACOMPANHAMENTO
            </span>

            <h2>
              Minhas solicitaÃ§Ãµes
            </h2>
          </div>

          <span>
            {meusAjustes.length}
          </span>
        </div>

        {meusAjustes.length === 0 ? (
          <div className="agenda-empty">
            Nenhuma solicitaÃ§Ã£o registrada.
          </div>
        ) : (
          <div className="exception-list">
            {meusAjustes.map((ajuste) => {
              const turma = turmas.find(
                (item) => item.id === ajuste.turmaId
              );

              return (
                <article
                  key={ajuste.id}
                  className="exception-card"
                >
                  <div>
                    <span
                      className={
                        "exception-status " +
                        ajuste.status.toLowerCase()
                      }
                    >
                      {ajuste.status}
                    </span>

                    <strong>
                      {ajuste.tipo}
                      {" Â· "}
                      {getDisciplinaNome(ajuste.disciplinaId)}
                    </strong>

                    <p>
                      {turma?.nome ?? ajuste.turmaId}
                      {" Â· "}
                      {formatDateBR(ajuste.data)}
                      {" Â· "}
                      {ajuste.inicio}
                      {"â€“"}
                      {ajuste.fim}
                    </p>

                    {ajuste.observacao && (
                      <small>
                        {ajuste.observacao}
                      </small>
                    )}

                    <RequestChat
                      solicitacaoId={ajuste.id}
                      viewer="professor"
                      author={CHAT_TEACHER_NAME}
                      otherParticipantName={CHAT_MANAGER_NAME}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
