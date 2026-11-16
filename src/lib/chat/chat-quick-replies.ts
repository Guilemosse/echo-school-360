import type { ChatRole } from "@/lib/chat/chat-config";

export type QuickOption = {
  label: string;
  text: string;
};

export type QuickCategory = {
  id: string;
  label: string;
  options: QuickOption[];
};

// "{aluno}" é substituído pelo nome do aluno. O texto vai para o campo de
// mensagem e pode ser editado antes do envio (ex.: para informar data e horário).
export const QUICK_MESSAGES: Record<ChatRole, QuickCategory[]> = {
  professor: [
    {
      id: "alertar",
      label: "Alertar",
      options: [
        {
          label: "Perda de prova",
          text: "Prezado(a) responsável, informamos que {aluno} não realizou uma avaliação recente. Pedimos que entre em contato com a escola para combinarmos a reposição.",
        },
        {
          label: "Ausência em aulas",
          text: "Prezado(a) responsável, {aluno} esteve ausente em aulas recentes. Gostaríamos de entender o motivo e acompanhar a frequência em conjunto.",
        },
        {
          label: "Mal comportamento",
          text: "Prezado(a) responsável, {aluno} tem apresentado comportamento inadequado em sala de aula. Gostaríamos de conversar para buscarmos, juntos, a melhor forma de apoiá-lo(a).",
        },
        {
          label: "Queda de desempenho",
          text: "Prezado(a) responsável, notamos uma queda no desempenho de {aluno} nas últimas avaliações. Gostaríamos de combinar um acompanhamento para ajudá-lo(a) a se recuperar.",
        },
        {
          label: "Atividades pendentes",
          text: "Prezado(a) responsável, {aluno} possui atividades pendentes no período. Pedimos que o(a) incentive a entregá-las o quanto antes.",
        },
      ],
    },
    {
      id: "aula",
      label: "Aula",
      options: [
        {
          label: "Aula excepcional",
          text: "Prezado(a) responsável, informamos que haverá uma aula excepcional para a turma de {aluno}. A data e o horário serão informados em seguida. Contamos com a presença do(a) estudante.",
        },
        {
          label: "Cancelamento de aula",
          text: "Prezado(a) responsável, informamos que uma aula da turma de {aluno} foi cancelada. A reposição será comunicada em breve.",
        },
      ],
    },
    {
      id: "reuniao",
      label: "Reunião",
      options: [
        {
          label: "Convocar reunião com os pais",
          text: "Prezado(a) responsável, gostaríamos de convidá-lo(a) para uma reunião com a presença dos pais ou responsáveis para tratarmos do acompanhamento de {aluno}. Data e horário serão informados em seguida. Sua presença é muito importante.",
        },
        {
          label: "Cancelamento de reunião",
          text: "Prezado(a) responsável, informamos que a reunião com os pais ou responsáveis de {aluno} foi cancelada. Entraremos em contato para uma nova data.",
        },
      ],
    },
  ],
  responsavel: [
    {
      id: "conteudo",
      label: "Conteúdo",
      options: [
        {
          label: "Conteúdo da próxima prova",
          text: "Olá, professor(a). Qual será o conteúdo da próxima prova de {aluno}?",
        },
        {
          label: "Conteúdo da aula anterior",
          text: "Olá, professor(a). Poderia me informar qual foi o conteúdo da última aula de {aluno}?",
        },
        {
          label: "Próximo dever de casa",
          text: "Olá, professor(a). Qual será o próximo dever de casa de {aluno}?",
        },
      ],
    },
    {
      id: "aula",
      label: "Aula",
      options: [
        {
          label: "Data da próxima aula",
          text: "Olá, professor(a). Qual é a data da próxima aula de {aluno}?",
        },
        {
          label: "Próxima aula excepcional",
          text: "Olá, professor(a). Há alguma aula excepcional prevista para a turma de {aluno}? Se sim, qual é a data?",
        },
        {
          label: "Confirmar próxima aula",
          text: "Olá, professor(a). Poderia confirmar se a próxima aula de {aluno} está mantida?",
        },
      ],
    },
    {
      id: "alertas",
      label: "Alertas",
      options: [
        {
          label: "Há algum alerta?",
          text: "Olá, professor(a). Existe algum alerta sobre {aluno} que eu deva saber?",
        },
        {
          label: "Frequência e desempenho",
          text: "Olá, professor(a). Há alertas de frequência ou de desempenho em relação a {aluno}?",
        },
        {
          label: "Comportamento",
          text: "Olá, professor(a). Há algum alerta de comportamento em relação a {aluno}?",
        },
      ],
    },
  ],
  gestor: [],
};

export function fillQuickText(text: string, studentName: string) {
  return text.replace(/\{aluno\}/g, studentName);
}
