import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(file, "utf8");

test("Auth.js nao habilita usuario demo", () => {
  const source = read("src/auth.ts");
  assert.match(source, /providers:\s*\[\s*\]/);
  assert.doesNotMatch(source, /authenticateDemoUser/);
});

test("endpoint de sessao exige auth servidor", () => {
  const source = read(
    "src/app/api/v1/session/route.ts"
  );
  assert.match(source, /await auth\(\)/);
  assert.match(source, /status:\s*401/);
  assert.match(source, /session\.user\.id/);
  assert.doesNotMatch(source, /echo_role|echo_name/);
});

test("Route Handler delega ao Auth.js", () => {
  const source = read(
    "src/app/api/auth/[...nextauth]/route.ts"
  );
  assert.match(source, /handlers/);
  assert.match(source, /GET,\s*POST/);
});
