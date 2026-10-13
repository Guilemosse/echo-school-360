import { StudentAcademicRecords } from "@/components/academico/student-academic-records";
import { ProfileShell } from "@/components/profile/profile-shell";
import { alunoMenu } from "@/lib/navigation/aluno";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Aluno"
      userName="João Pedro Santos"
      title="Frequência"
      subtitle="Acompanhe suas chamadas e situações registradas."
      menu={alunoMenu}
    >
      <StudentAcademicRecords section="attendance" />
    </ProfileShell>
  );
}
