import { ProfessorAgenda } from "@/components/professor/professor-agenda";
import { StudentAcademicCharts } from "@/components/professor/student-academic-charts";
import { ProfileShell } from "@/components/profile/profile-shell";
import { professorMenu } from "@/lib/navigation/professor";

export default function ProfessorPage() {
  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title="Meu Painel"
      subtitle="Acompanhe suas aulas, turmas e agenda docente."
      menu={professorMenu}
    >
      <ProfessorAgenda />
      <StudentAcademicCharts />
    </ProfileShell>
  );
}
