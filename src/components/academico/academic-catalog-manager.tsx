"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { useSharedState } from "@/hooks/use-shared-state";
import {
  ACADEMIC_CATALOG_STORAGE_KEY,
  initialAcademicCatalog,
  loadAcademicCatalog,
  saveAcademicCatalog,
} from "@/lib/academico/catalog";
import type { AcademicCatalog } from "@/lib/academico/catalog";
import type {
  Curso,
  Disciplina,
  Ementa,
  MatrizCurricular,
  Modalidade,
} from "@/lib/academico/mock-data";
import { turmasMock } from "@/lib/turmas/mock-data";
import {
  loadTurmas,
  TURMAS_STORAGE_KEY,
} from "@/lib/turmas/storage";

type CatalogSection = "modalidades" | "cursos" | "disciplinas" | "matrizes";

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalize(value: string) {
  return value.trim().toLocaleLowerCase("pt-BR");
}

export function AcademicCatalogManager() {
  const { value: catalog, error: catalogError } = useSharedState(
    ACADEMIC_CATALOG_STORAGE_KEY,
    loadAcademicCatalog,
    initialAcademicCatalog
  );
  const { value: turmas } = useSharedState(
    TURMAS_STORAGE_KEY,
    loadTurmas,
    turmasMock
  );

  const [section, setSection] = useState<CatalogSection>("modalidades");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [modalidadeId, setModalidadeId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [year, setYear] = useState("2026");
  const [grade, setGrade] = useState("");
  const [workload, setWorkload] = useState("60");
  const [syllabus, setSyllabus] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

  function resetForm(nextSection = section) {
    setSection(nextSection);
    setEditingId(null);
    setName("");
    setModalidadeId("");
    setCourseId("");
    setYear("2026");
    setGrade("");
    setWorkload("60");
    setSyllabus("");
    setSelectedSubjects([]);
    setError(null);
    setSuccess(null);
  }

  function save(nextCatalog: AcademicCatalog, message: string) {
    try {
      saveAcademicCatalog(nextCatalog);
      setSuccess(message);
      setError(null);
      setEditingId(null);
      setName("");
      setModalidadeId("");
      setCourseId("");
      setYear("2026");
      setGrade("");
      setWorkload("60");
      setSyllabus("");
      setSelectedSubjects([]);
    } catch (cause) {
      console.error("Não foi possível salvar o catálogo acadêmico.", cause);
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar o catálogo acadêmico."
      );
      setSuccess(null);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Informe o nome.");
      return;
    }

    if (
      section === "modalidades" &&
      catalog.modalidades.some(
        (item) =>
          item.id !== editingId && normalize(item.nome) === normalize(trimmedName)
      )
    ) {
      setError("Já existe uma modalidade com esse nome.");
      return;
    }

    if (section === "modalidades") {
      const modalidade: Modalidade = {
        id: editingId ?? createId("MOD"),
        nome: trimmedName,
      };
      save(
        {
          ...catalog,
          modalidades: editingId
            ? catalog.modalidades.map((item) =>
                item.id === editingId ? modalidade : item
              )
            : [...catalog.modalidades, modalidade],
        },
        editingId ? "Modalidade atualizada." : "Modalidade cadastrada."
      );
      return;
    }

    if (
      section === "cursos" &&
      catalog.cursos.some(
        (item) =>
          item.id !== editingId && normalize(item.nome) === normalize(trimmedName)
      )
    ) {
      setError("Já existe um curso com esse nome.");
      return;
    }

    if (section === "cursos") {
      if (!catalog.modalidades.some((item) => item.id === modalidadeId)) {
        setError("Selecione uma modalidade válida.");
        return;
      }

      const curso: Curso = {
        id: editingId ?? createId("CUR"),
        nome: trimmedName,
        modalidadeId,
      };
      save(
        {
          ...catalog,
          cursos: editingId
            ? catalog.cursos.map((item) => (item.id === editingId ? curso : item))
            : [...catalog.cursos, curso],
        },
        editingId ? "Curso atualizado." : "Curso cadastrado."
      );
      return;
    }

    if (section === "disciplinas") {
      const numericWorkload = Number(workload);
      const numericYear = Number(year);
      if (
        !Number.isInteger(numericWorkload) ||
        numericWorkload < 1 ||
        !Number.isInteger(numericYear) ||
        numericYear < 2000 ||
        numericYear > 2100
      ) {
        setError("Informe carga horária e ano letivo válidos.");
        return;
      }
      if (!syllabus.trim()) {
        setError("Informe a ementa da disciplina.");
        return;
      }
      if (
        catalog.disciplinas.some(
          (item) =>
            item.id !== editingId &&
            normalize(item.nome) === normalize(trimmedName)
        )
      ) {
        setError("Já existe uma disciplina com esse nome.");
        return;
      }

      const disciplineId = editingId ?? createId("DISC");
      const syllabusId = `${disciplineId}-${numericYear}`;
      const discipline: Disciplina = {
        id: disciplineId,
        nome: trimmedName,
        cargaHoraria: numericWorkload,
        ementaId: syllabusId,
      };
      const ementa: Ementa = {
        id: syllabusId,
        disciplinaId: disciplineId,
        anoLetivo: numericYear,
        descricao: syllabus.trim(),
      };
      save(
        {
          ...catalog,
          disciplinas: editingId
            ? catalog.disciplinas.map((item) =>
                item.id === editingId ? discipline : item
              )
            : [...catalog.disciplinas, discipline],
          ementas: [
            ...catalog.ementas.filter((item) => item.id !== syllabusId),
            ementa,
          ],
        },
        editingId ? "Disciplina atualizada." : "Disciplina cadastrada."
      );
      return;
    }

    const numericYear = Number(year);
    if (!catalog.cursos.some((item) => item.id === courseId)) {
      setError("Selecione um curso válido.");
      return;
    }
    if (
      !Number.isInteger(numericYear) ||
      numericYear < 2000 ||
      numericYear > 2100 ||
      !grade.trim()
    ) {
      setError("Informe ano letivo e ano/série válidos.");
      return;
    }
    if (selectedSubjects.length === 0) {
      setError("Selecione ao menos uma disciplina para a matriz.");
      return;
    }
    if (
      catalog.matrizes.some(
        (item) =>
          item.id !== editingId &&
          item.cursoId === courseId &&
          item.anoLetivo === numericYear &&
          normalize(item.anoSerie) === normalize(grade)
      )
    ) {
      setError("Já existe uma matriz para este curso, ano letivo e série.");
      return;
    }
    const linkedClasses = turmas.filter((turma) => turma.matrizId === editingId);
    if (
      linkedClasses.some(
        (turma) =>
          turma.cursoId !== courseId ||
          Number(turma.anoLetivo) !== numericYear ||
          turma.anoSerie !== grade.trim() ||
          turma.horarios.some(
            (horario) =>
              horario.disciplinaId &&
              !selectedSubjects.includes(horario.disciplinaId)
          )
      )
    ) {
      setError(
        "A matriz vinculada não pode alterar curso, ano letivo, série ou remover disciplinas já alocadas."
      );
      return;
    }
    const matrix: MatrizCurricular = {
      id: editingId ?? createId("MATRIZ"),
      cursoId: courseId,
      nome: trimmedName,
      anoLetivo: numericYear,
      anoSerie: grade.trim(),
      disciplinaIds: selectedSubjects,
    };
    save(
      {
        ...catalog,
        matrizes: editingId
          ? catalog.matrizes.map((item) =>
              item.id === editingId ? matrix : item
            )
          : [...catalog.matrizes, matrix],
      },
      editingId ? "Matriz curricular atualizada." : "Matriz curricular cadastrada."
    );
  }

  function editModalidade(item: Modalidade) {
    resetForm("modalidades");
    setEditingId(item.id);
    setName(item.nome);
  }

  function editCurso(item: Curso) {
    resetForm("cursos");
    setEditingId(item.id);
    setName(item.nome);
    setModalidadeId(item.modalidadeId);
  }

  function editDisciplina(item: Disciplina) {
    resetForm("disciplinas");
    const ementa = catalog.ementas.find((entry) => entry.id === item.ementaId);
    setEditingId(item.id);
    setName(item.nome);
    setWorkload(String(item.cargaHoraria));
    setYear(String(ementa?.anoLetivo ?? 2026));
    setSyllabus(ementa?.descricao ?? "");
  }

  function editMatriz(item: MatrizCurricular) {
    resetForm("matrizes");
    setEditingId(item.id);
    setName(item.nome);
    setCourseId(item.cursoId);
    setYear(String(item.anoLetivo));
    setGrade(item.anoSerie);
    setSelectedSubjects(item.disciplinaIds);
  }

  function remove(sectionToRemove: CatalogSection, id: string) {
    const linked = {
      modalidades: catalog.cursos.some((item) => item.modalidadeId === id),
      cursos:
        catalog.matrizes.some((item) => item.cursoId === id) ||
        turmas.some((item) => item.cursoId === id),
      disciplinas:
        catalog.matrizes.some((item) => item.disciplinaIds.includes(id)) ||
        turmas.some((turma) =>
          turma.horarios.some((horario) => horario.disciplinaId === id)
        ),
      matrizes: turmas.some((item) => item.matrizId === id),
    }[sectionToRemove];

    if (linked) {
      setError("Este registro está relacionado a outros dados e não pode ser excluído.");
      setSuccess(null);
      return;
    }

    const nextCatalog: AcademicCatalog = {
      ...catalog,
      [sectionToRemove]: catalog[sectionToRemove].filter((item) => item.id !== id),
    };
    if (sectionToRemove === "disciplinas") {
      const removed = catalog.disciplinas.find((item) => item.id === id);
      nextCatalog.ementas = catalog.ementas.filter(
        (item) => item.disciplinaId !== id && item.id !== removed?.ementaId
      );
    }
    save(nextCatalog, "Registro excluído.");
  }

  function toggleSubject(id: string) {
    setSelectedSubjects((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <div className="academic-catalog">
      <nav className="academic-catalog-tabs" aria-label="Catálogo acadêmico">
        {(
          [
            ["modalidades", "Modalidades"],
            ["cursos", "Cursos"],
            ["matrizes", "Matrizes"],
            ["disciplinas", "Disciplinas e ementas"],
          ] as const
        ).map(([key, label]) => (
          <button
            className={section === key ? "active" : ""}
            key={key}
            onClick={() => resetForm(key)}
            type="button"
          >
            {label}
          </button>
        ))}
      </nav>

      {(catalogError || error || success) && (
        <div
          className={`turmas-message ${catalogError || error ? "error" : "success"}`}
          role={catalogError || error ? "alert" : "status"}
        >
          {catalogError || error || success}
        </div>
      )}

      <section className="turmas-panel">
        <header className="turmas-panel-header">
          <div>
            <h2>
              {editingId ? "Editar" : "Cadastrar"}{" "}
              {section === "modalidades"
                ? "modalidade"
                : section === "cursos"
                  ? "curso"
                  : section === "matrizes"
                    ? "matriz curricular"
                    : "disciplina e ementa"}
            </h2>
            <p>Os registros são compartilhados com os cadastros de turmas e grades.</p>
          </div>
        </header>

        <form className="turmas-form" onSubmit={submit}>
          <label>
            Nome
            <input
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>

          {section === "cursos" && (
            <label>
              Modalidade
              <select
                onChange={(event) => setModalidadeId(event.target.value)}
                required
                value={modalidadeId}
              >
                <option value="">Selecione</option>
                {catalog.modalidades.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nome}
                  </option>
                ))}
              </select>
            </label>
          )}

          {section === "disciplinas" && (
            <>
              <label>
                Carga horária anual
                <input
                  min="1"
                  onChange={(event) => setWorkload(event.target.value)}
                  required
                  type="number"
                  value={workload}
                />
              </label>
              <label>
                Ano letivo da ementa
                <input
                  max="2100"
                  min="2000"
                  onChange={(event) => setYear(event.target.value)}
                  required
                  type="number"
                  value={year}
                />
              </label>
              <label className="academic-catalog-wide">
                Ementa
                <textarea
                  onChange={(event) => setSyllabus(event.target.value)}
                  required
                  rows={3}
                  value={syllabus}
                />
              </label>
            </>
          )}

          {section === "matrizes" && (
            <>
              <label>
                Curso
                <select
                  onChange={(event) => setCourseId(event.target.value)}
                  required
                  value={courseId}
                >
                  <option value="">Selecione</option>
                  {catalog.cursos.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nome}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Ano letivo
                <input
                  max="2100"
                  min="2000"
                  onChange={(event) => setYear(event.target.value)}
                  required
                  type="number"
                  value={year}
                />
              </label>
              <label>
                Ano ou série
                <input
                  onChange={(event) => setGrade(event.target.value)}
                  required
                  value={grade}
                />
              </label>
              <fieldset className="academic-catalog-wide academic-catalog-subjects">
                <legend>Disciplinas da matriz</legend>
                {catalog.disciplinas.map((item) => (
                  <label key={item.id}>
                    <input
                      checked={selectedSubjects.includes(item.id)}
                      onChange={() => toggleSubject(item.id)}
                      type="checkbox"
                    />
                    {item.nome}
                  </label>
                ))}
              </fieldset>
            </>
          )}

          <div className="turmas-form-actions">
            {editingId && (
              <button
                className="turmas-button secondary"
                onClick={() => resetForm()}
                type="button"
              >
                Cancelar edição
              </button>
            )}
            <button className="turmas-button primary" type="submit">
              {editingId ? "Salvar alterações" : "Cadastrar"}
            </button>
          </div>
        </form>
      </section>

      <section className="turmas-panel">
        <header className="turmas-panel-header">
          <div>
            <h2>
              {section === "modalidades"
                ? "Modalidades cadastradas"
                : section === "cursos"
                  ? "Cursos cadastrados"
                  : section === "matrizes"
                    ? "Matrizes curriculares"
                    : "Disciplinas cadastradas"}
            </h2>
            <p>{catalog[section].length} registro(s)</p>
          </div>
        </header>
        <div className="turmas-table-wrap">
          <table className="turmas-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Detalhes</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {section === "modalidades" &&
                catalog.modalidades.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.nome}</strong></td>
                    <td>Modalidade de ensino</td>
                    <td>{actions(item, section, editModalidade, remove)}</td>
                  </tr>
                ))}
              {section === "cursos" &&
                catalog.cursos.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.nome}</strong></td>
                    <td>{catalog.modalidades.find((mod) => mod.id === item.modalidadeId)?.nome ?? "Modalidade inválida"}</td>
                    <td>{actions(item, section, editCurso, remove)}</td>
                  </tr>
                ))}
              {section === "disciplinas" &&
                catalog.disciplinas.map((item) => {
                  const ementa = catalog.ementas.find((entry) => entry.id === item.ementaId);
                  return (
                    <tr key={item.id}>
                      <td><strong>{item.nome}</strong></td>
                      <td>
                        {item.cargaHoraria} h/ano · Ementa {ementa?.anoLetivo ?? "não cadastrada"}
                        <span>{ementa?.descricao ?? "Sem descrição"}</span>
                      </td>
                      <td>{actions(item, section, editDisciplina, remove)}</td>
                    </tr>
                  );
                })}
              {section === "matrizes" &&
                catalog.matrizes.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.nome}</strong></td>
                    <td>
                      {catalog.cursos.find((curso) => curso.id === item.cursoId)?.nome ?? "Curso inválido"} · {item.anoLetivo} · {item.anoSerie}
                      <span>
                        {item.disciplinaIds
                          .map((id) => catalog.disciplinas.find((subject) => subject.id === id)?.nome)
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </td>
                    <td>{actions(item, section, editMatriz, remove)}</td>
                  </tr>
                ))}
              {catalog[section].length === 0 && (
                <tr>
                  <td colSpan={3}>Nenhum registro cadastrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function actions<T extends { id: string }>(
  item: T,
  section: CatalogSection,
  onEdit: (item: T) => void,
  onRemove: (section: CatalogSection, id: string) => void
) {
  return (
    <div className="academic-catalog-actions">
      <button className="turmas-button secondary" onClick={() => onEdit(item)} type="button">
        Editar
      </button>
      <button
        className="turmas-button secondary"
        onClick={() => onRemove(section, item.id)}
        type="button"
      >
        Excluir
      </button>
    </div>
  );
}
