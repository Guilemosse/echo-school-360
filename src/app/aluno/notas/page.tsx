import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Notas e Avaliações'
      subtitle='Consulte as médias agregadas da turma registradas no Diário; elas não representam notas individuais.'
      cards={[]}
      diaryView="assessments"
      diaryClassId="TUR-001"
    />
  );
}
