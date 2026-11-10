import assert from "node:assert/strict";
import test from "node:test";

import {
  DEMO_STUDENT_ID,
  initialAssessments,
} from "../src/lib/academico/records.ts";
import {
  getAttendanceSummary,
  getStudentAttendanceSeries,
  getStudentGradeSeries,
} from "../src/lib/academico/student-charts.ts";

test("gráfico usa a avaliação real já existente para o aluno de demonstração", () => {
  const points = getStudentGradeSeries(
    DEMO_STUDENT_ID,
    "TUR-001",
    initialAssessments
  );

  assert.equal(points.length, 1);
  assert.equal(points[0].grade, 8.2);
  assert.equal(points[0].subject, "Matemática");
  assert.equal(points[0].normalizedGrade, 8.2);
});

const assessments = [
  {
    id: "AV-002",
    title: "Prova final",
    classId: "TUR-001",
    className: "8º Ano A",
    subject: "Matemática",
    date: "2026-10-12",
    maxScore: 20,
    grades: { "ALU-001": 16, "ALU-002": 18 },
  },
  {
    id: "AV-001",
    title: "Prova inicial",
    classId: "TUR-001",
    className: "8º Ano A",
    subject: "Matemática",
    date: "2026-09-12",
    maxScore: 10,
    grades: { "ALU-001": 8 },
  },
  {
    id: "AV-003",
    title: "Outra turma",
    classId: "TUR-002",
    className: "8º Ano B",
    subject: "Matemática",
    date: "2026-10-01",
    maxScore: 10,
    grades: { "ALU-001": 10 },
  },
  {
    id: "AV-004",
    title: "Data inválida",
    classId: "TUR-001",
    className: "8º Ano A",
    subject: "Matemática",
    date: "2026-02-30",
    maxScore: 10,
    grades: { "ALU-001": 10 },
  },
];

const sessions = [
  {
    id: "CH-002",
    classId: "TUR-001",
    className: "8º Ano A",
    date: "2026-10-12",
    records: { "ALU-001": "Ausente" },
  },
  {
    id: "CH-001",
    classId: "TUR-001",
    className: "8º Ano A",
    date: "2026-10-10",
    records: { "ALU-001": "Presente" },
  },
  {
    id: "CH-003",
    classId: "TUR-001",
    className: "8º Ano A",
    date: "2026-10-13",
    records: { "ALU-001": "Justificado" },
  },
  {
    id: "CH-004",
    classId: "TUR-001",
    className: "8º Ano A",
    date: "2026-10-14",
    records: { "ALU-002": "Presente" },
  },
  {
    id: "CH-005",
    classId: "TUR-002",
    className: "8º Ano B",
    date: "2026-10-14",
    records: { "ALU-001": "Presente" },
  },
];

test("série de notas filtra aluno e turma, valida dados e ordena datas", () => {
  const points = getStudentGradeSeries("ALU-001", "TUR-001", assessments);

  assert.deepEqual(
    points.map(({ assessmentId }) => assessmentId),
    ["AV-001", "AV-002"]
  );
  assert.deepEqual(
    points.map(({ normalizedGrade }) => normalizedGrade),
    [8, 8]
  );
});

test("série de notas não retorna registros de outro estudante", () => {
  assert.deepEqual(
    getStudentGradeSeries("ALU-009", "TUR-001", assessments),
    []
  );
});

test("frequência considera os status válidos do estudante e os ordena", () => {
  const points = getStudentAttendanceSeries(
    "ALU-001",
    "TUR-001",
    sessions
  );

  assert.deepEqual(
    points.map(({ status }) => status),
    ["Presente", "Ausente", "Justificado"]
  );
});

test("resumo conta somente presença e retorna nulo sem chamadas", () => {
  const points = getStudentAttendanceSeries(
    "ALU-001",
    "TUR-001",
    sessions
  );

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
