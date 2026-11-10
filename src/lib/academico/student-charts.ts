import {
  isAttendanceStatus,
  type AssessmentRecord,
  type AttendanceSession,
  type AttendanceStatus,
} from "./records.ts";

export type StudentGradePoint = {
  assessmentId: string;
  title: string;
  subject: string;
  date: string;
  grade: number;
  maxScore: number;
  normalizedGrade: number;
};

export type StudentAttendancePoint = {
  sessionId: string;
  date: string;
  status: AttendanceStatus;
  attendancePercent: number;
};

function isValidIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export function getStudentGradeSeries(
  studentId: string,
  classId: string,
  assessments: AssessmentRecord[]
): StudentGradePoint[] {
  return assessments
    .map((assessment, index) => {
      const grade = assessment.grades[studentId];

      if (
        assessment.classId !== classId ||
        !isValidIsoDate(assessment.date) ||
        !Number.isFinite(assessment.maxScore) ||
        assessment.maxScore <= 0 ||
        !Number.isFinite(grade) ||
        grade < 0 ||
        grade > assessment.maxScore
      ) {
        return null;
      }

      return {
        index,
        point: {
          assessmentId: assessment.id,
          title: assessment.title,
          subject: assessment.subject,
          date: assessment.date,
          grade,
          maxScore: assessment.maxScore,
          normalizedGrade: (grade / assessment.maxScore) * 10,
        },
      };
    })
    .filter(
      (
        item
      ): item is {
        index: number;
        point: StudentGradePoint;
      } => item !== null
    )
    .sort(
      (left, right) =>
        left.point.date.localeCompare(right.point.date) ||
        left.index - right.index
    )
    .map(({ point }) => point);
}

export function getStudentAttendanceSeries(
  studentId: string,
  classId: string,
  sessions: AttendanceSession[]
): StudentAttendancePoint[] {
  return sessions
    .map((session, index) => {
      const status = session.records[studentId];

      if (
        session.classId !== classId ||
        !isValidIsoDate(session.date) ||
        !isAttendanceStatus(status)
      ) {
        return null;
      }

      return {
        index,
        point: {
          sessionId: session.id,
          date: session.date,
          status,
          attendancePercent: status === "Presente" ? 100 : 0,
        },
      };
    })
    .filter(
      (
        item
      ): item is {
        index: number;
        point: StudentAttendancePoint;
      } => item !== null
    )
    .sort(
      (left, right) =>
        left.point.date.localeCompare(right.point.date) ||
        left.index - right.index
    )
    .map(({ point }) => point);
}

export function getAttendanceSummary(
  points: StudentAttendancePoint[]
) {
  const present = points.filter(
    (point) => point.status === "Presente"
  ).length;

  return {
    present,
    recorded: points.length,
    percentage:
      points.length === 0 ? null : (present / points.length) * 100,
  };
}
