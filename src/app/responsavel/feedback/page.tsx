import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { getEstudantePrincipal, responsavelMockProfile } from "@/lib/responsavel/mock-data";

export default function Page() {
  const estudante = getEstudantePrincipal(
    responsavelMockProfile.identifier
  );

  return (
    <>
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
    />
      {estudante && (
        <ChatLauncher
          viewer="responsavel"
          studentName={estudante.name}
          channel="gestor"
        />
      )}
    </>
  );
}
