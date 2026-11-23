import { AcademicBackLink } from "@/components/academico/academic-back-link";
import { ProfileShell } from "@/components/profile/profile-shell";
import { TurmasManager } from "@/components/turmas/turmas-manager";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function TurmasPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Cadastro de Turmas"
      subtitle="Crie e edite as turmas da rede escolar."
      menu={gestorMenu}
    >
      <AcademicBackLink />
      <TurmasManager />
    </ProfileShell>
  );
}
