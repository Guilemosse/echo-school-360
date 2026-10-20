import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Alertas de Evasão"
      subtitle="Identificação e acompanhamento de estudantes em risco."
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
          title="João Pedro Santos"
          description="8 faltas consecutivas · média caiu 1,8 ponto"
          status="CRÍTICO"
        />
<ContentCard
          title="Maria Eduarda Lima"
          description="5 faltas consecutivas · 3 atividades pendentes"
          status="ALTO RISCO"
        />
<ContentCard
          title="Lucas Oliveira"
          description="Frequência abaixo de 75%"
          status="ATENÇÃO"
        />
      </div>
    </ProfileShell>
  );
}
