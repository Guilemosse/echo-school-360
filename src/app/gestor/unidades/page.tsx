import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Unidades Escolares"
      subtitle="Gestão integrada das unidades da rede."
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
          title="E.M. Prof. João Silva"
          description="1.284 alunos · Infraestrutura excelente"
          status="OPERACIONAL"
        />
<ContentCard
          title="E.M. Maria Aparecida"
          description="932 alunos · 2 pendências estruturais"
          status="ATENÇÃO"
        />
<ContentCard
          title="E.M. Pedro Alves"
          description="811 alunos · 4 chamados críticos"
          status="CRÍTICO"
        />
      </div>
    </ProfileShell>
  );
}
