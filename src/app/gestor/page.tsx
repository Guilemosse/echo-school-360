import { AlertFollowupManager } from "@/components/gestor/alert-followup-manager";
import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { GestorDetailLink } from "@/components/gestor/gestor-detail-link";
import { gestorMenu } from "@/lib/navigation/gestor";
import { DashboardExecutivo } from "@/components/gestor/dashboard-executivo";
import { DashboardMacroIndicators } from "@/components/dashboard/dashboard-macro-indicators";
import { DashboardAlertasPriorizados } from "@/components/gestor/dashboard-alertas-priorizados";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { CHAT_GUARDIAN_STUDENT } from "@/lib/chat/chat-config";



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
      <DashboardMacroIndicators />
      <DashboardExecutivo />
      <section style={{ marginBlock: 16 }}>
        <h2 style={{ marginBottom: 8, fontWeight: 700 }}>
          Comunica??o com respons?veis
        </h2>
        <ChatLauncher
          viewer="gestor"
          studentName={CHAT_GUARDIAN_STUDENT}
          channel="gestor"
        />
      </section>
      <DashboardAlertasPriorizados />
        <AlertFollowupManager />
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(3,minmax(0,1fr))",
          gap: 14,
        }}
      >
        <GestorDetailLink
          target="diagnostico"
          ariaLabel="Abrir detalhes do diagnóstico de infraestrutura e desempenho"
        >
          <ContentCard
            title="Infraestrutura × Desempenho"
            description="Cruze condições físicas das escolas com indicadores acadêmicos."
            status="DIAGNÓSTICO"
          />
        </GestorDetailLink>

        <GestorDetailLink
          target="evasao"
          ariaLabel="Abrir detalhes dos alertas de risco de evasão"
        >
          <ContentCard
            title="Risco de Evasão"
            description="18 alertas ativos identificados na rede, sendo 4 de prioridade crítica."
            status="ATENÇÃO"
          />
        </GestorDetailLink>

        <GestorDetailLink
          target="regularizacao"
          ariaLabel="Abrir detalhes dos processos de regularização escolar"
        >
          <ContentCard
            title="Regularização"
            description="12 processos de abertura e regularização escolar em andamento."
            status="PROCESSOS"
          />
        </GestorDetailLink>
      </div>
    </ProfileShell>
  );
}
