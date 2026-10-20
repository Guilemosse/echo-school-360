import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { responsavelMenu } from "@/lib/navigation/responsavel";

export default function ResponsavelPage() {
  return (
    <ProfileShell
      roleLabel="Responsável"
      userName="Ana Santos"
      title="Visão Geral"
      subtitle="Acompanhe a vida acadêmica de João Pedro Santos."
      menu={responsavelMenu}
      metrics={[
        {
          label: "Frequência",
          value: "92%",
          description: "João Pedro Santos",
        },
        {
          label: "Média",
          value: "7,8",
          description: "Período atual",
        },
        {
          label: "Faltas",
          value: "6",
          description: "No período",
        },
        {
          label: "Atividades",
          value: "3",
          description: "Pendentes",
        },
      ]}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(3,minmax(0,1fr))",
          gap: 14,
        }}
      >
        <ContentCard
          title="Frequência"
          description="João Pedro possui 92% de presença acumulada no período."
          status="NORMAL"
        />

        <ContentCard
          title="Desempenho"
          description="Média geral atual de 7,8, com evolução positiva em Matemática."
          status="ACOMPANHAMENTO"
        />

        <ContentCard
          title="Atividades"
          description="3 atividades ainda precisam ser entregues."
          status="PENDENTE"
        />
      </div>
    </ProfileShell>
  );
}
