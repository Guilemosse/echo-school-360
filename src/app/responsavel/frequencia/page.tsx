import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Frequência'
      subtitle='Acompanhe a presença de João Pedro Santos.'
      cards={[
        {
          title: 'Frequência geral',
          description: '92% de presença acumulada',
          status: 'NORMAL',
        },
        {
          title: 'Matemática',
          description: '94% de presença',
          status: 'NORMAL',
        },
        {
          title: 'Português',
          description: '91% de presença',
          status: 'NORMAL',
        },
        {
          title: 'Ciências',
          description: '88% de presença',
          status: 'ACOMPANHAR',
        }
      ]}
    />
  );
}
