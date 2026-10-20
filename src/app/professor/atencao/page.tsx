import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Alunos em Atenção'
      subtitle='Acompanhe estudantes que apresentam sinais acadêmicos ou de frequência que precisam de observação.'
      cards={[
        {
          title: 'João Pedro Santos · 8º A',
          description: 'Frequência abaixo de 75% e queda recente de desempenho',
          status: 'ACOMPANHAR',
        },
        {
          title: 'Maria Eduarda Lima · 8º B',
          description: '3 atividades pendentes no período',
          status: 'ATENÇÃO',
        },
        {
          title: 'Lucas Oliveira · 9º A',
          description: 'Queda de média em duas avaliações consecutivas',
          status: 'ATENÇÃO',
        },
        {
          title: 'Ana Clara Souza · 7º C',
          description: '5 ausências no período atual',
          status: 'ACOMPANHAR',
        }
      ]}
    quickMessagesWithGuardian
    />
  );
}
