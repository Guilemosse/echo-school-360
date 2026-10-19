import { StudentConditionsDashboard } from "@/components/academico/student-conditions-dashboard";
import { ProfileShell } from "@/components/profile/profile-shell";
import { professorMenu } from "@/lib/navigation/professor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title="Alunos em Atenção"
      subtitle="Acompanhe condições de frequência e desempenho calculadas pelas chamadas e notas registradas."
      menu={professorMenu}
    >
      <StudentConditionsDashboard />
    </ProfileShell>
  );
}
