import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Minhas Turmas'
      subtitle='Consulte as turmas sob sua responsabilidade.'
      cards={[
        {
          title: '8º Ano A',
          description: '32 alunos · Segunda e quarta · Sala 08',
          status: 'ATIVA',
        },
        {
          title: '8º Ano B',
          description: '30 alunos · Terça e quinta · Sala 05',
          status: 'ATIVA',
        },
        {
          title: '9º Ano A',
          description: '29 alunos · Segunda e sexta · Sala 11',
          status: 'ATIVA',
        },
        {
          title: '7º Ano C',
          description: '31 alunos · Quarta e sexta · Sala 04',
          status: 'ATIVA',
        }
      ]}
    />
  );
}
