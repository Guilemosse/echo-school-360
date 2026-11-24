import { AcademicBackLink } from "@/components/academico/academic-back-link";

import {
  MatrizesManager,
} from "@/components/academico/matrizes-manager";

import {
  ProfileShell,
} from "@/components/profile/profile-shell";

import {
  gestorMenu,
} from "@/lib/navigation/gestor";

export default function MatrizesPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Matrizes Curriculares"
      subtitle="Organize cursos, etapas, disciplinas e cargas horárias em uma estrutura curricular integrada."
      menu={gestorMenu}
    >
      <AcademicBackLink />

      <MatrizesManager />
    </ProfileShell>
  );
}
