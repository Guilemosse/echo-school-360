import { StudentAcademicRecords } from "@/components/academico/student-academic-records";
import { ProfileShell } from "@/components/profile/profile-shell";
import { responsavelMenu } from "@/lib/navigation/responsavel";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Responsável"
      userName="Ana Santos"
      title="Notas e Desempenho"
      subtitle="Acompanhe as notas lançadas para João Pedro Santos."
      menu={responsavelMenu}
    >
      <StudentAcademicRecords section="grades" />
    </ProfileShell>
  );
}
