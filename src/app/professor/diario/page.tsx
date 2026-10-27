import { DiarioEletronico } from "@/components/professor/diario-eletronico";
import { ProfileShell } from "@/components/profile/profile-shell";
import { professorMenu } from "@/lib/navigation/professor";

type SearchParams = Promise<{
  turma?: string;
  data?: string;
  aula?: string;
  disciplina?: string;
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
      title="Diário Eletrônico"
      subtitle="Registre e acompanhe as atividades acadêmicas das suas turmas."
      menu={professorMenu}
    >
      <DiarioEletronico
        turmaId={
          params.turma
        }
        data={
          params.data
        }
        aulaId={
          params.aula
        }
        disciplinaId={
          params.disciplina
        }
      />
    </ProfileShell>
  );
}
