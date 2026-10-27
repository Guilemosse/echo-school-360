import { StudentAcademicRecords } from "@/components/academico/student-academic-records";
import { ProfileShell } from "@/components/profile/profile-shell";
import { alunoMenu } from "@/lib/navigation/aluno";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Estudante"
      userName="João Pedro Santos"
      title="Frequência"
      subtitle="Consulte suas presenças e ausências registradas por data."
      menu={alunoMenu}
    >
      <StudentAcademicRecords section="attendance" />
    </ProfileShell>
  );
}
