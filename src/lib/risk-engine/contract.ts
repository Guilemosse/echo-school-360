/** Contrato v1 do motor de risco; não constitui decisão escolar automatizada. */
export const RISK_CONTRACT_VERSION = "1.0.0" as const;
export type RiskLevel = "low" | "attention" | "critical";
export type RiskStatus = "success" | "insufficient_data" | "unavailable" | "error";
export type RiskIndicator = "frequency" | "grade";
export type RiskInput = {
  contractVersion: typeof RISK_CONTRACT_VERSION;
  requestId: string;
  subjectId: string; // Identificador pseudonimizado, sem nome, e-mail ou documento
  period: string; // Identificador de período (ex.: 2026.2)
  indicators: { frequencyPercent?: number; averageGrade?: number };
};
export type RiskEvidence = {
  indicator: RiskIndicator;
  observed: number;
  unit: "percent" | "grade_0_10";
  message: string;
};
export type RiskResult = {
  contractVersion: typeof RISK_CONTRACT_VERSION;
  requestId: string;
  status: RiskStatus;
  mode: "controlled_simulation" | "external_service";
  modelVersion: string;
  score: number | null;
  level: RiskLevel | null;
  evidence: RiskEvidence[];
  reason: string;
  requiresHumanReview: true;
};

function plainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}
function validEvidence(value: unknown): boolean {
  if (
    !plainObject(value) ||
    !["frequency", "grade"].includes(String(value.indicator)) ||
    typeof value.message !== "string" ||
    typeof value.observed !== "number" ||
    !Number.isFinite(value.observed)
  ) {
    return false;
  }

  if (value.indicator === "frequency") {
    return value.unit === "percent" && value.observed >= 0 && value.observed <= 100;
  }

  return value.unit === "grade_0_10" && value.observed >= 0 && value.observed <= 10;
}
const validId = (value: unknown) => typeof value === "string" && value.length > 0 && value.length <= 128 && /^[a-zA-Z0-9_.:-]+$/.test(value);
const validMetric = (value: unknown, max: number) => value === undefined || (typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= max);
export function validateRiskInput(value: unknown): RiskInput {
  if (!plainObject(value)) throw new Error("Entrada de risco inválida.");
  const keys = Object.keys(value);
  if (keys.some((key) => !["contractVersion", "requestId", "subjectId", "period", "indicators"].includes(key))) throw new Error("Campos não previstos ou sensíveis na entrada.");
  if (value.contractVersion !== RISK_CONTRACT_VERSION) throw new Error("Versão de contrato incompatível.");
  if (!validId(value.requestId) || !validId(value.subjectId) || !validId(value.period)) throw new Error("Identificador ou período inválido.");
  if (!plainObject(value.indicators)) throw new Error("Indicadores inválidos.");
  if (Object.keys(value.indicators).some((key) => !["frequencyPercent", "averageGrade"].includes(key))) throw new Error("Indicador não permitido.");
  if (!validMetric(value.indicators.frequencyPercent, 100) || !validMetric(value.indicators.averageGrade, 10)) throw new Error("Indicadores fora do intervalo válido.");
  return value as unknown as RiskInput;
}
export function validateRiskResult(value: unknown): RiskResult {
  if (!plainObject(value) || value.contractVersion !== RISK_CONTRACT_VERSION || !validId(value.requestId)) throw new Error("Resposta de risco inválida.");
  if (!["success", "insufficient_data", "unavailable", "error"].includes(String(value.status))) throw new Error("Status desconhecido.");
  if (!["controlled_simulation", "external_service"].includes(String(value.mode))) throw new Error("Modo inválido.");
  if (typeof value.modelVersion !== "string" || !value.modelVersion || typeof value.reason !== "string" || value.requiresHumanReview !== true || !Array.isArray(value.evidence)) throw new Error("Metadados de resposta inválidos.");
  if (value.evidence.some((item) => !validEvidence(item))) throw new Error("Evidências inválidas.");
  if (value.status === "success") {
    if (typeof value.score !== "number" || !Number.isFinite(value.score) || value.score < 0 || value.score > 100 || !["low", "attention", "critical"].includes(String(value.level))) throw new Error("Score/classificação inválidos.");
  } else if (value.score !== null || value.level !== null || value.evidence.length > 0) throw new Error("Respostas não concluídas não podem conter score ou evidências.");
  return value as unknown as RiskResult;
}
