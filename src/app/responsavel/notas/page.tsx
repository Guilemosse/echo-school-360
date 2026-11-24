import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { responsavelMenu } from "@/lib/navigation/responsavel";
import { getEstudantePrincipal, responsavelMockProfile } from "@/lib/responsavel/mock-data";
import { StudentAcademicRecords } from "@/components/academico/student-academic-records";
import { DiaryIndicators } from "@/components/academico/diary-indicators";
import { DEMO_STUDENT_ID, demoStudents } from "@/lib/academico/records";

export default function Page() {
  const estudante = getEstudantePrincipal(responsavelMockProfile.identifier);
  // Correspondência apenas demonstrativa. A aplicação real deverá validar sessão e autorização no servidor.
  const estudanteDemo = demoStudents.find((item) => item.id === DEMO_STUDENT_ID);
  const correspondeAoDemo = Boolean(estudante && estudanteDemo && estudante.name === estudanteDemo.name);

  return (
    <ProfileShell
      roleLabel="Responsável"
      userName={responsavelMockProfile.name}
      title="Notas e Desempenho"
      subtitle={estudante ? `Acompanhamento de ${estudante.name}. Dados individuais e agregados não são equivalentes.` : "Nenhum estudante vinculado ao perfil demonstrativo."}
      menu={responsavelMenu}
    >
      {!estudante ? (
        <ContentCard title="Nenhum estudante vinculado" description="Não há dados individuais disponíveis para este perfil demonstrativo." status="SEM VÍNCULO" />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20 }}>
          <section aria-label="Registros individuais de demonstração">
            <h2>Registros individuais — demonstração</h2>
            {correspondeAoDemo ? (
              <StudentAcademicRecords section="grades" />
            ) : (
              <p>Não há registros individuais demonstrativos correspondentes ao estudante vinculado.</p>
            )}
          </section>
          <section aria-label="Indicadores agregados da turma">
            <h2>Indicadores da turma — dados agregados</h2>
            <p>Os indicadores abaixo pertencem à turma TUR-001; não representam necessariamente os dados individuais do estudante.</p>
            <DiaryIndicators view="assessments" classId="TUR-001" />
          </section>
        </div>
      )}
    </ProfileShell>
  );
}
