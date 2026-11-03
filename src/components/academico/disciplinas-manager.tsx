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
  loadCursosModalidades,
  loadDisciplinas,
  loadEmentas,
  saveDisciplinas,
  saveEmentas,
} from "@/lib/curriculo/storage";

import type {
  CursoModalidade,
  Disciplina,
  EmentaMock,
} from "@/lib/curriculo/mock-data";

type FormData = {
  codigo: string;
  nome: string;
  cargaHoraria: string;
  cursoId: string;
  etapa: string;
  status:
    | "Ativa"
    | "Inativa";
  ementa: string;
  conteudos: string;
  preRequisitos: string;
};

const baseEmptyForm:
  FormData = {
  codigo: "",
  nome: "",
  cargaHoraria: "",
  cursoId: "",
  etapa: "",
  status: "Ativa",
  ementa: "",
  conteudos: "",
  preRequisitos: "",
};

function initialForm(
  cursos:
    CursoModalidade[]
): FormData {
  const curso =
    cursos.find(
      (item) =>
        item.status ===
        "Ativo"
    );

  return {
    ...baseEmptyForm,
    cursoId:
      curso?.id ?? "",
    etapa:
      curso?.etapas[0] ??
      "",
  };
}

export function DisciplinasManager() {
  const [
    disciplinas,
    setDisciplinas,
  ] =
    useState<Disciplina[]>(
      []
    );

  const [
    cursos,
    setCursos,
  ] =
    useState<
      CursoModalidade[]
    >([]);

  const [
    ementas,
    setEmentas,
  ] =
    useState<
      EmentaMock[]
    >([]);

  const [
    form,
    setForm,
  ] =
    useState<FormData>(
      baseEmptyForm
    );

  const [
    editingId,
    setEditingId,
  ] =
    useState<
      string | null
    >(null);

  const [
    selectedId,
    setSelectedId,
  ] =
    useState<
      string | null
    >(null);

  const [
    search,
    setSearch,
  ] =
    useState("");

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
          const loadedCourses =
            loadCursosModalidades();

          setCursos(
            loadedCourses
          );

          setDisciplinas(
            loadDisciplinas()
          );

          setEmentas(
            loadEmentas()
          );

          setForm(
            initialForm(
              loadedCourses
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

  const filtered =
    useMemo(() => {
      const term =
        search
          .trim()
          .toLowerCase();

      if (!term) {
        return disciplinas;
      }

      return disciplinas.filter(
        (item) =>
          [
            item.codigo,
            item.nome,
            item.curso,
            item.etapa,
          ]
            .filter(Boolean)
            .some(
              (value) =>
                String(value)
                  .toLowerCase()
                  .includes(
                    term
                  )
            )
      );
    }, [
      disciplinas,
      search,
    ]);

  const selected =
    disciplinas.find(
      (item) =>
        item.id ===
        selectedId
    ) ?? null;

  const selectedEmenta =
    selected
      ? ementas.find(
          (item) =>
            item.disciplinaId ===
            selected.id
        ) ?? null
      : null;

  function buildEmentas(
    disciplinaId: string
  ): EmentaMock[] {
    const current =
      ementas.find(
        (item) =>
          item.disciplinaId ===
          disciplinaId
      );

    const nextItem:
      EmentaMock = {
      id:
        current?.id ??
        disciplinas.find((item) => item.id === disciplinaId)?.ementaId ??
        `EM-${disciplinaId}`,
      disciplinaId,
      ementa:
        form.ementa
          .trim(),
      conteudoProgramatico:
        form.conteudos
          .trim(),
    };

    const next =
      current
        ? ementas.map(
            (item) =>
              item.id ===
              current.id
                ? nextItem
                : item
          )
        : [
            ...ementas,
            nextItem,
          ];

    return next;
  }

  function clearMessages() {
    setError(null);
    setSuccess(null);
  }

  function resetForm() {
    setEditingId(null);

    setForm(
      initialForm(cursos)
    );
  }

  function handleCourseChange(
    cursoId: string
  ) {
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
      })
    );

    clearMessages();
  }

  function validate() {
    if (
      !form.codigo.trim()
    ) {
      return (
        "Informe o código da disciplina."
      );
    }

    if (
      !/^[A-Za-z0-9-]{3,20}$/.test(
        form.codigo.trim()
      )
    ) {
      return (
        "O código deve ter de 3 a 20 caracteres, usando letras, números ou hífen."
      );
    }

    if (
      !form.nome.trim()
    ) {
      return (
        "Informe o nome da disciplina."
      );
    }

    if (!selectedCourse) {
      return (
        "Selecione um curso ou modalidade válido."
      );
    }

    if (
      !form.etapa ||
      !selectedCourse
        .etapas
        .includes(
          form.etapa
        )
    ) {
      return (
        "Selecione uma etapa/período válida."
      );
    }

    const carga =
      Number(
        form.cargaHoraria
      );

    if (
      !Number.isInteger(
        carga
      ) ||
      carga <= 0 ||
      carga > 1000
    ) {
      return (
        "Informe uma carga horária inteira entre 1 e 1000 horas."
      );
    }

    if (
      !form.ementa.trim()
    ) {
      return (
        "Informe a ementa."
      );
    }

    if (
      !form.conteudos.trim()
    ) {
      return (
        "Informe os conteúdos programáticos."
      );
    }

    const duplicate =
      disciplinas.some(
        (item) =>
          item.id !==
            editingId &&
          String(
            item.codigo ?? ""
          ).toLowerCase() ===
            form.codigo
              .trim()
              .toLowerCase()
      );

    if (duplicate) {
      return (
        "Já existe uma disciplina com esse código."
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

    if (
      validationError ||
      !selectedCourse
    ) {
      setError(
        validationError ??
        "Curso inválido."
      );

      return;
    }

    // Reaproveita o identificador da ementa existente durante a edição.
    // Na criação, usa o mesmo ID determinístico adotado por persistEmenta.
    const disciplinaId = editingId ?? `DISC-${Date.now()}`;
    const ementaExistente = ementas.find(
      (item) => item.disciplinaId === disciplinaId
    );
    const ementaId = ementaExistente?.id ??
      disciplinas.find((item) => item.id === disciplinaId)?.ementaId ??
      `EM-${disciplinaId}`;

    const base = {
      ementaId,
      codigo:
        form.codigo
          .trim()
          .toUpperCase(),

      nome:
        form.nome.trim(),

      cargaHoraria:
        Number(
          form.cargaHoraria
        ),

      cursoId:
        selectedCourse.id,

      curso:
        selectedCourse.nome,

      etapa:
        form.etapa,

      status:
        form.status,

      ementa:
        form.ementa.trim(),

      conteudos:
        form.conteudos.trim(),

      preRequisitos:
        form.preRequisitos
          .trim(),
    } satisfies Omit<
      Disciplina,
      "id"
    >;

    try {
      let nextDisciplinas: Disciplina[];

      if (editingId) {
        const current = disciplinas.find(
          (item) => item.id === editingId
        );

        if (!current) {
          setError(
            "Não foi possível localizar a disciplina para edição. Atualize os registros e tente novamente."
          );
          return;
        }

        nextDisciplinas = disciplinas.map((item) =>
          item.id === editingId
            ? { ...current, ...base }
            : item
        );
      } else {
        nextDisciplinas = [
          ...disciplinas,
          { id: disciplinaId, ...base },
        ];
      }

      const nextEmentas = buildEmentas(disciplinaId);

      // As duas coleções são armazenadas separadamente.
      // Se a segunda gravação falhar, tenta restaurar a primeira.
      saveDisciplinas(nextDisciplinas);

      try {
        saveEmentas(nextEmentas);
      } catch (error) {
        try {
          saveDisciplinas(disciplinas);
        } catch {
          throw new Error(
            "A gravação da ementa falhou e a restauração das disciplinas também falhou."
          );
        }
        throw error;
      }

      setDisciplinas(nextDisciplinas);
      setEmentas(nextEmentas);
      setSuccess(
        editingId
          ? "Disciplina e ementa atualizadas e salvas com sucesso."
          : "Disciplina e ementa cadastradas e salvas com sucesso."
      );
      resetForm();
    } catch (error) {
      setError(
        error instanceof Error &&
        error.message.includes("restauração")
          ? "Falha no armazenamento e na restauração. Confira os registros antes de tentar novamente."
          : "Não foi possível concluir o salvamento. Os dados preenchidos foram preservados."
      );
      setSuccess(null);
    }
  }

  function edit(
    item:
      Disciplina
  ) {
    clearMessages();

    const course =
      coursesForItem(item);

    const ementa =
      ementas.find(
        (candidate) =>
          candidate.disciplinaId ===
          item.id
      );

    setEditingId(
      item.id
    );

    setForm({
      codigo:
        item.codigo ?? "",

      nome:
        item.nome,

      cargaHoraria:
        String(
          item.cargaHoraria
        ),

      cursoId:
        course?.id ?? "",

      etapa:
        item.etapa ??
        course?.etapas[0] ??
        "",

      status:
        item.status ??
        "Ativa",

      ementa:
        ementa?.ementa ??
        item.ementa ??
        "",

      conteudos:
        ementa
          ?.conteudoProgramatico ??
        item.conteudos ??
        "",

      preRequisitos:
        item.preRequisitos ??
        "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function coursesForItem(
    item:
      Disciplina
  ) {
    return (
      coursesById(
        item.cursoId
      ) ??
      cursos.find(
        (course) =>
          course.nome ===
          item.curso
      )
    );
  }

  function coursesById(
    id?: string
  ) {
    return cursos.find(
      (course) =>
        course.id === id
    );
  }

  function cancelEdit() {
    resetForm();
    clearMessages();
  }

  return (
    <div className="disciplinas-stack">
      <section className="disciplinas-panel">
        <div className="disciplinas-panel-header">
          <div>
            <span className="turmas-kicker">
              {editingId
                ? "EDIÇÃO"
                : "NOVA DISCIPLINA"}
            </span>

            <h2>
              {editingId
                ? "Editar disciplina"
                : "Cadastrar disciplina"}
            </h2>

            <p>
              Organize a disciplina,
              sua relação curricular
              e seus conteúdos
              programáticos.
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
          className="disciplinas-form"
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
              placeholder="Ex.: MAT-001"
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    codigo:
                      event.target
                        .value,
                  })
                )
              }
            />
          </label>

          <label>
            Nome da disciplina *
            <input
              value={
                form.nome
              }
              placeholder="Ex.: Matemática"
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    nome:
                      event.target
                        .value,
                  })
                )
              }
            />
          </label>

          <label>
            Curso / Modalidade *
            <select
              value={
                form.cursoId
              }
              onChange={(
                event
              ) =>
                handleCourseChange(
                  event.target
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
                      "Ativo" ||
                    item.id ===
                      form.cursoId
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
            Etapa / Período *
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
                setForm(
                  (current) => ({
                    ...current,
                    etapa:
                      event.target
                        .value,
                  })
                )
              }
            >
              <option value="">
                Selecione
              </option>

              {selectedCourse
                ?.etapas
                .map(
                  (etapa) => (
                    <option
                      key={
                        etapa
                      }
                      value={
                        etapa
                      }
                    >
                      {etapa}
                    </option>
                  )
                )}
            </select>
          </label>

          <label>
            Carga horária (h) *
            <input
              type="number"
              min="1"
              max="1000"
              value={
                form.cargaHoraria
              }
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    cargaHoraria:
                      event.target
                        .value,
                  })
                )
              }
            />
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
                      event.target
                        .value as
                        FormData["status"],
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

          <label className="disciplinas-full">
            Ementa *
            <textarea
              value={
                form.ementa
              }
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    ementa:
                      event.target
                        .value,
                  })
                )
              }
            />
          </label>

          <label className="disciplinas-full">
            Conteúdos programáticos *
            <textarea
              value={
                form.conteudos
              }
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    conteudos:
                      event.target
                        .value,
                  })
                )
              }
            />
          </label>

          <label className="disciplinas-full">
            Pré-requisitos
            <textarea
              value={
                form.preRequisitos
              }
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    preRequisitos:
                      event.target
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
                : "Cadastrar disciplina"}
            </button>
          </div>
        </form>
      </section>

      <section className="disciplinas-panel">
        <div className="turmas-list-header">
          <div>
            <span className="turmas-kicker">
              ESTRUTURA ACADÊMICA
            </span>

            <h2>
              Disciplinas cadastradas
            </h2>

            <p>
              {filtered.length} registro(s)
              encontrado(s).
            </p>
          </div>

          <input
            className="turmas-search"
            value={search}
            placeholder="Buscar disciplina..."
            onChange={(
              event
            ) =>
              setSearch(
                event.target.value
              )
            }
          />
        </div>

        <div className="turmas-table-wrap">
          <table className="turmas-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Disciplina</th>
                <th>Curso / modalidade</th>
                <th>Etapa</th>
                <th>Carga</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map(
                (item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>
                        {item.codigo ??
                          item.id}
                      </strong>
                    </td>

                    <td>
                      <strong>
                        {item.nome}
                      </strong>
                    </td>

                    <td>
                      {item.curso ??
                        "Não definido"}
                    </td>

                    <td>
                      {item.etapa ??
                        "Não definida"}
                    </td>

                    <td>
                      {item.cargaHoraria}h
                    </td>

                    <td>
                      <span
                        className={
                          `disciplinas-status ${
                            item.status ===
                            "Inativa"
                              ? "inactive"
                              : "active"
                          }`
                        }
                      >
                        {item.status ??
                          "Ativa"}
                      </span>
                    </td>

                    <td>
                      <div className="turmas-row-actions">
                        <button
                          type="button"
                          className="text-button"
                          onClick={() =>
                            setSelectedId(
                              item.id
                            )
                          }
                        >
                          Ementa
                        </button>

                        <button
                          type="button"
                          className="text-button"
                          onClick={() =>
                            edit(item)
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

          {!filtered.length && (
            <div className="disciplinas-empty">
              Nenhuma disciplina encontrada.
            </div>
          )}
        </div>
      </section>

      {selected && (
        <section className="disciplinas-panel disciplinas-detail">
          <div className="turmas-list-header">
            <div>
              <span className="turmas-kicker">
                DETALHAMENTO
              </span>

              <h2>
                {selected.codigo}
                {" · "}
                {selected.nome}
              </h2>

              <p>
                {selected.curso}
                {" · "}
                {selected.etapa}
                {" · "}
                {selected.cargaHoraria}h
              </p>
            </div>

            <button
              type="button"
              className="turmas-button secondary"
              onClick={() =>
                setSelectedId(null)
              }
            >
              Fechar
            </button>
          </div>

          <div className="disciplinas-detail-grid">
            <article>
              <span>
                Ementa
              </span>

              <p>
                {selectedEmenta
                  ?.ementa ??
                  selected.ementa ??
                  "Ementa não cadastrada."}
              </p>
            </article>

            <article>
              <span>
                Conteúdos programáticos
              </span>

              <p>
                {selectedEmenta
                  ?.conteudoProgramatico ??
                  selected.conteudos ??
                  "Conteúdos não cadastrados."}
              </p>
            </article>

            <article>
              <span>
                Pré-requisitos
              </span>

              <p>
                {selected.preRequisitos ||
                  "Não possui pré-requisitos informados."}
              </p>
            </article>
          </div>
        </section>
      )}
    </div>
  );
}
