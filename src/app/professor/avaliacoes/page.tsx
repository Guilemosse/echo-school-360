import { AvaliacoesManager } from "@/components/professor/avaliacoes-manager";
import { ProfileShell } from "@/components/profile/profile-shell";
import { professorMenu } from "@/lib/navigation/professor";

type SearchParams = Promise<{
  turma?: string;
}>;

export default async function Page({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title="Avaliações e Notas"
      subtitle="Cadastre avaliações e acompanhe o lançamento das notas."
      menu={professorMenu}
    >
      <AvaliacoesManager initialClassId={params.turma} />
    </ProfileShell>
  );
}
