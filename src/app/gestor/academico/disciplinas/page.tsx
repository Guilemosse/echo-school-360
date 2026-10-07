import { DisciplinasManager } from "@/components/academico/disciplinas-manager";
import { ProfileShell } from "@/components/profile/profile-shell";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function DisciplinasPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Cadastro de Disciplinas"
      subtitle="Gerencie disciplinas, matriz curricular, ementas e conteúdos programáticos."
      menu={gestorMenu}
    >
      <DisciplinasManager />
    </ProfileShell>
  );
}
