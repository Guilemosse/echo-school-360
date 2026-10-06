"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import { turmasMock } from "@/lib/turmas/mock-data";

import {
  loadCursosModalidades,
  loadMatrizesCurriculares,
} from "@/lib/curriculo/storage";

import type {
  CursoModalidade,
  MatrizCurricular,
} from "@/lib/curriculo/mock-data";

import {
  findTurmaScheduleConflict,
} from "@/lib/turmas/conflicts";
import { HorariosEditor } from "@/components/turmas/horarios-editor";

import {
  getOcupacaoPercentual,
  getVagasDisponiveis,
  getVagaStatus,
} from "@/lib/turmas/types";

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
  curso: "",
  cursoId: "",
  matrizId: "",
  unidade: "",
  turno: "Matutino",
  anoLetivo: "2026",
  sala: "",
  status: "Ativa",
  limiteVagas: "30",
  matriculados: "0",
};

function loadTurmas(): Turma[] {
  if (typeof window === "undefined") {
    return turmasMock;
  }

  const stored =
    window.localStorage.getItem(
      STORAGE_KEY
    );

  if (!stored) {
    return turmasMock;
  }

  try {
    const parsed = JSON.parse(stored);

    return Array.isArray(parsed)
      ? parsed.map((turma) => ({
          ...turma,
          horarios: Array.isArray(
            turma.horarios
          )
            ? turma.horarios.filter(
                (horario: unknown) =>
                  typeof horario ===
                    "object" &&
                  horario !== null
              )
            : [],
        }))
      : turmasMock;
  } catch {
    return turmasMock;
  }
}

