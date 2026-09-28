import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Atividades'
      subtitle='Acompanhe entregas e pendências acadêmicas.'
      cards={[
        {
          title: 'Lista de Matemática',
          description: 'Entrega em 30/09',
          status: 'PENDENTE',
        },
        {
          title: 'Redação',
          description: 'Entrega em 01/10',
          status: 'PENDENTE',
        },
        {
          title: 'Projeto de Ciências',
          description: 'Entrega em 04/10',
          status: 'PENDENTE',
        },
        {
          title: 'Pesquisa de História',
          description: 'Entregue em 25/09',
          status: 'CONCLUÍDA',
        }
      ]}
    />
  );
}
