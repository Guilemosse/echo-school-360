import assert from "node:assert/strict";
import test from "node:test";
import {
  demoEmentas,
  buscarDemoEmenta,
  listarDemoPendencias,
} from "../src/lib/ementas/demo-catalog.ts";

test("mantém as cinco ementas demonstrativas", () => {
  assert.equal(demoEmentas.length, 5);
  assert.equal(
    new Set(demoEmentas.map((item) => item.codigo)).size,
    5,
  );
});

test("consulta uma ementa por código", () => {
  assert.equal(
    buscarDemoEmenta("MAT001")?.disciplina,
    "Matemática",
  );
  assert.equal(buscarDemoEmenta("INEXISTENTE"), null);
});

test("identifica as três ementas pendentes", () => {
  const pendencias = listarDemoPendencias();
  assert.equal(pendencias.length, 3);
  assert.ok(
    pendencias.every((item) => item.status !== "Aprovada"),
  );
});

test("preserva campos ausentes sem criar dados fictícios", () => {
  const biologia = buscarDemoEmenta("BIO004");
  assert.equal(biologia?.professor, null);
  assert.equal(biologia?.cargaHoraria, null);
});
