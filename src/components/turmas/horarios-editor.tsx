"use client";

import {
  FormEvent,
  useMemo,
  useState,
} from "react";

import {
  getDisciplinaNome,
  getProfessorNome,
  professoresMock,
} from "@/lib/curriculo/mock-data";

import {
  loadCursosModalidades,
  loadDisciplinas,
  loadMatrizesCurriculares,
} from "@/lib/curriculo/storage";

import { getEmentaDescricao, disciplinasMock } from "@/lib/academico/mock-data";

import {
  findHorarioConflict,
} from "@/lib/turmas/conflicts";

import type {
  DiaSemana,
  HorarioTurma,
  Turma,
} from "@/lib/turmas/types";

type Props = {
  turma: Turma;
  turmas: Turma[];
  onChange: (
    horarios: HorarioTurma[]
  ) => void;
  onClose: () => void;
};

const dias: DiaSemana[] = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
];

const ordemDias: Record<
  DiaSemana,
  number
> = {
  "Segunda-feira": 1,
  "Terça-feira": 2,
  "Quarta-feira": 3,
  "Quinta-feira": 4,
  "Sexta-feira": 5,
};

type HorarioForm = {
  diaSemana: DiaSemana;
  inicio: string;
  fim: string;
  disciplinaId: string;
  professorId: string;
};

const emptyForm: HorarioForm = {
  diaSemana: "Segunda-feira",
  inicio: "08:00",
  fim: "08:50",
  disciplinaId: "",
  professorId: "",
};

