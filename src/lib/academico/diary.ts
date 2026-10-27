import type { Turma } from "@/lib/turmas/types";

import { writeSharedStorage } from "@/lib/shared-state";

export const DIARY_STORAGE_KEY =
  "echo_school_diario_academico";

export type DiaryAssessment = {
  id: string;
  name: string;
  average: number;
};

export type DiaryRecord = {
  id: string;
  turmaId: string;
  date: string;
  aulaId?: string;
  disciplinaId?: string;
  professorId: string;
  attendance?: {
    total: number;
    present: number;
    absent: number;
  };
  content?: string;
  assessments: DiaryAssessment[];
  updatedAt: string;
};

export type DiaryClassSummary = {
  turma: Turma;
  attendanceRecords: number;
  totalAttendance: number;
  totalPresent: number;
  totalAbsent: number;
  attendancePercent: number | null;
  assessments: DiaryAssessment[];
  performanceAverage: number | null;
  records: DiaryRecord[];
};

function isIsoDate(value: string) {
  const timestamp = Date.parse(
    `${value}T00:00:00.000Z`
  );

  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(timestamp) &&
    new Date(timestamp).toISOString().slice(0, 10) ===
      value
  );
}

function isDiaryAssessment(
  value: unknown
): value is DiaryAssessment {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    return false;
  }

  const assessment = value as Record<
    string,
    unknown
  >;

  return (
    typeof assessment.id === "string" &&
    assessment.id.length > 0 &&
    typeof assessment.name === "string" &&
    assessment.name.trim().length > 0 &&
    typeof assessment.average === "number" &&
    Number.isFinite(assessment.average) &&
    assessment.average >= 0 &&
    assessment.average <= 10
  );
}

function isDiaryRecord(
  value: unknown
): value is DiaryRecord {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    return false;
  }

  const record = value as Record<
    string,
    unknown
  >;

  if (
    typeof record.id !== "string" ||
    record.id.length === 0 ||
    typeof record.turmaId !== "string" ||
    record.turmaId.length === 0 ||
    typeof record.date !== "string" ||
    !isIsoDate(record.date) ||
    typeof record.professorId !== "string" ||
    record.professorId.length === 0 ||
    typeof record.updatedAt !== "string" ||
    !Array.isArray(record.assessments) ||
    !record.assessments.every(isDiaryAssessment)
  ) {
    return false;
  }

  if (
    record.aulaId !== undefined &&
    typeof record.aulaId !== "string"
  ) {
    return false;
  }

  if (
    record.disciplinaId !== undefined &&
    typeof record.disciplinaId !== "string"
  ) {
    return false;
  }

  if (
    record.content !== undefined &&
    typeof record.content !== "string"
  ) {
    return false;
  }

  if (record.attendance === undefined) {
    return true;
  }

  if (
    typeof record.attendance !== "object" ||
    record.attendance === null
  ) {
    return false;
  }

  const attendance = record.attendance as Record<
    string,
    unknown
  >;

  return (
    typeof attendance.total === "number" &&
    typeof attendance.present === "number" &&
    typeof attendance.absent === "number" &&
    Number.isInteger(attendance.total) &&
    Number.isInteger(attendance.present) &&
    Number.isInteger(attendance.absent) &&
    attendance.total >= 0 &&
    attendance.present >= 0 &&
    attendance.absent >= 0 &&
    attendance.present + attendance.absent ===
      attendance.total
  );
}

export function createDiaryRecordId(
  turmaId: string,
  date: string,
  aulaId?: string,
  disciplinaId?: string
) {
  return [turmaId, date, aulaId ?? "dia", disciplinaId ?? "disciplina"]
    .map(encodeURIComponent)
    .join(":");
}

export function loadDiaryRecords(): DiaryRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  const stored =
    window.localStorage.getItem(DIARY_STORAGE_KEY);

  if (stored === null) {
    return [];
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error(
      "Os registros salvos do Diário estão em formato inválido."
    );
  }

  if (
    !Array.isArray(parsed) ||
    !parsed.every(isDiaryRecord)
  ) {
    throw new Error(
      "Os registros salvos do Diário estão inconsistentes."
    );
  }

  return parsed;
}

export function saveDiaryRecords(
  records: DiaryRecord[]
) {
  writeSharedStorage(
    DIARY_STORAGE_KEY,
    JSON.stringify(records)
  );
}

export function upsertDiaryRecord(
  record: DiaryRecord
) {
  const records = loadDiaryRecords();
  const existingIndex = records.findIndex(
    (item) => item.id === record.id
  );

  const next =
    existingIndex === -1
      ? [...records, record]
      : records.map((item, index) =>
          index === existingIndex ? record : item
        );

  saveDiaryRecords(next);
}

export function getDiaryClassSummaries(
  records: DiaryRecord[],
  turmas: Turma[]
): DiaryClassSummary[] {
  return turmas.map((turma) => {
    const classRecords = records
      .filter((record) => record.turmaId === turma.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const attendanceRecords = classRecords.filter(
      (record) => record.attendance !== undefined
    );
    const totalAttendance = attendanceRecords.reduce(
      (total, record) =>
        total + (record.attendance?.total ?? 0),
      0
    );
    const totalPresent = attendanceRecords.reduce(
      (total, record) =>
        total + (record.attendance?.present ?? 0),
      0
    );
    const totalAbsent = attendanceRecords.reduce(
      (total, record) =>
        total + (record.attendance?.absent ?? 0),
      0
    );
    const assessments = classRecords.flatMap(
      (record) => record.assessments
    );
    const performanceAverage =
      assessments.length > 0
        ? assessments.reduce(
            (total, assessment) =>
              total + assessment.average,
            0
          ) / assessments.length
        : null;

    return {
      turma,
      attendanceRecords: attendanceRecords.length,
      totalAttendance,
      totalPresent,
      totalAbsent,
      attendancePercent:
        totalAttendance > 0
          ? Math.round(
              (totalPresent / totalAttendance) * 100
            )
          : null,
      assessments,
      performanceAverage,
      records: classRecords,
    };
  });
}
