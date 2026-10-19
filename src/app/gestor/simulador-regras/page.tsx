import { ProfileShell } from "@/components/profile/profile-shell";
import { RuleSimulator } from "@/components/gestor/rule-simulator";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function SimuladorRegrasPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Gestor demonstrativo"
      title="Simulador de regras"
      subtitle="Validações e simulação de frequência e desempenho."
      menu={gestorMenu}
      metrics={[]}
    >
      <RuleSimulator />
    </ProfileShell>
  );
}
