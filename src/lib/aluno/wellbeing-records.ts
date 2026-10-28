import { getStudentMockContext } from "./student-context";

export const MOODS = [
  "muito-bem",
  "bem",
  "neutro",
  "triste",
  "ansioso",
] as const;

export type MoodValue = (typeof MOODS)[number];

export type MoodRecord = {
  id: string;
  studentId: string;
  mood: MoodValue;
  day: string;
  createdAt: string;
};

export type AllowedHistoryItem = {
  id: string;
  type: "humor";
  day: string;
  label: string;
};

const STORAGE_PREFIX = "echo_school_humor_v2";

const MOOD_LABELS: Record<MoodValue, string> = {
  "muito-bem": "Muito bem",
  bem: "Bem",
  neutro: "Mais ou menos",
  triste: "Triste",
  ansioso: "Ansioso",
};

function isMoodValue(value: unknown): value is MoodValue {
  return MOODS.some((mood) => mood === value);
}

function isValidDay(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function storageKey(studentId: string): string {
  return `${STORAGE_PREFIX}:${studentId}`;
}

function validateStudent(studentId: string): void {
  if (!getStudentMockContext(studentId)) {
    throw new Error("Estudante demonstrativo nao identificado.");
  }
}

function isMoodRecord(value: unknown): value is MoodRecord {
  if (!value || typeof value !== "object") return false;

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.studentId === "string" &&
    isMoodValue(record.mood) &&
    isValidDay(record.day) &&
    typeof record.createdAt === "string" &&
    !Number.isNaN(Date.parse(record.createdAt))
  );
}

export function readStudentMoodHistory(
  studentId: string,
  storage: Pick<Storage, "getItem">
): MoodRecord[] {
  validateStudent(studentId);

  const raw = storage.getItem(storageKey(studentId));
  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Formato invalido dos registros de humor.");
  }

  if (!parsed.every(isMoodRecord)) {
    throw new Error("Existem registros de humor invalidos.");
  }

  return parsed
    .filter((record) => record.studentId === studentId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function registerStudentMood(
  studentId: string,
  mood: MoodValue,
  storage: Pick<Storage, "getItem" | "setItem">,
  now: Date = new Date()
): MoodRecord {
  validateStudent(studentId);

  if (!isMoodValue(mood)) {
    throw new Error("Selecione uma opcao de humor valida.");
  }

  if (Number.isNaN(now.getTime())) {
    throw new Error("Data do registro invalida.");
  }

  const day = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  const records = readStudentMoodHistory(studentId, storage);

  if (records.some((record) => record.day === day)) {
    throw new Error(
      "Ja existe um registro de humor para hoje."
    );
  }

  const newRecord: MoodRecord = {
    id: crypto.randomUUID(),
    studentId,
    mood,
    day,
    createdAt: now.toISOString(),
  };

  storage.setItem(
    storageKey(studentId),
    JSON.stringify([newRecord, ...records])
  );

  return newRecord;
}

export function getAllowedStudentHistory(
  studentId: string,
  storage: Pick<Storage, "getItem">
): AllowedHistoryItem[] {
  return readStudentMoodHistory(studentId, storage).map(
    (record) => ({
      id: record.id,
      type: "humor",
      day: record.day,
      label: MOOD_LABELS[record.mood],
    })
  );
}
