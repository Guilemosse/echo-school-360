"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getDisciplinaNome,
} from "@/lib/academico/mock-data";

import {
  PROFESSOR_MOCK_ID,
  ajustesMock,
  ensureProfessorDemoSchedule,
  formatDateBR,
  getProfessorTurmas,
  loadAjustes,
  saveAjustes,
} from "@/lib/professor/schedule";

import type {
  AjusteAula,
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

type Props = {
  initialTurma?: string;
  initialData?: string;
  initialInicio?: string;
};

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

export function AulasExcepcionaisManager({
  initialTurma = "",
  initialData = "",
  initialInicio = "",
}: Props) {
  const [turmas, setTurmas] =
    useState<Turma[]>(
      turmasMock
    );

  const [ajustes, setAjustes] =
    useState<AjusteAula[]>(
      ajustesMock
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
      initialInicio ||
        "08:00"
    );

  const [fim, setFim] =
    useState("08:50");

  const [observacao, setObservacao] =
    useState("");

  const [error, setError] =
    useState<string | null>(
      null
    );

  const [success, setSuccess] =
    useState<string | null>(
      null
    );

  useEffect(() => {
    const timer =
      window.setTimeout(
        () => {
          setTurmas(
            ensureProfessorDemoSchedule(
              loadTurmas()
            )
          );

          setAjustes(
            loadAjustes()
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
      (turma) =>
        turma.id === turmaId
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
              b.data.localeCompare(
                a.data
              )
          ),
      [ajustes]
    );

  function handleTurma(
    value: string
  ) {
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
      setError(
        "Selecione a disciplina."
      );
      return;
    }

    if (!data) {
      setError(
        "Informe a data da alteração."
      );
      return;
    }

    if (
      !inicio ||
      !fim
    ) {
      setError(
        "Informe o horário inicial e final."
      );
      return;
    }

    if (fim <= inicio) {
      setError(
        "O horário final deve ser posterior ao horário inicial."
      );
      return;
    }
    if (!observacao.trim()) {
  setError(
    "Informe o motivo da solicitação."
  );
  return;
}

    const novoAjuste:
      AjusteAula = {
        id:
          `AJUSTE-${Date.now()}`,

        tipo,

        status:
          "Pendente",

        professorId:
          PROFESSOR_MOCK_ID,

        turmaId:
          selectedTurma.id,

        disciplinaId,

        data,

        inicio,

        fim,

        sala:
          selectedTurma.sala,

        observacao:
          observacao.trim() ||
          undefined,
      };

    const next = [
      ...ajustes,
      novoAjuste,
    ];

    setAjustes(next);
    saveAjustes(next);

    setSuccess(
      "Solicitação enviada para análise administrativa."
    );

    setObservacao("");
  }

  return (
    <div className="exception-stack">
      <section className="exception-form-panel">
        <div className="exception-heading">
          <span className="turmas-kicker">
            SOLICITAÇÃO DOCENTE
          </span>

          <h2>
            Nova alteração de aula
          </h2>

          <p>
            Solicite uma reposição ou antecipação.
            A mudança só entra no calendário
            após aprovação administrativa.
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
                  event.target
                    .value as TipoAjusteAula
                )
              }
            >
              <option>
                Reposição
              </option>

              <option>
                Antecipação
              </option>
            </select>
          </label>

          <label>
            Turma *
            <select
              value={turmaId}
              onChange={(event) =>
                handleTurma(
                  event.target.value
                )
              }
            >
              <option value="">
                Selecione...
              </option>

              {professorTurmas.map(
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
            Disciplina *
            <select
              value={
                disciplinaId
              }
              disabled={
                !selectedTurma
              }
              onChange={(event) =>
                setDisciplinaId(
                  event.target.value
                )
              }
            >
              <option value="">
                Selecione...
              </option>

              {disciplinas.map(
                (id) => (
                  <option
                    key={id}
                    value={id}
                  >
                    {
                      getDisciplinaNome(
                        id
                      )
                    }
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Data *
            <input
              type="date"
              value={data}
              onChange={(event) =>
                setData(
                  event.target.value
                )
              }
            />
          </label>

          <label>
            Início *
            <input
              type="time"
              value={inicio}
              onChange={(event) =>
                setInicio(
                  event.target.value
                )
              }
            />
          </label>

          <label>
            Fim *
            <input
              type="time"
              value={fim}
              onChange={(event) =>
                setFim(
                  event.target.value
                )
              }
            />
          </label>

          <label className="exception-observation">
            Motivo da solicitação *
            <textarea
              required
              value={observacao}
              placeholder="Descreva o motivo da solicitação..."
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
              Enviar solicitação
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
              Minhas solicitações
            </h2>
          </div>

          <span>
            {
              meusAjustes.length
            }
          </span>
        </div>

        {meusAjustes.length ===
        0 ? (
          <div className="agenda-empty">
            Nenhuma solicitação registrada.
          </div>
        ) : (
          <div className="exception-list">
            {meusAjustes.map(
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
                    className="exception-card"
                  >
                    <div>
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
                      </p>

                      {ajuste.observacao && (
                        <small>
                          {
                            ajuste.observacao
                          }
                        </small>
                      )}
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
