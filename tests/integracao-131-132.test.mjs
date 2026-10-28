import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guardiansForStudent, resolveExplicitStudentIdentity } from '../src/lib/aluno/modelagem-131.ts';
import { validateEmergencyContacts } from '../src/lib/aluno/emergency-contacts.ts';
const bridge=readFileSync(new URL('../src/lib/aluno/student-guardian-bridge-131.ts', import.meta.url),'utf8');
const context=readFileSync(new URL('../src/lib/aluno/student-context.ts', import.meta.url),'utf8');
test('#131 vinculo explicito e sem inferencia de identidade',()=>{
  assert.deepEqual(guardiansForStudent([{studentId:'aluno',guardianId:'responsavel'}],'aluno'),['responsavel']);
  assert.equal(resolveExplicitStudentIdentity('aluno',{}),null);
});
test('#132 contato corretamente vinculado ao estudante',()=>{
  const contact={id:'CONT-001',studentId:'aluno',name:'Ana Santos',relationship:'Mae',phone:'79999999999',isPrimary:true};
  assert.equal(validateEmergencyContacts('aluno',[contact])[0].id,contact.id);
  assert.throws(()=>validateEmergencyContacts('ALU-001',[contact]),/Associação/);
});
test('#131 consumo real no contexto sem alterar API existente',()=>{
  assert.match(context,/getDemoStudentGuardianView131\(\s*estudante\.identifier/);
  assert.match(context,/export function getStudentMockContext/);
  assert.match(bridge,/validateEmergencyContacts\(studentId, emergencyContacts\)/);
});
test('#131 sem armazenamento ou rede adicionais',()=>{
  assert.doesNotMatch(bridge,/localStorage|sessionStorage|fetch\(/);
});
