/* eslint-disable @typescript-eslint/no-require-imports */

const fs = require("fs");
const path = require("path");
const { chromium } = require("@playwright/test");

const BASE = process.env.ECHO_BASE_URL || "http://localhost:3000";
const OUTPUT = path.resolve("reports/mobile-360");
const PROFILES = ["gestor", "professor", "aluno", "responsavel"];
const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 393, height: 852 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 }
];

function discoverRoutes(profile) {
  const base = path.resolve("src/app", profile);
  const routes = [];

  function walk(directory) {
    for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, item.name);
      if (item.isDirectory()) walk(full);
      else if (item.name === "page.tsx") {
        const relative = path.relative(path.resolve("src/app"), directory);
        const route = "/" + relative.split(path.sep)
          .filter(part => !part.startsWith("("))
          .join("/");

        routes.push({
          route,
          dynamic: route.includes("[")
        });
      }
    }
  }

  if (fs.existsSync(base)) walk(base);
  return routes.sort((a, b) => a.route.localeCompare(b.route));
}

async function authenticate(page, profile) {
  await page.goto(BASE + "/login", { waitUntil: "domcontentloaded" });

  const profileButton = page.getByRole("button", {
    name: new RegExp(profile === "responsavel" ? "Responsável" : profile, "i")
  }).first();

  if (await profileButton.count()) {
    await profileButton.click();
  } else {
    return { ok: false, reason: "Seletor do perfil não encontrado" };
  }

  const submit = page.locator('form button[type="submit"]').first();

  if (!await submit.count()) {
    return { ok: false, reason: "Botão de login não encontrado" };
  }

  await submit.click();

  try {
    await page.waitForURL(url =>
      url.pathname === "/" + profile ||
      url.pathname.startsWith("/" + profile + "/"),
      { waitUntil: "commit", timeout: 15000 }
    );
  } catch (error) {
    const finalUrl = page.url();
    const message = error instanceof Error ? error.message.split("\\n")[0] : String(error);

    return {
      ok: false,
      reason: `Login não confirmado | URL: ${finalUrl} | Erro: ${message}`
    };
  }

  return { ok: true };
}

async function inspect(page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const overflow = Math.max(
      document.documentElement.scrollWidth,
      document.body.scrollWidth
    ) - width;

    const selectors = [
      "input", "select", "textarea", "button",
      "[role=button]", "table", "dialog", "[role=dialog]"
    ];

    const clipped = [];

    for (const element of document.querySelectorAll(selectors.join(","))) {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();

      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        rect.width === 0 ||
        rect.height === 0
      ) continue;

      if (rect.right > width + 2 || rect.left < -2) {
        const ancestors = [];
        let parent = element.parentElement;
        let scrollable = false;

        while (parent && parent !== document.body) {
          const css = getComputedStyle(parent);
          if (
            ["auto", "scroll"].includes(css.overflowX) &&
            parent.scrollWidth > parent.clientWidth + 2
          ) {
            scrollable = true;
            break;
          }
          ancestors.push(parent);
          parent = parent.parentElement;
        }

        if (scrollable) continue;

        clipped.push({
          tag: element.tagName,
          label: (
            element.getAttribute("aria-label") ||
            element.getAttribute("placeholder") ||
            element.textContent ||
            ""
          ).trim().slice(0, 65),
          left: Math.round(rect.left),
          right: Math.round(rect.right)
        });
      }
    }

    return {
      viewport: width,
      overflow: Math.max(0, Math.round(overflow)),
      clipped: clipped.slice(0, 30),
      clippedTotal: clipped.length
    };
  });
}

