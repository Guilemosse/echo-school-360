import { AcademicBackLink } from "@/components/academico/academic-back-link";

import {
  EmentasManager,
} from "@/components/gestor/ementas-manager";

import {
  ProfileShell,
} from "@/components/profile/profile-shell";

import {
  gestorMenu,
} from "@/lib/navigation/gestor";

export default function EmentasPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Ementas e Conteúdos"
      subtitle="Cadastre e valide ementas vinculadas às disciplinas."
      menu={gestorMenu}
    >
      <AcademicBackLink />

      <EmentasManager />
    </ProfileShell>
  );
}
