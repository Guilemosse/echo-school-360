import { AulasExcepcionaisManager } from "@/components/professor/aulas-excepcionais-manager";
import { ProfileShell } from "@/components/profile/profile-shell";
import { professorMenu } from "@/lib/navigation/professor";

type SearchParams = Promise<{
  turma?: string;
  data?: string;
  inicio?: string;
}>;

export default async function Page({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params =
    await searchParams;

  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title="Aulas Excepcionais"
      subtitle="Solicite reposições e antecipações de aula."
      menu={professorMenu}
    >
      <AulasExcepcionaisManager
        initialTurma={
          params.turma
        }
        initialData={
          params.data
        }
        initialInicio={
          params.inicio
        }
      />
    </ProfileShell>
  );
}
