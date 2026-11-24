export type ChatRole = "gestor" | "professor" | "responsavel";

export type ChatTopicId =
  | "frequencia"
  | "desempenho"
  | "atividades"
  | "acompanhamento"
  | "comunicacao-geral";

export type ChatTopic = {
  id: ChatTopicId;
  label: string;
};

export type ChatMessageTemplate = {
  id: string;
  topicId: ChatTopicId;
  viewer: ChatRole;
  label: string;
  text: string;
};

// Temas disponíveis para a seleção de mensagens rápidas.
export const CHAT_TOPICS: readonly ChatTopic[] = [
  { id: "frequencia", label: "Frequência escolar" },
  { id: "desempenho", label: "Desempenho acadêmico" },
  { id: "atividades", label: "Atividades e tarefas" },
  { id: "acompanhamento", label: "Acompanhamento do estudante" },
  { id: "comunicacao-geral", label: "Comunicação geral" },
];

// Apenas modelos de texto: escolher um template não envia mensagens.
// O envio e o histórico continuam sendo responsabilidade do chat existente.
export const CHAT_MESSAGE_TEMPLATES: readonly ChatMessageTemplate[] = [
  {
    id: "professor-frequencia",
    topicId: "frequencia",
    viewer: "professor",
    label: "Conversar sobre frequência",
    text: "Olá! Gostaria de conversar sobre a frequência escolar do estudante. Podemos alinhar como acompanhar sua participação nas próximas aulas?",
  },
  {
    id: "responsavel-frequencia",
    topicId: "frequencia",
    viewer: "responsavel",
    label: "Tirar dúvida sobre frequência",
    text: "Olá, professor! Gostaria de esclarecer uma dúvida sobre a frequência escolar do estudante. Podemos conversar?",
  },
  {
    id: "professor-desempenho",
    topicId: "desempenho",
    viewer: "professor",
    label: "Conversar sobre desempenho",
    text: "Olá! Gostaria de conversar sobre o desempenho escolar do estudante e combinar formas de acompanhamento.",
  },
  {
    id: "responsavel-desempenho",
    topicId: "desempenho",
    viewer: "responsavel",
    label: "Pedir informações sobre desempenho",
    text: "Olá, professor! Gostaria de saber como está o desempenho do estudante e como posso ajudar em casa.",
  },
  {
    id: "professor-atividades",
    topicId: "atividades",
    viewer: "professor",
    label: "Conversar sobre atividades",
    text: "Olá! Podemos conversar sobre as atividades escolares do estudante e os prazos de entrega?",
  },
  {
    id: "responsavel-atividades",
    topicId: "atividades",
    viewer: "responsavel",
    label: "Pedir orientação sobre tarefas",
    text: "Olá, professor! Poderia me orientar sobre as atividades e os prazos de entrega do estudante?",
  },
  {
    id: "professor-acompanhamento",
    topicId: "acompanhamento",
    viewer: "professor",
    label: "Compartilhar acompanhamento",
    text: "Olá! Gostaria de compartilhar uma observação sobre o acompanhamento escolar do estudante e ouvir sua opinião.",
  },
  {
    id: "responsavel-acompanhamento",
    topicId: "acompanhamento",
    viewer: "responsavel",
    label: "Compartilhar informação sobre o estudante",
    text: "Olá, professor! Gostaria de compartilhar uma informação importante para o acompanhamento do estudante.",
  },
  {
    id: "professor-comunicacao-geral",
    topicId: "comunicacao-geral",
    viewer: "professor",
    label: "Iniciar conversa geral",
    text: "Olá! Gostaria de conversar sobre um assunto escolar relacionado ao estudante. Quando puder, podemos falar?",
  },
  {
    id: "responsavel-comunicacao-geral",
    topicId: "comunicacao-geral",
    viewer: "responsavel",
    label: "Entrar em contato com o professor",
    text: "Olá, professor! Gostaria de conversar sobre um assunto relacionado à escola. Quando puder, podemos falar?",
  },
];

export function getChatMessageTemplates(
  topicId: ChatTopicId,
  viewer: ChatRole
): ChatMessageTemplate[] {
  return CHAT_MESSAGE_TEMPLATES.filter(
    (template) => template.topicId === topicId && template.viewer === viewer
  );
}
