import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Calendário'
      subtitle='Veja provas, entregas, eventos e compromissos escolares.'
      cards={[
        {
          title: '30/09',
          description: 'Entrega da lista de Matemática',
          status: 'ATIVIDADE',
        },
        {
          title: '01/10',
          description: 'Entrega da Redação',
          status: 'ATIVIDADE',
        },
        {
          title: '02/10',
          description: 'Avaliação de Matemática',
          status: 'AVALIAÇÃO',
        },
        {
          title: '04/10',
          description: 'Entrega do Projeto de Ciências',
          status: 'PROJETO',
        }
      ]}
    />
  );
}
