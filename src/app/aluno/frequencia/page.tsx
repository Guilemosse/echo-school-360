import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Frequência'
      subtitle='Acompanhe sua presença nas disciplinas.'
      cards={[
        {
          title: 'Matemática',
          description: '94% de frequência',
          status: 'NORMAL',
        },
        {
          title: 'Português',
          description: '91% de frequência',
          status: 'NORMAL',
        },
        {
          title: 'Ciências',
          description: '88% de frequência',
          status: 'ACOMPANHAR',
        },
        {
          title: 'História',
          description: '95% de frequência',
          status: 'NORMAL',
        }
      ]}
    />
  );
}
