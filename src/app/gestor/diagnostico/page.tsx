import { ProfileShell } from "@/components/profile/profile-shell";
import { RiskRulesManager } from "@/components/gestor/risk-rules-manager";
import { DiaryIndicators } from "@/components/academico/diary-indicators";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Central de Diagnóstico"
      subtitle="Correlação entre desempenho, frequência, infraestrutura e contexto do aluno."
      menu={gestorMenu}
    >
      <RiskRulesManager />
      <DiaryIndicators view="summary" />
    </ProfileShell>
  );
}
