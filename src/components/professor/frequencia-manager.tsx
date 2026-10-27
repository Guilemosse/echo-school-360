"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { turmasMock } from "@/lib/turmas/mock-data";
import {
    loadTurmas,
    TURMAS_STORAGE_KEY,
} from "@/lib/turmas/storage";
import { useSharedState } from "@/hooks/use-shared-state";
import {
    ATTENDANCE_STATUSES,
    getDemoStudents,
    loadAttendanceSessions,
    saveAttendanceSessions,
    isAttendanceStatus,
} from "@/lib/academico/records";
import type {
    AttendanceSession,
    AttendanceStatus,
} from "@/lib/academico/records";

type Props = {
    initialClassId?: string;
    initialDate?: string;
};

function todayAsIsoDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function FrequenciaManager({
    initialClassId,
    initialDate,
}: Props) {
    const { value: turmas } = useSharedState(
        TURMAS_STORAGE_KEY,
        loadTurmas,
        turmasMock
    );
    const [classId, setClassId] = useState(
        initialClassId ?? turmasMock[0]?.id ?? ""
    );
    const [date, setDate] = useState(initialDate || todayAsIsoDate());
    const [sessions, setSessions] = useState<AttendanceSession[]>([]);
    const [statuses, setStatuses] = useState<Record<string, string>>({});
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setSessions(loadAttendanceSessions());
        }, 0);

        return () => window.clearTimeout(timer);
    }, []);

    const turma = turmas.find((item) => item.id === classId);
    const students = getDemoStudents(classId);
    const currentSession = sessions.find(
        (session) => session.classId === classId && session.date === date
    );

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setStatuses(currentSession?.records ?? {});
        }, 0);

        return () => window.clearTimeout(timer);
    }, [classId, date, currentSession]);

    function saveAttendance(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        setSuccess(null);

        if (!turma || !date || Number.isNaN(Date.parse(`${date}T00:00:00`))) {
            setError("Selecione uma turma e uma data válidas.");
            return;
        }

        const records: Record<string, AttendanceStatus> = {};

        for (const student of students) {
            const status = statuses[student.id];

            if (!isAttendanceStatus(status)) {
                setError(`Selecione uma situação válida para ${student.name}.`);
                return;
            }

            records[student.id] = status;
        }

        const session: AttendanceSession = {
            id: `${classId}-${date}`,
            classId,
            className: turma.nome,
            date,
            records,
        };
        const next = [
            ...sessions.filter((item) => item.id !== session.id),
            session,
        ];

        saveAttendanceSessions(next);
        setSessions(next);
        setSuccess("Chamada salva. Você pode revisá-la pela mesma turma e data.");
    }

    const sessionsForClass = sessions.filter(
        (session) => session.classId === classId
    );

    return (
        <div className="records-stack">
            <section className="records-panel">
                <div className="records-panel-heading">
                    <div>
                        <span className="turmas-kicker">DIÁRIO DE FREQUÊNCIA</span>
                        <h2>Registrar chamada</h2>
                        <p>Uma chamada por turma e data; salvar novamente atualiza o registro.</p>
                    </div>
                </div>

                <form className="records-form records-attendance-form" onSubmit={saveAttendance}>
                    <label>
                        Turma
                        <select
                            value={classId}
                            onChange={(event) => {
                                setClassId(event.target.value);
                                setError(null);
                                setSuccess(null);
                            }}
                        >
                            {turmas.map((item) => (
                                <option key={item.id} value={item.id}>{item.nome}</option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Data da aula
                        <input
                            type="date"
                            value={date}
                            onChange={(event) => {
                                setDate(event.target.value);
                                setError(null);
                                setSuccess(null);
                            }}
                            required
                        />
                    </label>

                    <div className="records-table-wrap records-attendance-table-wrap">
                        <table className="records-table records-attendance-table">
                            <thead>
                                <tr>
                                    <th scope="col">Estudante</th>
                                    <th scope="col">Situação</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map((student) => (
                                    <tr key={student.id}>
                                        <th scope="row">{student.name}</th>
                                        <td>
                                            <select
                                                aria-label={`Frequência de ${student.name}`}
                                                value={statuses[student.id] ?? ""}
                                                onChange={(event) =>
                                                    setStatuses((current) => ({
                                                        ...current,
                                                        [student.id]: event.target.value,
                                                    }))
                                                }
                                                required
                                            >
                                                <option value="">Selecione</option>
                                                {ATTENDANCE_STATUSES.map((status) => (
                                                    <option key={status} value={status}>{status}</option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="records-form-actions">
                        {error && <p className="turmas-message error" role="alert">{error}</p>}
                        {success && <p className="turmas-message success" role="status">{success}</p>}
                        <button className="turmas-button primary" type="submit">
                            {currentSession ? "Atualizar chamada" : "Salvar chamada"}
                        </button>
                    </div>
                </form>

                <p className="records-demo-note">
                    Frequência é calculada apenas com registros “Presente”; justificativas e atrasos permanecem separados.
                </p>
            </section>

            <section className="records-panel">
                <div className="records-panel-heading">
                    <div>
                        <span className="turmas-kicker">ACOMPANHAMENTO</span>
                        <h2>Resumo por estudante</h2>
                    </div>
                    <span className="records-context">{sessionsForClass.length} chamadas registradas</span>
                </div>

                <div className="records-table-wrap">
                    <table className="records-table">
                        <thead>
                            <tr>
                                <th scope="col">Estudante</th>
                                <th scope="col">Presente</th>
                                <th scope="col">Ausente</th>
                                <th scope="col">Justificado</th>
                                <th scope="col">Atraso</th>
                                <th scope="col">Frequência</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student) => {
                                const recordedStatuses = sessionsForClass
                                    .map((session) => session.records[student.id])
                                    .filter(isAttendanceStatus);
                                const presentCount = recordedStatuses.filter(
                                    (status) => status === "Presente"
                                ).length;
                                const percentage = recordedStatuses.length
                                    ? (presentCount / recordedStatuses.length) * 100
                                    : null;

                                return (
                                    <tr key={student.id}>
                                        <th scope="row">{student.name}</th>
                                        {ATTENDANCE_STATUSES.map((status) => (
                                            <td key={status}>
                                                {recordedStatuses.filter((item) => item === status).length}
                                            </td>
                                        ))}
                                        <td>
                                            {percentage === null ? (
                                                <span className="records-status pending">Sem registros</span>
                                            ) : (
                                                <span className={`records-status${percentage < 75 ? " alert" : " complete"}`}>
                                                    {Math.round(percentage)}%
                                                    {percentage < 75 ? " · Atenção" : ""}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <p className="records-demo-note">
                    O aviso abaixo de 75% acompanha o indicador já usado no protótipo; não bloqueia o lançamento.
                </p>
            </section>
        </div>
    );
}