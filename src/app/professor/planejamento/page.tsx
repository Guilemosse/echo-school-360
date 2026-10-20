import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Planejamento'
      subtitle='Organize conteúdos, objetivos, metodologias e atividades das próximas aulas.'
      cards={[
        {
          title: '8º Ano A',
          description: 'Planejamento semanal · 29/09 a 03/10',
          status: 'EM ANDAMENTO',
        },
        {
          title: '8º Ano B',
          description: 'Planejamento semanal concluído',
          status: 'CONCLUÍDO',
        },
        {
          title: '9º Ano A',
          description: 'Sequência didática · funções e gráficos',
          status: 'EM ANDAMENTO',
        },
        {
          title: '7º Ano C',
          description: 'Plano semanal ainda não enviado',
          status: 'PENDENTE',
        }
      ]}
    />
  );
}
