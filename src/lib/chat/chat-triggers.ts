import type { ChatRole } from "./chat-templates";

// Pontos de entrada já existentes no chat entre professor e responsável.
// Esta configuração não cria botões nem altera a navegação atual.
export type ChatTrigger = {
  id: "aluno-em-atencao" | "contato-com-a-escola";
  viewer: ChatRole;
  route: "/professor/atencao" | "/responsavel/feedback";
  label: string;
  description: string;
};

export const CHAT_TRIGGERS: readonly ChatTrigger[] = [
  {
    id: "aluno-em-atencao",
    viewer: "professor",
    route: "/professor/atencao",
    label: "Iniciar conversa com o responsável",
    description: "Contato sobre o acompanhamento de um aluno em atenção.",
  },
  {
    id: "contato-com-a-escola",
    viewer: "responsavel",
    route: "/responsavel/feedback",
    label: "Contato com a escola",
    description: "Contato do responsável com a equipe escolar.",
  },
];

export function getChatTriggers(viewer: ChatRole): ChatTrigger[] {
  return CHAT_TRIGGERS.filter((trigger) => trigger.viewer === viewer);
}
