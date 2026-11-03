
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  validateRiskInput,
  validateRiskResult,
} from '../src/lib/risk-engine/contract.ts';
import {
  evaluateRisk,
  simulateRisk,
} from '../src/lib/risk-engine/adapter.ts';

const input = {
  contractVersion: '1.0.0',
  requestId: 'req-001',
  subjectId: 'pseudonym-001',
  period: '2026.2',
  indicators: {
    frequencyPercent: 80,
    averageGrade: 7,
  },
};

test('contrato válido', () => {
  assert.equal(validateRiskInput(input).requestId, 'req-001');
});

test('não aceita PII/campos extras', () => {
  assert.throws(() => validateRiskInput({ ...input, name: 'Aluno' }));
});

test('não aceita frequência inválida', () => {
  assert.throws(() =>
    validateRiskInput({
      ...input,
      indicators: { frequencyPercent: 101, averageGrade: 8 },
    }),
  );
});

test('não aceita NaN', () => {
  assert.throws(() =>
    validateRiskInput({
      ...input,
      indicators: { frequencyPercent: NaN, averageGrade: 8 },
    }),
  );
});

test('mesma entrada, mesmo resultado', () => {
  assert.deepEqual(simulateRisk(input), simulateRisk(input));
});

test('resultado demonstrativo válido', () => {
  const r = simulateRisk(input);
  assert.equal(r.status, 'success');
  assert.equal(r.score, 25);
  assert.equal(r.level, 'low');
  assert.equal(r.requiresHumanReview, true);
  validateRiskResult(r);
});

test('dados insuficientes sem score', () => {
  const r = simulateRisk({ ...input, indicators: {} });
  assert.equal(r.status, 'insufficient_data');
  assert.equal(r.score, null);
});

test('externo desabilitado por padrão', async () => {
  const r = await evaluateRisk(input, { mode: 'external_service' });
  assert.equal(r.status, 'unavailable');
});

test('resposta externa inválida aciona fallback', async () => {
  const r = await evaluateRisk(input, {
    mode: 'external_service',
    externalEnabled: true,
    provider: async () => ({}),
  });

  assert.equal(r.status, 'success');
  assert.equal(r.mode, 'controlled_simulation');
  assert.equal(r.modelVersion, 'risk-controlled-simulation/fallback/1.0.0');
  assert.match(r.reason, /Fallback utilizado/);
  assert.equal(r.requiresHumanReview, true);
});

test('resposta externa válida é aceita', async () => {
  const r = await evaluateRisk(input, {
    mode: 'external_service',
    externalEnabled: true,
    provider: async i => ({
      ...simulateRisk(i),
      mode: 'external_service',
      modelVersion: 'approved/1',
    }),
  });

  assert.equal(r.status, 'success');
});

test('timeout do serviço externo aciona fallback', async () => {
  const r = await evaluateRisk(input, {
    mode: 'external_service',
    externalEnabled: true,
    timeoutMs: 20,
    provider: () => new Promise(() => {}),
  });

  assert.equal(r.status, 'success');
  assert.equal(r.mode, 'controlled_simulation');
  assert.equal(r.modelVersion, 'risk-controlled-simulation/fallback/1.0.0');
  assert.match(r.reason, /demorou demais/);
  assert.equal(r.requiresHumanReview, true);
});
