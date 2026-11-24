import { AcademicBackLink } from "@/components/academico/academic-back-link";
import { GradeView } from "@/components/grade/grade-view";
import { ProfileShell } from "@/components/profile/profile-shell";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function GradePage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Grade Curricular"
      subtitle="Visualize turma, disciplina, professor e horários de forma consolidada."
      menu={gestorMenu}
    >
      <AcademicBackLink />
      <GradeView />
    </ProfileShell>
  );
}
