import { ProfessorCalendar } from "@/components/professor/professor-calendar";
import { ProfileShell } from "@/components/profile/profile-shell";
import { professorMenu } from "@/lib/navigation/professor";

export default function ProfessorCalendarioPage() {
  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title="Calendário Docente"
      subtitle="Visualize sua agenda diária e semanal."
      menu={professorMenu}
    >
      <ProfessorCalendar />
    </ProfileShell>
  );
}
