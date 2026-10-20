import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { RiskRulesManager } from "@/components/gestor/risk-rules-manager";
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

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(2,minmax(0,1fr))",
          gap: 14,
        }}
      >
        <ContentCard
          title="8º Ano A"
          description="Média 7,8 · Frequência 94% · Infraestrutura adequada"
          status="NORMAL"
        />
<ContentCard
          title="8º Ano B"
          description="Queda de 12% · Sala com climatização crítica"
          status="INVESTIGAR"
        />
<ContentCard
          title="João Pedro Santos"
          description="Frequência 68% · Queda de desempenho"
          status="ALTO RISCO"
        />
      </div>
    </ProfileShell>
  );
}
