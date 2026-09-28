import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Avaliações e Notas'
      subtitle='Cadastre avaliações e acompanhe o lançamento das notas.'
      cards={[
        {
          title: '8º Ano A · Prova Bimestral',
          description: 'Valor 10,0 · lançamento completo',
          status: 'CONCLUÍDA',
        },
        {
          title: '8º Ano B · Trabalho',
          description: 'Valor 4,0 · 6 notas ainda pendentes',
          status: 'PENDENTE',
        },
        {
          title: '9º Ano A · Projeto',
          description: 'Valor 6,0 · entrega em 04/10',
          status: 'ABERTA',
        },
        {
          title: '7º Ano C · Atividade',
          description: 'Valor 2,0 · lançamento completo',
          status: 'CONCLUÍDA',
        }
      ]}
    />
  );
}
