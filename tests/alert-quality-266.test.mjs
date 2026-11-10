import assert from "node:assert/strict";
import test from "node:test";

import {
  dashboardAlertsMock,
} from "../src/lib/dashboard/alerts-data.ts";
import {
  evaluateAlertEvidenceQuality,
} from "../src/lib/dashboard/alert-quality.ts";
import {
  getAlertEvidence,
} from "../src/lib/dashboard/alert-evidence.ts";

test("todos os alertas apresentados preservam evidência, origem e limitações", () => {
  const report = evaluateAlertEvidenceQuality();

  assert.equal(report.passed, true);
  assert.equal(report.evaluated, dashboardAlertsMock.length);
  assert.ok(report.results.every((result) => result.passed));
});

test("explicação de cada alerta corresponde aos dados da origem", () => {
  for (const alert of dashboardAlertsMock) {
    const detail = getAlertEvidence(alert);
    const indicator = detail.evidences.find(
      (evidence) => evidence.kind === "indicator"
    );
    const description = detail.evidences.find(
      (evidence) => evidence.kind === "description"
    );

    assert.equal(detail.id, alert.id);
    assert.equal(detail.priority, alert.priority);
    assert.equal(indicator?.value, alert.indicator);
    assert.equal(description?.value, alert.description);
    assert.match(detail.limitations, /demonstrativos/);
    assert.match(detail.limitations, /decisão humana/);
  }
});

test("alerta sem indicador ou descrição falha na checagem de evidências", () => {
  const report = evaluateAlertEvidenceQuality([
    {
      ...dashboardAlertsMock[0],
      indicator: " ",
      description: "",
    },
  ]);

  assert.equal(report.passed, false);
  assert.equal(report.results[0].checks.descriptionEvidence, false);
});

test("alerta sem itens não é tratado como validação aprovada", () => {
  const report = evaluateAlertEvidenceQuality([]);

  assert.equal(report.evaluated, 0);
  assert.equal(report.passed, false);
});
