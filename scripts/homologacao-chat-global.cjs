/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("@playwright/test");

const base = process.env.ECHO_TEST_URL ?? "http://127.0.0.1:3000";
const out = path.resolve(process.env.ECHO_TEST_OUT ?? "reports/chat-global");
const widths = [375, 393, 768, 1280];
const roles = ["gestor", "professor", "responsavel"];
const channelByRole = {
  gestor: "gestor-professor",
  professor: "gestor-professor",
  responsavel: "gestor-responsavel",
};
const onlyUnread = process.env.ECHO_ONLY_UNREAD === "1";

fs.mkdirSync(out, { recursive: true });

async function loginIfNeeded(page, role) {
  if (!page.url().includes("/login")) return;
  await page.getByRole("button", { name: new RegExp(role === "responsavel" ? "Responsável" : role, "i") }).click();
  await page.getByRole("button", { name: /Entrar|Acessar/i }).click();
  await page.waitForURL(new RegExp(`/${role}(?:/|$)`), { timeout: 10000 });
}

async function main() {
  const browser = await chromium.launch({ headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {}) });
  const results = [];
  for (const role of onlyUnread ? [] : roles) {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 850 } });
      const page = await context.newPage();
      const item = { role, width, status: "FAIL" };
      try {
        await page.goto(`${base}/${role}`, { waitUntil: "domcontentloaded" });
        await loginIfNeeded(page, role);
        await page.waitForTimeout(300);
        item.authenticatedUrl = page.url();
        item.horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
        const launcher = page.getByRole("button", { name: "Abrir chat escolar" });
        item.launcherVisible = await launcher.isVisible();
        await launcher.click();
        item.channelDialog = await page.getByRole("dialog", { name: "Escolher canal de comunicação" }).isVisible();
        item.channels = await page.locator(".chat-channel-option").allTextContents();
        await page.locator(".chat-channel-option").first().click();
        item.panelVisible = await page.locator("textarea").isVisible();
        item.status = item.launcherVisible && item.channelDialog && item.channels.length === 2 && item.panelVisible && !item.horizontalOverflow ? "PASS" : "FAIL";
        await page.screenshot({ path: path.join(out, `${role}_${width}.png`), fullPage: true });
      } catch (error) {
        item.error = String(error);
      }
      results.push(item);
      await context.close();
    }
  }

  const context = await browser.newContext({ viewport: { width: 393, height: 850 } });
  const page = await context.newPage();
  const unread = { status: "FAIL" };
  try {
    await page.goto(`${base}/professor`, { waitUntil: "domcontentloaded" });
    await loginIfNeeded(page, "professor");
    const badge = page.getByRole("button", { name: /Abrir chat escolar/ }).locator(".chat-unread-badge");
    unread.initial = await badge.count();
    await page.screenshot({ path: path.join(out, "notificacoes-00-inicial.png"), fullPage: true });
    await page.evaluate((channel) => {
      localStorage.setItem("echo-school-360:chat:v1", JSON.stringify({
        [`${channel}-joao-pedro-santos`]: [{ id: "homologacao-unread", threadId: `${channel}-joao-pedro-santos`, from: "gestor", author: "Gestão Escolar", text: "Mensagem de homologação", sentAt: new Date().toISOString() }],
      }));
    }, channelByRole.professor);
    await page.reload({ waitUntil: "domcontentloaded" });
    await badge.waitFor({ state: "visible", timeout: 15000 });
    unread.before = await badge.textContent();
    await page.screenshot({ path: path.join(out, "notificacoes-01-recebida.png"), fullPage: true });
    await page.getByRole("button", { name: "Abrir chat escolar" }).click();
    await page.locator(".chat-channel-option").first().click();
    await badge.waitFor({ state: "detached", timeout: 15000 });
    unread.after = await badge.count();
    unread.status = unread.initial === 0 && unread.before === "1" && unread.after === 0 ? "PASS" : "FAIL";
    await page.screenshot({ path: path.join(out, "notificacoes-nao-lidas.png"), fullPage: true });
  } catch (error) {
    unread.error = String(error);
  }
  results.push({ test: "notificacoes-nao-lidas", ...unread });
  await context.close();
  await browser.close();
  const summary = {
    pass: results.filter((item) => item.status === "PASS").length,
    fail: results.filter((item) => item.status !== "PASS").length,
    results: results.length,
  };
  fs.writeFileSync(path.join(out, "resultados.json"), JSON.stringify({ summary, results }, null, 2));
  console.log(JSON.stringify(summary));
  if (summary.fail) process.exitCode = 1;
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
