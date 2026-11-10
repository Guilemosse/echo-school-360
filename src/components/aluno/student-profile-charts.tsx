"use client";

import { useEffect, useMemo, useState } from "react";

import {
  DEMO_STUDENT_ID,
  demoStudents,
  initialAssessments,
  loadAssessments,
  loadAttendanceSessions,
} from "@/lib/academico/records";
import type {
  AssessmentRecord,
  AttendanceSession,
  AttendanceStatus,
} from "@/lib/academico/records";
import {
  getAttendanceSummary,
  getStudentAttendanceSeries,
  getStudentGradeSeries,
} from "@/lib/academico/student-charts";
import { subscribeAcademicDataChanged } from "@/lib/academico/state-events";

type AcademicRecords = {
  assessments: AssessmentRecord[];
  sessions: AttendanceSession[];
};

const initialRecords: AcademicRecords = {
  assessments: initialAssessments,
  sessions: [],
};

const chartWidth = 640;
const chartHeight = 220;
const chartPadding = { top: 16, right: 20, bottom: 36, left: 44 };

const statusLabels: AttendanceStatus[] = [
  "Presente",
  "Ausente",
  "Justificado",
  "Atraso",
];

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function formatGrade(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
  }).format(value);
}

function getCoordinates(values: number[], maximum: number) {
  const innerWidth =
    chartWidth - chartPadding.left - chartPadding.right;
  const innerHeight =
    chartHeight - chartPadding.top - chartPadding.bottom;

  return values.map((value, index) => ({
    x:
      values.length === 1
        ? chartPadding.left + innerWidth / 2
        : chartPadding.left +
          (index / (values.length - 1)) * innerWidth,
    y:
      chartPadding.top +
      innerHeight -
      (Math.min(Math.max(value, 0), maximum) / maximum) * innerHeight,
  }));
}

