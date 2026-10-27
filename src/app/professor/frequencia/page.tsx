import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Frequência'
      subtitle='Consulte os totais agregados de presença e ausência registrados por turma no Diário Eletrônico.'
      cards={[]}
      diaryView="frequency"
    />
  );
}
