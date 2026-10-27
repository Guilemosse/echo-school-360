"use client";

import { useEffect, useMemo, useState } from "react";
import {
    ATTENDANCE_ALERT_THRESHOLD,
    getStudentAcademicConditions,
} from "@/lib/academico/conditions";
import {
    demoStudents,
    initialAssessments,
    loadAssessments,
    loadAttendanceSessions,
} from "@/lib/academico/records";
import type {
    AssessmentRecord,
    AttendanceSession,
} from "@/lib/academico/records";
import { turmasMock } from "@/lib/turmas/mock-data";
import { RiskFallbackNotice } from "@/components/gestor/risk-fallback-notice";
import { checkRiskPrerequisites } from "@/lib/risco-evasao/fallback";

type Records = {
    assessments: AssessmentRecord[];
    sessions: AttendanceSession[];
};

function formatPercentage(value: number) {
    return `${new Intl.NumberFormat("pt-BR", {
        maximumFractionDigits: 1,
    }).format(value)}%`;
}

export function StudentConditionsDashboard() {
    const [records, setRecords] = useState<Records>({
        assessments: initialAssessments,
        sessions: [],
    });
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setRecords({
                assessments: loadAssessments(),
                sessions: loadAttendanceSessions(),
            });
            setReady(true);
        }, 0);

        return () => window.clearTimeout(timer);
    }, []);

    const conditions = useMemo(
        () =>
            getStudentAcademicConditions(
                demoStudents,
                records.sessions,
                records.assessments
            ),
        [records]
    );
    const alertCount = conditions.filter((item) => item.hasAlert).length;

    return (
        <div className="records-stack">
            <section className="records-panel">
                <div className="records-panel-heading">
                    <div>
                        <span className="turmas-kicker">ACOMPANHAMENTO ACADÊMICO</span>
                        <h2>Condições de frequência e desempenho</h2>
                        <p>
                            Indicadores calculados a partir das chamadas e notas
                            registradas no diário.
                        </p>
                    </div>
                    <span className="records-context">
                        {ready
                            ? `${alertCount} ${
                                alertCount === 1 ? "estudante" : "estudantes"
                            } com alerta`
                            : "Carregando registros"}
                    </span>
                </div>

                {!ready ? (
                    <p className="records-empty" role="status">
                        Carregando frequência e avaliações registradas…
                    </p>
                ) : (
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(auto-fit, minmax(260px, 1fr))",
                            gap: 14,
                        }}
                    >
                        {conditions.map((condition) => {
                            const turma = turmasMock.find(
                                (item) => item.id === condition.student.classId
                            );
                            const statusLabel = condition.hasAlert
                                ? "ACOMPANHAR"
                                : condition.hasEnoughData
                                    ? "SEM ALERTA"
                                    : "DADOS INSUFICIENTES";
                            const statusClass = condition.hasAlert
                                ? "alert"
                                : condition.hasEnoughData
                                    ? ""
                                    : "pending";

                            // Dados acadêmicos observáveis, sem inferência de score preditivo.
                            const prerequisite = checkRiskPrerequisites({
                                serviceAvailable: true,
                                requiredFields: [
                                    { label: "Frequência registrada", value: condition.attendance?.percentage },
                                    { label: "Duas avaliações comparáveis", value: condition.performance?.latestPercentage },
                                ],
                            });

                            return (
                                <article
                                    key={condition.student.id}
                                    style={{
                                        padding: 16,
                                        border: "1px solid #e0e6ee",
                                        borderRadius: 12,
                                        background: "#fff",
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            flexWrap: "wrap",
                                            alignItems: "flex-start",
                                            justifyContent: "space-between",
                                            gap: 10,
                                        }}
                                    >
                                        <div>
                                            <h3
                                                style={{
                                                    margin: "0 0 4px",
                                                    color: "#203654",
                                                    fontSize: 14,
                                                }}
                                            >
                                                {condition.student.name}
                                            </h3>
                                            <span
                                                style={{
                                                    color: "#8190a3",
                                                    fontSize: 11,
                                                }}
                                            >
                                                {turma?.nome ?? "Turma não identificada"}
                                            </span>
                                        </div>
                                        <span className={`records-status ${statusClass}`}>
                                            {statusLabel}
                                        </span>
                                    </div>

                                    <ul
                                        style={{
                                            margin: "14px 0 0",
                                            paddingLeft: 18,
                                            color: "#536177",
                                            fontSize: 12,
                                            lineHeight: 1.6,
                                        }}
                                    >
                                        {condition.attendance ? (
                                            <li>
                                                Frequência:{" "}
                                                {formatPercentage(
                                                    condition.attendance.percentage
                                                )}{" "}
                                                ({condition.attendance.present}/
                                                {condition.attendance.recordedSessions}{" "}
                                                chamadas com presença)
                                                {condition.attendance.percentage <
                                                ATTENDANCE_ALERT_THRESHOLD
                                                    ? ` — abaixo do limite de ${ATTENDANCE_ALERT_THRESHOLD}%.`
                                                    : ""}
                                            </li>
                                        ) : (
                                            <li>Sem chamadas registradas.</li>
                                        )}

                                        {condition.performance ? (
                                            <li>
                                                Desempenho em{" "}
                                                {condition.performance.subject}:{" "}
                                                {condition.performance.previousAssessment}{" "}
                                                {formatPercentage(
                                                    condition.performance.previousPercentage
                                                )}{" "}
                                                → {condition.performance.latestAssessment}{" "}
                                                {formatPercentage(
                                                    condition.performance.latestPercentage
                                                )}
                                                {condition.performance.dropped
                                                    ? " — queda entre as duas avaliações mais recentes com nota."
                                                    : " — sem queda entre as duas avaliações mais recentes com nota."}
                                            </li>
                                        ) : (
                                            <li>
                                                São necessárias duas avaliações com nota
                                                para verificar a tendência.
                                            </li>
                                        )}
                                    </ul>
                                    {prerequisite.status === "fallback" && (
                                        <div style={{ marginTop: 14 }}>
                                            <RiskFallbackNotice result={prerequisite} />
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                )}

                <p className="records-demo-note">
                    Protótipo: a frequência considera “Presente” sobre as chamadas
                    registradas e gera alerta abaixo de{" "}
                    {ATTENDANCE_ALERT_THRESHOLD}%. A tendência compara, por turma
                    e disciplina, as duas avaliações mais recentes com nota,
                    normalizadas pelo valor máximo. Não são calculadas médias,
                    pesos ou previsões de risco; dados locais de demonstração não
                    substituem análise pedagógica.
                </p>
            </section>
        </div>
    );
}
