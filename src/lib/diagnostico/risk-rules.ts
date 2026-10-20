export const RISK_RULES_STORAGE_KEY =
  "echo_school_regras_risco";

export const riskSignals = {
  absences: "Ausências",
  performanceDrop: "Queda de desempenho",
} as const;

export type RiskSignal =
  keyof typeof riskSignals;

export const riskSeverities = [
  "Baixa",
  "Média",
  "Alta",
  "Crítica",
] as const;

export type RiskSeverity =
  (typeof riskSeverities)[number];

export type RiskRule = {
  id: string;
  name: string;
  signal: RiskSignal;
  condition: ">=";
  threshold: number;
  severity: RiskSeverity;
  active: boolean;
};

export type RiskRuleInput = Omit<
  RiskRule,
  "id"
>;

function isRiskSignal(
  value: unknown
): value is RiskSignal {
  return (
    value === "absences" ||
    value === "performanceDrop"
  );
}

function isRiskSeverity(
  value: unknown
): value is RiskSeverity {
  return riskSeverities.some(
    (severity) => severity === value
  );
}

function isRiskRule(
  value: unknown
): value is RiskRule {
  if (
    typeof value !== "object" ||
    value === null
  ) {
    return false;
  }

  const rule = value as Record<
    string,
    unknown
  >;

  if (
    typeof rule.id !== "string" ||
    typeof rule.name !== "string" ||
    rule.name.trim().length === 0 ||
    !isRiskSignal(rule.signal) ||
    rule.condition !== ">=" ||
    typeof rule.threshold !== "number" ||
    !Number.isFinite(rule.threshold) ||
    !isRiskSeverity(rule.severity) ||
    typeof rule.active !== "boolean"
  ) {
    return false;
  }

  return rule.signal === "absences"
    ? Number.isInteger(rule.threshold) &&
        rule.threshold >= 1
    : rule.threshold > 0 &&
        rule.threshold <= 10;
}

export function loadRiskRules(
  storage: Pick<Storage, "getItem">
): RiskRule[] {
  const stored = storage.getItem(
    RISK_RULES_STORAGE_KEY
  );

  if (stored === null) {
    return [];
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(stored);
  } catch {
    throw new Error(
      "Os dados salvos das regras estão inválidos."
    );
  }

  if (
    !Array.isArray(parsed) ||
    !parsed.every(isRiskRule)
  ) {
    throw new Error(
      "Os dados salvos das regras estão inválidos."
    );
  }

  return parsed;
}

export function saveRiskRules(
  rules: RiskRule[],
  storage: Pick<Storage, "setItem">
) {
  storage.setItem(
    RISK_RULES_STORAGE_KEY,
    JSON.stringify(rules)
  );
}

export function normalizeRuleName(
  name: string
) {
  return name
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

export function validateRiskRule(
  input: RiskRuleInput
): string | null {
  if (!input.name.trim()) {
    return "Informe o nome da regra.";
  }

  if (!Number.isFinite(input.threshold)) {
    return "Informe um limiar numérico válido.";
  }

  if (input.signal === "absences") {
    if (
      !Number.isInteger(input.threshold) ||
      input.threshold < 1
    ) {
      return "O limiar de ausências deve ser um número inteiro maior que zero.";
    }
  } else if (
    input.threshold <= 0 ||
    input.threshold > 10
  ) {
    return "A queda deve ser maior que zero e não pode ultrapassar 10 pontos.";
  }

  return null;
}
