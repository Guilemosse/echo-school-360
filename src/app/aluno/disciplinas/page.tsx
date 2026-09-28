import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Minhas Disciplinas'
      subtitle='Consulte suas disciplinas e professores.'
      cards={[
        {
          title: 'Matemática',
          description: 'Prof. Carlos Almeida · 80h',
          status: 'ATIVA',
        },
        {
          title: 'Português',
          description: 'Profa. Fernanda Souza · 80h',
          status: 'ATIVA',
        },
        {
          title: 'Ciências',
          description: 'Prof. Ricardo Lima · 60h',
          status: 'ATIVA',
        },
        {
          title: 'História',
          description: 'Profa. Paula Mendes · 60h',
          status: 'ATIVA',
        }
      ]}
    />
  );
}
