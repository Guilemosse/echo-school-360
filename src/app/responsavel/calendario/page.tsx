import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Calendário'
      subtitle='Acompanhe compromissos e eventos escolares.'
      cards={[
        {
          title: '30/09',
          description: 'Entrega de atividade de Matemática',
          status: 'ATIVIDADE',
        },
        {
          title: '02/10',
          description: 'Avaliação de Matemática',
          status: 'AVALIAÇÃO',
        },
        {
          title: '03/10',
          description: 'Reunião escolar',
          status: 'REUNIÃO',
        },
        {
          title: '04/10',
          description: 'Entrega do Projeto de Ciências',
          status: 'PROJETO',
        }
      ]}
    />
  );
}
