import { RISK_CONTRACT_VERSION, validateRiskInput, validateRiskResult, type RiskInput, type RiskResult } from "./contract.ts";

export type RiskProvider = (input: RiskInput) => Promise<unknown>;
export type RiskMode = "controlled_simulation" | "external_service";
const modelVersion = "risk-controlled-simulation/1.0.0";
function result(input: RiskInput, status: RiskResult["status"], reason: string): RiskResult {
  return { contractVersion: RISK_CONTRACT_VERSION, requestId: input.requestId, mode: "controlled_simulation", modelVersion, status, score: null, level: null, evidence: [], reason, requiresHumanReview: true };
}
/** Simulação determinística, sem treino de modelo e sem acesso à rede. */
export function simulateRisk(input: RiskInput): RiskResult {
  const parsed = validateRiskInput(input);
  const { frequencyPercent: frequency, averageGrade: grade } = parsed.indicators;
  if (frequency === undefined || grade === undefined) return result(parsed, "insufficient_data", "Frequência e média são obrigatórias para esta simulação.");
  // Escore demonstrativo, sem validade preditiva; calibração/classificação definitiva pertence à task #235.
  const frequencyRisk = 100 - frequency;
  const gradeRisk = (10 - grade) * 10;
  const score = Math.round((frequencyRisk + gradeRisk) / 2);
  const level = score >= 60 ? "critical" : score >= 30 ? "attention" : "low";
  return validateRiskResult({
    ...result(parsed, "success", "Resultado demonstrativo baseado exclusivamente em dois indicadores; requer revisão humana."),
    score, level,
    evidence: [
      { indicator: "frequency", observed: frequency, unit: "percent", message: "Frequência fornecida à simulação." },
      { indicator: "grade", observed: grade, unit: "grade_0_10", message: "Média fornecida à simulação." },
    ],
  });
}
/** Modo real desabilitado por padrão. Provider somente após autorização/configuração explícita. */
export async function evaluateRisk(input: RiskInput, options: { mode?: RiskMode; provider?: RiskProvider; externalEnabled?: boolean } = {}): Promise<RiskResult> {
  const parsed = validateRiskInput(input);
  if ((options.mode ?? "controlled_simulation") === "controlled_simulation") return simulateRisk(parsed);
  if (!options.externalEnabled || !options.provider) return { ...result(parsed, "unavailable", "Serviço externo não configurado ou não autorizado."), mode: "external_service", modelVersion: "external/unconfigured" };
  try {
    const received = validateRiskResult(await options.provider(parsed));
    if (received.requestId !== parsed.requestId || received.mode !== "external_service") throw new Error("Resposta do provedor não corresponde à solicitação.");
    return received;
  } catch {
    return { ...result(parsed, "error", "Falha ou resposta inválida do serviço externo."), mode: "external_service", modelVersion: "external/error" };
  }
}
