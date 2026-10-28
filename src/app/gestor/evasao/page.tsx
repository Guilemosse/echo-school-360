import { ProfileShell } from "@/components/profile/profile-shell";
import { StudentConditionsDashboard } from "@/components/academico/student-conditions-dashboard";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Alertas de Evasão"
      subtitle="Acompanhe sinais de frequência e desempenho que podem exigir atenção da equipe escolar."
      menu={gestorMenu}
    >
      <StudentConditionsDashboard />
    </ProfileShell>
  );
}
