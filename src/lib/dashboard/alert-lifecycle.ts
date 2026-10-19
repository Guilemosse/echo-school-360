import {
  dashboardAlertsMock,
} from "@/lib/dashboard/alerts-data";

export const ALERT_HISTORY_KEY =
  "echo_school_alert_followup_demo_v1";

export type AlertStatus =
  | "aberto"
  | "em_acompanhamento"
  | "encerrado";

export type AlertAction =
  | "iniciar_acompanhamento"
  | "registrar_acompanhamento"
  | "encerrar"
  | "reabrir";

export type AlertHistoryEntry = {
  id: string;
  alertId: string;
  action: AlertAction;
  previousStatus: AlertStatus;
  nextStatus: AlertStatus;
  reason: string;
  actor: string;
  createdAt: string;
};

export const statusLabels: Record<AlertStatus, string> = {
  aberto: "Aberto",
  em_acompanhamento: "Em acompanhamento",
  encerrado: "Encerrado",
};

const actions: AlertAction[] = [
  "iniciar_acompanhamento",
  "registrar_acompanhamento",
  "encerrar",
  "reabrir",
];

const statuses: AlertStatus[] = [
  "aberto",
  "em_acompanhamento",
  "encerrado",
];

function isEntry(value: unknown): value is AlertHistoryEntry {
  if (!value || typeof value !== "object") return false;

  const item = value as Partial<AlertHistoryEntry>;

  return (
    typeof item.id === "string" &&
    typeof item.alertId === "string" &&
    dashboardAlertsMock.some((a) => a.id === item.alertId) &&
    actions.includes(item.action as AlertAction) &&
    statuses.includes(item.previousStatus as AlertStatus) &&
    statuses.includes(item.nextStatus as AlertStatus) &&
    typeof item.reason === "string" &&
    item.reason.trim().length >= 5 &&
    typeof item.actor === "string" &&
    item.actor.trim().length > 0 &&
    typeof item.createdAt === "string" &&
    !Number.isNaN(Date.parse(item.createdAt))
  );
}

export function allowedTransition(
  status: AlertStatus,
  action: AlertAction
): AlertStatus | null {
  if (
    status === "aberto" &&
    action === "iniciar_acompanhamento"
  ) {
    return "em_acompanhamento";
  }

  if (
    status === "em_acompanhamento" &&
    action === "registrar_acompanhamento"
  ) {
    return "em_acompanhamento";
  }

  if (
    (status === "aberto" ||
      status === "em_acompanhamento") &&
    action === "encerrar"
  ) {
    return "encerrado";
  }

  if (
    status === "encerrado" &&
    action === "reabrir"
  ) {
    return "aberto";
  }

  return null;
}

export function getAlertStatus(
  alertId: string,
  entries: AlertHistoryEntry[]
): AlertStatus {
  let status: AlertStatus = "aberto";

  for (const entry of entries) {
    if (entry.alertId !== alertId) continue;

    if (entry.previousStatus !== status) {
      throw new Error("Histórico de status inconsistente.");
    }

    const next = allowedTransition(status, entry.action);

    if (next !== entry.nextStatus) {
      throw new Error("Transição inválida no histórico.");
    }

    status = next;
  }

  return status;
}

export function validateHistory(
  entries: unknown
): asserts entries is AlertHistoryEntry[] {
  if (!Array.isArray(entries) || !entries.every(isEntry)) {
    throw new Error("Histórico armazenado inválido.");
  }

  const ids = new Set<string>();

  for (const entry of entries) {
    if (ids.has(entry.id)) {
      throw new Error("Evento duplicado no histórico.");
    }
    ids.add(entry.id);
  }

  for (const alert of dashboardAlertsMock) {
    getAlertStatus(alert.id, entries);
  }
}

export function loadAlertHistory(): AlertHistoryEntry[] {
  if (typeof window === "undefined") return [];

  const raw = window.localStorage.getItem(ALERT_HISTORY_KEY);

  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);
  validateHistory(parsed);

  return parsed;
}

export function appendAlertAction(input: {
  alertId: string;
  action: AlertAction;
  reason: string;
  actor: string;
}): AlertHistoryEntry[] {
  const alert = dashboardAlertsMock.find(
    (item) => item.id === input.alertId
  );

  if (!alert) {
    throw new Error("Alerta desconhecido.");
  }

  const reason = input.reason.trim();
  const actor = input.actor.trim();

  if (reason.length < 5 || reason.length > 1000) {
    throw new Error(
      "Informe justificativa entre 5 e 1000 caracteres."
    );
  }

  if (!actor) {
    throw new Error("Responsável não informado.");
  }

  const entries = loadAlertHistory();
  const previousStatus = getAlertStatus(input.alertId, entries);
  const nextStatus = allowedTransition(
    previousStatus,
    input.action
  );

  if (!nextStatus) {
    throw new Error(
      "Ação não permitida para o status atual."
    );
  }

  const entry: AlertHistoryEntry = {
    id: crypto.randomUUID(),
    alertId: input.alertId,
    action: input.action,
    previousStatus,
    nextStatus,
    reason,
    actor,
    createdAt: new Date().toISOString(),
  };

  const updated = [...entries, entry];

  validateHistory(updated);

  window.localStorage.setItem(
    ALERT_HISTORY_KEY,
    JSON.stringify(updated)
  );

  return updated;
}
