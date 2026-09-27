"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import { turmasMock } from "@/lib/turmas/mock-data";
import type {
  Turma,
  TurmaFormData,
  Turno,
  TurmaStatus,
} from "@/lib/turmas/types";

const STORAGE_KEY = "echo_school_turmas";

const emptyForm: TurmaFormData = {
  nome: "",
  anoSerie: "",
  curso: "Ensino Fundamental",
  unidade: "",
  turno: "Matutino",
  anoLetivo: "2026",
  sala: "",
  status: "Ativa",
};

function loadTurmas(): Turma[] {
  if (typeof window === "undefined") {
    return turmasMock;
  }

  const stored =
    window.localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return turmasMock;
  }

  try {
    const parsed = JSON.parse(stored);

    return Array.isArray(parsed)
      ? parsed
      : turmasMock;
  } catch {
    return turmasMock;
  }
}

export function TurmasManager() {
  const [turmas, setTurmas] =
    useState<Turma[]>(turmasMock);

  const [form, setForm] =
    useState<TurmaFormData>(emptyForm);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [success, setSuccess] =
    useState<string | null>(null);

  const [search, setSearch] =
    useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTurmas(loadTurmas());
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  function persist(next: Turma[]) {
    setTurmas(next);

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(next)
    );
  }

  function clearMessages() {
    setError(null);
    setSuccess(null);
  }

  function validate() {
    if (!form.nome.trim()) {
      return "Informe o nome da turma.";
    }

    if (!form.anoSerie.trim()) {
      return "Informe o ano ou série.";
    }

    if (!form.curso.trim()) {
      return "Informe o curso ou modalidade.";
    }

    if (!form.unidade.trim()) {
      return "Informe a unidade escolar.";
    }

    if (!form.anoLetivo.trim()) {
      return "Informe o ano letivo.";
    }

    const year = Number(form.anoLetivo);

    if (
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2100
    ) {
      return "Informe um ano letivo válido.";
    }

    if (!form.sala.trim()) {
      return "Informe a sala.";
    }

    return null;
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    clearMessages();

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (editingId) {
      const next = turmas.map((turma) =>
        turma.id === editingId
          ? {
              ...turma,
              nome: form.nome.trim(),
              anoSerie: form.anoSerie.trim(),
              curso: form.curso.trim(),
              unidade: form.unidade.trim(),
              turno: form.turno,
              anoLetivo:
                Number(form.anoLetivo),
              sala: form.sala.trim(),
              status: form.status,
            }
          : turma
      );

      persist(next);
      setSuccess(
        "Turma atualizada com sucesso."
      );
    } else {
      const duplicate = turmas.some(
        (turma) =>
          turma.nome.toLowerCase() ===
            form.nome.trim().toLowerCase() &&
          turma.unidade.toLowerCase() ===
            form.unidade
              .trim()
              .toLowerCase() &&
          turma.anoLetivo ===
            Number(form.anoLetivo)
      );

      if (duplicate) {
        setError(
          "Já existe uma turma com esse nome, unidade e ano letivo."
        );
        return;
      }

      const newTurma: Turma = {
        id: `TUR-${Date.now()}`,
        nome: form.nome.trim(),
        anoSerie: form.anoSerie.trim(),
        curso: form.curso.trim(),
        unidade: form.unidade.trim(),
        turno: form.turno,
        anoLetivo:
          Number(form.anoLetivo),
        sala: form.sala.trim(),
        status: form.status,

        /*
         * Valores iniciais temporários.
         * A UI completa será feita na #152.
         */
        limiteVagas: 30,
        matriculados: 0,

        /*
         * A definição de horários será
         * implementada na #153.
         */
        horarios: [],
      };

      persist([
        ...turmas,
        newTurma,
      ]);

      setSuccess(
        "Turma criada com sucesso."
      );
    }

    setForm(emptyForm);
    setEditingId(null);
  }

  function editTurma(turma: Turma) {
    clearMessages();

    setEditingId(turma.id);

    setForm({
      nome: turma.nome,
      anoSerie: turma.anoSerie,
      curso: turma.curso,
      unidade: turma.unidade,
      turno: turma.turno,
      anoLetivo:
        String(turma.anoLetivo),
      sala: turma.sala,
      status: turma.status,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEdit() {
    clearMessages();
    setEditingId(null);
    setForm(emptyForm);
  }

  const filteredTurmas = useMemo(() => {
    const normalized =
      search.trim().toLowerCase();

    if (!normalized) {
      return turmas;
    }

    return turmas.filter((turma) =>
      [
        turma.nome,
        turma.anoSerie,
        turma.curso,
        turma.unidade,
        turma.turno,
        turma.sala,
        turma.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalized)
    );
  }, [search, turmas]);

  return (
    <div className="turmas-stack">
      <section className="turmas-panel">
        <div className="turmas-panel-header">
          <div>
            <span className="turmas-kicker">
              {editingId
                ? "EDIÇÃO"
                : "NOVA TURMA"}
            </span>

            <h2>
              {editingId
                ? "Editar turma"
                : "Cadastrar turma"}
            </h2>

            <p>
              Preencha os dados básicos da
              turma. Vagas e horários serão
              detalhados nas próximas etapas.
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              className="turmas-button secondary"
              onClick={cancelEdit}
            >
              Cancelar edição
            </button>
          )}
        </div>

        <form
          className="turmas-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <label>
            Nome da turma *
            <input
              value={form.nome}
              placeholder="Ex.: 8º Ano A"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  nome: event.target.value,
                }))
              }
            />
          </label>

          <label>
            Ano / Série *
            <input
              value={form.anoSerie}
              placeholder="Ex.: 8º Ano"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  anoSerie:
                    event.target.value,
                }))
              }
            />
          </label>

          <label>
            Curso / Modalidade *
            <select
              value={form.curso}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  curso:
                    event.target.value,
                }))
              }
            >
              <option>
                Ensino Fundamental
              </option>
              <option>
                Educação Infantil
              </option>
              <option>
                Educação de Jovens e Adultos
              </option>
            </select>
          </label>

          <label>
            Unidade escolar *
            <input
              value={form.unidade}
              placeholder="Ex.: E.M. Prof. João Silva"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  unidade:
                    event.target.value,
                }))
              }
            />
          </label>

          <label>
            Turno *
            <select
              value={form.turno}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  turno:
                    event.target
                      .value as Turno,
                }))
              }
            >
              <option>Matutino</option>
              <option>Vespertino</option>
              <option>Noturno</option>
            </select>
          </label>

          <label>
            Ano letivo *
            <input
              type="number"
              min="2000"
              max="2100"
              value={form.anoLetivo}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  anoLetivo:
                    event.target.value,
                }))
              }
            />
          </label>

          <label>
            Sala *
            <input
              value={form.sala}
              placeholder="Ex.: 08"
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  sala: event.target.value,
                }))
              }
            />
          </label>

          <label>
            Status *
            <select
              value={form.status}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  status:
                    event.target
                      .value as TurmaStatus,
                }))
              }
            >
              <option>Ativa</option>
              <option>Planejada</option>
              <option>Encerrada</option>
            </select>
          </label>

          <div className="turmas-form-actions">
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
              {editingId
                ? "Salvar alterações"
                : "Cadastrar turma"}
            </button>
          </div>
        </form>
      </section>

      <section className="turmas-panel">
        <div className="turmas-list-header">
          <div>
            <span className="turmas-kicker">
              TURMAS CADASTRADAS
            </span>

            <h2>
              {turmas.length} turma
              {turmas.length === 1
                ? ""
                : "s"}
            </h2>
          </div>

          <input
            className="turmas-search"
            placeholder="Buscar turma..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <div className="turmas-table-wrap">
          <table className="turmas-table">
            <thead>
              <tr>
                <th>Turma</th>
                <th>Unidade</th>
                <th>Turno</th>
                <th>Ano</th>
                <th>Sala</th>
                <th>Status</th>
                <th>Ação</th>
              </tr>
            </thead>

            <tbody>
              {filteredTurmas.map(
                (turma) => (
                  <tr key={turma.id}>
                    <td>
                      <strong>
                        {turma.nome}
                      </strong>
                      <span>
                        {turma.anoSerie}
                      </span>
                    </td>

                    <td>
                      {turma.unidade}
                    </td>

                    <td>
                      {turma.turno}
                    </td>

                    <td>
                      {turma.anoLetivo}
                    </td>

                    <td>
                      {turma.sala}
                    </td>

                    <td>
                      <span
                        className={
                          "turmas-status " +
                          turma.status
                            .toLowerCase()
                            .replace(
                              " ",
                              "-"
                            )
                        }
                      >
                        {turma.status}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="turmas-edit"
                        onClick={() =>
                          editTurma(turma)
                        }
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                )
              )}

              {filteredTurmas.length ===
                0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="turmas-empty"
                  >
                    Nenhuma turma encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
