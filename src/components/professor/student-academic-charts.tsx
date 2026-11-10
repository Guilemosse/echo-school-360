"use client";

import { useEffect, useMemo, useState } from "react";

import {
  getAttendanceSummary,
  getStudentAttendanceSeries,
  getStudentGradeSeries,
} from "@/lib/academico/student-charts";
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
import { subscribeAcademicDataChanged } from "@/lib/academico/state-events";

type AcademicRecords = {
  assessments: AssessmentRecord[];
  sessions: AttendanceSession[];
};

const initialRecords: AcademicRecords = {
  assessments: initialAssessments,
  sessions: [],
};

const chartWidth = 720;
const chartHeight = 280;
const chartPadding = { top: 20, right: 24, bottom: 52, left: 44 };

function formatDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}

function formatGrade(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
  }).format(value);
}

function getChartCoordinates(values: number[], maximum: number) {
  const innerWidth = chartWidth - chartPadding.left - chartPadding.right;
  const innerHeight = chartHeight - chartPadding.top - chartPadding.bottom;

  return values.map((value, index) => ({
    x:
      values.length === 1
        ? chartPadding.left + innerWidth / 2
        : chartPadding.left + (index / (values.length - 1)) * innerWidth,
    y:
      chartPadding.top +
      innerHeight -
      (Math.min(Math.max(value, 0), maximum) / maximum) * innerHeight,
  }));
}

