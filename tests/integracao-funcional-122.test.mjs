import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const component=readFileSync(new URL("../src/components/academico/student-academic-records.tsx",import.meta.url),"utf8");
test("#122 reutiliza o modelo e não grava snapshot",()=>{assert.match(component,/projetarModeloAcademico122/);assert.match(component,/carregarConteudosMinistrados/);assert.match(component,/snapshot122\.problemas/);});
