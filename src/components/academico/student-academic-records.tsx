"use client";

import { useEffect, useState } from "react";

import {
    ATTENDANCE_STATUSES,
    DEMO_STUDENT_ID,
    demoStudents,
    initialAssessments,
    isAttendanceStatus,
    loadAssessments,
    loadAttendanceSessions,
} from "@/lib/academico/records";
import type {
    AssessmentRecord,
    AttendanceSession,
} from "@/lib/academico/records";
import { turmasMock } from "@/lib/turmas/mock-data";
import { projetarModeloAcademico122 } from "@/lib/academico/modelagem-122";
import { carregarConteudosMinistrados } from "@/lib/academico/conteudo-ministrado";

type Props = {
    section: "grades" | "attendance";
};

function formatScore(score: number) {
    return String(score).replace(".", ",");
}

function formatDate(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return "—";
    }

    return new Date(`${date}T00:00:00`).toLocaleDateString("pt-BR");
}

export function StudentAcademicRecords({ section }: Props) {
    const [assessments, setAssessments] =
        useState<AssessmentRecord[]>(initialAssessments);
    const [sessions, setSessions] =
        useState<AttendanceSession[]>([]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setAssessments(loadAssessments());
            setSessions(loadAttendanceSessions());
        }, 0);

        return () => window.clearTimeout(timer);
    }, []);

    // Diagnóstico adicional, somente leitura; não altera notas nem frequência.
    const snapshot122 = projetarModeloAcademico122({
        alunos: demoStudents,
        frequencias: sessions,
        conteudos: typeof window === "undefined" ? [] : carregarConteudosMinistrados(),
        avaliacoes: assessments,
    });
    const aviso122 = snapshot122.problemas.length > 0
        ? `${snapshot122.problemas.length} inconsistência(s) acadêmica(s) identificada(s).`
        : null;

    const student = demoStudents.find(
        (item) => item.id === DEMO_STUDENT_ID
    );
    const studentClass = turmasMock.find(
        (turma) => turma.id === student?.classId
    );

    if (!student) {
        return <p className="records-empty">Estudante de demonstração não encontrado.</p>;
    }

    if (section === "grades") {
        const grades = assessments.filter(
            (assessment) => assessment.grades[student.id] !== undefined
        );

        return (
            <section className="records-panel">
                {aviso122 && <p role="alert" className="records-demo-note">{aviso122}</p>}
                <div className="records-panel-heading">
                    <div>
                        <span className="turmas-kicker">{student.name.toUpperCase()}</span>
                        <h2>Notas lançadas</h2>
                    </div>
                    <span className="records-context">{grades.length} avaliações com nota</span>
                </div>

                {grades.length > 0 ? (
                    <div className="records-table-wrap">
                        <table className="records-table">
                            <thead>
                                <tr>
                                    <th scope="col">Avaliação</th>
                                    <th scope="col">Turma</th>
                                    <th scope="col">Disciplina</th>
                                    <th scope="col">Data</th>
                                    <th scope="col">Nota</th>
                                </tr>
                            </thead>
                            <tbody>
                                {grades.map((assessment) => (
                                    <tr key={assessment.id}>
                                        <th scope="row">{assessment.title}</th>
                                        <td>{assessment.className}</td>
                                        <td>{assessment.subject}</td>
                                        <td>{formatDate(assessment.date)}</td>
                                        <td>
                                            <strong>
                                                {formatScore(assessment.grades[student.id])}
                                                {" / "}
                                                {formatScore(assessment.maxScore)}
                                            </strong>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="records-empty">Nenhuma nota foi lançada para este estudante.</p>
                )}

                <p className="records-demo-note">
                    Médias não são calculadas porque o projeto ainda não define pesos ou regra de arredondamento.
                </p>
            </section>
        );
    }

    const studentSessions = sessions
        .filter((session) => session.classId === student.classId)
        .map((session) => ({
            date: session.date,
            status: session.records[student.id],
        }))
        .filter((record) => isAttendanceStatus(record.status));
    const presentCount = studentSessions.filter(
        (record) => record.status === "Presente"
    ).length;
    const percentage = studentSessions.length
        ? (presentCount / studentSessions.length) * 100
        : null;

    return (
        <div className="records-stack">
            {aviso122 && <p role="alert" className="records-demo-note">{aviso122}</p>}
            <section className="records-panel">
                <div className="records-panel-heading">
                    <div>
                        <span className="turmas-kicker">{student.name.toUpperCase()} · {studentClass?.nome ?? "Turma"}</span>
                        <h2>Frequência registrada</h2>
                    </div>
                    {percentage !== null && (
                        <span className={`records-status${percentage < 75 ? " alert" : " complete"}`}>
                            {Math.round(percentage)}% de presença
                            {percentage < 75 ? " · Atenção" : ""}
                        </span>
                    )}
                </div>

                {studentSessions.length > 0 ? (
                    <>
                        <div className="records-summary-grid">
                            {ATTENDANCE_STATUSES.map((status) => (
                                <article key={status}>
                                    <span>{status}</span>
                                    <strong>
                                        {studentSessions.filter((item) => item.status === status).length}
                                    </strong>
                                    <p>chamadas</p>
                                </article>
                            ))}
                        </div>

                        <div className="records-table-wrap">
                            <table className="records-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Data</th>
                                        <th scope="col">Situação</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {studentSessions.map((record) => (
                                        <tr key={`${record.date}-${record.status}`}>
                                            <th scope="row">{formatDate(record.date)}</th>
                                            <td>{record.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                ) : (
                    <p className="records-empty">Ainda não há chamadas lançadas para este estudante.</p>
                )}

                <p className="records-demo-note">
                    A porcentagem considera apenas registros “Presente” sobre as chamadas lançadas; demais situações continuam discriminadas.
                </p>
            </section>
        </div>
    );
}