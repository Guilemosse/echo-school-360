import type {
    AssessmentRecord,
    AttendanceSession,
    DemoStudent,
} from "@/lib/academico/records";
import { isAttendanceStatus } from "@/lib/academico/records";

export const ATTENDANCE_ALERT_THRESHOLD = 75;

export type AttendanceCondition = {
    present: number;
    recordedSessions: number;
    percentage: number;
};

export type PerformanceCondition = {
    subject: string;
    previousAssessment: string;
    latestAssessment: string;
    previousPercentage: number;
    latestPercentage: number;
    dropped: boolean;
};

export type StudentAcademicCondition = {
    student: DemoStudent;
    attendance: AttendanceCondition | null;
    performance: PerformanceCondition | null;
    hasAlert: boolean;
    hasEnoughData: boolean;
};

export function getStudentAcademicConditions(
    students: DemoStudent[],
    sessions: AttendanceSession[],
    assessments: AssessmentRecord[]
): StudentAcademicCondition[] {
    return students.map((student) => {
        const attendanceRecords = sessions
            .filter((session) => session.classId === student.classId)
            .map((session) => session.records[student.id])
            .filter(isAttendanceStatus);
        const present = attendanceRecords.filter(
            (status) => status === "Presente"
        ).length;
        const attendance =
            attendanceRecords.length > 0
                ? {
                    present,
                    recordedSessions: attendanceRecords.length,
                    percentage: (present / attendanceRecords.length) * 100,
                }
                : null;

        const gradedAssessments = assessments.filter((assessment) => {
            const grade = assessment.grades[student.id];
            return (
                assessment.classId === student.classId &&
                Number.isFinite(assessment.maxScore) &&
                assessment.maxScore > 0 &&
                Number.isFinite(grade) &&
                grade >= 0 &&
                grade <= assessment.maxScore
            );
        });
        const latest = gradedAssessments.at(-1);
        const previous = latest
            ? gradedAssessments
                .slice(0, -1)
                .filter((assessment) => assessment.subject === latest.subject)
                .at(-1)
            : undefined;
        const performance =
            previous && latest
                ? {
                    subject: latest.subject,
                    previousAssessment: previous.title,
                    latestAssessment: latest.title,
                    previousPercentage:
                        (previous.grades[student.id] / previous.maxScore) * 100,
                    latestPercentage:
                        (latest.grades[student.id] / latest.maxScore) * 100,
                    dropped:
                        latest.grades[student.id] / latest.maxScore <
                        previous.grades[student.id] / previous.maxScore,
                }
                : null;

        const hasAttendanceAlert =
            attendance !== null &&
            attendance.percentage < ATTENDANCE_ALERT_THRESHOLD;
        const hasPerformanceAlert = performance?.dropped ?? false;

        return {
            student,
            attendance,
            performance,
            hasAlert: hasAttendanceAlert || hasPerformanceAlert,
            hasEnoughData: attendance !== null && performance !== null,
        };
    });
}
