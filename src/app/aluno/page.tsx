import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { StudentProfileCharts } from "@/components/aluno/student-profile-charts";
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
    >
      <div
        className="student-dashboard-cards"
        style={{
          display: "grid",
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
      <StudentProfileCharts />
    </ProfileShell>
  );
}
