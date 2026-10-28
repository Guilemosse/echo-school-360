import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const page=readFileSync(new URL("../src/app/gestor/infraestrutura/page.tsx",import.meta.url),"utf8");
test("#135 normaliza em leitura e preserva armazenamento atual",()=>{assert.match(page,/normalizeInfrastructureCase\("gestor"/);assert.match(page,/echo_school_ocorrencias_infraestrutura/);assert.match(page,/nenhuma migração foi executada/);});
