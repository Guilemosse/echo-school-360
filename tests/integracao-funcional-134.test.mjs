import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const psycho=readFileSync(new URL("../src/components/aluno/psychology-request-demo.tsx",import.meta.url),"utf8");
const tutoring=readFileSync(new URL("../src/app/aluno/tutoria/page.tsx",import.meta.url),"utf8");
test("#134 usa validacao nos dois formularios",()=>{assert.match(psycho,/validateSupportRequest\(/);assert.match(tutoring,/validateSupportRequest\(/);});
test("#134 nao declara envio ao servidor",()=>{assert.match(tutoring,/não foi enviada à escola/);assert.match(psycho,/Não foi enviado à escola/);});
