import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Feedback'
      subtitle='Compartilhe informações que possam ajudar no acompanhamento do estudante.'
      cards={[
        {
          title: 'Rotina escolar',
          description: 'Informe mudanças recentes que possam impactar os estudos',
          status: 'RESPONDER',
        },
        {
          title: 'Contato com a escola',
          description: 'Solicite retorno da equipe pedagógica',
          status: 'SOLICITAR',
        },
        {
          title: 'Acompanhamentos',
          description: 'Consulte feedbacks enviados anteriormente',
          status: 'HISTÓRICO',
        },
        {
          title: 'Observações',
          description: 'Registre uma informação relevante para acompanhamento',
          status: 'REGISTRAR',
        }
      ]}
    quickMessagesCardTitle="Contato com a escola"
    />
  );
}
