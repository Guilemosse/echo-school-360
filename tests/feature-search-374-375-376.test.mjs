import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(
  "src/components/profile/feature-search.tsx", "utf8"
);
const shell = readFileSync(
  "src/components/profile/profile-shell.tsx", "utf8"
);

test("#374: pesquisa integrada ao ProfileShell", () => {
  assert.match(shell, /<FeatureSearch menu=\{menu\} pathname=\{pathname\}/);
  assert.match(component, /type="search"/);
  assert.match(component, /normalizeFeatureText\(query\)/);
  assert.match(component, /normalizeFeatureText\(item\.label\)/);
});

test("#374: normalização de acentos e duplicidade", () => {
  assert.match(component, /\.normalize\("NFD"\)/);
  assert.match(component, /seen\.has\(item\.href\)/);
  assert.match(component, /seen\.add\(item\.href\)/);
});

test("#375: destinos provenientes do menu e restrição por perfil", () => {
  assert.match(component, /item\.href === roleRoot/);
  assert.match(component, /item\.href\.startsWith/);
  assert.match(component, /<Link href=\{item\.href\}/);
});

test("#376: aba de sugestões e exclusão da página atual", () => {
  assert.match(component, /"sugestoes"/);
  assert.match(component, /item\.href !== pathname/);
  assert.match(component, /setTab\("sugestoes"\)/);
  assert.match(component, /aria-selected=\{tab === "sugestoes"\}/);
});

test("#374-376: acessibilidade básica e estado vazio", () => {
  assert.match(component, /aria-label="Pesquisa de funcionalidades"/);
  assert.match(component, /role="tablist"/);
  assert.match(component, /role="tabpanel"/);
  assert.match(component, /Nenhuma funcionalidade encontrada/);
});
