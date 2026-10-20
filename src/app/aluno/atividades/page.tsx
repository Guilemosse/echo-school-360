import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Atividades'
      subtitle='Acompanhe tarefas, trabalhos e projetos.'
      cards={[
        {
          title: 'Lista de Matemática',
          description: 'Entrega 30/09 · 10 questões',
          status: 'PENDENTE',
        },
        {
          title: 'Redação',
          description: 'Entrega 01/10 · tema: cidadania digital',
          status: 'PENDENTE',
        },
        {
          title: 'Projeto de Ciências',
          description: 'Entrega 04/10 · atividade em grupo',
          status: 'PENDENTE',
        },
        {
          title: 'Pesquisa de História',
          description: 'Entregue em 25/09',
          status: 'CONCLUÍDA',
        }
      ]}
    />
  );
}
