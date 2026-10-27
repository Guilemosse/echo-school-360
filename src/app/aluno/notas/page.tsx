import { StudentAcademicRecords } from "@/components/academico/student-academic-records";
import { ProfileShell } from "@/components/profile/profile-shell";
import { alunoMenu } from "@/lib/navigation/aluno";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Estudante"
      userName="João Pedro Santos"
      title="Notas e Avaliações"
      subtitle="Consulte suas notas por avaliação, disciplina e data."
      menu={alunoMenu}
    >
      <StudentAcademicRecords section="grades" />
    </ProfileShell>
  );
}
