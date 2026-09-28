import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Regularização Escolar"
      subtitle="Processos de abertura, conformidade e autorização das instituições."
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
          title="REG-2026-021 · Escola Nova Geração"
          description="Checklist 82% · documentação em andamento"
          status="EM ANDAMENTO"
        />
<ContentCard
          title="REG-2026-018 · Colégio Horizonte"
          description="Checklist 100% · enviado ao órgão regulador"
          status="EM ANÁLISE"
        />
<ContentCard
          title="REG-2026-012 · Escola Aracaju Sul"
          description="Processo concluído e autorizado"
          status="APROVADO"
        />
      </div>
    </ProfileShell>
  );
}
