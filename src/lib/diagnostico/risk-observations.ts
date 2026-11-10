export const RISK_OBSERVATIONS_STORAGE_KEY =
  "echo_school_risk_observations_271";

export type RiskObservationInput = {
  caseReference: string;
  observedAt: string;
  expectedRisk: boolean;
  actualRisk: boolean;
  sourceReference: string;
  evidenceSummary: string;
  reviewed: boolean;
};

export type RiskObservation = {
  id: string;
  type: "false-positive" | "false-negative";
  caseReference: string;
  observedAt: string;
  expectedRisk: boolean;
  actualRisk: boolean;
  sourceReference: string;
  evidenceSummary: string;
  reviewedAt: string;
};

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

function isRiskObservation(value: unknown): value is RiskObservation {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id.length > 0 &&
    (record.type === "false-positive" || record.type === "false-negative") &&
    typeof record.caseReference === "string" &&
    /^[a-zA-Z0-9_.:-]{1,64}$/.test(record.caseReference) &&
    typeof record.observedAt === "string" &&
    isValidDate(record.observedAt) &&
    typeof record.expectedRisk === "boolean" &&
    typeof record.actualRisk === "boolean" &&
    record.expectedRisk !== record.actualRisk &&
    record.type ===
      (!record.expectedRisk && record.actualRisk
        ? "false-positive"
        : "false-negative") &&
    typeof record.sourceReference === "string" &&
    record.sourceReference.trim().length > 0 &&
    record.sourceReference.length <= 120 &&
    typeof record.evidenceSummary === "string" &&
    record.evidenceSummary.trim().length > 0 &&
    record.evidenceSummary.length <= 1000 &&
    typeof record.reviewedAt === "string" &&
    !Number.isNaN(Date.parse(record.reviewedAt))
  );
}

export function createRiskObservation(
  input: RiskObservationInput,
  id = crypto.randomUUID(),
  reviewedAt = new Date().toISOString()
): RiskObservation {
  const caseReference = input.caseReference.trim();
  const sourceReference = input.sourceReference.trim();
  const evidenceSummary = input.evidenceSummary.trim();

  if (!/^[a-zA-Z0-9_.:-]{1,64}$/.test(caseReference)) {
    throw new Error(
      "Use uma referência técnica anonimizada de 1 a 64 caracteres."
    );
  }
  if (!isValidDate(input.observedAt)) {
    throw new Error("Informe uma data de observação válida.");
  }
  if (input.expectedRisk === input.actualRisk) {
    throw new Error(
      "O resultado esperado e o observado precisam divergir para registrar FP ou FN."
    );
  }
  if (!input.reviewed) {
    throw new Error(
      "Confirme a revisão humana das evidências antes de registrar o caso."
    );
  }
  if (!sourceReference || sourceReference.length > 120) {
    throw new Error(
      "Informe uma referência de origem não identificável de até 120 caracteres."
    );
  }
  if (!evidenceSummary || evidenceSummary.length > 1000) {
    throw new Error(
      "Descreva as evidências em até 1.000 caracteres, sem dados pessoais."
    );
  }

  return {
    id,
    type:
      !input.expectedRisk && input.actualRisk
        ? "false-positive"
        : "false-negative",
    caseReference,
    observedAt: input.observedAt,
    expectedRisk: input.expectedRisk,
    actualRisk: input.actualRisk,
    sourceReference,
    evidenceSummary,
    reviewedAt,
  };
}

export function loadRiskObservations(
  storage: Pick<Storage, "getItem">
): RiskObservation[] {
  const stored = storage.getItem(RISK_OBSERVATIONS_STORAGE_KEY);
  if (stored === null) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error("Os registros de falsos alertas estão inválidos.");
  }

  if (!Array.isArray(parsed) || !parsed.every(isRiskObservation)) {
    throw new Error("Os registros de falsos alertas estão inválidos.");
  }

  return parsed;
}

export function saveRiskObservations(
  records: RiskObservation[],
  storage: Pick<Storage, "setItem">
) {
  if (!records.every(isRiskObservation)) {
    throw new Error("Não é possível salvar registros de avaliação inválidos.");
  }

  storage.setItem(
    RISK_OBSERVATIONS_STORAGE_KEY,
    JSON.stringify(records)
  );
}
