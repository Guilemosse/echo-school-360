import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Conteúdo Ministrado'
      subtitle='Registre o conteúdo planejado e efetivamente ministrado em cada aula.'
      cards={[
        {
          title: '8º Ano A',
          description: 'Equações do primeiro grau · aula de 27/09',
          status: 'REGISTRAR',
        },
        {
          title: '8º Ano B',
          description: 'Sistemas lineares · aula ministrada em 26/09',
          status: 'REGISTRADO',
        },
        {
          title: '9º Ano A',
          description: 'Funções quadráticas · aula ministrada em 26/09',
          status: 'REGISTRADO',
        },
        {
          title: '7º Ano C',
          description: 'Números racionais · atividade complementar',
          status: 'REGISTRADO',
        }
      ]}
    />
  );
}
