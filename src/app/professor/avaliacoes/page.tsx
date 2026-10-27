import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Avaliações e Notas'
      subtitle='Consulte as médias das avaliações registradas no Diário Eletrônico por turma.'
      cards={[]}
      diaryView="assessments"
    />
  );
}
