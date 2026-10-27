import assert from 'node:assert/strict';
import test from 'node:test';
import { explainRiskResult } from '../src/lib/risk-engine/explanation.ts';
import { simulateRisk } from '../src/lib/risk-engine/adapter.ts';

const base = {
  contractVersion: '1.0.0', requestId: 'req-236', subjectId: 'anon-123',
  period: '2026.2', indicators: { frequencyPercent: 80, averageGrade: 7 },
};
const sample = () => simulateRisk(base);

test('explica resultado do contrato existente', () => {
  const r = sample();
  const e = explainRiskResult(r);
  assert.equal(e.requestId, r.requestId);
  assert.equal(e.score, r.score);
  assert.equal(e.level, r.level);
  assert.equal(e.summary, r.reason);
});
test('preserva status e versao do modelo', () => {
  const r = sample(); const e = explainRiskResult(r);
  assert.equal(e.status, r.status);
  assert.equal(e.modelVersion, r.modelVersion);
  assert.equal(e.contractVersion, r.contractVersion);
});
test('mapeia frequencia sem mudar valor nem unidade', () => {
  const item = explainRiskResult(sample()).evidence.find(e => e.indicator === 'frequency');
  assert.equal(item.label, 'Frequência');
  assert.equal(item.observed, 80);
  assert.equal(item.formattedValue, '80%');
});
test('mapeia media sem recalcular nota', () => {
  const item = explainRiskResult(sample()).evidence.find(e => e.indicator === 'grade');
  assert.equal(item.observed, 7);
  assert.equal(item.formattedValue, '7 / 10');
});
test('revisao humana permanece obrigatoria', () => {
  assert.equal(explainRiskResult(sample()).requiresHumanReview, true);
});
test('simulacao e explicitamente identificada como nao preditiva', () => {
  const e = explainRiskResult(sample());
  assert.ok(e.limitations.some(x => x.includes('simulação demonstrativa')));
});
test('nao afirma origem primaria ou causalidade', () => {
  const e = explainRiskResult(sample());
  assert.ok(e.limitations.some(x => x.includes('não comprovam causalidade')));
});
test('dados insuficientes nao criam score ficticio', () => {
  const e = explainRiskResult(simulateRisk({ ...base, indicators: {} }));
  assert.equal(e.status, 'insufficient_data');
  assert.equal(e.score, null);
  assert.equal(e.level, null);
  assert.deepEqual(e.evidence, []);
});
test('resultado indisponivel nao cria evidencias', () => {
  const e = explainRiskResult({ ...sample(), status: 'unavailable', score: null, level: null, evidence: [], reason: 'Serviço indisponível' });
  assert.equal(e.summary, 'Serviço indisponível');
  assert.deepEqual(e.evidence, []);
});
test('resultado de erro nao cria classificacao', () => {
  const e = explainRiskResult({ ...sample(), status: 'error', score: null, level: null, evidence: [] });
  assert.equal(e.score, null);
  assert.equal(e.level, null);
});
test('rejeita contrato invalido', () => {
  assert.throws(() => explainRiskResult({ ...sample(), contractVersion: '0.0.0' }));
});
test('rejeita evidencia invalida', () => {
  assert.throws(() => explainRiskResult({ ...sample(), evidence: [{ indicator: 'frequency', observed: NaN, unit: 'percent', message: 'x' }] }));
});
test('nao modifica objeto de entrada', () => {
  const r = sample(); const before = structuredClone(r);
  explainRiskResult(r);
  assert.deepEqual(r, before);
});
test('nao expõe identificador do estudante', () => {
  const e = explainRiskResult(sample());
  assert.equal('subjectId' in e, false);
  assert.equal('studentId' in e, false);
});
