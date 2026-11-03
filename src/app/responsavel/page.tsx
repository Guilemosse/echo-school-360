import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { DiaryIndicators } from "@/components/academico/diary-indicators";
import { responsavelMenu } from "@/lib/navigation/responsavel";
import {
  getEstudantePrincipal,
  responsavelMockProfile,
} from "@/lib/responsavel/mock-data";

export default function ResponsavelPage() {
  const estudante =
    getEstudantePrincipal(
      responsavelMockProfile.identifier
    );

  if (!estudante) {
    return (
      <ProfileShell
        roleLabel="Responsável"
        userName={responsavelMockProfile.name}
        title="Visão Geral"
        subtitle="Nenhum estudante associado a este perfil mockado."
        menu={responsavelMenu}
      >
        <ContentCard
          title="Nenhum estudante vinculado"
          description="Não existem estudantes disponíveis para acompanhamento neste perfil demonstrativo."
          status="SEM VÍNCULO"
        />
      </ProfileShell>
    );
  }

  return (
    <ProfileShell
      roleLabel="Responsável"
      userName={responsavelMockProfile.name}
      title="Visão Geral"
      subtitle={`Acompanhe a vida acadêmica de ${estudante.name}.`}
      menu={responsavelMenu}
      metrics={[
        {
          label: "Frequência",
          value: estudante.frequencia,
          description: estudante.name,
        },
        {
          label: "Média",
          value: estudante.media,
          description: "Período atual",
        },
        {
          label: "Faltas",
          value: estudante.faltas,
          description: "No período",
        },
        {
          label: "Atividades",
          value:
            estudante.atividadesPendentes,
          description: "Pendentes",
        },
      ]}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(2,minmax(0,1fr))",
          gap: 14,
          marginBottom: 14,
        }}
      >
        <ContentCard
          title="Estudante vinculado"
          description={`${estudante.name} é o estudante associado ao perfil mockado de ${responsavelMockProfile.name}.`}
          status="VINCULADO"
        />

        <ContentCard
          title="Escopo da visão"
          description="Esta área exibe somente informações dos estudantes associados ao perfil do responsável."
          status="PERFIL MOCKADO"
        />
      </div>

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
          description={`${estudante.name} possui ${estudante.frequencia} de presença acumulada no período.`}
          status="NORMAL"
        />

        <ContentCard
          title="Desempenho"
          description={`Média geral atual de ${estudante.media}, com evolução positiva em Matemática.`}
          status="ACOMPANHAMENTO"
        />

        <ContentCard
          title="Atividades"
          description={`${estudante.atividadesPendentes} atividades ainda precisam ser entregues.`}
          status="PENDENTE"
        />
      </div>
      <section aria-label="Indicadores agregados da turma" style={{ marginTop: 20 }}>
        <h2>Indicadores da turma — visão agregada</h2>
        <p>Os números a seguir são agregados da turma TUR-001 e não devem ser interpretados como resultados individuais do estudante.</p>
        <DiaryIndicators view="summary" classId="TUR-001" />
      </section>
    </ProfileShell>
  );
}
