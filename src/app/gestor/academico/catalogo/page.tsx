import { AcademicCatalogManager } from "@/components/academico/academic-catalog-manager";
import { ProfileShell } from "@/components/profile/profile-shell";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function CatalogoAcademicoPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Estrutura Acadêmica"
      subtitle="Cadastre modalidades, cursos, matrizes curriculares, disciplinas e ementas."
      menu={gestorMenu}
    >
      <AcademicCatalogManager />
    </ProfileShell>
  );
}
