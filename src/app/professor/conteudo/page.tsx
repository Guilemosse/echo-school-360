import { ConteudoMinistradoManager } from "@/components/professor/conteudo-ministrado-manager";
import { ProfileShell } from "@/components/profile/profile-shell";
import { professorMenu } from "@/lib/navigation/professor";

type Props = {
  searchParams: Promise<{
    turma?: string;
    data?: string;
    aula?: string;
  }>;
};

export default async function Page({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title="Conteúdo Ministrado"
      subtitle="Registre e consulte os conteúdos ministrados em suas turmas."
      menu={professorMenu}
    >
      <ConteudoMinistradoManager
        turmaId={params.turma}
        data={params.data}
        aulaId={params.aula}
      />
    </ProfileShell>
  );
}
