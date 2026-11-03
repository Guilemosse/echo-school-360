import { FrequenciaManager } from "@/components/professor/frequencia-manager";
import { ProfileShell } from "@/components/profile/profile-shell";
import { professorMenu } from "@/lib/navigation/professor";

type SearchParams = Promise<{
  turma?: string;
  data?: string;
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
      title="Frequência"
      subtitle="Registre presença, ausência, justificativa e demais situações de frequência por estudante e data."
      menu={professorMenu}
    >
      <FrequenciaManager
        initialClassId={params.turma}
        initialDate={params.data}
      />
    </ProfileShell>
  );
}
