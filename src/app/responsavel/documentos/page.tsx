import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Documentos'
      subtitle='Acesse documentos acadêmicos disponibilizados ao responsável.'
      cards={[
        {
          title: 'Boletim',
          description: 'Período atual',
          status: 'DISPONÍVEL',
        },
        {
          title: 'Declaração de Matrícula',
          description: 'Documento atualizado',
          status: 'DISPONÍVEL',
        },
        {
          title: 'Comprovante de Frequência',
          description: 'Período atual',
          status: 'DISPONÍVEL',
        },
        {
          title: 'Calendário Escolar',
          description: 'Ano letivo atual',
          status: 'DISPONÍVEL',
        }
      ]}
    />
  );
}
