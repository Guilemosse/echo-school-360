import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Comunicados'
      subtitle='Consulte informações oficiais enviadas pela escola.'
      cards={[
        {
          title: 'Secretaria',
          description: 'Atualização do calendário escolar',
          status: 'NOVO',
        },
        {
          title: 'Coordenação',
          description: 'Orientações para o período de avaliações',
          status: 'NOVO',
        },
        {
          title: 'Direção',
          description: 'Convite para reunião de responsáveis',
          status: 'IMPORTANTE',
        },
        {
          title: 'Biblioteca',
          description: 'Novo horário de funcionamento',
          status: 'LIDO',
        }
      ]}
    />
  );
}
