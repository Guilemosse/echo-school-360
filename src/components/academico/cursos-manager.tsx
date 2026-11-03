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
} from "@/lib/curriculo/mock-data";

import type {
  CursoModalidade,
  CursoModalidadeStatus,
  CursoModalidadeTipo,
} from "@/lib/curriculo/mock-data";

const STORAGE_KEY =
  "echo_school_cursos_modalidades";

type FormData = {
  codigo: string;
  nome: string;
  tipo: CursoModalidadeTipo;
  etapas: string;
  status: CursoModalidadeStatus;
};

const emptyForm: FormData = {
  codigo: "",
  nome: "",
  tipo: "Curso",
  etapas: "",
  status: "Ativo",
};

function parseEtapas(
  value: string
) {
  return Array.from(
    new Set(
      value
        .split(/[,;\n]/)
        .map(
          (item) =>
            item.trim()
        )
        .filter(Boolean)
    )
  );
}

function loadCursos():
  CursoModalidade[] {
  const fallback =
    cloneCursosModalidadesMock();

  if (
    typeof window ===
    "undefined"
  ) {
    return fallback;
  }

  const raw =
    window.localStorage.getItem(
      STORAGE_KEY
    );

  if (!raw) {
    return fallback;
  }

  try {
    const parsed =
      JSON.parse(raw);

    if (
      !Array.isArray(parsed)
    ) {
      return fallback;
    }

    return parsed.map(
      (item) => ({
        ...item,
        etapas:
          Array.isArray(
            item.etapas
          )
            ? item.etapas
            : [],
      })
    );
  } catch {
    return fallback;
  }
}

