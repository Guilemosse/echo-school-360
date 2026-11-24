"use client";

import { useRouter } from "next/navigation";
import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { getEstudantePrincipal, responsavelMockProfile } from "@/lib/responsavel/mock-data";

export default function Page() {
  const router = useRouter();
  const estudante = getEstudantePrincipal(
    responsavelMockProfile.identifier
  );

  return (
    <>
      <div className="p-4">
        <button
          onClick={() => router.back()}
          className="mb-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium transition text-black dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
        >
          ← Voltar
        </button>

        <ResponsavelModulePage
          title="Feedback"
          subtitle="Compartilhe informações que possam ajudar no acompanhamento do estudante."
          cards={[
            {
              title: "Rotina escolar",
              description: "Informe mudanças recentes que possam impactar os estudos",
              status: "RESPONDER",
            },
            {
              title: "Contato com a escola",
              description: "Solicite retorno da equipe pedagógica",
              status: "SOLICITAR",
            },
            {
              title: "Acompanhamentos",
              description: "Consulte feedbacks enviados anteriormente",
              status: "HISTÓRICO",
            },
            {
              title: "Observações",
              description: "Registre uma informação relevante para acompanhamento",
              status: "REGISTRAR",
            }
          ]}
        />
      </div>
      {estudante && (
        <ChatLauncher
          viewer="responsavel"
          studentName={estudante.name}
          floating
        />
      )}
    </>
  );
}
