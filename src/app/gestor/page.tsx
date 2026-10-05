import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { gestorMenu } from "@/lib/navigation/gestor";
import { DashboardExecutivo } from "@/components/gestor/dashboard-executivo";

export default function GestorPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Dashboard Executivo"
      subtitle="Visão integrada da rede educacional."
      menu={gestorMenu}
      metrics={[
        {
          label: "Escolas",
          value: "127",
          description: "Unidades monitoradas",
        },
        {
          label: "Alunos",
          value: "45.832",
          description: "Matrículas ativas",
        },
        {
          label: "Alertas",
          value: "18",
          description: "4 em situação crítica",
        },
        {
          label: "Frequência",
          value: "91%",
          description: "Média da rede",
        },
      ]}
    >
      <DashboardExecutivo />

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(3,minmax(0,1fr))",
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
