import assert from "node:assert/strict";
import test from "node:test";

import {
  createRiskValidationCases,
  runRiskValidationSuite,
} from "../../src/lib/diagnostico/risk-quality-suite.ts";
import { evaluateRisk } from "../../src/lib/risk-engine/adapter.ts";
import {
  validateRiskInput,
  validateRiskResult,
} from "../../src/lib/risk-engine/contract.ts";
import { checkRiskPrerequisites } from "../../src/lib/risco-evasao/fallback.ts";

const input = {
  contractVersion: "1.0.0",
  requestId: "qa-timeout",
  subjectId: "qa-student-timeout",
  period: "2026.2",
  indicators: { frequencyPercent: 80, averageGrade: 7 },
};

test("suíte executa cenários-limite e mede somente rótulos sintéticos", async () => {
  const report = await runRiskValidationSuite(10);

  assert.equal(report.passed, true);
  assert.equal(report.results.length, 16);
  assert.equal(report.metrics.truePositives, 4);
  assert.equal(report.metrics.trueNegatives, 3);
  assert.equal(report.metrics.falsePositives, 1);
  assert.equal(report.metrics.falseNegatives, 1);
  assert.equal(report.metrics.labeledCases, 9);
  assert.equal(report.metrics.precision, 4 / 5);
  assert.equal(report.metrics.recall, 4 / 5);
  assert.equal(report.metrics.accuracy, 7 / 9);
});

test("limiares inclusivos são validados imediatamente abaixo e acima", async () => {
  const report = await runRiskValidationSuite(10);
  const byId = new Map(
    report.results.map(({ scenario, result }) => [scenario.id, result])
  );

  assert.equal(byId.get("below-attention-boundary").score, 29);
  assert.equal(byId.get("below-attention-boundary").level, "low");
  assert.equal(byId.get("attention-boundary").score, 30);
  assert.equal(byId.get("attention-boundary").level, "attention");
  assert.equal(byId.get("below-critical-boundary").score, 59);
  assert.equal(byId.get("below-critical-boundary").level, "attention");
  assert.equal(byId.get("critical-boundary").score, 60);
  assert.equal(byId.get("critical-boundary").level, "critical");
  assert.equal(byId.get("domain-minimum").score, 100);
  assert.equal(byId.get("domain-minimum").level, "critical");
  assert.equal(byId.get("domain-maximum").score, 0);
  assert.equal(byId.get("domain-maximum").level, "low");
});

test("explicações preservam score, motivo e valores demonstrados", async () => {
  const report = await runRiskValidationSuite(10);

  assert.ok(report.results.every((item) => item.explanationConsistent));
  for (const { result, explanation } of report.results) {
    assert.equal(explanation.summary, result.reason);
    assert.equal(explanation.requiresHumanReview, true);
    assert.ok(
      explanation.limitations.some((limitation) =>
        limitation.includes("não comprovam causalidade")
      )
    );
  }
});

test("dados ausentes, indisponibilidade e erro nunca produzem score", async () => {
  const report = await runRiskValidationSuite(10);
  const nonResults = report.results.filter((item) =>
    ["insufficient_data", "unavailable", "error"].includes(item.result.status)
  );

  assert.ok(nonResults.length > 0);
  assert.ok(
    nonResults.every(
      ({ result }) =>
        result.score === null &&
        result.level === null &&
        result.evidence.length === 0
    )
  );
  assert.equal(
    report.results.find(
      ({ scenario }) => scenario.id === "all-data-missing"
    ).result.status,
    "insufficient_data"
  );
  assert.ok(
    report.results
      .filter(({ result }) =>
        ["unavailable", "error"].includes(result.status)
      )
      .every(({ fallback }) => fallback.status === "fallback")
  );
});

test("timeout encerra a espera, aborta o provedor e aciona fallback", async () => {
  let aborted = false;
  const result = await evaluateRisk(input, {
    mode: "external_service",
    externalEnabled: true,
    timeoutMs: 10,
    provider: (_request, { signal }) =>
      new Promise((_, reject) => {
        signal.addEventListener(
          "abort",
          () => {
            aborted = true;
            reject(new Error("cancelado"));
          },
          { once: true }
        );
      }),
  });

  assert.equal(aborted, true);
  assert.equal(result.status, "success");
  assert.equal(result.mode, "controlled_simulation");
  assert.equal(result.score, 25);
  assert.equal(result.level, "low");
  assert.equal(result.requiresHumanReview, true);
  assert.match(result.modelVersion, /fallback/);
  assert.match(result.reason, /Fallback utilizado/);
});

test("entrada inválida é rejeitada pelo contrato em vez de classificada", () => {
  assert.throws(() =>
    validateRiskInput({
      ...input,
      indicators: { frequencyPercent: 101, averageGrade: 7 },
    })
  );
});

test("resposta inconclusiva não pode carregar evidências que pareçam um alerta", async () => {
  const unavailable = await evaluateRisk(input, {
    mode: "external_service",
  });

  assert.throws(
    () =>
      validateRiskResult({
        ...unavailable,
        evidence: [
          {
            indicator: "frequency",
            observed: 80,
            unit: "percent",
            message: "Frequência informada.",
          },
        ],
      }),
    /evidências/i
  );
});

test("evidência não pode usar unidade ou valor fora do domínio do indicador", async () => {
  const result = await evaluateRisk(input);
  const frequencyEvidence = result.evidence.find(
    (item) => item.indicator === "frequency"
  );

  assert.throws(
    () =>
      validateRiskResult({
        ...result,
        evidence: [
          { ...frequencyEvidence, unit: "grade_0_10" },
          ...result.evidence.filter((item) => item.indicator !== "frequency"),
        ],
      }),
    /evidências inválidas/i
  );
  assert.throws(
    () =>
      validateRiskResult({
        ...result,
        evidence: [
          { ...frequencyEvidence, observed: 101 },
          ...result.evidence.filter((item) => item.indicator !== "frequency"),
        ],
      }),
    /evidências inválidas/i
  );
});

test("fallback sinaliza serviço indisponível e identifica campos ausentes", () => {
  const fields = [
    { label: "Frequência", value: 80 },
    { label: "Média acadêmica", value: undefined },
  ];

  assert.deepEqual(
    checkRiskPrerequisites({
      serviceAvailable: false,
      requiredFields: fields,
    }),
    {
      status: "fallback",
      reason: "service-unavailable",
      missingFields: [],
    }
  );
  assert.deepEqual(
    checkRiskPrerequisites({
      serviceAvailable: true,
      requiredFields: fields,
    }),
    {
      status: "fallback",
      reason: "insufficient-data",
      missingFields: ["Média acadêmica"],
    }
  );
});

test("tempo limite inválido não inicia avaliação", async () => {
  await assert.rejects(() => runRiskValidationSuite(0), /tempo limite/i);
});

test("casos de avaliação incluem indisponibilidade, timeout e resposta inválida", () => {
  const ids = createRiskValidationCases().map(({ id }) => id);

  assert.ok(ids.includes("service-unavailable"));
  assert.ok(ids.includes("provider-timeout"));
  assert.ok(ids.includes("invalid-provider-response"));
  assert.ok(ids.includes("inconsistent-evidence"));
});
