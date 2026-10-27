/**
 * Pré-verificação da análise de risco (US #232, task #237).
 * Não calcula score e não define quais dados o modelo precisa.
 * O módulo que consumir esta função informa os campos obrigatórios.
 */
export type RiskRequiredField = {
  label: string;
  value: unknown;
};

export type RiskFallbackReason =
  | "insufficient-data"
  | "service-unavailable";

export type RiskPrerequisiteResult =
  | { status: "ready" }
  | {
      status: "fallback";
      reason: RiskFallbackReason;
      missingFields: string[];
    };

export type RiskPrerequisiteInput = {
  serviceAvailable: boolean;
  requiredFields: readonly [RiskRequiredField, ...RiskRequiredField[]];
};

function hasValue(value: unknown): boolean {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  return true;
}

export function checkRiskPrerequisites({
  serviceAvailable,
  requiredFields,
}: RiskPrerequisiteInput): RiskPrerequisiteResult {
  // Nunca apresente score se a fonte do resultado estiver indisponível.
  if (!serviceAvailable) {
    return {
      status: "fallback",
      reason: "service-unavailable",
      missingFields: [],
    };
  }

  const missingFields = requiredFields
    .filter((field) => !hasValue(field.value))
    .map((field) => field.label);

  if (missingFields.length > 0) {
    return {
      status: "fallback",
      reason: "insufficient-data",
      missingFields,
    };
  }

  // Pré-requisitos atendidos NÃO significa risco calculado.
  return { status: "ready" };
}
