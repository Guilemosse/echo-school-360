import { turmasMock } from "@/lib/turmas/mock-data";

export type DashboardIndicatorStatus =
  | "informativo"
  | "atencao"
  | "critico"
  | "positivo";

export type DashboardMacroIndicator = {
  id: string;
  label: string;
  value: string;
  description: string;
  status: DashboardIndicatorStatus;
  statusLabel: string;
  trend?: string;
  trendDirection?: "up" | "down" | "stable";
  href?: string;
};

const turmasAtivas = turmasMock.filter(
  (turma) => turma.status === "Ativa"
);

const matriculadosNasTurmasAtivas = turmasAtivas.reduce(
  (total, turma) => total + turma.matriculados,
  0
);

const capacidadeNasTurmasAtivas = turmasAtivas.reduce(
  (total, turma) => total + turma.limiteVagas,
  0
);

export const dashboardMacroIndicators: DashboardMacroIndicator[] = [
  {
    id: "escolas",
    label: "Escolas",
    value: "127",
    description: "Unidades monitoradas",
    status: "informativo",
    statusLabel: "INFORMATIVO",
    href: "/gestor/unidades",
  },
  {
    id: "alunos",
    label: "Alunos",
    value: "45.832",
    description: "Matrículas ativas",
    status: "positivo",
    statusLabel: "ESTÁVEL",
    trend: "+3,4% no período",
    trendDirection: "up",
    href: "/gestor/academico/turmas",
  },
  {
    id: "frequencia",
    label: "Frequência média",
    value: "91%",
    description: "Média consolidada da rede",
    status: "positivo",
    statusLabel: "POSITIVO",
    trend: "+2,1 p.p. no período",
    trendDirection: "up",
    href: "/gestor/diagnostico",
  },
  {
    id: "alertas",
    label: "Alertas",
    value: "18",
    description: "4 em situação crítica",
    status: "critico",
    statusLabel: "ATENÇÃO",
    trend: "4 críticos ativos",
    trendDirection: "down",
    href: "/gestor/evasao",
  },
  {
    id: "turmas",
    label: "Turmas ativas",
    value: String(turmasAtivas.length),
    description: `${matriculadosNasTurmasAtivas} alunos nas turmas simuladas`,
    status: "informativo",
    statusLabel: "OPERACIONAL",
    href: "/gestor/academico/turmas",
  },
  {
    id: "ocupacao",
    label: "Ocupação de turmas",
    value: `${Math.round(
      (matriculadosNasTurmasAtivas / capacidadeNasTurmasAtivas) * 100
    )}%`,
    description: "Média de ocupação nas turmas ativas",
    status: "atencao",
    statusLabel: "MONITORAR",
    trend: "Próximo do limite",
    trendDirection: "stable",
    href: "/gestor/academico/turmas",
  },
];