export function HorariosEditor({
  turma,
  turmas,
  onChange,
  onClose,
}: Props) {
  const [
    disciplinas,
  ] = useState(
    () =>
      loadDisciplinas()
  );

  const [
    cursos,
  ] = useState(
    () =>
      loadCursosModalidades()
  );

  const [
    matrizes,
  ] = useState(
    () =>
      loadMatrizesCurriculares()
  );

  const [form, setForm] =
    useState<HorarioForm>(
      emptyForm
    );

  const [editingId, setEditingId] =
    useState<string | null>(
      null
    );

  const [error, setError] =
    useState<string | null>(
      null
    );

  const [success, setSuccess] =
    useState<string | null>(
      null
    );

  const disciplinasDisponiveis =
    useMemo(() => {
      const curso =
        cursos.find(
          (item) =>
            item.id ===
            turma.cursoId
        ) ??
        cursos.find(
          (item) =>
            item.nome ===
            turma.curso
        );

      const matriz =
        matrizes.find(
          (item) =>
            item.id ===
            turma.matrizId
        ) ??
        matrizes.find(
          (item) =>
            item.status ===
              "Ativa" &&
            item.cursoId ===
              curso?.id &&
            item.etapa ===
              turma.anoSerie
        );

      if (matriz) {
        return disciplinas.filter(
          (item) =>
            matriz
              .disciplinaIds
              .includes(
                item.id
              ) &&
            (
              item.status ??
              "Ativa"
            ) === "Ativa"
        );
      }

      const compatíveis =
        disciplinas.filter(
          (item) =>
            (
              item.status ??
              "Ativa"
            ) === "Ativa" &&
            (
              !item.curso ||
              item.curso ===
                turma.curso
            ) &&
            (
              !item.etapa ||
              item.etapa ===
                turma.anoSerie
            )
        );

      return compatíveis.length
        ? compatíveis
        : disciplinas.filter(
            (item) =>
              (
                item.status ??
                "Ativa"
              ) === "Ativa"
          );
    }, [
      cursos,
      disciplinas,
      matrizes,
      turma,
    ]);

  const professoresDisponiveis =
    useMemo(() => {
      if (!form.disciplinaId) {
        return professoresMock;
      }

      return professoresMock.filter(
        (professor) =>
          professor.disciplinas.includes(
            form.disciplinaId
          )
      );
    }, [form.disciplinaId]);

  const horariosOrdenados =
    useMemo(() => {
      return [...turma.horarios].sort(
        (a, b) => {
          const dia =
            ordemDias[
              a.diaSemana
            ] -
            ordemDias[
              b.diaSemana
            ];

          if (dia !== 0) {
            return dia;
          }

          return a.inicio.localeCompare(
            b.inicio
          );
        }
      );
    }, [turma.horarios]);

  function clearMessages() {
    setError(null);
    setSuccess(null);
  }

  function validate() {
    if (!form.disciplinaId) {
      return "Selecione a disciplina.";
    }

    if (!form.professorId) {
      return "Selecione o professor.";
    }

    if (!form.inicio) {
      return "Informe o horário inicial.";
    }

    if (!form.fim) {
      return "Informe o horário final.";
    }

    if (
      form.fim <= form.inicio
    ) {
      return "O horário final deve ser posterior ao horário inicial.";
    }

    const professor =
      professoresMock.find(
        (item) =>
          item.id ===
          form.professorId
      );

    if (
      professor &&
      !professor.disciplinas.includes(
        form.disciplinaId
      )
    ) {
      return "O professor selecionado não está associado à disciplina.";
    }

    return null;
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    clearMessages();

    const validationError =
      validate();

    if (validationError) {
      setError(
        validationError
      );
      return;
    }

    const conflict =
      findHorarioConflict({
        turma,
        turmas,
        candidate: {
          diaSemana:
            form.diaSemana,
          inicio:
            form.inicio,
          fim:
            form.fim,
          professorId:
            form.professorId,
        },
        ignoreHorarioId:
          editingId,
      });

    if (conflict) {
      setError(
        conflict.message
      );
      return;
    }

    if (editingId) {
      const next =
        turma.horarios.map(
          (horario) =>
            horario.id ===
            editingId
              ? {
                  ...horario,
                  diaSemana:
                    form.diaSemana,
                  inicio:
                    form.inicio,
                  fim:
                    form.fim,
                  disciplinaId:
                    form.disciplinaId,
                  professorId:
                    form.professorId,
                }
              : horario
        );

      onChange(next);

      setSuccess(
        "Horário atualizado com sucesso."
      );
    } else {
      const novoHorario: HorarioTurma = {
        id:
          `HOR-${Date.now()}`,
        diaSemana:
          form.diaSemana,
        inicio:
          form.inicio,
        fim:
          form.fim,
        disciplinaId:
          form.disciplinaId,
        professorId:
          form.professorId,
      };

      onChange([
        ...turma.horarios,
        novoHorario,
      ]);

      setSuccess(
        "Disciplina e professor alocados com sucesso."
      );
    }

    setEditingId(null);
    setForm(emptyForm);
  }

  function handleEdit(
    horario: HorarioTurma
  ) {
    clearMessages();

    setEditingId(
      horario.id
    );

    setForm({
      diaSemana:
        horario.diaSemana,
      inicio:
        horario.inicio,
      fim:
        horario.fim,
      disciplinaId:
        horario.disciplinaId ??
        "",
      professorId:
        horario.professorId ??
        "",
    });
  }

  function handleDelete(
    id: string
  ) {
    clearMessages();

    onChange(
      turma.horarios.filter(
        (horario) =>
          horario.id !== id
      )
    );

    if (
      editingId === id
    ) {
      setEditingId(null);
      setForm(emptyForm);
    }

    setSuccess(
      "Alocação removida."
    );
  }

  function cancelEdit() {
    clearMessages();

    setEditingId(null);
    setForm(emptyForm);
  }

  return (
    <section className="horarios-panel">
      <div className="horarios-header">
        <div>
          <span className="turmas-kicker">
            GRADE / ALOCAÇÃO
          </span>

          <h2>
            {turma.nome}
          </h2>

          <p>
            {turma.unidade}
            {" · "}
            {turma.turno}
            {" · Sala "}
            {turma.sala}
          </p>
        </div>

        <button
          type="button"
          className="turmas-button secondary"
          onClick={onClose}
        >
          Fechar
        </button>
      </div>

      <form
        className="horarios-form horarios-form-allocation"
        onSubmit={
          handleSubmit
        }
      >
        <label>
          Disciplina *
          <select
            value={
              form.disciplinaId
            }
            onChange={(event) => {
              const disciplinaId =
                event.target.value;

              setForm(
                (current) => ({
                  ...current,
                  disciplinaId,
                  professorId: "",
                })
              );
            }}
          >
            <option value="">
              Selecione...
            </option>

            {disciplinasDisponiveis.map(
              (disciplina) => (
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
          {form.disciplinaId && disciplinasMock.some(
            (disciplina) => disciplina.id === form.disciplinaId && Boolean(disciplina.ementaId)
          ) && (
            <small className="horarios-ementa">
              {getEmentaDescricao(
                disciplinasMock.find((disciplina) => disciplina.id === form.disciplinaId)?.ementaId ?? ""
              )}
            </small>
          )}
        </label>

        <label>
          Professor *
          <select
            value={
              form.professorId
            }
            disabled={
              !form.disciplinaId
            }
            onChange={(event) =>
              setForm(
                (current) => ({
                  ...current,
                  professorId:
                    event.target
                      .value,
                })
              )
            }
          >
            <option value="">
              Selecione...
            </option>

            {professoresDisponiveis.map(
              (professor) => (
                <option
                  key={
                    professor.id
                  }
                  value={
                    professor.id
                  }
                >
                  {
                    professor.nome
                  }
                </option>
              )
            )}
          </select>
        </label>

        <label>
          Dia *
          <select
            value={
              form.diaSemana
            }
            onChange={(event) =>
              setForm(
                (current) => ({
                  ...current,
                  diaSemana:
                    event.target
                      .value as DiaSemana,
                })
              )
            }
          >
            {dias.map(
              (dia) => (
                <option
                  key={dia}
                  value={dia}
                >
                  {dia}
                </option>
              )
            )}
          </select>
        </label>

        <label>
          Início *
          <input
            type="time"
            value={
              form.inicio
            }
            onChange={(event) =>
              setForm(
                (current) => ({
                  ...current,
                  inicio:
                    event.target
                      .value,
                })
              )
            }
          />
        </label>

        <label>
          Fim *
          <input
            type="time"
            value={
              form.fim
            }
            onChange={(event) =>
              setForm(
                (current) => ({
                  ...current,
                  fim:
                    event.target
                      .value,
                })
              )
            }
          />
        </label>

        <div className="horarios-actions">
          {editingId && (
            <button
              type="button"
              className="turmas-button secondary"
              onClick={
                cancelEdit
              }
            >
              Cancelar
            </button>
          )}

          <button
            type="submit"
            className="turmas-button primary"
          >
            {editingId
              ? "Salvar"
              : "Adicionar à grade"}
          </button>
        </div>
      </form>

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

      <div className="horarios-list">
        <div className="horarios-list-title">
          <strong>
            Grade da turma
          </strong>

          <span>
            {
              turma.horarios
                .length
            }{" "}
            aula
            {turma.horarios
              .length === 1
              ? ""
              : "s"}
          </span>
        </div>

        {horariosOrdenados.length ===
        0 ? (
          <div className="horarios-empty">
            Nenhuma disciplina
            alocada nesta turma.
          </div>
        ) : (
          <div className="horarios-grid">
            {horariosOrdenados.map(
              (horario) => (
                <article
                  key={
                    horario.id
                  }
                  className="horario-card horario-card-academic"
                >
                  <div>
                    <span className="horario-dia">
                      {
                        horario.diaSemana
                      }
                    </span>

                    <strong>
                      {
                        getDisciplinaNome(
                          horario.disciplinaId
                        )
                      }
                    </strong>

                    <p>
                      {
                        getProfessorNome(
                          horario.professorId
                        )
                      }
                    </p>

                    <small>
                      {
                        horario.inicio
                      }
                      {" — "}
                      {
                        horario.fim
                      }
                    </small>
                  </div>

                  <div className="horario-card-actions">
                    <button
                      type="button"
                      onClick={() =>
                        handleEdit(
                          horario
                        )
                      }
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(
                          horario.id
                        )
                      }
                    >
                      Remover
                    </button>
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </div>
    </section>
  );
}
