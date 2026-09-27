import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Diário Eletrônico'
      subtitle='Registre e acompanhe as atividades acadêmicas das suas turmas.'
      cards={[
        {
          title: '8º Ano A · Matemática',
          description: 'Última aula registrada em 26/09 · frequência concluída',
          status: 'ATUALIZADO',
        },
        {
          title: '8º Ano B · Matemática',
          description: 'Conteúdo da aula de 27/09 ainda não informado',
          status: 'PENDENTE',
        },
        {
          title: '9º Ano A · Matemática',
          description: 'Notas da avaliação bimestral aguardando lançamento',
          status: 'PENDENTE',
        },
        {
          title: '7º Ano C · Matemática',
          description: 'Diário atualizado e sem pendências',
          status: 'ATUALIZADO',
        }
      ]}
    />
  );
}
