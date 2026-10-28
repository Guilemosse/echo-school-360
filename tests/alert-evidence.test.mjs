import test from "node:test";
import assert from "node:assert/strict";

import {
  getAlertEvidence,
} from "../src/lib/dashboard/alert-evidence.ts";

const alert = {
  id: "ALT-TEST",
  priority: "critica",
  area: "Frequência",
  title: "Alerta demonstrativo",
  description: "Descrição agregada.",
  indicator: "Indicador fictício.",
};

test("preserva a identidade do alerta", () => {
  const detail = getAlertEvidence(alert);

  assert.equal(detail.id, "ALT-TEST");
  assert.equal(detail.title, alert.title);
  assert.equal(detail.area, alert.area);
  assert.equal(detail.priority, "critica");
});

test("exibe somente evidencias disponiveis", () => {
  const detail = getAlertEvidence(alert);

  assert.equal(detail.evidences.length, 2);
  assert.equal(
    detail.evidences[0].value,
    alert.indicator
  );
  assert.equal(
    detail.evidences[1].value,
    alert.description
  );
});

test("informa a origem demonstrativa", () => {
  const detail = getAlertEvidence(alert);

  assert.ok(detail.source.includes("alerts-data.ts"));

  assert.match(
    detail.limitations,
    /demonstrativos/
  );
});

test("nao altera os dados de entrada", () => {
  const original = { ...alert };

  getAlertEvidence(alert);

  assert.deepEqual(alert, original);
});
