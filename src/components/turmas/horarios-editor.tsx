"use client";

import {
  FormEvent,
  useMemo,
  useState,
} from "react";

import type {
  DiaSemana,
  HorarioTurma,
  Turma,
} from "@/lib/turmas/types";

import {
  findHorarioConflict,
} from "@/lib/turmas/conflicts";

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
};

const emptyForm: HorarioForm = {
  diaSemana: "Segunda-feira",
  inicio: "08:00",
  fim: "08:50",
};

export function HorariosEditor({
  turma,
  turmas,
  onChange,
  onClose,
}: Props) {
  const [form, setForm] =
    useState<HorarioForm>(
      emptyForm
    );

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [success, setSuccess] =
    useState<string | null>(null);

  const horariosOrdenados =
    useMemo(() => {
      return [...turma.horarios].sort(
        (a, b) => {
          const dia =
            ordemDias[a.diaSemana] -
            ordemDias[b.diaSemana];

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
    if (!form.inicio) {
      return "Informe o horário inicial.";
    }

    if (!form.fim) {
      return "Informe o horário final.";
    }

    if (form.fim <= form.inicio) {
      return "O horário final deve ser posterior ao horário inicial.";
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
      setError(validationError);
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
            horario.id === editingId
              ? {
                  ...horario,
                  diaSemana:
                    form.diaSemana,
                  inicio:
                    form.inicio,
                  fim:
                    form.fim,
                }
              : horario
        );

      onChange(next);

      setSuccess(
        "Horário atualizado com sucesso."
      );
    } else {
      const novoHorario: HorarioTurma = {
        id: `HOR-${Date.now()}`,
        diaSemana:
          form.diaSemana,
        inicio: form.inicio,
        fim: form.fim,
      };

      onChange([
        ...turma.horarios,
        novoHorario,
      ]);

      setSuccess(
        "Horário adicionado com sucesso."
      );
    }

    setEditingId(null);
    setForm(emptyForm);
  }

  function handleEdit(
    horario: HorarioTurma
  ) {
    clearMessages();

    setEditingId(horario.id);

    setForm({
      diaSemana:
        horario.diaSemana,
      inicio:
        horario.inicio,
      fim:
        horario.fim,
    });
  }

  function handleDelete(
    id: string
  ) {
    clearMessages();

    const next =
      turma.horarios.filter(
        (horario) =>
          horario.id !== id
      );

    onChange(next);

    if (editingId === id) {
      setEditingId(null);
      setForm(emptyForm);
    }

    setSuccess(
      "Horário removido."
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
            DEFINIÇÃO DE HORÁRIOS
          </span>

          <h2>
            {turma.nome}
          </h2>

          <p>
            {turma.unidade} ·{" "}
            {turma.turno} · Sala{" "}
            {turma.sala}
          </p>
        </div>

        <button
          type="button"
          className="turmas-button secondary"
          onClick={onClose}
        >
          Fechar horários
        </button>
      </div>

      <form
        className="horarios-form"
        onSubmit={handleSubmit}
      >
        <label>
          Dia da semana *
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
            {dias.map((dia) => (
              <option
                key={dia}
                value={dia}
              >
                {dia}
              </option>
            ))}
          </select>
        </label>

        <label>
          Início *
          <input
            type="time"
            value={form.inicio}
            onChange={(event) =>
              setForm(
                (current) => ({
                  ...current,
                  inicio:
                    event.target.value,
                })
              )
            }
          />
        </label>

        <label>
          Fim *
          <input
            type="time"
            value={form.fim}
            onChange={(event) =>
              setForm(
                (current) => ({
                  ...current,
                  fim:
                    event.target.value,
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
              onClick={cancelEdit}
            >
              Cancelar
            </button>
          )}

          <button
            type="submit"
            className="turmas-button primary"
          >
            {editingId
              ? "Salvar horário"
              : "Adicionar horário"}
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
            horário
            {turma.horarios
              .length === 1
              ? ""
              : "s"}
          </span>
        </div>

        {horariosOrdenados.length ===
        0 ? (
          <div className="horarios-empty">
            Nenhum horário definido
            para esta turma.
          </div>
        ) : (
          <div className="horarios-grid">
            {horariosOrdenados.map(
              (horario) => (
                <article
                  key={
                    horario.id
                  }
                  className="horario-card"
                >
                  <div>
                    <span className="horario-dia">
                      {
                        horario.diaSemana
                      }
                    </span>

                    <strong>
                      {
                        horario.inicio
                      }{" "}
                      —{" "}
                      {
                        horario.fim
                      }
                    </strong>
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

      <div className="horarios-info conflict-ready">
        O sistema bloqueia sobreposição
        dentro da própria turma e uso
        simultâneo da mesma sala por
        turmas diferentes.
      </div>
    </section>
  );
}
