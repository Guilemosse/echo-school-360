"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  cloneCursosModalidadesMock,
  cloneMatrizesCurricularesMock,
  disciplinasMock,
} from "@/lib/curriculo/mock-data";

import type {
  CursoModalidade,
  Disciplina,
  MatrizCurricular,
  MatrizCurricularStatus,
} from "@/lib/curriculo/mock-data";

const MATRIX_STORAGE_KEY =
  "echo_school_matrizes_curriculares";

const COURSE_STORAGE_KEY =
  "echo_school_cursos_modalidades";

const DISCIPLINE_STORAGE_KEY =
  "echo_school_disciplinas";

type MatrixForm = {
  codigo: string;
  nome: string;
  cursoId: string;
  etapa: string;
  status: MatrizCurricularStatus;
  disciplinaIds: string[];
};

const emptyForm: MatrixForm = {
  codigo: "",
  nome: "",
  cursoId: "",
  etapa: "",
  status: "Ativa",
  disciplinaIds: [],
};

function readArray<T>(
  key: string,
  fallback: T[]
): T[] {
  if (
    typeof window ===
    "undefined"
  ) {
    return fallback;
  }

  const raw =
    window.localStorage.getItem(
      key
    );

  if (!raw) {
    return fallback;
  }

  try {
    const parsed =
      JSON.parse(raw);

    return Array.isArray(parsed)
      ? parsed
      : fallback;
  } catch {
    return fallback;
  }
}

