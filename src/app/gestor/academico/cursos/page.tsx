import { AcademicBackLink } from "@/components/academico/academic-back-link";
import {
  CursosManager,
} from "@/components/academico/cursos-manager";

import {
  ProfileShell,
} from "@/components/profile/profile-shell";

import {
  gestorMenu,
} from "@/lib/navigation/gestor";

export default function CursosPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Cursos e Modalidades"
      subtitle="Cadastre e mantenha a estrutura de cursos, modalidades e etapas acadêmicas."
      menu={gestorMenu}
    >
      <AcademicBackLink />
      <CursosManager />
    </ProfileShell>
  );
}
