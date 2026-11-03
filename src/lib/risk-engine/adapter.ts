
import {
  RISK_CONTRACT_VERSION,
  validateRiskInput,
  validateRiskResult,
  type RiskInput,
  type RiskResult,
} from "./contract.ts";

export type RiskProviderContext = {
  signal: AbortSignal;
};

export type RiskProvider = (
  input: RiskInput,
  context: RiskProviderContext,
) => Promise<unknown>;
export type RiskMode = "controlled_simulation" | "external_service";

export const DEFAULT_RISK_PROVIDER_TIMEOUT_MS = 5000;
const modelVersion = "risk-controlled-simulation/1.0.0";

function result(
  input: RiskInput,
  status: RiskResult["status"],
  reason: string,
): RiskResult {
  return {
    contractVersion: RISK_CONTRACT_VERSION,
    requestId: input.requestId,
    mode: "controlled_simulation",
    modelVersion,
    status,
    score: null,
    level: null,
    evidence: [],
    reason,
    requiresHumanReview: true,
  };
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
  const {
    frequencyPercent: frequency,
    averageGrade: grade,
  } = parsed.indicators;

  if (frequency === undefined || grade === undefined) {
    return result(
      parsed,
      "insufficient_data",
      "Frequência e média são obrigatórias para esta simulação.",
    );
  }

  // Escore demonstrativo, sem validade preditiva.
  const frequencyRisk = 100 - frequency;
  const gradeRisk = (10 - grade) * 10;
  const score = Math.round((frequencyRisk + gradeRisk) / 2);
  const level =
    score >= 60 ? "critical" : score >= 30 ? "attention" : "low";

  return validateRiskResult({
    ...result(
      parsed,
      "success",
      "Resultado demonstrativo baseado exclusivamente em dois indicadores; requer revisão humana.",
    ),
    score,
    level,
    evidence: [
      {
        indicator: "frequency",
        observed: frequency,
        unit: "percent",
        message: "Frequência fornecida à simulação.",
      },
      {
        indicator: "grade",
        observed: grade,
        unit: "grade_0_10",
        message: "Média fornecida à simulação.",
      },
    ],
  });
}

/** Gera um resultado alternativo claramente identificado como simulação. */
function fallbackRisk(input: RiskInput, reason: string): RiskResult {
  const simulated = simulateRisk(input);

  return validateRiskResult({
    ...simulated,
    modelVersion: "risk-controlled-simulation/fallback/1.0.0",
    reason: `Fallback utilizado: ${reason} ${simulated.reason}`,
  });
}

/** Serviço externo desabilitado por padrão; exige configuração explícita. */
export async function evaluateRisk(
  input: RiskInput,
  options: {
    mode?: RiskMode;
    provider?: RiskProvider;
    externalEnabled?: boolean;
    timeoutMs?: number;
  } = {},
): Promise<RiskResult> {
  const parsed = validateRiskInput(input);

  if ((options.mode ?? "controlled_simulation") === "controlled_simulation") {
    return simulateRisk(parsed);
  }

  if (!options.externalEnabled || !options.provider) {
    return {
      ...result(
        parsed,
        "unavailable",
        "Serviço externo não configurado ou não autorizado.",
      ),
      mode: "external_service",
      modelVersion: "external/unconfigured",
    };
  }

  const timeoutMs = options.timeoutMs ?? DEFAULT_RISK_PROVIDER_TIMEOUT_MS;

  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    return fallbackRisk(
      parsed,
      "O tempo limite configurado é inválido.",
    );
  }

  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;

  try {
    const timeout = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
        reject(new Error("Tempo limite do serviço externo excedido."));
      }, timeoutMs);
    });

    const response = await Promise.race([
      options.provider(parsed, { signal: controller.signal }),
      timeout,
    ]);

    const received = validateRiskResult(response);

    if (
      received.requestId !== parsed.requestId ||
      received.mode !== "external_service" ||
      (received.status === "success" &&
        !evidenceMatchesInput(received, parsed))
    ) {
      throw new Error("Resposta do provedor não corresponde à solicitação.");
    }

    return received;
  } catch {
    return fallbackRisk(
      parsed,
      timedOut
        ? "O serviço externo demorou demais para responder."
        : "O serviço externo apresentou uma falha ou resposta inválida.",
    );
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}
