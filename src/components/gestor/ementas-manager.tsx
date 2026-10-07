"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  Disciplina,
} from "@/lib/curriculo/mock-data";

import {
  loadDisciplinas,
  loadEmentas,
  saveEmentas,
} from "@/lib/curriculo/storage";

import {
  createEmenta,
  emptyEmentaForm,
  validateEmenta,
} from "@/lib/ementas/ementas";

import type {
  Ementa,
  EmentaFormData,
} from "@/lib/ementas/ementas";

type EmentasDataState = {
  items: Ementa[];
  error: string;
};

function loadDemoEmentas(
  disciplinas: Disciplina[]
): EmentasDataState {
  try {
    const items =
      loadEmentas();

    const invalid =
      items.some(
        (ementa) =>
          !disciplinas.some(
            (disciplina) =>
              disciplina.id ===
              ementa.disciplinaId
          )
      );

    if (invalid) {
      return {
        items: [],
        error:
          "Não foi possível carregar as ementas demonstrativas. Existem relações curriculares inválidas.",
      };
    }

    return {
      items,
      error: "",
    };
  } catch {
    return {
      items: [],
      error:
        "Não foi possível carregar as ementas demonstrativas. Tente novamente.",
    };
  }
}

export function EmentasManager() {
  const [
    disciplinas,
  ] =
    useState<Disciplina[]>(
      () =>
        loadDisciplinas()
    );

  const [
    form,
    setForm,
  ] =
    useState<EmentaFormData>(
      emptyEmentaForm
    );

  const [
    dataState,
    setDataState,
  ] =
    useState<EmentasDataState>(
      () =>
        loadDemoEmentas(
          disciplinas
        )
    );

  const [
    editingId,
    setEditingId,
  ] =
    useState<string | null>(
      null
    );

  const [
    formError,
    setFormError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  useEffect(() => {
    if (!dataState.error) {
      saveEmentas(
        dataState.items
      );
    }
  }, [dataState]);

  function getDisciplinaNomeAtual(
    disciplinaId?: string
  ) {
    return (
      disciplinas.find(
        (item) =>
          item.id ===
          disciplinaId
      )?.nome ??
      "Não definida"
    );
  }

  const ementas =
    dataState.items;

  const dataError =
    dataState.error;

  const isEditing =
    editingId !== null;

  const disciplinaSelecionada =
    useMemo(
      () =>
        disciplinas.find(
          (item) =>
            item.id ===
            form.disciplinaId
        ),
      [
        disciplinas,
        form.disciplinaId,
      ]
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

    setFormError("");
    setSuccess("");
  }

  function clearForm() {
    setForm(
      emptyEmentaForm
    );

    setEditingId(null);
    setFormError("");
    setSuccess("");
  }

  function startEdit(
    item: Ementa
  ) {
    setEditingId(
      item.id
    );

    setForm({
      disciplinaId:
        item.disciplinaId,
      ementa:
        item.ementa,
      conteudoProgramatico:
        item
          .conteudoProgramatico,
    });

    setFormError("");
    setSuccess("");

    window.requestAnimationFrame(
      () => {
        document
          .getElementById(
            "ementa-form-card"
          )
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }
    );
  }

  function cancelEdit() {
    setForm(
      emptyEmentaForm
    );

    setEditingId(null);
    setFormError("");

    setSuccess(
      "Edição cancelada. Nenhuma alteração foi aplicada."
    );
  }

  function retryLoad() {
    const next =
      loadDemoEmentas(disciplinas);

    setDataState(
      next
    );

    if (next.error) {
      setSuccess("");
      return;
    }

    setSuccess(
      "Dados demonstrativos recarregados."
    );
  }

  function handleSubmit(
    event:
      React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (dataError) {
      setFormError(
        "Os dados curriculares não estão disponíveis para alteração. Tente recarregar os registros."
      );

      setSuccess("");

      return;
    }

    const validation =
      validateEmenta(
        form,
        ementas,
        editingId ??
          undefined,
        disciplinas
      );

    if (!validation.valid) {
      setFormError(
        validation.message
      );

      setSuccess("");

      return;
    }

    try {
      if (editingId) {
        const current =
          ementas.find(
            (item) =>
              item.id ===
              editingId
          );

        if (!current) {
          setFormError(
            "A ementa selecionada para edição não está mais disponível."
          );

          setSuccess("");

          return;
        }

        setDataState(
          (state) => ({
            ...state,
            items:
              state.items.map(
                (item) =>
                  item.id ===
                  editingId
                    ? {
                        ...item,
                        disciplinaId:
                          form.disciplinaId,
                        ementa:
                          form.ementa.trim(),
                        conteudoProgramatico:
                          form
                            .conteudoProgramatico
                            .trim(),
                      }
                    : item
              ),
          })
        );

        setForm(
          emptyEmentaForm
        );

        setEditingId(null);
        setFormError("");

        setSuccess(
          "Ementa atualizada com sucesso."
        );

        return;
      }

      const novaEmenta =
        createEmenta(form);

      setDataState(
        (state) => ({
          ...state,
          items: [
            ...state.items,
            novaEmenta,
          ],
        })
      );

      setForm(
        emptyEmentaForm
      );

      setFormError("");

      setSuccess(
        "Ementa cadastrada com sucesso."
      );
    } catch {
      setFormError(
        "Não foi possível processar a alteração. Os dados digitados foram preservados para uma nova tentativa."
      );

      setSuccess("");
    }
  }

  return (
    <div className="ementas-stack">
      <section
        id="ementa-form-card"
        className="ementas-form-card"
      >
        <div className="ementas-heading">
          <div>
            <span className="turmas-kicker">
              {isEditing
                ? "EDIÇÃO"
                : "CADASTRO"}
            </span>

            <h2>
              {isEditing
                ? "Editar ementa"
                : "Nova ementa"}
            </h2>

            <p>
              {isEditing
                ? "Atualize os dados da ementa selecionada."
                : "Vincule a ementa e o conteúdo programático a uma disciplina."}
            </p>
          </div>

          <span className="ementas-demo-tag">
            Ambiente demonstrativo
          </span>
        </div>

        {isEditing && (
          <div
            className="turmas-message success"
            role="status"
            style={{
              marginBottom: 16,
            }}
          >
            Editando:{" "}
            <strong>
              {getDisciplinaNomeAtual(
                form.disciplinaId
              )}
            </strong>
          </div>
        )}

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

              {disciplinas.map(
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

          {formError && (
            <div
              className="turmas-message error"
              role="alert"
            >
              {formError}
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
            {isEditing ? (
              <>
                <button
                  type="button"
                  className="turmas-button secondary"
                  onClick={
                    cancelEdit
                  }
                >
                  Cancelar edição
                </button>

                <button
                  type="submit"
                  className="turmas-button primary"
                >
                  Salvar alterações
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="turmas-button secondary"
                  onClick={
                    clearForm
                  }
                >
                  Limpar
                </button>

                <button
                  type="submit"
                  className="turmas-button primary"
                >
                  Cadastrar ementa
                </button>
              </>
            )}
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

        {dataError ? (
          <div
            className="ementas-basic-empty"
            role="alert"
          >
            <strong>
              Não foi possível carregar os registros
            </strong>

            <p>
              {dataError}
            </p>

            <button
              type="button"
              className="turmas-button secondary"
              onClick={
                retryLoad
              }
            >
              Tentar novamente
            </button>
          </div>
        ) : ementas.length === 0 ? (
          <div className="ementas-basic-empty">
            <strong>
              Nenhuma ementa cadastrada.
            </strong>

            <p>
              Utilize o formulário acima
              para criar o primeiro registro.
            </p>
          </div>
        ) : (
          <div className="ementas-list">
            {ementas.map(
              (item) => {
                const disciplina =
                  disciplinas.find(
                    (candidate) =>
                      candidate.id ===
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
                            getDisciplinaNomeAtual(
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

                      <div
                        style={{
                          display: "flex",
                          alignItems:
                            "center",
                          gap: 8,
                          flexWrap:
                            "wrap",
                          justifyContent:
                            "flex-end",
                        }}
                      >
                        <span className="ementas-status">
                          CADASTRADA
                        </span>

                        <button
                          type="button"
                          className="turmas-button secondary"
                          onClick={() =>
                            startEdit(
                              item
                            )
                          }
                        >
                          Editar
                        </button>
                      </div>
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
