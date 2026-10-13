import { ProfileShell } from "@/components/profile/profile-shell";
import { OcorrenciasManager } from "@/components/ocorrencias/ocorrencias-manager";
import { alunoMenu } from "@/lib/navigation/aluno";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Aluno"
      userName="Estudante"
      title="Apoio ao Aluno"
      subtitle="Acesse os contatos de emergência e registre problemas encontrados na escola."
      menu={alunoMenu}
    >
      <OcorrenciasManager />
    </ProfileShell>
  );
}