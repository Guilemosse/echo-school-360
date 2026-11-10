import { notifyAcademicDataChanged } from "./state-events.ts";

export type DemoStudent = {
    id: string;
    name: string;
    classId: string;
};

export type AssessmentRecord = {
    id: string;
    title: string;
    classId: string;
    className: string;
    subject: string;
    subjectId?: string;
    date: string;
    maxScore: number;
    grades: Record<string, number>;
};

export const ATTENDANCE_STATUSES = [
    "Presente",
    "Ausente",
    "Justificado",
    "Atraso",
] as const;

export type AttendanceStatus =
    (typeof ATTENDANCE_STATUSES)[number];

export type AttendanceSession = {
    id: string;
    classId: string;
    className: string;
    date: string;
    records: Record<string, AttendanceStatus>;
};

export const DEMO_STUDENT_ID = "ALU-001";

export const demoStudents: DemoStudent[] = [
    {
        id: DEMO_STUDENT_ID,
        name: "João Pedro Santos",
        classId: "TUR-001",
    },
    {
        id: "ALU-002",
        name: "Estudante 02",
        classId: "TUR-001",
    },
    {
        id: "ALU-003",
        name: "Estudante 03",
        classId: "TUR-001",
    },
    {
        id: "ALU-004",
        name: "Estudante 04",
        classId: "TUR-002",
    },
    {
        id: "ALU-005",
        name: "Estudante 05",
        classId: "TUR-002",
    },
    {
        id: "ALU-006",
        name: "Estudante 06",
        classId: "TUR-002",
    },
    {
        id: "ALU-007",
        name: "Estudante 07",
        classId: "TUR-003",
    },
    {
        id: "ALU-008",
        name: "Estudante 08",
        classId: "TUR-003",
    },
    {
        id: "ALU-009",
        name: "Estudante 09",
        classId: "TUR-003",
    },
];

export const initialAssessments: AssessmentRecord[] = [
    {
        id: "AV-001",
        title: "Prova Bimestral",
        classId: "TUR-001",
        className: "8º Ano A",
        subject: "Matemática",
        subjectId: "DISC-MAT",
        date: "2026-09-28",
        maxScore: 10,
        grades: {
            [DEMO_STUDENT_ID]: 8.2,
            "ALU-002": 7.5,
        },
    },
];

export const ASSESSMENTS_STORAGE_KEY =
    "echo_school_assessments";

export const ATTENDANCE_STORAGE_KEY =
    "echo_school_attendance";

export function getDemoStudents(classId: string) {
    return demoStudents.filter(
        (student) => student.classId === classId
    );
}

export function validateAssessment(
    title: string,
    maxScore: number
) {
    if (!title.trim()) {
        return "Informe o nome da avaliação.";
    }

    if (!Number.isFinite(maxScore) || maxScore <= 0) {
        return "O valor máximo precisa ser maior que zero.";
    }

    return null;
}

export function validateGrade(
    grade: number,
    maxScore: number
) {
    if (!Number.isFinite(grade)) {
        return "Informe uma nota numérica válida.";
    }

    if (grade < 0) {
        return "A nota não pode ser menor que zero.";
    }

    if (grade > maxScore) {
        return `A nota não pode ultrapassar ${maxScore}.`;
    }

    return null;
}

export function isAttendanceStatus(
    value: string | undefined
): value is AttendanceStatus {
    return ATTENDANCE_STATUSES.some(
        (status) => status === value
    );
}

function readStoredArray<T>(key: string, fallback: T[]): T[] {
    if (typeof window === "undefined") {
        return fallback;
    }

    try {
        const stored = window.localStorage.getItem(key);

        if (!stored) {
            return fallback;
        }

        const parsed: unknown = JSON.parse(stored);
        return Array.isArray(parsed) ? (parsed as T[]) : fallback;
    } catch {
        return fallback;
    }
}

export function loadAssessments() {
    return readStoredArray(
        ASSESSMENTS_STORAGE_KEY,
        initialAssessments
    ).map((assessment) => ({
        ...assessment,
        date: typeof assessment.date === "string" ? assessment.date : "",
    }));
}

export function saveAssessments(
    assessments: AssessmentRecord[]
) {
    window.localStorage.setItem(
        ASSESSMENTS_STORAGE_KEY,
        JSON.stringify(assessments)
    );
    notifyAcademicDataChanged();
}

export function loadAttendanceSessions() {
    return readStoredArray<AttendanceSession>(
        ATTENDANCE_STORAGE_KEY,
        []
    );
}

export function saveAttendanceSessions(
    sessions: AttendanceSession[]
) {
    window.localStorage.setItem(
        ATTENDANCE_STORAGE_KEY,
        JSON.stringify(sessions)
    );
    notifyAcademicDataChanged();
}
