import { test, expect } from "@playwright/test";
test("six people, official logo and full viewport", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator(".person-card")).toHaveCount(6);
  await expect(page.locator(".character")).toHaveCount(6);
  await expect(page.getByAltText("YellowKite")).toBeVisible();
  expect(
    await page
      .getByAltText("YellowKite")
      .evaluate((e) => e.complete && e.naturalWidth > 0),
  ).toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
test("edit, queue, reorder, complete, remove and persist", async ({ page }) => {
  await page.goto("/");
  await page.locator(".person-card").nth(4).click();
  await page.getByLabel("Missão atual").fill("Missão de teste");
  for (const task of ["Primeira tarefa", "Segunda tarefa"]) {
    await page.getByLabel(/Próximas decolagens/).fill(task);
    await page.getByRole("button", { name: "Adicionar à fila" }).click();
  }
  await page.getByRole("button", { name: "Mover tarefa 2 para cima" }).click();
  await page
    .getByRole("button", { name: "Concluir e iniciar a próxima" })
    .click();
  await expect(page.getByLabel("Missão atual")).toHaveValue("Segunda tarefa");
  await page.getByRole("button", { name: "Remover tarefa 1" }).click();
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await page.reload();
  await expect(page.locator(".person-card").nth(4)).toContainText(
    "Segunda tarefa",
  );
  await page.locator(".person-card").nth(4).click();
  await expect(page.locator(".queue-list li")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Concluir e iniciar a próxima" })
    .click();
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.locator(".person-card").nth(4)).toContainText(
    "Livre para decolar",
  );
});
test("cancel preserves task and task strings render safely", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".person-card").first().click();
  await page.getByLabel("Missão atual").fill("Não salvar");
  await page.keyboard.press("Escape");
  await expect(page.locator(".person-card").first()).not.toContainText(
    "Não salvar",
  );
  await page.locator(".person-card").first().click();
  await page.getByLabel("Missão atual").fill("<img src=x onerror=alert(1)>");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.locator(".person-card").first()).toContainText(
    "<img src=x onerror=alert(1)>",
  );
  await expect(page.locator(".person-card img")).toHaveCount(0);
});
test("mobile floating team panel keeps the office visible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".office-panel")).toBeVisible();
  await page.getByRole("button", { name: "Equipe", exact: true }).click();
  await expect(page.locator(".team-panel")).toBeVisible();
  await expect(page.locator(".office-panel")).toBeVisible();
  await page.locator(".person-card").last().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByLabel("Colaborador", { exact: true })).toHaveValue(
    "5",
  );
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.documentElement.scrollHeight <= innerHeight,
    ),
  ).toBe(true);
});
test("movement is cosmetic and can be paused", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const actor = page.locator("#character-0");
  const before = await actor.getAttribute("transform");
  await page.clock.runFor(14000);
  expect(await actor.getAttribute("transform")).not.toBe(before);
  await page
    .getByRole("button", { name: "Pausar animação", exact: true })
    .click();
  const stopped = await actor.getAttribute("transform");
  await page.clock.runFor(3000);
  await expect(actor).toHaveAttribute("transform", stopped);
  await expect(page.locator(".person-card").first()).toContainText(
    "Integração da API de pagamentos",
  );
});
test("storage denial keeps editor usable and reports session-only saving", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
  });
  await page.goto("/");
  await page.locator(".person-card").first().click();
  await page.getByLabel("Missão atual").fill("Alteração local");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.locator(".person-card").first()).toContainText(
    "Alteração local",
  );
  await expect(page.locator("#save-status")).toContainText(
    "apenas nesta sessão",
  );
});

test("a conversation lasts one minute and the character returns to work", async ({
  page,
}) => {
  await page.clock.install();
  await page.addInitScript(() => {
    Math.random = () => 0.9;
  });
  await page.goto("/");
  await page.clock.runFor(45000);
  await expect(page.locator("#character-0")).toHaveAttribute(
    "data-state",
    "chat",
  );
  await page.clock.runFor(30000);
  await expect(page.locator("#character-0")).toHaveAttribute(
    "data-state",
    "chat",
  );
  await page.clock.runFor(60000);
  await expect(page.locator("#character-0")).toHaveAttribute(
    "data-state",
    "work",
  );
  await expect(page.locator(".person-card").first()).toContainText(
    "Integração da API de pagamentos",
  );
});

test("an idle person can start a task from their queue", async ({ page }) => {
  await page.goto("/");
  await page.locator(".person-card").nth(4).click();
  await page.getByLabel(/Próximas decolagens/).fill("Primeira missão");
  await page.getByRole("button", { name: "Adicionar à fila" }).click();
  await page
    .getByRole("button", { name: "Iniciar próxima tarefa", exact: false })
    .click();
  await expect(page.getByLabel("Missão atual")).toHaveValue("Primeira missão");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.locator(".person-card").nth(4)).toContainText(
    "Primeira missão",
  );
});


test("floating panels collapse without resizing the office", async ({page}) => {
  await page.goto("/");
  const scene = page.locator(".office-panel");
  const bounds = await scene.boundingBox();
  const header = await page.locator(".topbar").boundingBox();
  expect(bounds.x).toBe(0);
  expect(bounds.y).toBe(header.height);
  expect(bounds.width).toBe(1440);
  expect(bounds.height).toBe(900 - header.height);
  await page.getByRole("button", {name:"Recolher equipe",exact:true}).click();
  await expect(page.locator("#team-details")).toBeHidden();
  await page.getByRole("button", {name:"Recolher informações do escritório",exact:true}).click();
  await expect(page.locator("#workspace-details")).toBeHidden();
  expect(await scene.boundingBox()).toEqual(bounds);
  await page.getByRole("button", {name:"Expandir equipe",exact:true}).click();
  await expect(page.locator(".person-card").last()).toBeVisible();
  expect(await scene.boundingBox()).toEqual(bounds);
});

test("zoom buttons, wheel, dragging and reset only move the scene", async ({page}) => {
  await page.goto("/");
  const room = page.locator("#room-root");
  const original = await room.getAttribute("transform");
  const panel = await page.locator(".team-panel").boundingBox();
  await page.getByRole("button", {name:"Aumentar zoom",exact:true}).click();
  await expect(page.locator("#zoom-reset")).toHaveText("115%");
  await page.getByRole("button", {name:"Diminuir zoom",exact:true}).click();
  await expect(room).toHaveAttribute("transform",original);
  await page.mouse.move(650,800);
  await page.mouse.wheel(0,-200);
  await expect(page.locator("#zoom-reset")).not.toHaveText("100%");
  const beforeDrag = await room.getAttribute("transform");
  await page.mouse.move(420,790);
  await page.mouse.down();
  await page.mouse.move(510,740,{steps:5});
  await page.mouse.up();
  expect(await room.getAttribute("transform")).not.toBe(beforeDrag);
  expect(await page.locator(".team-panel").boundingBox()).toEqual(panel);
  await page.getByRole("button", {name:"Centralizar escritório",exact:true}).click();
  await expect(room).toHaveAttribute("transform",original);
});