function GradeChart({ points }: {
  points: ReturnType<typeof getStudentGradeSeries>;
}) {
  const coordinates = getChartCoordinates(
    points.map((point) => point.normalizedGrade),
    10
  );
  const bottom = chartHeight - chartPadding.bottom;
  const right = chartWidth - chartPadding.right;

  return (
    <div className="student-chart-visual">
      <svg
        aria-label="Gráfico de evolução das notas do estudante, em escala proporcional de zero a dez"
        className="student-chart-svg"
        role="img"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
      >
        <title>Evolução das notas por avaliação</title>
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
                className="student-chart-grid"
              />
              <text
                x={chartPadding.left - 10}
                y={y + 4}
                textAnchor="end"
                className="student-chart-axis-label"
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
          className="student-chart-axis"
        />
        {coordinates.length > 1 && (
          <polyline
            points={coordinates.map(({ x, y }) => `${x},${y}`).join(" ")}
            className="student-chart-line"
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
                className="student-chart-point grade"
              >
                <title>
                  {point.title} · {point.subject}: {formatGrade(point.grade)} /{" "}
                  {formatGrade(point.maxScore)} · {formatDate(point.date)}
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
                  className="student-chart-axis-label"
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

function AttendanceChart({ points }: {
  points: ReturnType<typeof getStudentAttendanceSeries>;
}) {
  const coordinates = getChartCoordinates(
    points.map((point) => point.attendancePercent),
    100
  );
  const bottom = chartHeight - chartPadding.bottom;
  const right = chartWidth - chartPadding.right;

  return (
    <div className="student-chart-visual">
      <svg
        aria-label="Gráfico de presença do estudante por chamada, de zero a cem por cento"
        className="student-chart-svg"
        role="img"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
      >
        <title>Presença por chamada</title>
        <desc>
          Cada chamada registrada é apresentada como presença ou ausência de
          presença, de acordo com o status salvo no diário.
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
                className="student-chart-grid"
              />
              <text
                x={chartPadding.left - 10}
                y={y + 4}
                textAnchor="end"
                className="student-chart-axis-label"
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
          className="student-chart-axis"
        />
        {coordinates.length > 1 && (
          <polyline
            points={coordinates.map(({ x, y }) => `${x},${y}`).join(" ")}
            className="student-chart-line attendance"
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
                className={`student-chart-point ${
                  point.status === "Presente" ? "present" : "not-present"
                }`}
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
                  className="student-chart-axis-label"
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

export function StudentAcademicCharts() {
  const [records, setRecords] = useState(initialRecords);
  const [studentId, setStudentId] = useState(demoStudents[0]?.id ?? "");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (!active) {
        return;
      }

      try {
        setRecords({
          assessments: loadAssessments(),
          sessions: loadAttendanceSessions(),
        });
      } finally {
        setLoading(false);
      }
    };
    const timer = window.setTimeout(refresh, 0);
    const unsubscribe = subscribeAcademicDataChanged(refresh);

    return () => {
      active = false;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const selectedStudent =
    demoStudents.find((student) => student.id === studentId) ??
    demoStudents[0];
  const gradePoints = useMemo(
    () =>
      selectedStudent
        ? getStudentGradeSeries(
            studentId,
            selectedStudent.classId,
            records.assessments
          )
        : [],
    [studentId, selectedStudent, records.assessments]
  );
  const attendancePoints = useMemo(
    () =>
      selectedStudent
        ? getStudentAttendanceSeries(
            studentId,
            selectedStudent.classId,
            records.sessions
          )
        : [],
    [studentId, selectedStudent, records.sessions]
  );
  const attendanceSummary = useMemo(
    () => getAttendanceSummary(attendancePoints),
    [attendancePoints]
  );

  return (
    <section
      className="student-charts-panel"
      aria-labelledby="student-charts-title"
    >
      <header className="student-charts-header">
        <div>
          <span className="turmas-kicker">ACOMPANHAMENTO DO ESTUDANTE</span>
          <h2 id="student-charts-title">Notas e frequência</h2>
          <p>
            Gráficos baseados nas avaliações e chamadas registradas pelo
            professor.
          </p>
        </div>
        <label className="student-charts-selection">
          Estudante
          <select
            aria-label="Selecionar estudante para visualizar notas e frequência"
            onChange={(event) => setStudentId(event.target.value)}
            value={studentId}
          >
            {demoStudents.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </select>
        </label>
      </header>

      <p className="student-charts-context" aria-live="polite">
        {selectedStudent
          ? `${selectedStudent.name} · ${
              records.assessments.find(
                (item) => item.classId === selectedStudent.classId
              )?.className ?? selectedStudent.classId
            }`
          : "Nenhum estudante disponível"}
        {loading ? " · Carregando registros…" : ""}
      </p>

      <div className="student-charts-grid">
        <article className="student-chart-card">
          <div className="student-chart-heading">
            <div>
              <h3>Notas por avaliação</h3>
              <p>Nota normalizada proporcionalmente para escala de 0 a 10.</p>
            </div>
            <span className="student-chart-summary">
              {gradePoints.length}{" "}
              {gradePoints.length === 1 ? "nota" : "notas"}
            </span>
          </div>
          {gradePoints.length === 0 ? (
            <p className="records-empty" role="status">
              Nenhuma nota válida registrada para este estudante.
            </p>
          ) : (
            <>
              <GradeChart points={gradePoints} />
              <ul className="student-chart-details">
                {gradePoints.map((point) => (
                  <li key={point.assessmentId}>
                    <span>
                      {formatDate(point.date)} · {point.title} · {point.subject}
                    </span>
                    <strong>
                      {formatGrade(point.grade)} / {formatGrade(point.maxScore)}
                    </strong>
                  </li>
                ))}
              </ul>
            </>
          )}
        </article>

        <article className="student-chart-card">
          <div className="student-chart-heading">
            <div>
              <h3>Frequência por chamada</h3>
              <p>
                Presença: status “Presente”; demais status não contam como
                presença.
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
              <ul className="student-chart-details">
                {attendancePoints.map((point) => (
                  <li key={point.sessionId}>
                    <span>{formatDate(point.date)}</span>
                    <strong>{point.status}</strong>
                  </li>
                ))}
              </ul>
            </>
          )}
        </article>
      </div>
      <p className="student-chart-note">
        Os gráficos refletem apenas dados existentes no diário e são
        atualizados quando notas ou chamadas são salvas. Registros ausentes ou
        inválidos não são estimados.
      </p>
    </section>
  );
}
