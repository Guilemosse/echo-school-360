import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Carga Horária'
      subtitle='Acompanhe carga prevista, realizada, pendente, cancelada e reposta.'
      cards={[
        {
          title: '8º Ano A',
          description: 'Prevista 80h · realizada 58h · pendente 22h',
          status: '72,5%',
        },
        {
          title: '8º Ano B',
          description: 'Prevista 80h · realizada 60h · pendente 20h',
          status: '75%',
        },
        {
          title: '9º Ano A',
          description: 'Prevista 80h · realizada 61h · pendente 19h',
          status: '76,2%',
        },
        {
          title: '7º Ano C',
          description: 'Prevista 80h · realizada 57h · pendente 23h',
          status: '71,2%',
        }
      ]}
    />
  );
}
