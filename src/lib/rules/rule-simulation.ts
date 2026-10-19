export type RuleSeverity =
  | "normal"
  | "atencao"
  | "critica"
  | "inativa";

export type SimulationRule = {
  enabled: boolean;
  frequencyAttention: number;
  frequencyCritical: number;
  gradeAttention: number;
  gradeCritical: number;
};

export type SimulationInput = {
  frequency: number;
  grade: number;
};

export type SimulationResult = {
  severity: RuleSeverity;
  evidence: string[];
  message: string;
  ruleSnapshot: SimulationRule;
  inputSnapshot: SimulationInput;
};

export const defaultSimulationRule: SimulationRule = {
  enabled: true,
  frequencyAttention: 85,
  frequencyCritical: 75,
  gradeAttention: 7,
  gradeCritical: 5,
};

function validNumber(value: number): boolean {
  return Number.isFinite(value);
}

function inRange(
  value: number,
  minimum: number,
  maximum: number
): boolean {
  return (
    validNumber(value) &&
    value >= minimum &&
    value <= maximum
  );
}

export function validateSimulationRule(
  rule: SimulationRule
): string[] {
  const errors: string[] = [];

  if (typeof rule.enabled !== "boolean") {
    errors.push("A ativação deve ser verdadeira ou falsa.");
  }

  if (
    !inRange(rule.frequencyAttention, 0, 100)
  ) {
    errors.push(
      "Frequência de atenção deve estar entre 0 e 100%."
    );
  }

  if (
    !inRange(rule.frequencyCritical, 0, 100)
  ) {
    errors.push(
      "Frequência crítica deve estar entre 0 e 100%."
    );
  }

  if (!inRange(rule.gradeAttention, 0, 10)) {
    errors.push(
      "Nota de atenção deve estar entre 0 e 10."
    );
  }

  if (!inRange(rule.gradeCritical, 0, 10)) {
    errors.push(
      "Nota crítica deve estar entre 0 e 10."
    );
  }

  if (
    validNumber(rule.frequencyAttention) &&
    validNumber(rule.frequencyCritical) &&
    rule.frequencyCritical > rule.frequencyAttention
  ) {
    errors.push(
      "O limiar crítico de frequência não pode " +
      "superar o limiar de atenção."
    );
  }

  if (
    validNumber(rule.gradeAttention) &&
    validNumber(rule.gradeCritical) &&
    rule.gradeCritical > rule.gradeAttention
  ) {
    errors.push(
      "O limiar crítico de nota não pode " +
      "superar o limiar de atenção."
    );
  }

  return errors;
}

export function validateSimulationInput(
  input: SimulationInput
): string[] {
  const errors: string[] = [];

  if (!inRange(input.frequency, 0, 100)) {
    errors.push(
      "A frequência simulada deve estar entre 0 e 100%."
    );
  }

  if (!inRange(input.grade, 0, 10)) {
    errors.push(
      "A nota simulada deve estar entre 0 e 10."
    );
  }

  return errors;
}

export function simulateRule(
  rule: SimulationRule,
  input: SimulationInput
): SimulationResult {
  const errors = [
    ...validateSimulationRule(rule),
    ...validateSimulationInput(input),
  ];

  if (errors.length > 0) {
    throw new Error(errors.join(" "));
  }

  const ruleSnapshot = { ...rule };
  const inputSnapshot = { ...input };

  if (!rule.enabled) {
    return {
      severity: "inativa",
      evidence: ["Regra desativada na simulação."],
      message: "Nenhum sinal gerado: regra inativa.",
      ruleSnapshot,
      inputSnapshot,
    };
  }

  const evidence: string[] = [];

  const frequencyCritical =
    input.frequency < rule.frequencyCritical;

  const gradeCritical =
    input.grade < rule.gradeCritical;

  const frequencyAttention =
    input.frequency < rule.frequencyAttention;

  const gradeAttention =
    input.grade < rule.gradeAttention;

  if (frequencyCritical) {
    evidence.push(
      `Frequência ${input.frequency}% abaixo do ` +
      `limiar crítico ${rule.frequencyCritical}%.`
    );
  } else if (frequencyAttention) {
    evidence.push(
      `Frequência ${input.frequency}% abaixo do ` +
      `limiar de atenção ${rule.frequencyAttention}%.`
    );
  }

  if (gradeCritical) {
    evidence.push(
      `Nota ${input.grade} abaixo do limiar ` +
      `crítico ${rule.gradeCritical}.`
    );
  } else if (gradeAttention) {
    evidence.push(
      `Nota ${input.grade} abaixo do limiar ` +
      `de atenção ${rule.gradeAttention}.`
    );
  }

  const severity: RuleSeverity =
    frequencyCritical || gradeCritical
      ? "critica"
      : frequencyAttention || gradeAttention
        ? "atencao"
        : "normal";

  const message =
    severity === "critica"
      ? "Sinal crítico identificado na simulação."
      : severity === "atencao"
        ? "Sinal de atenção identificado na simulação."
        : "Nenhum indicador abaixo dos limiares.";

  return {
    severity,
    evidence,
    message,
    ruleSnapshot,
    inputSnapshot,
  };
}
