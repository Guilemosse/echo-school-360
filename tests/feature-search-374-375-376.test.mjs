import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync("src/components/profile/feature-search.tsx", "utf8");
const shell = readFileSync("src/components/profile/profile-shell.tsx", "utf8");
const css = readFileSync("src/app/globals.css", "utf8");

test("#374: campo compacto integrado ao ProfileShell", () => {
  assert.match(shell, /<FeatureSearch menu=\{menu\} pathname=\{pathname\}/);
  assert.match(component, /placeholder="Buscar funcionalidade\.\.\."/);
  assert.match(component, /type="search"/);
  assert.match(component, /feature-search-field/);
});
test("#374: normalização, deduplicação e isolamento por perfil", () => {
  assert.match(component, /\.normalize\("NFD"\)/);
  assert.match(component, /seen\.has\(item\.href\)/);
  assert.match(component, /item\.href === roleRoot/);
});
test("#375: links das funcionalidades", () => {
  assert.match(component, /<Link/);
  assert.match(component, /href=\{item\.href\}/);
});
test("#376: sugestões no dropdown, sem painel permanente", () => {
  assert.match(component, /term \? "Resultados" : "Sugestões"/);
  assert.match(component, /item\.href !== pathname/);
  assert.match(component, /\{open && \(/);
  assert.doesNotMatch(component, /feature-search-tabs/);
  assert.match(css, /position: absolute/);
});
test("fechamento e teclado", () => {
  assert.match(component, /pointerdown/);
  assert.match(component, /Escape/);
  assert.match(component, /ArrowDown/);
  assert.match(component, /Enter/);
});

test("não usa atualização síncrona de estado por efeito", () => {
  assert.doesNotMatch(component, /useEffect\(\(\) =>\s*\{\s*setOpen/);
  assert.doesNotMatch(component, /aria-expanded=\{open\}/);
});
