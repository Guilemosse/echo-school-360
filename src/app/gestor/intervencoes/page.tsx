
import { ProfileShell } from "@/components/profile/profile-shell";
import IntervencoesManager from "@/components/gestor/intervencoes-manager";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function IntervencoesPage() {
  return (
    <ProfileShell
      roleLabel="Gestão escolar"
      userName="Equipe escolar"
      title="Alertas e intervenções"
      subtitle="Acompanhe alertas, registre ações e consulte o histórico de acompanhamento."
      menu={gestorMenu}
    >
      <IntervencoesManager />
    </ProfileShell>
  );
}
