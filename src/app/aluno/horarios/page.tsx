import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Horários'
      subtitle='Consulte sua grade semanal de aulas.'
      cards={[
        {
          title: 'Segunda-feira',
          description: 'Matemática · Português · Ciências',
          status: '4 AULAS',
        },
        {
          title: 'Terça-feira',
          description: 'História · Geografia · Matemática',
          status: '4 AULAS',
        },
        {
          title: 'Quarta-feira',
          description: 'Português · Matemática · Educação Física',
          status: '4 AULAS',
        },
        {
          title: 'Quinta-feira',
          description: 'Ciências · História · Artes',
          status: '4 AULAS',
        }
      ]}
    />
  );
}
