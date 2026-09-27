import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Ocorrências'
      subtitle='Consulte registros permitidos para acompanhamento familiar.'
      cards={[
        {
          title: 'Período atual',
          description: 'Nenhuma ocorrência disciplinar aberta',
          status: 'SEM PENDÊNCIAS',
        },
        {
          title: 'Registro pedagógico',
          description: 'Acompanhamento de atividade pendente',
          status: 'ACOMPANHAMENTO',
        },
        {
          title: 'Frequência',
          description: 'Nenhuma ausência consecutiva crítica',
          status: 'NORMAL',
        }
      ]}
    />
  );
}
