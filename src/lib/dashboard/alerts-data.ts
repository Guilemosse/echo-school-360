export type DashboardAlertPriority =
  | "critica"
  | "alta"
  | "atencao";

export type DashboardAlert = {
  id: string;
  priority: DashboardAlertPriority;
  area: string;
  title: string;
  description: string;
  indicator: string;
};

export const dashboardAlertsMock: DashboardAlert[] = [
  {
    id: "ALT-001",
    priority: "critica",
    area: "Evasão",
    title: "Risco de evasão requer ação imediata",
    description:
      "Ocorrências críticas agregadas identificadas na rede demonstrativa.",
    indicator: "4 alertas críticos",
  },
  {
    id: "ALT-002",
    priority: "critica",
    area: "Infraestrutura",
    title: "Condição crítica de infraestrutura",
    description:
      "Unidades demonstrativas apresentam condição física com impacto potencial no funcionamento.",
    indicator: "3 unidades críticas",
  },
  {
    id: "ALT-003",
    priority: "alta",
    area: "Frequência",
    title: "Frequência abaixo do intervalo esperado",
    description:
      "Turmas demonstrativas apresentam frequência abaixo do parâmetro de acompanhamento.",
    indicator: "7 turmas em atenção",
  },
  {
    id: "ALT-004",
    priority: "alta",
    area: "Regularização",
    title: "Processos de regularização pendentes",
    description:
      "Processos demonstrativos permanecem em acompanhamento administrativo.",
    indicator: "12 processos",
  },
  {
    id: "ALT-005",
    priority: "atencao",
    area: "Acadêmico",
    title: "Tendência acadêmica requer acompanhamento",
    description:
      "Indicador agregado demonstra variação que merece observação, sem condição crítica.",
    indicator: "Tendência moderada",
  },
];

const priorityWeight: Record<
  DashboardAlertPriority,
  number
> = {
  critica: 1,
  alta: 2,
  atencao: 3,
};

export function getPrioritizedDashboardAlerts(
  alerts: DashboardAlert[] =
    dashboardAlertsMock
) {
  return [...alerts].sort(
    (a, b) =>
      priorityWeight[a.priority] -
        priorityWeight[b.priority] ||
      a.id.localeCompare(b.id)
  );
}
