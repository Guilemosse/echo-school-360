export const gestorDetailRoutes = {
  unidades: {
    href: "/gestor/unidades",
    label: "Unidades Escolares",
  },

  diagnostico: {
    href: "/gestor/diagnostico",
    label: "Central de Diagnóstico",
  },

  evasao: {
    href: "/gestor/evasao",
    label: "Alertas de Evasão",
  },

  academico: {
    href: "/gestor/academico",
    label: "Gestão Acadêmica",
  },

  infraestrutura: {
    href: "/gestor/infraestrutura",
    label: "Infraestrutura",
  },

  regularizacao: {
    href: "/gestor/regularizacao",
    label: "Regularização Escolar",
  },

  relatorios: {
    href: "/gestor/relatorios",
    label: "Relatórios",
  },
} as const;

export type GestorDetailTarget =
  keyof typeof gestorDetailRoutes;