function GradeChart({
  points,
}: {
  points: ReturnType<typeof getStudentGradeSeries>;
}) {
  const coordinates = getCoordinates(
    points.map((point) => point.normalizedGrade),
    10
  );
  const bottom = chartHeight - chartPadding.bottom;
  const right = chartWidth - chartPadding.right;

  return (
    <div className="student-profile-chart__visual">
      <svg
        aria-label="Gráfico de evolução das notas do estudante, em escala de zero a dez"
        className="student-profile-chart__svg"
        role="img"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
      >
        <title>Notas do estudante por avaliação</title>
        <desc>
          Notas válidas são normalizadas para uma escala de zero a dez e
          ordenadas pela data da avaliação.
        </desc>
        {[0, 2.5, 5, 7.5, 10].map((value) => {
          const y =
            chartPadding.top +
            (1 - value / 10) *
              (chartHeight - chartPadding.top - chartPadding.bottom);

          return (
            <g key={value}>
              <line
                x1={chartPadding.left}
                x2={right}
                y1={y}
                y2={y}
                className="student-profile-chart__grid-line"
              />
              <text
                x={chartPadding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="student-profile-chart__axis-label"
              >
                {formatGrade(value)}
              </text>
            </g>
          );
        })}
        <line
          x1={chartPadding.left}
          x2={right}
          y1={bottom}
          y2={bottom}
          className="student-profile-chart__axis"
        />
        {coordinates.length > 1 && (
          <polyline
            points={coordinates.map(({ x, y }) => `${x},${y}`).join(" ")}
            className="student-profile-chart__line"
          />
        )}
        {coordinates.map(({ x, y }, index) => {
          const point = points[index];

          return (
            <g key={point.assessmentId}>
              <circle
                cx={x}
                cy={y}
                r="5"
                className="student-profile-chart__point"
              >
                <title>
                  {point.title} · {point.subject}:{" "}
                  {formatGrade(point.grade)} / {formatGrade(point.maxScore)} ·{" "}
                  {formatDate(point.date)}
                </title>
              </circle>
              {(points.length <= 6 ||
                index === 0 ||
                index === points.length - 1 ||
                index % Math.ceil(points.length / 5) === 0) && (
                <text
                  x={x}
                  y={bottom + 20}
                  textAnchor="middle"
                  className="student-profile-chart__axis-label"
                >
                  {formatDate(point.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function AttendanceChart({
  points,
}: {
  points: ReturnType<typeof getStudentAttendanceSeries>;
}) {
  const coordinates = getCoordinates(
    points.map((point) => point.attendancePercent),
    100
  );
  const bottom = chartHeight - chartPadding.bottom;
  const right = chartWidth - chartPadding.right;

  return (
    <div className="student-profile-chart__visual">
      <svg
        aria-label="Gráfico de presença do estudante por chamada, de zero a cem por cento"
        className="student-profile-chart__svg"
        role="img"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
      >
        <title>Presença por chamada</title>
        <desc>
          Cada chamada válida é representada como presente ou sem presença,
          conforme o status registrado no diário.
        </desc>
        {[0, 25, 50, 75, 100].map((value) => {
          const y =
            chartPadding.top +
            (1 - value / 100) *
              (chartHeight - chartPadding.top - chartPadding.bottom);

          return (
            <g key={value}>
              <line
                x1={chartPadding.left}
                x2={right}
                y1={y}
                y2={y}
                className="student-profile-chart__grid-line"
              />
              <text
                x={chartPadding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="student-profile-chart__axis-label"
              >
                {value}%
              </text>
            </g>
          );
        })}
        <line
          x1={chartPadding.left}
          x2={right}
          y1={bottom}
          y2={bottom}
          className="student-profile-chart__axis"
        />
        {coordinates.length > 1 && (
          <polyline
            points={coordinates.map(({ x, y }) => `${x},${y}`).join(" ")}
            className="student-profile-chart__line attendance"
          />
        )}
        {coordinates.map(({ x, y }, index) => {
          const point = points[index];

          return (
            <g key={point.sessionId}>
              <circle
                cx={x}
                cy={y}
                r="5"
                className={
                  point.status === "Presente"
                    ? "student-profile-chart__point present"
                    : "student-profile-chart__point absent"
                }
              >
                <title>
                  {formatDate(point.date)} · {point.status}
                </title>
              </circle>
              {(points.length <= 6 ||
                index === 0 ||
                index === points.length - 1 ||
                index % Math.ceil(points.length / 5) === 0) && (
                <text
                  x={x}
                  y={bottom + 20}
                  textAnchor="middle"
                  className="student-profile-chart__axis-label"
                >
                  {formatDate(point.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function StudentProfileCharts() {
  const [records, setRecords] =
    useState<AcademicRecords>(initialRecords);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    function refresh() {
      if (!active) {
        return;
      }

      try {
        setRecords({
          assessments: loadAssessments(),
          sessions: loadAttendanceSessions(),
        });
        setError(null);
      } catch (cause) {
        console.error(
          "Não foi possível carregar os gráficos acadêmicos do estudante.",
          cause
        );
        setError(
          cause instanceof Error
            ? cause.message
            : "Não foi possível carregar os dados acadêmicos."
        );
      } finally {
        setLoading(false);
      }
    }

    const timer = window.setTimeout(refresh, 0);
    const unsubscribe = subscribeAcademicDataChanged(refresh);

    return () => {
      active = false;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const student = demoStudents.find(
    (item) => item.id === DEMO_STUDENT_ID
  );
  const gradePoints = useMemo(
    () =>
      student
        ? getStudentGradeSeries(
            student.id,
            student.classId,
            records.assessments
          )
        : [],
    [records.assessments, student]
  );
  const attendancePoints = useMemo(
    () =>
      student
        ? getStudentAttendanceSeries(
            student.id,
            student.classId,
            records.sessions
          )
        : [],
    [records.sessions, student]
  );
  const attendanceSummary = useMemo(
    () => getAttendanceSummary(attendancePoints),
    [attendancePoints]
  );
  const gradesBySubject = useMemo(() => {
    const groups = new Map<
      string,
      typeof gradePoints
    >();

    for (const point of gradePoints) {
      const current = groups.get(point.subject) ?? [];
      groups.set(point.subject, [...current, point]);
    }

    return Array.from(groups, ([subject, points]) => ({
      subject,
      points,
    }));
  }, [gradePoints]);
  const attendanceCounts = useMemo(
    () =>
      statusLabels.map((status) => ({
        status,
        count: attendancePoints.filter(
          (point) => point.status === status
        ).length,
      })),
    [attendancePoints]
  );

  if (!student) {
    return (
      <section className="student-charts-panel">
        <p className="records-empty" role="alert">
          Não foi possível identificar o estudante deste perfil.
        </p>
      </section>
    );
  }

  return (
    <section
      className="student-charts-panel"
      aria-labelledby="student-profile-charts-title"
    >
      <header className="student-charts-header">
        <div>
          <span className="turmas-kicker">
            ACOMPANHAMENTO DO ESTUDANTE
          </span>
          <h2 id="student-profile-charts-title">
            Notas e frequência
          </h2>
          <p>
            Gráficos baseados nas avaliações e chamadas registradas para
            este perfil.
          </p>
        </div>
        <p className="student-charts-context" aria-live="polite">
          {student.name}
          {loading ? " · Carregando registros..." : ""}
        </p>
      </header>

      {error && (
        <p className="records-demo-note" role="alert">
          Não foi possível atualizar os gráficos: {error}
        </p>
      )}

      <div className="student-charts-grid">
        {gradesBySubject.map(({ subject, points }) => (
          <article className="student-chart-card" key={subject}>
            <div className="student-chart-heading">
              <div>
                <h3>Notas · {subject}</h3>
                <p>Nota normalizada proporcionalmente para escala de 0 a 10.</p>
              </div>
              <span className="student-chart-summary">
                {points.length} {points.length === 1 ? "avaliação" : "avaliações"}
              </span>
            </div>
            <GradeChart points={points} />
            <ul className="student-chart-details">
              {points.map((point) => (
                <li key={point.assessmentId}>
                  <span>
                    {formatDate(point.date)} · {point.title}
                  </span>
                  <strong>
                    {formatGrade(point.grade)} /{" "}
                    {formatGrade(point.maxScore)}
                  </strong>
                </li>
              ))}
            </ul>
          </article>
        ))}

        <article className="student-chart-card">
          <div className="student-chart-heading">
            <div>
              <h3>Frequência por chamada</h3>
              <p>
                Somente o status “Presente” conta como presença no percentual.
              </p>
            </div>
            <span className="student-chart-summary">
              {attendanceSummary.percentage === null
                ? "Sem dados"
                : `${formatGrade(attendanceSummary.percentage)}% de presença`}
            </span>
          </div>

          {attendancePoints.length === 0 ? (
            <p className="records-empty" role="status">
              Nenhuma chamada registrada para este estudante.
            </p>
          ) : (
            <>
              <AttendanceChart points={attendancePoints} />
              <div className="student-attendance-summary">
                <p>
                  <strong>{attendanceSummary.present}</strong> presenças em{" "}
                  <strong>{attendanceSummary.recorded}</strong> chamadas
                </p>
                <ul className="student-chart-details">
                  {attendanceCounts
                    .filter(({ count }) => count > 0)
                    .map(({ status, count }) => (
                      <li key={status}>
                        <span>{status}</span>
                        <strong>
                          {count} {count === 1 ? "chamada" : "chamadas"}
                        </strong>
                      </li>
                    ))}
                </ul>
              </div>
            </>
          )}
        </article>

        {gradePoints.length === 0 && (
          <article className="student-chart-card">
            <div className="student-chart-heading">
              <div>
                <h3>Notas por avaliação</h3>
                <p>
                  As notas são organizadas por disciplina e ordenadas por
                  data.
                </p>
              </div>
            </div>
            <p className="records-empty" role="status">
              Nenhuma nota válida registrada para este estudante.
            </p>
          </article>
        )}
      </div>

      <p className="student-chart-note">
        Os gráficos refletem registros individuais existentes e são
        atualizados quando notas ou chamadas são salvas. Registros ausentes ou
        inválidos não são estimados.
      </p>
    </section>
  );
}
