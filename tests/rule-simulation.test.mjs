import test from "node:test";
import assert from "node:assert/strict";

import {
  defaultSimulationRule,
  simulateRule,
  validateSimulationRule,
  validateSimulationInput,
} from "../src/lib/rules/rule-simulation.ts";

test("rejeita limiares invertidos", () => {
  const errors = validateSimulationRule({
    ...defaultSimulationRule,
    frequencyCritical: 90,
    frequencyAttention: 80,
  });

  assert.ok(errors.length > 0);
});

test("rejeita valores fora do intervalo", () => {
  assert.ok(
    validateSimulationInput({
      frequency: 101,
      grade: 6,
    }).length > 0
  );

  assert.ok(
    validateSimulationInput({
      frequency: 80,
      grade: Number.NaN,
    }).length > 0
  );
});

test("gera sinal crítico por frequência", () => {
  const result = simulateRule(
    defaultSimulationRule,
    { frequency: 70, grade: 9 }
  );

  assert.equal(result.severity, "critica");
  assert.ok(result.evidence.length > 0);
});

test("gera atenção por desempenho", () => {
  const result = simulateRule(
    defaultSimulationRule,
    { frequency: 95, grade: 6 }
  );

  assert.equal(result.severity, "atencao");
});

test("não gera alerta com indicadores normais", () => {
  const result = simulateRule(
    defaultSimulationRule,
    { frequency: 95, grade: 9 }
  );

  assert.equal(result.severity, "normal");
});

test("regra inativa não produz sinal", () => {
  const result = simulateRule(
    { ...defaultSimulationRule, enabled: false },
    { frequency: 20, grade: 2 }
  );

  assert.equal(result.severity, "inativa");
});

test("mudança posterior não altera resultado anterior", () => {
  const rule = { ...defaultSimulationRule };

  const previous = simulateRule(
    rule,
    { frequency: 82, grade: 8 }
  );

  rule.frequencyAttention = 80;

  const next = simulateRule(
    rule,
    { frequency: 82, grade: 8 }
  );

  assert.equal(previous.severity, "atencao");
  assert.equal(next.severity, "normal");

  assert.equal(
    previous.ruleSnapshot.frequencyAttention,
    85
  );

  assert.equal(
    next.ruleSnapshot.frequencyAttention,
    80
  );
});

test("rejeita simulação com configuração inválida", () => {
  assert.throws(() =>
    simulateRule(
      {
        ...defaultSimulationRule,
        gradeCritical: 11,
      },
      { frequency: 90, grade: 8 }
    )
  );
});
