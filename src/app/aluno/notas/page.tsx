import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Notas e Avaliações'
      subtitle='Acompanhe notas, médias e próximas avaliações.'
      cards={[
        {
          title: 'Matemática',
          description: 'Média 8,2 · próxima prova em 02/10',
          status: 'BOM',
        },
        {
          title: 'Português',
          description: 'Média 7,5 · trabalho entregue',
          status: 'NORMAL',
        },
        {
          title: 'Ciências',
          description: 'Média 7,1 · avaliação em 07/10',
          status: 'NORMAL',
        },
        {
          title: 'História',
          description: 'Média 8,0 · sem pendências',
          status: 'BOM',
        }
      ]}
    />
  );
}
