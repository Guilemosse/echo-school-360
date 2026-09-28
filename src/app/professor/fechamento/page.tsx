import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Fechamento do Diário'
      subtitle='Revise pendências antes do encerramento do período acadêmico.'
      cards={[
        {
          title: '8º Ano A',
          description: 'Frequência OK · conteúdo OK · notas OK',
          status: 'PRONTO',
        },
        {
          title: '8º Ano B',
          description: '6 notas ainda precisam ser lançadas',
          status: 'PENDENTE',
        },
        {
          title: '9º Ano A',
          description: '1 conteúdo de aula ainda não registrado',
          status: 'PENDENTE',
        },
        {
          title: '7º Ano C',
          description: 'Todos os registros concluídos',
          status: 'PRONTO',
        }
      ]}
    />
  );
}
