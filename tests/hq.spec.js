import { test, expect } from "@playwright/test";
import { applyCrew, matchMember, timerText } from "../src/hq.js";

test("casa nomes do Yellow Space sem depender de acento nem sobrenome extra", () => {
  const members = [{ name: "Eduardo Figueiredo" }, { name: "João Marcelo Andrade" }, { name: "Helber Kauê Lima" }];
  expect(matchMember({ name: "Eduardo Figueirêdo" }, members)?.name).toBe("Eduardo Figueiredo");
  expect(matchMember({ name: "João Marcelo" }, members)?.name).toBe("João Marcelo Andrade");
  expect(matchMember({ name: "Joao" , hub: "Helber Lima" }, members)?.name).toBe("Helber Kauê Lima");
  expect(matchMember({ name: "Pedro Marinho" }, members)).toBeUndefined();
});

test("aplica estado e cronômetro e só acusa mudança quando algo além do relógio muda", () => {
  const people = [
    { name: "Ana Souza", task: "Digitada à mão" },
    { name: "Bia Lima", task: "Outra manual" },
  ];
  const t0 = Date.parse("2026-12-07T15:00:00Z");
  const data = (elapsed, state = "running") => ({
    generated_at: new Date(t0).toISOString(),
    members: [
      { name: "Ana Souza", state, task: { title: "Deploy", project: "Machina" }, elapsed_seconds: elapsed },
    ],
  });
  expect(applyCrew(people, data(60), t0)).toBe(true);
  expect(people[0].task).toBe("Deploy");
  expect(people[0].hq.project).toBe("Machina");
  expect(people[1].hq).toBeNull();
  expect(people[1].task).toBe("Outra manual");
  expect(timerText(people[0].hq.timer, t0 + 5000)).toBe("00:01:05");
  expect(applyCrew(people, data(90), t0)).toBe(false);
  expect(applyCrew(people, data(90, "paused"), t0)).toBe(true);
  expect(timerText(people[0].hq.timer, t0 + 60_000)).toBe("Pausado · 00:01:30");
  expect(applyCrew(people, { members: [{ name: "Ana Souza", state: "idle", task: null, elapsed_seconds: 0 }] }, t0)).toBe(true);
  expect(people[0].task).toBe("");
  expect(people[0].hq.timer).toBeNull();
});

test("modo demonstração puxa projeto e tempo e o relógio anda", async ({ page }) => {
  await page.goto("/?hq-demo");
  const joao = page.locator(".person-card").first();
  await expect(joao.locator(".person-label").first()).toHaveText("Agora · Machina");
  await expect(joao.locator(".person-task")).toHaveText("Integração da API de pagamentos");
  const timer = joao.locator("[data-timer]");
  const first = await timer.textContent();
  await expect(timer).not.toHaveText(first, { timeout: 3000 });
  await expect(page.locator(".person-card").nth(1).locator(".person-timer.paused")).toContainText("Pausado");
  await expect(page.locator(".person-card").nth(4)).toHaveClass(/idle/);
  await expect(page.locator("#save-status")).toContainText("Yellow Space · atualizado");

  // Quem vem do Yellow Space não abre editor, e não há fila em lugar nenhum.
  await expect(page.locator("article.person-card")).toHaveCount(6);
  await joao.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("#add-task")).toHaveCount(0);
  await expect(page.locator("#character-0")).toHaveCSS("cursor", "default");
  await expect(page.locator(".team-list")).not.toContainText("Fila");
});

test("API fora do ar mantém as tarefas manuais e avisa", async ({ page }) => {
  await page.route("**/hq-mock*", (r) => r.fulfill({ status: 500, body: "{}" }));
  await page.goto("/?hq-demo");
  await expect(page.locator("#save-status")).toContainText("Yellow Space indisponível");
  await expect(page.locator(".person-card").first().locator(".person-task")).toHaveText("Integração da API de pagamentos");
  await expect(page.locator("[data-timer]")).toHaveCount(0);
});

test("café, água e conversa não param o cronômetro da tripulação", async ({ page }) => {
  await page.clock.install();
  await page.goto("/?hq-demo");
  const card = page.locator(".person-card").first();
  const timer = card.locator("[data-timer]");
  await expect(timer).toHaveText(/^\d\d:\d\d:\d\d$/);
  const toSeconds = (t) => t.split(":").reduce((acc, n) => acc * 60 + Number(n), 0);
  const before = toSeconds(await timer.textContent());
  const activity = card.locator("[data-activity]");
  // A primeira saída do João acontece até ~11 s; damos folga.
  let away = false;
  for (let i = 0; i < 120 && !away; i++) {
    await page.clock.fastForward(500);
    away = !/Na estação/.test((await activity.textContent()) || "");
  }
  expect(away).toBe(true);
  await page.clock.fastForward(2000);
  await expect(card.locator(".person-timer")).not.toHaveClass(/paused/);
  await expect(timer).not.toContainText("Pausado");
  expect(toSeconds(await timer.textContent())).toBeGreaterThan(before);
  await expect(activity).not.toContainText("Pausa");
});