export function MatrizesManager() {
  const [
    matrizes,
    setMatrizes,
  ] = useState<
    MatrizCurricular[]
  >([]);

  const [
    cursos,
    setCursos,
  ] = useState<
    CursoModalidade[]
  >([]);

  const [
    disciplinas,
    setDisciplinas,
  ] = useState<
    Disciplina[]
  >([]);

  const [
    form,
    setForm,
  ] =
    useState<MatrixForm>(
      emptyForm
    );

  const [
    editingId,
    setEditingId,
  ] =
    useState<
      string | null
    >(null);

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    error,
    setError,
  ] =
    useState<
      string | null
    >(null);

  const [
    success,
    setSuccess,
  ] =
    useState<
      string | null
    >(null);

  useEffect(() => {
    const timer =
      window.setTimeout(
        () => {
          setCursos(
            readArray(
              COURSE_STORAGE_KEY,
              cloneCursosModalidadesMock()
            )
          );

          setDisciplinas(
            readArray(
              DISCIPLINE_STORAGE_KEY,
              disciplinasMock
            )
          );

          setMatrizes(
            readArray(
              MATRIX_STORAGE_KEY,
              cloneMatrizesCurricularesMock()
            )
          );
        },
        0
      );

    return () =>
      window.clearTimeout(
        timer
      );
  }, []);

  const selectedCourse =
    useMemo(
      () =>
        cursos.find(
          (item) =>
            item.id ===
            form.cursoId
        ) ?? null,
      [
        cursos,
        form.cursoId,
      ]
    );

  const eligibleDisciplines =
    useMemo(() => {
      if (
        !selectedCourse ||
        !form.etapa
      ) {
        return [];
      }

      return disciplinas.filter(
        (item) =>
          (
            item.status ??
            "Ativa"
          ) === "Ativa" &&
          (
            !item.curso ||
            item.curso ===
              selectedCourse.nome
          ) &&
          (
            !item.etapa ||
            item.etapa ===
              form.etapa
          )
      );
    }, [
      disciplinas,
      form.etapa,
      selectedCourse,
    ]);

  const filtered =
    useMemo(() => {
      const term =
        search
          .trim()
          .toLowerCase();

      if (!term) {
        return matrizes;
      }

      return matrizes.filter(
        (matrix) => {
          const course =
            cursos.find(
              (item) =>
                item.id ===
                matrix.cursoId
            );

          return [
            matrix.codigo,
            matrix.nome,
            matrix.etapa,
            matrix.status,
            course?.nome ?? "",
          ].some(
            (value) =>
              value
                .toLowerCase()
                .includes(
                  term
                )
          );
        }
      );
    }, [
      cursos,
      matrizes,
      search,
    ]);

  function clearMessages() {
    setError(null);
    setSuccess(null);
  }

  function persist(
    next:
      MatrizCurricular[]
  ) {
    setMatrizes(next);

    window.localStorage.setItem(
      MATRIX_STORAGE_KEY,
      JSON.stringify(next)
    );
  }

  function validate() {
    const codigo =
      form.codigo.trim();

    const nome =
      form.nome.trim();

    if (!codigo) {
      return (
        "Informe o código da matriz."
      );
    }

    if (
      !/^[A-Za-z0-9-]{2,30}$/.test(
        codigo
      )
    ) {
      return (
        "O código deve ter de 2 a 30 caracteres, usando letras, números ou hífen."
      );
    }

    if (!nome) {
      return (
        "Informe o nome da matriz."
      );
    }

    if (
      !selectedCourse
    ) {
      return (
        "Selecione um curso ou modalidade válido."
      );
    }

    if (
      !form.etapa ||
      !selectedCourse.etapas.includes(
        form.etapa
      )
    ) {
      return (
        "Selecione uma etapa válida para o curso/modalidade."
      );
    }

    if (
      form.disciplinaIds.length ===
      0
    ) {
      return (
        "Selecione ao menos uma disciplina."
      );
    }

    const invalidDiscipline =
      form.disciplinaIds.some(
        (id) =>
          !disciplinas.some(
            (item) =>
              item.id === id
          )
      );

    if (
      invalidDiscipline
    ) {
      return (
        "A matriz contém uma disciplina inválida."
      );
    }

    const duplicate =
      matrizes.some(
        (item) =>
          item.id !==
            editingId &&
          item.codigo
            .toLowerCase() ===
            codigo.toLowerCase()
      );

    if (duplicate) {
      return (
        "Já existe uma matriz com esse código."
      );
    }

    return null;
  }

  function handleCourseChange(
    cursoId: string
  ) {
    clearMessages();

    const course =
      cursos.find(
        (item) =>
          item.id ===
          cursoId
      );

    setForm(
      (current) => ({
        ...current,
        cursoId,
        etapa:
          course?.etapas[0] ??
          "",
        disciplinaIds: [],
      })
    );
  }

  function handleStageChange(
    etapa: string
  ) {
    clearMessages();

    setForm(
      (current) => ({
        ...current,
        etapa,
        disciplinaIds: [],
      })
    );
  }

  function toggleDiscipline(
    id: string
  ) {
    clearMessages();

    setForm(
      (current) => ({
        ...current,
        disciplinaIds:
          current
            .disciplinaIds
            .includes(id)
            ? current
                .disciplinaIds
                .filter(
                  (item) =>
                    item !== id
                )
            : [
                ...current
                  .disciplinaIds,
                id,
              ],
      })
    );
  }

  function selectAllEligible() {
    setForm(
      (current) => ({
        ...current,
        disciplinaIds:
          eligibleDisciplines.map(
            (item) =>
              item.id
          ),
      })
    );
  }

  function handleSubmit(
    event:
      FormEvent<HTMLFormElement>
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

    const payload = {
      codigo:
        form.codigo
          .trim()
          .toUpperCase(),

      nome:
        form.nome.trim(),

      cursoId:
        form.cursoId,

      etapa:
        form.etapa,

      disciplinaIds: [
        ...form.disciplinaIds,
      ],

      status:
        form.status,
    };

    if (editingId) {
      const current =
        matrizes.find(
          (item) =>
            item.id ===
            editingId
        );

      if (!current) {
        setError(
          "Não foi possível localizar a matriz para edição."
        );

        return;
      }

      persist(
        matrizes.map(
          (item) =>
            item.id ===
            editingId
              ? {
                  ...current,
                  ...payload,
                }
              : item
        )
      );

      setSuccess(
        "Matriz curricular atualizada com sucesso."
      );
    } else {
      persist([
        ...matrizes,
        {
          id:
            `MATRIX-${Date.now()}`,
          ...payload,
        },
      ]);

      setSuccess(
        "Matriz curricular cadastrada com sucesso."
      );
    }

    setForm(emptyForm);
    setEditingId(null);
  }

  function edit(
    matrix:
      MatrizCurricular
  ) {
    clearMessages();

    setEditingId(
      matrix.id
    );

    setForm({
      codigo:
        matrix.codigo,

      nome:
        matrix.nome,

      cursoId:
        matrix.cursoId,

      etapa:
        matrix.etapa,

      status:
        matrix.status,

      disciplinaIds: [
        ...matrix
          .disciplinaIds,
      ],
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

  function getCourseName(
    cursoId: string
  ) {
    return (
      cursos.find(
        (item) =>
          item.id ===
          cursoId
      )?.nome ??
      "Curso não localizado"
    );
  }

  function getCargaHoraria(
    matrix:
      MatrizCurricular
  ) {
    return matrix
      .disciplinaIds
      .reduce(
        (
          total,
          disciplinaId
        ) =>
          total +
          (
            disciplinas.find(
              (item) =>
                item.id ===
                disciplinaId
            )?.cargaHoraria ??
            0
          ),
        0
      );
  }

  return (
    <div className="matrizes-stack">
      <section className="matrizes-panel">
        <div className="matrizes-panel-header">
          <div>
            <span className="turmas-kicker">
              {editingId
                ? "EDIÇÃO"
                : "NOVA MATRIZ"}
            </span>

            <h2>
              {editingId
                ? "Editar matriz curricular"
                : "Cadastrar matriz curricular"}
            </h2>

            <p>
              Relacione curso,
              etapa e disciplinas
              em uma única
              estrutura curricular.
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              className="turmas-button secondary"
              onClick={
                cancelEdit
              }
            >
              Cancelar edição
            </button>
          )}
        </div>

        <form
          className="matrizes-form"
          onSubmit={
            handleSubmit
          }
          noValidate
        >
          <label>
            Código *
            <input
              value={
                form.codigo
              }
              placeholder="Ex.: EF-6"
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    codigo:
                      event
                        .target
                        .value,
                  })
                )
              }
            />
          </label>

          <label>
            Nome *
            <input
              value={
                form.nome
              }
              placeholder="Ex.: Matriz do 6º Ano"
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    nome:
                      event
                        .target
                        .value,
                  })
                )
              }
            />
          </label>

          <label>
            Curso / modalidade *
            <select
              value={
                form.cursoId
              }
              onChange={(
                event
              ) =>
                handleCourseChange(
                  event
                    .target
                    .value
                )
              }
            >
              <option value="">
                Selecione
              </option>

              {cursos
                .filter(
                  (item) =>
                    item.status ===
                    "Ativo"
                )
                .map(
                  (item) => (
                    <option
                      key={
                        item.id
                      }
                      value={
                        item.id
                      }
                    >
                      {
                        item.nome
                      }
                    </option>
                  )
                )}
            </select>
          </label>

          <label>
            Etapa / período *
            <select
              value={
                form.etapa
              }
              disabled={
                !selectedCourse
              }
              onChange={(
                event
              ) =>
                handleStageChange(
                  event
                    .target
                    .value
                )
              }
            >
              <option value="">
                Selecione
              </option>

              {selectedCourse
                ?.etapas
                .map(
                  (item) => (
                    <option
                      key={
                        item
                      }
                    >
                      {item}
                    </option>
                  )
                )}
            </select>
          </label>

          <label>
            Status *
            <select
              value={
                form.status
              }
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    status:
                      event
                        .target
                        .value as MatrizCurricularStatus,
                  })
                )
              }
            >
              <option>
                Ativa
              </option>

              <option>
                Inativa
              </option>
            </select>
          </label>

          <div className="matrizes-disciplinas">
            <div className="matrizes-disciplinas-header">
              <div>
                <span className="turmas-kicker">
                  DISCIPLINAS
                </span>

                <h3>
                  Componentes da matriz
                </h3>

                <p>
                  Escolha as disciplinas
                  associadas ao curso e
                  à etapa selecionados.
                </p>
              </div>

              {eligibleDisciplines.length >
                0 && (
                <button
                  type="button"
                  className="text-button"
                  onClick={
                    selectAllEligible
                  }
                >
                  Selecionar todas
                </button>
              )}
            </div>

            {!selectedCourse ||
            !form.etapa ? (
              <div className="matrizes-empty">
                Selecione o curso
                e a etapa para
                visualizar as
                disciplinas.
              </div>
            ) : eligibleDisciplines
                .length === 0 ? (
              <div className="matrizes-empty">
                Nenhuma disciplina
                ativa encontrada
                para esta combinação
                de curso e etapa.
              </div>
            ) : (
              <div className="matrizes-discipline-grid">
                {eligibleDisciplines.map(
                  (
                    discipline
                  ) => {
                    const checked =
                      form
                        .disciplinaIds
                        .includes(
                          discipline.id
                        );

                    return (
                      <label
                        key={
                          discipline.id
                        }
                        className={
                          `matrizes-discipline-card ${
                            checked
                              ? "selected"
                              : ""
                          }`
                        }
                      >
                        <input
                          type="checkbox"
                          checked={
                            checked
                          }
                          onChange={() =>
                            toggleDiscipline(
                              discipline.id
                            )
                          }
                        />

                        <span>
                          <strong>
                            {
                              discipline.nome
                            }
                          </strong>

                          <small>
                            {
                              discipline.codigo ??
                              discipline.id
                            }
                            {" · "}
                            {
                              discipline.cargaHoraria
                            }
                            h
                          </small>
                        </span>
                      </label>
                    );
                  }
                )}
              </div>
            )}
          </div>

          <div className="matrizes-actions">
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
                : "Cadastrar matriz"}
            </button>
          </div>
        </form>
      </section>

      <section className="matrizes-panel">
        <div className="turmas-list-header">
          <div>
            <span className="turmas-kicker">
              ORGANIZAÇÃO CURRICULAR
            </span>

            <h2>
              Matrizes cadastradas
            </h2>

            <p>
              {filtered.length}{" "}
              registro(s)
              encontrado(s).
            </p>
          </div>

          <input
            className="turmas-search"
            value={search}
            placeholder="Buscar matriz..."
            onChange={(
              event
            ) =>
              setSearch(
                event.target
                  .value
              )
            }
          />
        </div>

        <div className="turmas-table-wrap">
          <table className="turmas-table">
            <thead>
              <tr>
                <th>
                  Código
                </th>

                <th>
                  Matriz
                </th>

                <th>
                  Curso
                </th>

                <th>
                  Etapa
                </th>

                <th>
                  Disciplinas
                </th>

                <th>
                  Carga total
                </th>

                <th>
                  Status
                </th>

                <th>
                  Ações
                </th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(
                (matrix) => (
                  <tr
                    key={
                      matrix.id
                    }
                  >
                    <td>
                      <strong>
                        {
                          matrix.codigo
                        }
                      </strong>
                    </td>

                    <td>
                      {
                        matrix.nome
                      }
                    </td>

                    <td>
                      {
                        getCourseName(
                          matrix.cursoId
                        )
                      }
                    </td>

                    <td>
                      {
                        matrix.etapa
                      }
                    </td>

                    <td>
                      {
                        matrix
                          .disciplinaIds
                          .length
                      }
                    </td>

                    <td>
                      {
                        getCargaHoraria(
                          matrix
                        )
                      }
                      h
                    </td>

                    <td>
                      <span
                        className={
                          `matrizes-status ${
                            matrix.status ===
                            "Inativa"
                              ? "inactive"
                              : "active"
                          }`
                        }
                      >
                        {
                          matrix.status
                        }
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() =>
                          edit(
                            matrix
                          )
                        }
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

          {filtered.length ===
            0 && (
            <div className="matrizes-empty">
              Nenhuma matriz
              curricular encontrada.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