export function TurmasManager() {
  const [
    cursos,
    setCursos,
  ] = useState<
    CursoModalidade[]
  >([]);

  const [
    matrizes,
    setMatrizes,
  ] = useState<
    MatrizCurricular[]
  >([]);

  const [turmas, setTurmas] =
    useState<Turma[]>(turmasMock);

  const [form, setForm] =
    useState<TurmaFormData>(
      emptyForm
    );

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [error, setError] =
    useState<string | null>(null);

  const [success, setSuccess] =
    useState<string | null>(null);

  const [search, setSearch] =
    useState("");

  const [
    horarioTurmaId,
    setHorarioTurmaId,
  ] = useState<string | null>(null);

  useEffect(() => {
    const timer =
      window.setTimeout(() => {
        const loadedCursos =
          loadCursosModalidades();

        const loadedMatrizes =
          loadMatrizesCurriculares();

        const loadedTurmas =
          loadTurmas().map(
            (turma) => {
              const curso =
                loadedCursos.find(
                  (item) =>
                    item.id ===
                    turma.cursoId
                ) ??
                loadedCursos.find(
                  (item) =>
                    item.nome ===
                    turma.curso
                );

              const matriz =
                loadedMatrizes.find(
                  (item) =>
                    item.id ===
                    turma.matrizId
                ) ??
                loadedMatrizes.find(
                  (item) =>
                    item.cursoId ===
                      curso?.id &&
                    item.etapa ===
                      turma.anoSerie &&
                    item.status ===
                      "Ativa"
                );

              return {
                ...turma,
                cursoId:
                  curso?.id ??
                  turma.cursoId,
                matrizId:
                  matriz?.id ??
                  turma.matrizId,
              };
            }
          );

        setCursos(
          loadedCursos
        );

        setMatrizes(
          loadedMatrizes
        );

        setTurmas(
          loadedTurmas
        );

        const firstCourse =
          loadedCursos.find(
            (item) =>
              item.status ===
              "Ativo"
          );

        setForm(
          (current) => {
            if (
              current.cursoId
            ) {
              return current;
            }

            return {
              ...current,
              curso:
                firstCourse
                  ?.nome ?? "",
              cursoId:
                firstCourse
                  ?.id ?? "",
              anoSerie:
                firstCourse
                  ?.etapas[0] ??
                "",
              matrizId: "",
            };
          }
        );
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

  const matrizesDisponiveis =
    useMemo(
      () =>
        matrizes.filter(
          (item) =>
            item.status ===
              "Ativa" &&
            item.cursoId ===
              form.cursoId &&
            item.etapa ===
              form.anoSerie
        ),
      [
        matrizes,
        form.cursoId,
        form.anoSerie,
      ]
    );

  function handleCursoChange(
    cursoId: string
  ) {
    const curso =
      cursos.find(
        (item) =>
          item.id ===
          cursoId
      );

    const etapa =
      curso?.etapas[0] ??
      "";

    const matriz =
      matrizes.find(
        (item) =>
          item.status ===
            "Ativa" &&
          item.cursoId ===
            cursoId &&
          item.etapa ===
            etapa
      );

    setForm(
      (current) => ({
        ...current,
        curso:
          curso?.nome ??
          "",
        cursoId,
        anoSerie:
          etapa,
        matrizId:
          matriz?.id ??
          "",
      })
    );

    clearMessages();
  }

  function handleEtapaChange(
    etapa: string
  ) {
    const matriz =
      matrizes.find(
        (item) =>
          item.status ===
            "Ativa" &&
          item.cursoId ===
            form.cursoId &&
          item.etapa ===
            etapa
      );

    setForm(
      (current) => ({
        ...current,
        anoSerie:
          etapa,
        matrizId:
          matriz?.id ??
          "",
      })
    );

    clearMessages();
  }

  function validate() {
    if (!form.nome.trim()) {
      return "Informe o nome da turma.";
    }

    if (
      !form.cursoId ||
      !selectedCourse
    ) {
      return "Selecione um curso ou modalidade válido.";
    }

    if (
      !form.anoSerie ||
      !selectedCourse.etapas.includes(
        form.anoSerie
      )
    ) {
      return "Selecione uma etapa/período válida.";
    }

    if (!form.unidade.trim()) {
      return "Informe a unidade escolar.";
    }

    if (!form.sala.trim()) {
      return "Informe a sala.";
    }

    const year =
      Number(form.anoLetivo);

    if (
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2100
    ) {
      return "Informe um ano letivo válido.";
    }

    const limite =
      Number(form.limiteVagas);

    if (
      !Number.isInteger(limite) ||
      limite <= 0
    ) {
      return "O limite de vagas deve ser maior que zero.";
    }

    const matriculados =
      Number(form.matriculados);

    if (
      !Number.isInteger(
        matriculados
      ) ||
      matriculados < 0
    ) {
      return "A quantidade de matriculados não pode ser negativa.";
    }

    if (
      matriculados > limite
    ) {
      return "A quantidade de matriculados não pode ultrapassar o limite de vagas.";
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

    const limite =
      Number(form.limiteVagas);

    const matriculados =
      Number(form.matriculados);

    if (editingId) {
      const currentTurma =
        turmas.find(
          (turma) =>
            turma.id ===
            editingId
        );

      if (!currentTurma) {
        setError(
          "Não foi possível localizar a turma para edição."
        );
        return;
      }

      const updatedTurma: Turma = {
        ...currentTurma,
        nome:
          form.nome.trim(),
        anoSerie:
          form.anoSerie.trim(),
        curso:
          selectedCourse?.nome ??
          form.curso.trim(),
        cursoId:
          form.cursoId,
        matrizId:
          form.matrizId ||
          undefined,
        unidade:
          form.unidade.trim(),
        turno:
          form.turno,
        anoLetivo:
          Number(
            form.anoLetivo
          ),
        sala:
          form.sala.trim(),
        status:
          form.status,
        limiteVagas:
          limite,
        matriculados,
      };

      /*
       * Se a turma já possui grade,
       * alterações de unidade, sala
       * ou ano letivo não podem
       * introduzir conflito.
       */
      const scheduleConflict =
        findTurmaScheduleConflict({
          turma:
            updatedTurma,
          turmas,
        });

      if (scheduleConflict) {
        setError(
          "Não foi possível salvar a turma. " +
          scheduleConflict.message
        );
        return;
      }

      const next =
        turmas.map(
          (turma) =>
            turma.id ===
            editingId
              ? updatedTurma
              : turma
        );

      persist(next);

      setSuccess(
        "Turma atualizada com sucesso."
      );
    } else {
      const duplicate =
        turmas.some(
          (turma) =>
            turma.nome.toLowerCase() ===
              form.nome
                .trim()
                .toLowerCase() &&
            turma.unidade.toLowerCase() ===
              form.unidade
                .trim()
                .toLowerCase() &&
            turma.anoLetivo ===
              Number(
                form.anoLetivo
              )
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
        anoSerie:
          form.anoSerie.trim(),
        curso:
          selectedCourse?.nome ??
          form.curso.trim(),
        cursoId:
          form.cursoId,
        matrizId:
          form.matrizId ||
          undefined,
        unidade:
          form.unidade.trim(),
        turno: form.turno,
        anoLetivo:
          Number(
            form.anoLetivo
          ),
        sala:
          form.sala.trim(),
        status: form.status,
        limiteVagas: limite,
        matriculados,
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

    setEditingId(null);
    setForm(emptyForm);
  }

  function editTurma(
    turma: Turma
  ) {
    clearMessages();

    setEditingId(turma.id);

    setForm({
      nome: turma.nome,
      anoSerie:
        turma.anoSerie,
      curso:
        turma.curso,
      cursoId:
        turma.cursoId ??
        cursos.find(
          (item) =>
            item.nome ===
            turma.curso
        )?.id ??
        "",
      matrizId:
        turma.matrizId ??
        matrizes.find(
          (item) =>
            item.cursoId ===
              (
                turma.cursoId ??
                cursos.find(
                  (course) =>
                    course.nome ===
                    turma.curso
                )?.id
              ) &&
            item.etapa ===
              turma.anoSerie &&
            item.status ===
              "Ativa"
        )?.id ??
        "",
      unidade:
        turma.unidade,
      turno: turma.turno,
      anoLetivo:
        String(
          turma.anoLetivo
        ),
      sala: turma.sala,
      status:
        turma.status,
      limiteVagas:
        String(
          turma.limiteVagas
        ),
      matriculados:
        String(
          turma.matriculados
        ),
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

  function updateHorarios(
    turmaId: string,
    horarios: Turma["horarios"]
  ) {
    const next = turmas.map(
      (turma) =>
        turma.id === turmaId
          ? {
              ...turma,
              horarios,
            }
          : turma
    );

    persist(next);
  }

  const horarioTurma =
    horarioTurmaId
      ? turmas.find(
          (turma) =>
            turma.id ===
            horarioTurmaId
        ) ?? null
      : null;

  const filteredTurmas =
    useMemo(() => {
      const normalized =
        search
          .trim()
          .toLowerCase();

      if (!normalized) {
        return turmas;
      }

      return turmas.filter(
        (turma) =>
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
            .includes(
              normalized
            )
      );
    }, [search, turmas]);

  const resumo =
    useMemo(() => {
      const totalVagas =
        turmas.reduce(
          (total, turma) =>
            total +
            turma.limiteVagas,
          0
        );

      const totalMatriculados =
        turmas.reduce(
          (total, turma) =>
            total +
            turma.matriculados,
          0
        );

      const disponiveis =
        Math.max(
          totalVagas -
            totalMatriculados,
          0
        );

      const lotadas =
        turmas.filter(
          (turma) =>
            getVagasDisponiveis(
              turma
            ) === 0
        ).length;

      return {
        totalVagas,
        totalMatriculados,
        disponiveis,
        lotadas,
      };
    }, [turmas]);

  return (
    <div className="turmas-stack">
      <section className="turmas-capacity-grid">
        <article>
          <span>
            Capacidade total
          </span>
          <strong>
            {resumo.totalVagas}
          </strong>
          <p>
            Vagas configuradas
          </p>
        </article>

        <article>
          <span>
            Matriculados
          </span>
          <strong>
            {
              resumo.totalMatriculados
            }
          </strong>
          <p>
            Ocupação atual
          </p>
        </article>

        <article>
          <span>
            Vagas disponíveis
          </span>
          <strong>
            {resumo.disponiveis}
          </strong>
          <p>
            Na rede cadastrada
          </p>
        </article>

        <article>
          <span>
            Turmas lotadas
          </span>
          <strong>
            {resumo.lotadas}
          </strong>
          <p>
            Sem vagas livres
          </p>
        </article>
      </section>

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
              Defina os dados
              acadêmicos e a
              capacidade da turma.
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
          className="turmas-form"
          onSubmit={
            handleSubmit
          }
          noValidate
        >
          <label>
            Nome da turma *
            <input
              value={form.nome}
              placeholder="Ex.: 8º Ano A"
              onChange={(
                event
              ) =>
                setForm(
                  (
                    current
                  ) => ({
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
            Curso / Modalidade *
            <select
              value={
                form.cursoId
              }
              onChange={(
                event
              ) =>
                handleCursoChange(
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
            Etapa / Série *
            <select
              value={
                form.anoSerie
              }
              disabled={
                !selectedCourse
              }
              onChange={(
                event
              ) =>
                handleEtapaChange(
                  event.target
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
            Matriz curricular
            <select
              value={
                form.matrizId
              }
              onChange={(
                event
              ) =>
                setForm(
                  (current) => ({
                    ...current,
                    matrizId:
                      event.target
                        .value,
                  })
                )
              }
            >
              <option value="">
                {matrizesDisponiveis.length
                  ? "Selecione"
                  : "Sem matriz cadastrada"}
              </option>

              {matrizesDisponiveis.map(
                (matriz) => (
                  <option
                    key={
                      matriz.id
                    }
                    value={
                      matriz.id
                    }
                  >
                    {
                      matriz.nome
                    }
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Unidade escolar *
            <input
              value={
                form.unidade
              }
              placeholder="Ex.: E.M. Prof. João Silva"
              onChange={(
                event
              ) =>
                setForm(
                  (
                    current
                  ) => ({
                    ...current,
                    unidade:
                      event
                        .target
                        .value,
                  })
                )
              }
            />
          </label>

          <label>
            Turno *
            <select
              value={
                form.turno
              }
              onChange={(
                event
              ) =>
                setForm(
                  (
                    current
                  ) => ({
                    ...current,
                    turno:
                      event
                        .target
                        .value as Turno,
                  })
                )
              }
            >
              <option>
                Matutino
              </option>
              <option>
                Vespertino
              </option>
              <option>
                Noturno
              </option>
            </select>
          </label>

          <label>
            Ano letivo *
            <input
              type="number"
              min="2000"
              max="2100"
              value={
                form.anoLetivo
              }
              onChange={(
                event
              ) =>
                setForm(
                  (
                    current
                  ) => ({
                    ...current,
                    anoLetivo:
                      event
                        .target
                        .value,
                  })
                )
              }
            />
          </label>

          <label>
            Sala *
            <input
              value={form.sala}
              placeholder="Ex.: 08"
              onChange={(
                event
              ) =>
                setForm(
                  (
                    current
                  ) => ({
                    ...current,
                    sala:
                      event
                        .target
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
                  (
                    current
                  ) => ({
                    ...current,
                    status:
                      event
                        .target
                        .value as TurmaStatus,
                  })
                )
              }
            >
              <option>
                Ativa
              </option>
              <option>
                Planejada
              </option>
              <option>
                Encerrada
              </option>
            </select>
          </label>

          <label>
            Limite de vagas *
            <input
              type="number"
              min="1"
              value={
                form.limiteVagas
              }
              onChange={(
                event
              ) =>
                setForm(
                  (
                    current
                  ) => ({
                    ...current,
                    limiteVagas:
                      event
                        .target
                        .value,
                  })
                )
              }
            />
          </label>

          <label>
            Matriculados *
            <input
              type="number"
              min="0"
              value={
                form.matriculados
              }
              onChange={(
                event
              ) =>
                setForm(
                  (
                    current
                  ) => ({
                    ...current,
                    matriculados:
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
              {turmas.length ===
              1
                ? ""
                : "s"}
            </h2>
          </div>

          <input
            className="turmas-search"
            placeholder="Buscar turma..."
            value={search}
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
                  Turma
                </th>
                <th>
                  Unidade
                </th>
                <th>
                  Turno
                </th>
                <th>
                  Vagas
                </th>
                <th>
                  Ocupação
                </th>
                <th>
                  Situação
                </th>
                <th>
                  Horários
                </th>
                <th>
                  Ações
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredTurmas.map(
                (turma) => {
                  const disponiveis =
                    getVagasDisponiveis(
                      turma
                    );

                  const ocupacao =
                    getOcupacaoPercentual(
                      turma
                    );

                  const vagaStatus =
                    getVagaStatus(
                      turma
                    );

                  const statusClass =
                    vagaStatus ===
                    "Lotada"
                      ? "lotada"
                      : vagaStatus ===
                          "Quase lotada"
                        ? "quase-lotada"
                        : "disponivel";

                  return (
                    <tr
                      key={
                        turma.id
                      }
                    >
                      <td>
                        <strong>
                          {
                            turma.nome
                          }
                        </strong>

                        <span>
                          {
                            turma.anoSerie
                          }{" "}
                          · Sala{" "}
                          {
                            turma.sala
                          }
                        </span>
                      </td>

                      <td>
                        {
                          turma.unidade
                        }
                      </td>

                      <td>
                        {
                          turma.turno
                        }
                      </td>

                      <td>
                        <strong>
                          {
                            turma.matriculados
                          }
                          /
                          {
                            turma.limiteVagas
                          }
                        </strong>

                        <span>
                          {
                            disponiveis
                          }{" "}
                          disponível
                          {disponiveis ===
                          1
                            ? ""
                            : "is"}
                        </span>
                      </td>

                      <td>
                        <div className="vaga-progress">
                          <div className="vaga-progress-header">
                            <span>
                              {
                                ocupacao
                              }
                              %
                            </span>
                          </div>

                          <div className="vaga-progress-track">
                            <div
                              className={
                                "vaga-progress-fill " +
                                statusClass
                              }
                              style={{
                                width:
                                  `${ocupacao}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={
                            "vaga-badge " +
                            statusClass
                          }
                        >
                          {
                            vagaStatus
                          }
                        </span>
                      </td>

                      <td>
                        <span className="horarios-count">
                          {
                            turma.horarios
                              .length
                          }
                        </span>
                      </td>

                      <td>
                        <div className="turmas-row-actions">
                          <button
                            type="button"
                            className="turmas-edit"
                            onClick={() =>
                              editTurma(
                                turma
                              )
                            }
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            className="turmas-edit"
                            onClick={() => {
                              setHorarioTurmaId(
                                turma.id
                              );

                              window.scrollTo({
                                top:
                                  document.body
                                    .scrollHeight,
                                behavior:
                                  "smooth",
                              });
                            }}
                          >
                            Horários
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }
              )}

              {filteredTurmas
                .length ===
                0 && (
                <tr>
                  <td
                    colSpan={8}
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

      {horarioTurma && (
        <HorariosEditor
          turma={horarioTurma}
          turmas={turmas}
          onChange={(horarios) =>
            updateHorarios(
              horarioTurma.id,
              horarios
            )
          }
          onClose={() =>
            setHorarioTurmaId(
              null
            )
          }
        />
      )}
    </div>
  );
}
