import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import ts from 'typescript';

// Compila somente o modulo sob teste em memoria, mantendo a origem TS intacta.
// O contexto mock reproduz o contrato da aplicacao demonstrativa (aluno valido).
const source = readFileSync(new URL('../src/lib/aluno/wellbeing-records.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const exports = {};
vm.runInNewContext(js, {
  exports,
  require(specifier) {
    if (specifier === './student-context') return {
      getStudentMockContext: id => id === 'aluno' ? { identifier: 'aluno' } : null,
    };
    throw Error(`Import nao autorizado: ${specifier}`);
  },
  crypto: webcrypto,
  Date,
  JSON,
  Error,
  String,
  Number,
  Object,
  Array,
}, { filename: 'wellbeing-records.ts' });
const { MOODS, registerStudentMood, readStudentMoodHistory, getAllowedStudentHistory } = exports;
function memoryStorage() {
  const map = new Map();
  return { getItem: key => map.has(key) ? map.get(key) : null,
    setItem: (key, value) => map.set(key, value), map };
}
const day1 = new Date(2026, 9, 26, 10, 0, 0);
const day2 = new Date(2026, 9, 27, 10, 0, 0);

test('#133: cinco opcoes previstas', () => assert.deepEqual(Array.from(MOODS), ['muito-bem','bem','neutro','triste','ansioso']));
test('#133: registro valido vinculado ao estudante', () => {
  const storage = memoryStorage(); const record = registerStudentMood('aluno', 'bem', storage, day1);
  assert.equal(record.studentId, 'aluno'); assert.equal(record.mood, 'bem'); assert.equal(record.day, '2026-10-26');
  assert.ok(record.id); assert.equal(record.createdAt, day1.toISOString());
  assert.equal(readStudentMoodHistory('aluno', storage).length, 1);
});
test('#133: nao aceita dois registros no mesmo dia', () => {
  const storage = memoryStorage(); registerStudentMood('aluno', 'bem', storage, day1);
  assert.throws(() => registerStudentMood('aluno', 'triste', storage, new Date(2026,9,26,12)), /Ja existe/);
  assert.equal(readStudentMoodHistory('aluno', storage).length, 1);
});
test('#133: dia seguinte permite novo registro', () => {
  const storage = memoryStorage(); registerStudentMood('aluno', 'bem', storage, day1);
  registerStudentMood('aluno', 'ansioso', storage, day2);
  assert.equal(readStudentMoodHistory('aluno', storage).length, 2);
});
test('#133: rejeita humor invalido em runtime', () => {
  assert.throws(() => registerStudentMood('aluno', 'desconhecido', memoryStorage(), day1), /opcao de humor valida/);
});
test('#133: rejeita data invalida', () => {
  assert.throws(() => registerStudentMood('aluno', 'bem', memoryStorage(), new Date('invalida')), /Data do registro invalida/);
});
test('#133: rejeita estudante inexistente', () => {
  assert.throws(() => registerStudentMood('nao-existe', 'bem', memoryStorage(), day1), /Estudante demonstrativo nao identificado/);
});
test('#133: historico ordena e retorna apenas campos permitidos', () => {
  const storage = memoryStorage(); registerStudentMood('aluno','bem',storage,day1);
  registerStudentMood('aluno','triste',storage,day2);
  const history = readStudentMoodHistory('aluno', storage);
  assert.equal(history[0].day,'2026-10-27');
  const allowed = getAllowedStudentHistory('aluno', storage);
  assert.equal(allowed[0].type,'humor'); assert.equal(allowed[0].label,'Triste');
  assert.deepEqual(Object.keys(allowed[0]).sort(), ['day','id','label','type']);
});
test('#133: rejeita armazenamento corrompido', () => {
  const storage = memoryStorage(); storage.setItem('echo_school_humor_v2:aluno', '{invalido');
  assert.throws(() => readStudentMoodHistory('aluno', storage), SyntaxError);
});
test('#133: rejeita registro persistido sem campos validos', () => {
  const storage = memoryStorage(); storage.setItem('echo_school_humor_v2:aluno', JSON.stringify([{id:'1',studentId:'aluno',mood:'invalido',day:'2026-10-26',createdAt:day1.toISOString()}]));
  assert.throws(() => readStudentMoodHistory('aluno', storage), /registros de humor invalidos/);
});
