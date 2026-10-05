"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  cloneEmentasMock,
  disciplinasMock,
  getDisciplinaNome,
} from "@/lib/curriculo/mock-data";

import {
  createEmenta,
  emptyEmentaForm,
  validateEmenta,
} from "@/lib/ementas/ementas";

import type {
  Ementa,
  EmentaFormData,
} from "@/lib/ementas/ementas";

export function EmentasManager() {
  const [
    form,
    setForm,
  ] =
    useState<EmentaFormData>(
      emptyEmentaForm
    );

  const [
    ementas,
    setEmentas,
  ] = useState<Ementa[]>(
    () =>
      cloneEmentasMock()
  );

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  const disciplinaSelecionada =
    useMemo(
      () =>
        disciplinasMock.find(
          (item) =>
            item.id ===
            form.disciplinaId
        ),
      [form.disciplinaId]
    );

  function updateField(
    field:
      keyof EmentaFormData,
    value: string
  ) {
    setForm(
      (current) => ({
        ...current,
        [field]: value,
      })
    );

    setError("");
    setSuccess("");
  }

  function handleSubmit(
    event:
      React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const validation =
      validateEmenta(
        form,
        ementas
      );

    if (!validation.valid) {
      setError(
        validation.message
      );

      setSuccess("");

      return;
    }

    const novaEmenta =
      createEmenta(form);

    setEmentas(
      (current) => [
        ...current,
        novaEmenta,
      ]
    );

    setForm(
      emptyEmentaForm
    );

    setError("");

    setSuccess(
      "Ementa cadastrada com sucesso."
    );
  }

  return (
    <div className="ementas-stack">
      <section className="ementas-form-card">
        <div className="ementas-heading">
          <div>
            <span className="turmas-kicker">
              CADASTRO
            </span>

            <h2>
              Nova ementa
            </h2>

            <p>
              Vincule a ementa e o
              conteúdo programático
              a uma disciplina.
            </p>
          </div>

          <span className="ementas-demo-tag">
            Ambiente demonstrativo
          </span>
        </div>

        <form
          className="ementas-form"
          onSubmit={
            handleSubmit
          }
          noValidate
        >
          <label className="ementas-field">
            <span>
              Disciplina *
            </span>

            <select
              value={
                form.disciplinaId
              }
              onChange={(
                event
              ) =>
                updateField(
                  "disciplinaId",
                  event.target
                    .value
                )
              }
            >
              <option value="">
                Selecione
              </option>

              {disciplinasMock.map(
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
          </label>

          <div className="ementas-discipline-info">
            <span>
              Carga horária
            </span>

            <strong>
              {disciplinaSelecionada
                ? `${disciplinaSelecionada.cargaHoraria}h`
                : "—"}
            </strong>

            <small>
              Informação da disciplina
              selecionada.
            </small>
          </div>

          <label className="ementas-field ementas-field-full">
            <span>
              Ementa *
            </span>

            <textarea
              rows={5}
              maxLength={2000}
              value={
                form.ementa
              }
              onChange={(
                event
              ) =>
                updateField(
                  "ementa",
                  event.target
                    .value
                )
              }
              placeholder="Descreva a síntese da disciplina..."
            />

            <small>
              {
                form.ementa
                  .trim()
                  .length
              }
              /2000 caracteres
            </small>
          </label>

          <label className="ementas-field ementas-field-full">
            <span>
              Conteúdo programático *
            </span>

            <textarea
              rows={7}
              maxLength={4000}
              value={
                form.conteudoProgramatico
              }
              onChange={(
                event
              ) =>
                updateField(
                  "conteudoProgramatico",
                  event.target
                    .value
                )
              }
              placeholder="Informe os principais conteúdos que compõem a disciplina..."
            />

            <small>
              {
                form
                  .conteudoProgramatico
                  .trim()
                  .length
              }
              /4000 caracteres
            </small>
          </label>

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

          <div className="ementas-form-actions">
            <button
              type="button"
              className="turmas-button secondary"
              onClick={() => {
                setForm(
                  emptyEmentaForm
                );
                setError("");
                setSuccess("");
              }}
            >
              Limpar
            </button>

            <button
              type="submit"
              className="turmas-button primary"
            >
              Cadastrar ementa
            </button>
          </div>
        </form>
      </section>

      <section className="ementas-list-card">
        <div className="ementas-heading">
          <div>
            <span className="turmas-kicker">
              EMENTAS CADASTRADAS
            </span>

            <h2>
              Registros demonstrativos
            </h2>

            <p>
              Dados mockados centralizados
              para demonstração do
              fluxo curricular.
            </p>
          </div>

          <strong className="ementas-count">
            {ementas.length}
          </strong>
        </div>

        {ementas.length === 0 ? (
          <div className="ementas-basic-empty">
            Cadastre uma ementa
            para visualizar o registro.
          </div>
        ) : (
          <div className="ementas-list">
            {ementas.map(
              (item) => {
                const disciplina =
                  disciplinasMock.find(
                    (disciplina) =>
                      disciplina.id ===
                      item.disciplinaId
                  );

                return (
                  <article
                    key={
                      item.id
                    }
                    className="ementas-item"
                  >
                    <div className="ementas-item-header">
                      <div>
                        <span>
                          {
                            getDisciplinaNome(
                              item.disciplinaId
                            )
                          }
                        </span>

                        <strong>
                          {disciplina
                            ? `${disciplina.cargaHoraria}h`
                            : "Carga não definida"}
                        </strong>
                      </div>

                      <span className="ementas-status">
                        CADASTRADA
                      </span>
                    </div>

                    <div className="ementas-item-content">
                      <div>
                        <span>
                          Ementa
                        </span>

                        <p>
                          {
                            item.ementa
                          }
                        </p>
                      </div>

                      <div>
                        <span>
                          Conteúdo
                          programático
                        </span>

                        <p>
                          {
                            item
                              .conteudoProgramatico
                          }
                        </p>
                      </div>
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