export function CursosManager() {
  const [
    cursos,
    setCursos,
  ] = useState<
    CursoModalidade[]
  >([]);

  const [
    form,
    setForm,
  ] =
    useState<FormData>(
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
            loadCursos()
          );
        },
        0
      );

    return () =>
      window.clearTimeout(
        timer
      );
  }, []);

  const filtered =
    useMemo(() => {
      const term =
        search
          .trim()
          .toLowerCase();

      if (!term) {
        return cursos;
      }

      return cursos.filter(
        (item) =>
          [
            item.codigo,
            item.nome,
            item.tipo,
            item.status,
            ...item.etapas,
          ].some(
            (value) =>
              value
                .toLowerCase()
                .includes(
                  term
                )
          )
      );
    }, [
      cursos,
      search,
    ]);

  function persist(
    next:
      CursoModalidade[]
  ) {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(next)
    );

    setCursos(next);
  }

  function clearMessages() {
    setError(null);
    setSuccess(null);
  }

  function validate() {
    const codigo =
      form.codigo.trim();

    const nome =
      form.nome.trim();

    const etapas =
      parseEtapas(
        form.etapas
      );

    if (!codigo) {
      return (
        "Informe o código."
      );
    }

    if (
      !/^[A-Za-z0-9-]{2,20}$/.test(
        codigo
      )
    ) {
      return (
        "O código deve ter de 2 a 20 caracteres, usando letras, números ou hífen."
      );
    }

    if (!nome) {
      return (
        "Informe o nome do curso ou modalidade."
      );
    }

    if (
      etapas.length === 0
    ) {
      return (
        "Informe ao menos uma etapa/período."
      );
    }

    const duplicateCode =
      cursos.some(
        (item) =>
          item.id !==
            editingId &&
          item.codigo
            .toLowerCase() ===
            codigo.toLowerCase()
      );

    if (duplicateCode) {
      return (
        "Já existe um curso ou modalidade com esse código."
      );
    }

    const duplicateName =
      cursos.some(
        (item) =>
          item.id !==
            editingId &&
          item.nome
            .trim()
            .toLowerCase() ===
            nome.toLowerCase()
      );

    if (duplicateName) {
      return (
        "Já existe um curso ou modalidade com esse nome."
      );
    }

    return null;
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

      tipo:
        form.tipo,

      etapas:
        parseEtapas(
          form.etapas
        ),

      status:
        form.status,
    };

    try {
      if (editingId) {
        const current =
          cursos.find(
            (item) =>
              item.id === editingId
          );

        if (!current) {
          setError(
            "Não foi possível localizar o registro para edição. Atualize os registros e tente novamente."
          );
          return;
        }

        persist(
          cursos.map((item) =>
            item.id === editingId
              ? { ...current, ...payload }
              : item
          )
        );

        setSuccess(
          "Curso/modalidade atualizado e salvo com sucesso."
        );
      } else {
        persist([
          ...cursos,
          {
            id: `CUR-${Date.now()}`,
            ...payload,
          },
        ]);

        setSuccess(
          "Curso/modalidade cadastrado e salvo com sucesso."
        );
      }

      setEditingId(null);
      setForm(emptyForm);
    } catch {
      setError(
        "Não foi possível salvar o curso/modalidade. Os dados preenchidos foram preservados; verifique o armazenamento e tente novamente."
      );
      setSuccess(null);
    }
  }

  function edit(
    item:
      CursoModalidade
  ) {
    clearMessages();

    setEditingId(
      item.id
    );

    setForm({
      codigo:
        item.codigo,

      nome:
        item.nome,

      tipo:
        item.tipo,

      etapas:
        item.etapas.join(
          ", "
        ),

      status:
        item.status,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    clearMessages();
  }

  return (
    <div className="cursos-stack">
      <section className="cursos-panel">
        <div className="cursos-panel-header">
          <div>
            <span className="turmas-kicker">
              {editingId
                ? "EDIÇÃO"
                : "NOVO REGISTRO"}
            </span>

            <h2>
              {editingId
                ? "Editar curso ou modalidade"
                : "Cadastrar curso ou modalidade"}
            </h2>

            <p>
              Organize a estrutura
              acadêmica utilizada por
              disciplinas, turmas e
              matrizes curriculares.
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
          className="cursos-form"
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
              placeholder="Ex.: EF"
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
              placeholder="Ex.: Ensino Fundamental"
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
            Tipo *
            <select
              value={
                form.tipo
              }
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    tipo:
                      event
                        .target
                        .value as CursoModalidadeTipo,
                  })
                )
              }
            >
              <option>
                Curso
              </option>

              <option>
                Modalidade
              </option>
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
                        .value as CursoModalidadeStatus,
                  })
                )
              }
            >
              <option>
                Ativo
              </option>

              <option>
                Inativo
              </option>
            </select>
          </label>

          <label className="cursos-full">
            Etapas / períodos *
            <textarea
              value={
                form.etapas
              }
              placeholder="Ex.: 6º Ano, 7º Ano, 8º Ano, 9º Ano"
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    etapas:
                      event
                        .target
                        .value,
                  })
                )
              }
            />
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
                : "Cadastrar"}
            </button>
          </div>
        </form>
      </section>

      <section className="cursos-panel">
        <div className="turmas-list-header">
          <div>
            <span className="turmas-kicker">
              ESTRUTURA ACADÊMICA
            </span>

            <h2>
              Cursos e modalidades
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
            placeholder="Buscar curso/modalidade..."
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
                  Nome
                </th>

                <th>
                  Tipo
                </th>

                <th>
                  Etapas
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
                (item) => (
                  <tr
                    key={
                      item.id
                    }
                  >
                    <td>
                      <strong>
                        {
                          item.codigo
                        }
                      </strong>
                    </td>

                    <td>
                      {
                        item.nome
                      }
                    </td>

                    <td>
                      {
                        item.tipo
                      }
                    </td>

                    <td>
                      {
                        item.etapas.join(
                          ", "
                        )
                      }
                    </td>

                    <td>
                      <span
                        className={
                          `cursos-status ${
                            item.status ===
                            "Inativo"
                              ? "inactive"
                              : "active"
                          }`
                        }
                      >
                        {
                          item.status
                        }
                      </span>
                    </td>

                    <td>
                      <div className="turmas-row-actions">
                        <button
                          type="button"
                          className="text-button"
                          onClick={() =>
                            edit(
                              item
                            )
                          }
                        >
                          Editar
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

          {filtered.length ===
            0 && (
            <div className="cursos-empty">
              Nenhum curso ou
              modalidade
              encontrado.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
