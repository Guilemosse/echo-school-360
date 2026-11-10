import assert from "node:assert/strict";
import test from "node:test";

import {
  getAttendanceSummary,
  getStudentAttendanceSeries,
  getStudentGradeSeries,
} from "../src/lib/academico/student-charts.ts";

const assessments = [
  {
    id: "AV-002",
    title: "Prova final",
    classId: "TUR-001",
    className: "8º Ano A",
    subject: "Matemática",
    date: "2026-10-10",
    maxScore: 20,
    grades: { "ALU-001": 12 },
  },
  {
    id: "AV-001",
    title: "Prova inicial",
    classId: "TUR-001",
    className: "8º Ano A",
    subject: "Matemática",
    date: "2026-09-10",
    maxScore: 10,
    grades: { "ALU-001": 6 },
  },
  {
    id: "AV-003",
    title: "Outra turma",
    classId: "TUR-002",
    className: "9º Ano A",
    subject: "Português",
    date: "2026-10-15",
    maxScore: 10,
    grades: { "ALU-001": 10 },
  },
  {
    id: "AV-004",
    title: "Nota inválida",
    classId: "TUR-001",
    className: "8º Ano A",
    subject: "Matemática",
    date: "2026-10-20",
    maxScore: 10,
    grades: { "ALU-001": 11 },
  },
  {
    id: "AV-005",
    title: "Sem nota",
    classId: "TUR-001",
    className: "8º Ano A",
    subject: "Matemática",
    date: "2026-10-22",
    maxScore: 10,
    grades: {},
  },
];

const sessions = [
  {
    id: "s-2",
    classId: "TUR-001",
    className: "8º Ano A",
    date: "2026-10-02",
    records: { "ALU-001": "Ausente" },
  },
  {
    id: "s-1",
    classId: "TUR-001",
    className: "8º Ano A",
    date: "2026-10-01",
    records: { "ALU-001": "Presente" },
  },
  {
    id: "s-3",
    classId: "TUR-001",
    className: "8º Ano A",
    date: "2026-10-03",
    records: { "ALU-001": "Justificado" },
  },
  {
    id: "s-4",
    classId: "TUR-002",
    className: "9º Ano A",
    date: "2026-10-04",
    records: { "ALU-001": "Presente" },
  },
  {
    id: "s-5",
    classId: "TUR-001",
    className: "8º Ano A",
    date: "invalid",
    records: { "ALU-001": "Presente" },
  },
];

test("séries de notas filtram registros inválidos e ordenam por data", () => {
  const points = getStudentGradeSeries("ALU-001", "TUR-001", assessments);

  assert.deepEqual(
    points.map((point) => point.assessmentId),
    ["AV-001", "AV-002"]
  );
  assert.equal(points[0].normalizedGrade, 6);
  assert.equal(points[1].normalizedGrade, 6);
});

test("nota normalizada compara avaliações com valores máximos diferentes", () => {
  const points = getStudentGradeSeries("ALU-001", "TUR-001", assessments);

  assert.equal(points[0].grade, 6);
  assert.equal(points[0].maxScore, 10);
  assert.equal(points[1].grade, 12);
  assert.equal(points[1].maxScore, 20);
  assert.equal(points[0].normalizedGrade, points[1].normalizedGrade);
});

test("série de notas sem dados do estudante é vazia", () => {
  assert.deepEqual(getStudentGradeSeries("ALU-002", "TUR-001", assessments), []);
});

test("série de frequência representa status válidos por data e estudante", () => {
  const points = getStudentAttendanceSeries("ALU-001", "TUR-001", sessions);

  assert.deepEqual(
    points.map(({ sessionId }) => sessionId),
    ["s-1", "s-2", "s-3"]
  );
  assert.deepEqual(
    points.map(({ attendancePercent }) => attendancePercent),
    [100, 0, 0]
  );
  assert.deepEqual(
    points.map(({ status }) => status),
    ["Presente", "Ausente", "Justificado"]
  );
});

test("resumo conta somente presença como presente e trata série vazia", () => {
  const points = getStudentAttendanceSeries("ALU-001", "TUR-001", sessions);

  const summary = getAttendanceSummary(points);
  assert.equal(summary.present, 1);
  assert.equal(summary.recorded, 3);
  assert.ok(Math.abs(summary.percentage - 100 / 3) < 1e-10);
  assert.deepEqual(getAttendanceSummary([]), {
    present: 0,
    recorded: 0,
    percentage: null,
  });
});
