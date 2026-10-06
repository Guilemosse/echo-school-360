import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { DashboardMacroIndicators } from "@/components/dashboard/dashboard-macro-indicators";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function GestorPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Dashboard Executivo"
      subtitle="Visão integrada da rede educacional."
      menu={gestorMenu}
    >
      <DashboardMacroIndicators />

      <div
        style={{
          marginTop: 28,
          display: "grid",
          gridTemplateColumns: "repeat(3,minmax(0,1fr))",
          gap: 14,
        }}
      >
        <ContentCard
          title="Infraestrutura × Desempenho"
          description="Cruze condições físicas das escolas com indicadores acadêmicos."
          status="DIAGNÓSTICO"
        />

        <ContentCard
          title="Risco de Evasão"
          description="18 alertas ativos identificados na rede, sendo 4 de prioridade crítica."
          status="ATENÇÃO"
        />

        <ContentCard
          title="Regularização"
          description="12 processos de abertura e regularização escolar em andamento."
          status="PROCESSOS"
        />
      </div>
    </ProfileShell>
  );
}
