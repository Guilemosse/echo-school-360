import assert from "node:assert/strict";
import test from "node:test";

import {
  createRiskObservation,
  loadRiskObservations,
  RISK_OBSERVATIONS_STORAGE_KEY,
  saveRiskObservations,
} from "../src/lib/diagnostico/risk-observations.ts";

const baseInput = {
  caseReference: "QA-OBS-001",
  observedAt: "2026-11-03",
  expectedRisk: false,
  actualRisk: true,
  sourceReference: "revisao-266-03",
  evidenceSummary: "Classificação revisada não corresponde ao alerta.",
  reviewed: true,
};

function createStorage(initialValue = null) {
  const data = new Map(
    initialValue === null
      ? []
      : [[RISK_OBSERVATIONS_STORAGE_KEY, initialValue]]
  );
  return {
    data,
    getItem(key) {
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
  };
}

test("classifica automaticamente falso positivo após revisão", () => {
  const record = createRiskObservation(baseInput, "record-1");

  assert.equal(record.type, "false-positive");
  assert.equal(record.expectedRisk, false);
  assert.equal(record.actualRisk, true);
  assert.equal(record.caseReference, "QA-OBS-001");
});

test("classifica automaticamente falso negativo após revisão", () => {
  const record = createRiskObservation(
    { ...baseInput, expectedRisk: true, actualRisk: false },
    "record-2"
  );

  assert.equal(record.type, "false-negative");
});

test("não aceita casos sem divergência ou sem revisão humana", () => {
  assert.throws(
    () =>
      createRiskObservation({
        ...baseInput,
        actualRisk: false,
      }),
    /precisam divergir/
  );
  assert.throws(
    () =>
      createRiskObservation({
        ...baseInput,
        reviewed: false,
      }),
    /revisão humana/
  );
});

test("exige referência anonimizada, data válida e evidências", () => {
  assert.throws(
    () =>
      createRiskObservation({
        ...baseInput,
        caseReference: "Estudante Bruno",
      }),
    /referência técnica anonimizada/
  );
  assert.throws(
    () =>
      createRiskObservation({
        ...baseInput,
        observedAt: "2026-02-30",
      }),
    /data de observação válida/
  );
  assert.throws(
    () =>
      createRiskObservation({
        ...baseInput,
        evidenceSummary: " ",
      }),
    /evidências/
  );
});

test("registro novo é vazio até haver ocorrência real", () => {
  assert.deepEqual(loadRiskObservations(createStorage()), []);
});

test("persiste e recupera registros revisados do armazenamento local", () => {
  const storage = createStorage();
  const record = createRiskObservation(baseInput, "record-3");

  saveRiskObservations([record], storage);

  assert.deepEqual(loadRiskObservations(storage), [record]);
});

test("dados locais malformados geram erro explícito", () => {
  const storage = createStorage("{not-json");

  assert.throws(
    () => loadRiskObservations(storage),
    /registros de falsos alertas estão inválidos/
  );
});

test("não salva um registro que viola o formato validado", () => {
  const storage = createStorage();
  const record = createRiskObservation(baseInput, "record-4");

  assert.throws(
    () => saveRiskObservations([{ ...baseInput }], storage),
    /registros de avaliação inválidos/
  );
  assert.throws(
    () =>
      saveRiskObservations(
        [{ ...record, type: "false-negative" }],
        storage
      ),
    /registros de avaliação inválidos/
  );
});
