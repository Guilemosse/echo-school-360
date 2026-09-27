import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Frequência'
      subtitle='Registre presença, ausência, justificativa e demais situações de frequência.'
      cards={[
        {
          title: '8º Ano A · 27/09',
          description: '32 alunos · chamada ainda não registrada',
          status: 'PENDENTE',
        },
        {
          title: '8º Ano B · 27/09',
          description: '30 alunos · 27 presentes · 3 ausentes',
          status: 'CONCLUÍDA',
        },
        {
          title: '9º Ano A · 26/09',
          description: '29 alunos · 28 presentes · 1 justificado',
          status: 'CONCLUÍDA',
        },
        {
          title: '7º Ano C · 26/09',
          description: '31 alunos · 30 presentes · 1 atraso',
          status: 'CONCLUÍDA',
        }
      ]}
    />
  );
}
