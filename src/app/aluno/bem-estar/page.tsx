import { ProfileShell } from "@/components/profile/profile-shell";
import { alunoMenu } from "@/lib/navigation/aluno";
import { getStudentMockContext } from "@/lib/aluno/student-context";
import { StudentWellbeing } from "@/components/aluno/student-wellbeing";

export default function BemEstarPage() {
  const student = getStudentMockContext("aluno");

  return (
    <ProfileShell
      roleLabel="Aluno"
      userName={student?.name ?? "Estudante"}
      title="Meu bem-estar"
      subtitle="Registre como voce se sente e consulte seus registros."
      menu={alunoMenu}
    >
      <StudentWellbeing studentId={student?.identifier ?? null} />
    </ProfileShell>
  );
}
