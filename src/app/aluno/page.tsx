import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { DiaryIndicators } from "@/components/academico/diary-indicators";
import { alunoMenu } from "@/lib/navigation/aluno";
import { getStudentMockContext } from "@/lib/aluno/student-context";

export default function AlunoPage() {
  const student = getStudentMockContext("aluno");
  return (
    <ProfileShell
      roleLabel="Aluno"
      userName={student?.name ?? "Estudante"}
      title="Minha Página"
      subtitle="Acompanhe sua jornada acadêmica."
      menu={alunoMenu}
      academicSummaryClassId="TUR-001"
      metrics={[
        {
          label: "Média geral",
          value: "7,8",
          description: "Período atual",
        },
        {
          label: "Frequência",
          value: "92%",
          description: "Presença acumulada",
        },
        {
          label: "Atividades",
          value: "3",
          description: "Pendentes",
        },
        {
          label: "Próxima avaliação",
          value: "02/10",
          description: "Matemática",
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
          description="Matemática · 13:30 · Sala 08"
          status="HOJE"
        />

        <ContentCard
          title="Atividades pendentes"
          description="Existem 3 atividades com entrega prevista para os próximos dias."
          status="PENDENTE"
        />

      </div>
      <DiaryIndicators
        view="summary"
        classId="TUR-001"
      />
    </ProfileShell>
  );
}
