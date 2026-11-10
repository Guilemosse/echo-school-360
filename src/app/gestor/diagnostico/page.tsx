import { ProfileShell } from "@/components/profile/profile-shell";
import { DiaryIndicators } from "@/components/academico/diary-indicators";
import { StudentConditionsDashboard } from "@/components/academico/student-conditions-dashboard";
import { RiskRulesManager } from "@/components/gestor/risk-rules-manager";
import { RiskQualityValidation } from "@/components/gestor/risk-quality-validation";
import { AlertEvidenceQualityValidation } from "@/components/gestor/alert-evidence-quality-validation";
import { RiskObservationsRegistry } from "@/components/gestor/risk-observations-registry";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Central de Diagnóstico"
      subtitle="Consulte indicadores calculados de frequência e tendência de desempenho dos estudantes."
      menu={gestorMenu}
    >
      <StudentConditionsDashboard />
      <RiskRulesManager />
      <RiskQualityValidation />
      <AlertEvidenceQualityValidation />
      <RiskObservationsRegistry />
      <DiaryIndicators view="summary" />
    </ProfileShell>
  );
}
