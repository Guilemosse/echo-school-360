import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Infraestrutura Escolar"
      subtitle="Monitoramento preventivo das condições físicas da rede."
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
          title="Climatização"
          description="8 unidades com ocorrências abertas"
          status="ATENÇÃO"
        />
<ContentCard
          title="Elétrica"
          description="3 chamados em análise técnica"
          status="ATENÇÃO"
        />
<ContentCard
          title="Acessibilidade"
          description="94% das unidades conformes"
          status="ACOMPANHAMENTO"
        />
<ContentCard
          title="Manutenção Preventiva"
          description="21 intervenções programadas"
          status="PROGRAMADO"
        />
      </div>
    </ProfileShell>
  );
}
