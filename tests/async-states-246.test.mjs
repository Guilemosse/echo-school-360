import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const ts = require("typescript");

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

function loadComponent(filename, exportName) {
  const source = fs.readFileSync(
    path.join(root, "src/components/ui", filename),
    "utf8"
  );

  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2020,
    },
    fileName: filename,
  }).outputText;

  const testModule = { exports: {} };

  const localRequire = (id) => {
    if (id === "./async-state.module.css") {
      return {
        __esModule: true,
        default: {
          state: "state",
          compact: "compact",
          spinner: "spinner",
          description: "description",
          button: "button",
        },
      };
    }
    return require(id);
  };

  new Function(
    "require",
    "module",
    "exports",
    compiled
  )(localRequire, testModule, testModule.exports);

  return testModule.exports[exportName];
}

const LoadingState = loadComponent(
  "loading-state.tsx",
  "LoadingState"
);

const EmptyState = loadComponent(
  "empty-state.tsx",
  "EmptyState"
);

const ErrorState = loadComponent(
  "error-state.tsx",
  "ErrorState"
);

function render(Component, props = {}) {
  return renderToStaticMarkup(
    React.createElement(Component, props)
  );
}

test("#246 loading: mensagem e acessibilidade", () => {
  const html = render(LoadingState);

  assert.match(html, /Carregando informações/);
  assert.match(html, /role="status"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /aria-hidden="true"/);
});

test("#246 loading: mensagem personalizada e compacto", () => {
  const html = render(LoadingState, {
    message: "Carregando registros...",
    compact: true,
  });

  assert.match(html, /Carregando registros/);
  assert.match(html, /compact/);
});

test("#246 empty: titulo padrao", () => {
  const html = render(EmptyState);

  assert.match(html, /Nenhum registro encontrado/);
});

test("#246 empty: descricao e acao", () => {
  const html = render(EmptyState, {
    title: "Sem resultados",
    description: "Altere os filtros.",
    action: React.createElement(
      "button",
      { type: "button" },
      "Limpar filtros"
    ),
  });

  assert.match(html, /Sem resultados/);
  assert.match(html, /Altere os filtros/);
  assert.match(html, /Limpar filtros/);
});

test("#246 error: mensagem e alerta", () => {
  const html = render(ErrorState);

  assert.match(html, /Não foi possível carregar/);
  assert.match(html, /role="alert"/);
  assert.doesNotMatch(html, /<button/);
});

test("#246 error: retry opcional", () => {
  const html = render(ErrorState, {
    message: "Falha temporária",
    onRetry: () => {},
    retryLabel: "Recarregar",
  });

  assert.match(html, /Falha temporária/);
  assert.match(html, /Recarregar/);
  assert.match(html, /type="button"/);
});

console.log("TESTES #246: renderizacao estatica");
