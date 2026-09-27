import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { professorMenu } from "@/lib/navigation/professor";

export default function ProfessorPage() {
  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title="Meu Painel"
      subtitle="Acompanhe suas turmas, aulas e pendências acadêmicas."
      menu={professorMenu}
      metrics={[
        {
          label: "Turmas",
          value: "6",
          description: "Turmas vinculadas",
        },
        {
          label: "Aulas hoje",
          value: "4",
          description: "Próxima às 13:30",
        },
        {
          label: "Chamadas pendentes",
          value: "2",
          description: "Necessitam registro",
        },
        {
          label: "Notas pendentes",
          value: "5",
          description: "Avaliações aguardando",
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
          title="Próxima aula"
          description="8º Ano A · Matemática · 13:30 · Sala 08"
          status="HOJE"
        />

        <ContentCard
          title="Chamadas pendentes"
          description="Existem 2 registros de frequência ainda não concluídos."
          status="PENDENTE"
        />

        <ContentCard
          title="Alunos em atenção"
          description="4 estudantes apresentam sinais que precisam de acompanhamento."
          status="ACOMPANHAR"
        />
      </div>
    </ProfileShell>
  );
}
