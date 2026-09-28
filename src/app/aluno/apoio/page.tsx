import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Apoio ao Aluno'
      subtitle='Encontre canais de apoio disponíveis no ambiente escolar.'
      cards={[
        {
          title: 'Quero conversar',
          description: 'Solicite acolhimento com a equipe de apoio escolar',
          status: 'APOIO',
        },
        {
          title: 'Solicitar apoio',
          description: 'Registre uma solicitação de acompanhamento',
          status: 'AÇÃO',
        },
        {
          title: 'Problema na escola',
          description: 'Informe uma situação relacionada ao ambiente escolar',
          status: 'RELATAR',
        },
        {
          title: 'Acompanhamentos',
          description: 'Consulte solicitações e encaminhamentos já registrados',
          status: 'HISTÓRICO',
        }
      ]}
    />
  );
}
