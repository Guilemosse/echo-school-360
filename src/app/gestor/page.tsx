import { AlertFollowupManager } from "@/components/gestor/alert-followup-manager";
import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { GestorDetailLink } from "@/components/gestor/gestor-detail-link";
import { gestorMenu } from "@/lib/navigation/gestor";
import { DashboardExecutivo } from "@/components/gestor/dashboard-executivo";
import { DashboardMacroIndicators } from "@/components/dashboard/dashboard-macro-indicators";
import { DashboardAlertasPriorizados } from "@/components/gestor/dashboard-alertas-priorizados";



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
      <div className="gestor-fase2-dashboard">
        <a className="gestor-fase2-alert-shortcut" href="#gestor-alertas-prioritarios">
          Consultar alertas prioritários
        </a>
        <div id="gestor-alertas-prioritarios" className="gestor-fase2-alertas">
          <DashboardAlertasPriorizados />
        </div>
        <div className="gestor-fase2-indicadores">
          <DashboardMacroIndicators />
        </div>
        <div className="gestor-fase2-analises">
          <DashboardExecutivo />
        </div>
        <div className="gestor-fase2-acompanhamento">
          <AlertFollowupManager />
        </div>
      </div>
      <div className="gestor-dashboard-detail-grid">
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
