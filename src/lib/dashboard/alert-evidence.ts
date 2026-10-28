import type {
  DashboardAlert,
} from "./alerts-data";

export type AlertEvidenceItem = {
  label: string;
  value: string;
  kind: "indicator" | "description";
};

export type AlertEvidenceDetail = {
  id: string;
  title: string;
  area: string;
  priority: DashboardAlert["priority"];
  source: string;
  evidences: AlertEvidenceItem[];
  limitations: string;
};

export function getAlertEvidence(
  alert: DashboardAlert
): AlertEvidenceDetail {
  return {
    id: alert.id,
    title: alert.title,
    area: alert.area,
    priority: alert.priority,
    source:
      "Base demonstrativa agregada: " +
      "src/lib/dashboard/alerts-data.ts",
    evidences: [
      {
        label: "Indicador apresentado",
        value: alert.indicator,
        kind: "indicator",
      },
      {
        label: "Descrição do sinal",
        value: alert.description,
        kind: "description",
      },
    ],
    limitations:
      "Estes dados são demonstrativos e agregados. " +
      "Não há nesta base medições brutas, identificação " +
      "de estudantes, regras executadas ou documentos " +
      "que permitam comprovar individualmente o sinal. " +
      "O alerta automático não representa uma decisão humana.",
  };
}
