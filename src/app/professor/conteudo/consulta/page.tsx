import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Conteúdo Ministrado'
      subtitle='Consulte os conteúdos ministrados registrados no Diário Eletrônico por turma e aula.'
      cards={[]}
      diaryView="content"
    />
  );
}
