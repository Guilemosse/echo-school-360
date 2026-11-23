import { AcademicBackLink } from "@/components/academico/academic-back-link";
import { AjustesAdmin } from "@/components/gestor/ajustes-admin";
import { ProfileShell } from "@/components/profile/profile-shell";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Fila de Solicitações"
      subtitle="Acompanhe reposições e antecipações solicitadas pelos professores."
      menu={gestorMenu}
    >
      <AcademicBackLink />
      <AjustesAdmin />
    </ProfileShell>
  );
}
