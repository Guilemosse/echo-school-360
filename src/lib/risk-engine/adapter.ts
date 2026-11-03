import { RISK_CONTRACT_VERSION, validateRiskInput, validateRiskResult, type RiskInput, type RiskResult } from "./contract.ts";

export type RiskProviderContext = {
  signal: AbortSignal;
};

export type RiskProvider = (
  input: RiskInput,
  context: RiskProviderContext
) => Promise<unknown>;
export type RiskMode = "controlled_simulation" | "external_service";
export const DEFAULT_RISK_PROVIDER_TIMEOUT_MS = 1500;

const modelVersion = "risk-controlled-simulation/1.0.0";

function result(input: RiskInput, status: RiskResult["status"], reason: string): RiskResult {
  return { contractVersion: RISK_CONTRACT_VERSION, requestId: input.requestId, mode: "controlled_simulation", modelVersion, status, score: null, level: null, evidence: [], reason, requiresHumanReview: true };
}

function evidenceMatchesInput(result: RiskResult, input: RiskInput): boolean {
  const expectedEvidence = [
    ["frequency", input.indicators.frequencyPercent, "percent"],
    ["grade", input.indicators.averageGrade, "grade_0_10"],
  ].filter(
    (entry): entry is [string, number, string] =>
      typeof entry[1] === "number"
  );

  return (
    result.evidence.length === expectedEvidence.length &&
    expectedEvidence.every(
      ([indicator, observed, unit]) =>
        result.evidence.filter(
          (evidence) =>
            evidence.indicator === indicator &&
            evidence.observed === observed &&
            evidence.unit === unit
        ).length === 1
    )
  );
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
export async function evaluateRisk(input: RiskInput, options: { mode?: RiskMode; provider?: RiskProvider; externalEnabled?: boolean; timeoutMs?: number } = {}): Promise<RiskResult> {
  const parsed = validateRiskInput(input);
  if ((options.mode ?? "controlled_simulation") === "controlled_simulation") return simulateRisk(parsed);
  if (!options.externalEnabled || !options.provider) return { ...result(parsed, "unavailable", "Serviço externo não configurado ou não autorizado."), mode: "external_service", modelVersion: "external/unconfigured" };

  const timeoutMs = options.timeoutMs ?? DEFAULT_RISK_PROVIDER_TIMEOUT_MS;
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error("O tempo limite do provedor deve ser maior que zero.");
  }

  const controller = new AbortController();
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const timedOut = new Promise<never>((_, reject) => {
      timeout = setTimeout(() => {
        controller.abort();
        reject(new Error("RISK_PROVIDER_TIMEOUT"));
      }, timeoutMs);
    });
    const received = validateRiskResult(await Promise.race([
      options.provider(parsed, { signal: controller.signal }),
      timedOut,
    ]));
    if (
      received.requestId !== parsed.requestId ||
      received.mode !== "external_service" ||
      (received.status === "success" && !evidenceMatchesInput(received, parsed))
    ) {
      throw new Error("Resposta do provedor não corresponde à solicitação.");
    }
    return received;
  } catch (cause) {
    if (
      controller.signal.aborted ||
      (cause instanceof Error && cause.message === "RISK_PROVIDER_TIMEOUT")
    ) {
      return { ...result(parsed, "unavailable", "O serviço externo excedeu o tempo limite; nenhum resultado foi gerado."), mode: "external_service", modelVersion: "external/timeout" };
    }
    return { ...result(parsed, "error", "Falha ou resposta inválida do serviço externo."), mode: "external_service", modelVersion: "external/error" };
  } finally {
    if (timeout !== undefined) clearTimeout(timeout);
  }
}
