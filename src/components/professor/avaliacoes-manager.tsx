"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { turmasMock } from "@/lib/turmas/mock-data";
import {
    getDemoStudents,
    initialAssessments,
    loadAssessments,
    saveAssessments,
    validateAssessment,
    validateGrade,
} from "@/lib/academico/records";
import type { AssessmentRecord } from "@/lib/academico/records";
import {
    ACADEMIC_CATALOG_STORAGE_KEY,
    initialAcademicCatalog,
    loadAcademicCatalog,
} from "@/lib/academico/catalog";
import {
    loadTurmas,
    TURMAS_STORAGE_KEY,
} from "@/lib/turmas/storage";
import { useSharedState } from "@/hooks/use-shared-state";

type Props = {
    initialClassId?: string;
    initialDate?: string;
    initialSubjectId?: string;
};

function createAssessmentId() {
    return `AV-${Date.now()}`;
}

export function AvaliacoesManager({
    initialClassId,
    initialDate,
    initialSubjectId,
}: Props) {
    const { value: turmas } = useSharedState(
        TURMAS_STORAGE_KEY,
        loadTurmas,
        turmasMock
    );
    const { value: catalog } = useSharedState(
        ACADEMIC_CATALOG_STORAGE_KEY,
        loadAcademicCatalog,
        initialAcademicCatalog
    );
    const [assessments, setAssessments] =
        useState<AssessmentRecord[]>(initialAssessments);
    const [selectedId, setSelectedId] = useState(
        initialAssessments[0]?.id ?? ""
    );
    const [draftGrades, setDraftGrades] = useState<
        Record<string, string>
    >({});
    const [title, setTitle] = useState("");
    const [classId, setClassId] = useState(
        initialClassId ?? turmasMock[0]?.id ?? ""
    );
    const [maxScore, setMaxScore] = useState("10");
    const [subjectId, setSubjectId] = useState(
        catalog.disciplinas.some((item) => item.id === initialSubjectId)
            ? initialSubjectId ?? ""
            : "DISC-MAT"
    );
    const [date, setDate] = useState(() => {
        if (
            initialDate &&
            /^\d{4}-\d{2}-\d{2}$/.test(initialDate) &&
            !Number.isNaN(Date.parse(`${initialDate}T00:00:00`))
        ) {
            return initialDate;
        }

        const today = new Date();
        return [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0"),
        ].join("-");
    });
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const stored = loadAssessments();
            setAssessments(stored);
            setSelectedId(stored[0]?.id ?? "");
        }, 0);

        return () => window.clearTimeout(timer);
    }, []);

    const selected = assessments.find(
        (assessment) => assessment.id === selectedId
    );
    const selectedTurma = turmas.find((turma) => turma.id === classId);
    const matriz = catalog.matrizes.find(
        (item) => item.id === selectedTurma?.matrizId
    );
    const disciplinasDaTurma = matriz
        ? catalog.disciplinas.filter((item) =>
              matriz.disciplinaIds.includes(item.id)
          )
        : catalog.disciplinas;
    const activeSubjectId = disciplinasDaTurma.some(
        (item) => item.id === subjectId
    )
        ? subjectId
        : disciplinasDaTurma[0]?.id ?? "";
    const students = selected
        ? getDemoStudents(selected.classId)
        : [];

    useEffect(() => {
        const timer = window.setTimeout(() => {
            if (!selected) {
                setDraftGrades({});
                return;
            }

            setDraftGrades(
                Object.fromEntries(
                    getDemoStudents(selected.classId).map((student) => [
                        student.id,
                        selected.grades[student.id] === undefined
                            ? ""
                            : String(selected.grades[student.id]),
                    ])
                )
            );
        }, 0);

        return () => window.clearTimeout(timer);
    }, [selected]);

    function createAssessment(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setSuccess(null);

        const numericMax = Number(maxScore);
        const validationError = validateAssessment(title, numericMax);

        if (validationError) {
            setError(validationError);
            return;
        }

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(Date.parse(`${date}T00:00:00`))
        ) {
            setError("Informe uma data válida para a avaliação.");
            return;
        }

        const turma = turmas.find((item) => item.id === classId);

        if (!turma) {
            setError("Selecione uma turma válida.");
            return;
        }

        if (!activeSubjectId) {
            setError("Selecione uma disciplina da matriz curricular da turma.");
            return;
        }

        const assessment: AssessmentRecord = {
            id: createAssessmentId(),
            title: title.trim(),
            classId: turma.id,
            className: turma.nome,
            subject:
                disciplinasDaTurma.find((item) => item.id === activeSubjectId)?.nome ??
                "Disciplina não definida",
            subjectId: activeSubjectId,
            date,
            maxScore: numericMax,
            grades: {},
        };
        const next = [...assessments, assessment];

        saveAssessments(next);
        setAssessments(next);
        setSelectedId(assessment.id);
        setTitle("");
        setMaxScore("10");
        setDraftGrades({});
        setSuccess("Avaliação criada. As notas podem ser lançadas agora.");
    }

    function saveGrades(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setSuccess(null);

        if (!selected) {
            setError("Crie ou selecione uma avaliação primeiro.");
            return;
        }

        const grades: Record<string, number> = {};

        for (const student of students) {
            const rawGrade = draftGrades[student.id]?.trim() ?? "";

            if (!rawGrade) {
                continue;
            }

            const grade = Number(rawGrade);
            const validationError = validateGrade(grade, selected.maxScore);

            if (validationError) {
                setError(`${student.name}: ${validationError}`);
                return;
            }

            grades[student.id] = grade;
        }

        const next = assessments.map((assessment) =>
            assessment.id === selected.id
                ? { ...assessment, grades }
                : assessment
        );

        saveAssessments(next);
        setAssessments(next);
        setSuccess("Notas salvas. Campos vazios permanecem pendentes.");
    }

    return (
        <div className="records-stack">
            <section className="records-panel">
                <div className="records-panel-heading">
                    <div>
                        <span className="turmas-kicker">AVALIAÇÕES</span>
                        <h2>Criar avaliação</h2>
                        <p>Defina o valor máximo; cada nota deve ficar dentro dessa faixa.</p>
                    </div>
                </div>

                <form className="records-form" onSubmit={createAssessment}>
                    <label>
                        Nome da avaliação
                        <input
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            maxLength={80}
                            required
                        />
                    </label>

                    <label>
                        Turma
                        <select
                            value={classId}
                            onChange={(event) => setClassId(event.target.value)}
                        >
                            {turmas.map((turma) => (
                                <option key={turma.id} value={turma.id}>
                                    {turma.nome}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Disciplina
                        <select
                            value={activeSubjectId}
                            onChange={(event) => setSubjectId(event.target.value)}
                        >
                            {disciplinasDaTurma.map((discipline) => (
                                <option key={discipline.id} value={discipline.id}>
                                    {discipline.nome}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Data da avaliação
                        <input
                            type="date"
                            value={date}
                            onChange={(event) => setDate(event.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Valor máximo
                        <input
                            type="number"
                            min="0"
                            step="any"
                            value={maxScore}
                            onChange={(event) => setMaxScore(event.target.value)}
                            required
                        />
                    </label>

                    <div className="records-form-actions">
                        <button className="turmas-button primary" type="submit">
                            Criar avaliação
                        </button>
                    </div>
                </form>
            </section>

            {error && <p className="records-feedback turmas-message error" role="alert">{error}</p>}
            {success && <p className="records-feedback turmas-message success" role="status">{success}</p>}

            <section className="records-panel">
                <div className="records-panel-heading">
                    <div>
                        <span className="turmas-kicker">DIÁRIO DE NOTAS</span>
                        <h2>Lançar notas</h2>
                    </div>
                    <label className="records-selection">
                        Avaliação
                        <select
                            value={selectedId}
                            onChange={(event) => {
                                setSelectedId(event.target.value);
                                setError(null);
                                setSuccess(null);
                            }}
                            disabled={assessments.length === 0}
                        >
                            {assessments.map((assessment) => (
                                <option key={assessment.id} value={assessment.id}>
                                    {assessment.className} · {assessment.title} · {assessment.date || "Sem data"}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                {selected ? (
                    <>
                        <div className="records-context">
                            <strong>{selected.className} · {selected.subject} · {selected.date || "Sem data"}</strong>
                            <span>Valor máximo: {selected.maxScore}</span>
                            <span>{Object.keys(selected.grades).length} de {students.length} notas lançadas</span>
                        </div>

                        <form onSubmit={saveGrades}>
                            <div className="records-table-wrap">
                                <table className="records-table">
                                    <thead>
                                        <tr>
                                            <th scope="col">Estudante</th>
                                            <th scope="col">Nota / {selected.maxScore}</th>
                                            <th scope="col">Situação</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.map((student) => {
                                            const grade = draftGrades[student.id] ?? "";

                                            return (
                                                <tr key={student.id}>
                                                    <th scope="row">{student.name}</th>
                                                    <td>
                                                        <input
                                                            aria-label={`Nota de ${student.name}`}
                                                            className="records-grade-input"
                                                            type="number"
                                                            min="0"
                                                            max={selected.maxScore}
                                                            step="any"
                                                            value={grade}
                                                            onChange={(event) =>
                                                                setDraftGrades((current) => ({
                                                                    ...current,
                                                                    [student.id]: event.target.value,
                                                                }))
                                                            }
                                                        />
                                                    </td>
                                                    <td>
                                                        <span className={`records-status${grade === "" ? " pending" : " complete"}`}>
                                                            {grade === "" ? "Pendente" : "Lançada"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            <div className="records-form-actions">
                                <button className="turmas-button primary" type="submit">
                                    Salvar notas
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <p className="records-empty">Nenhuma avaliação cadastrada.</p>
                )}

                <p className="records-demo-note">
                    Turmas e estudantes desta demonstração são dados fictícios locais.
                </p>
            </section>
        </div>
    );
}