(async () => {
  fs.mkdirSync(OUTPUT, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const results = [];

  try {
    for (const profile of PROFILES) {
      const routes = discoverRoutes(profile);
      console.log(`\n${profile.toUpperCase()}: ${routes.length} rotas`);

      for (const viewport of VIEWPORTS) {
        const context = await browser.newContext({ viewport });
        const page = await context.newPage();

        let loginAttempts = 1;
        let login = await authenticate(page, profile);
          if (!login.ok) {
            console.warn(
              `LOGIN RETRY: ${profile} ${viewport.width}px | ${login.reason}`
            );
            const firstReason = login.reason;
            try {
              loginAttempts = 2;
              login = await authenticate(page, profile);
              if (!login.ok) {
                login.reason = `Tentativa 1: ${firstReason} | Tentativa 2: ${login.reason}`;
              }
            } catch (error) {
              login = {
                ok: false,
                reason: `Tentativa 1: ${firstReason} | Tentativa 2: ${String(error)}`
              };
            }
          }

        if (!login.ok) {
          results.push({
            profile,
            viewport: viewport.width,
            loginAttempts,
            status: "LOGIN_NAO_CONFIRMADO",
            reason: login.reason
          });
          await context.close();
          continue;
        }

        for (const discovered of routes) {
          const dynamicFixtures = {
            "/gestor/academico/aulas-excepcionais/[id]":
              "/gestor/academico/aulas-excepcionais/AJUSTE-001",
            "/gestor/alertas/[id]":
              "/gestor/alertas/ALT-001"
          };

          const resolvedRoute = dynamicFixtures[discovered.route];
          const item = resolvedRoute
            ? { ...discovered, route: resolvedRoute, dynamic: false }
            : discovered;

          if (item.dynamic) {
            results.push({
              profile,
              route: item.route,
              viewport: viewport.width,
              status: "ROTA_DINAMICA_NAO_TESTADA"
            });
            continue;
          }

          try {
            const response = await page.goto(BASE + item.route, {
              waitUntil: "domcontentloaded",
              timeout: 20000
            });

            await page.waitForTimeout(500);

            const actualPath = new URL(page.url()).pathname;

            if (actualPath !== item.route || (response && response.status() >= 400)) {
              results.push({
                profile,
                route: item.route,
                viewport: viewport.width,
                status: "ROTA_NAO_VALIDADA",
                actualPath,
                httpStatus: response?.status()
              });
              continue;
            }

            const data = await inspect(page);
            const failed = data.overflow > 2 || data.clippedTotal > 0;

            const result = {
              profile,
              route: item.route,
              viewport: viewport.width,
              loginAttempts,
              status: failed ? "REVISAR" : "SEM_PROBLEMA_DETECTADO",
              ...data
            };

            if (failed) {
              const filename = [
                profile,
                item.route.replace(/\W+/g, "_"),
                viewport.width
              ].join("-") + ".png";

              await page.screenshot({
                path: path.join(OUTPUT, filename),
                fullPage: true,
                animations: "disabled"
              });

              result.screenshot = filename;
            }

            results.push(result);
            console.log(`${viewport.width} ${result.status} ${item.route}`);
          } catch (error) {
            results.push({
              profile,
              route: item.route,
              viewport: viewport.width,
              status: "ERRO",
              reason: error.message.slice(0, 250)
            });
          }
        }

        await context.close();
      }
    }
  } finally {
    await browser.close();
  }

  fs.writeFileSync(
    path.join(OUTPUT, "resultado.json"),
    JSON.stringify(results, null, 2)
  );

  const summary = {};
  for (const item of results) {
    summary[item.status] = (summary[item.status] || 0) + 1;
  }

  fs.writeFileSync(
    path.join(OUTPUT, "resumo.txt"),
    JSON.stringify({
      total: results.length,
      status: summary,
      porPerfil: Object.fromEntries(
        PROFILES.map(profile => [
          profile,
          results.filter(item => item.profile === profile).length
        ])
      )
    }, null, 2)
  );

  console.log("\n=== RESUMO FINAL ===");
  console.log(fs.readFileSync(path.join(OUTPUT, "resumo.txt"), "utf8"));
  console.log("\nRelatórios:", OUTPUT);
  const failures = results.filter(
    item => item.status !== "SEM_PROBLEMA_DETECTADO"
  );
  if (failures.length > 0) {
    console.error(`AUDITORIA COM PENDÊNCIAS: ${failures.length}`);
    process.exitCode = 1;
  }
})().catch(error => {
  console.error("FALHA NA AUDITORIA:", error);
  process.exitCode = 1;
});
