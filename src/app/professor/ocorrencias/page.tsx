import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Ocorrências'
      subtitle='Registre fatos relevantes ocorridos durante as atividades acadêmicas.'
      cards={[
        {
          title: '8º Ano A',
          description: 'Nenhuma ocorrência aberta',
          status: 'SEM PENDÊNCIAS',
        },
        {
          title: '8º Ano B',
          description: '1 ocorrência pedagógica em acompanhamento',
          status: 'ACOMPANHAMENTO',
        },
        {
          title: '9º Ano A',
          description: 'Nenhuma ocorrência aberta',
          status: 'SEM PENDÊNCIAS',
        },
        {
          title: '7º Ano C',
          description: '1 registro aguardando revisão',
          status: 'PENDENTE',
        }
      ]}
    />
  );
}
