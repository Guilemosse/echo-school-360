import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Relatórios e Indicadores"
      subtitle="Consolidação de dados para acompanhamento da gestão."
      menu={gestorMenu}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(2,minmax(0,1fr))",
          gap: 14,
        }}
      >
        <ContentCard
          title="Frequência da Rede"
          description="Indicadores por escola, turma e período"
          status="RELATÓRIO"
        />
<ContentCard
          title="Desempenho Acadêmico"
          description="Médias e evolução por unidade"
          status="RELATÓRIO"
        />
<ContentCard
          title="Infraestrutura"
          description="Chamados, custos e manutenção preventiva"
          status="RELATÓRIO"
        />
<ContentCard
          title="Regularização"
          description="Situação dos processos regulatórios"
          status="RELATÓRIO"
        />
      </div>
    </ProfileShell>
  );
}
