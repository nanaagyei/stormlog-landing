import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const CONTRIBUTORS = "https://api.github.com/repos/**/contributors**";
const POST = "/blogs/memory-leak-walkthrough";
const person = (login: string, type = "User") => ({
  login,
  type,
  contributions: 3,
  avatar_url: "https://avatars.githubusercontent.com/u/583231",
});

// Never depend on the live GitHub API or its rate limit.
test.beforeEach(async ({ page }) => {
  await page.route(CONTRIBUTORS, (route) => route.fulfill({ json: [] }));
});

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
  test(`no page overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/blogs", POST]) {
      await page.goto(path);
      expect(await overflow(page), path).toBeLessThanOrEqual(0);
    }
  });
}

for (const path of ["/", "/blogs", POST]) {
  test(`no console errors or axe violations on ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("desktop navigation reaches each section and the blog", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const id of ["training", "inference", "tui"]) {
    await nav.locator(`a[href="/#${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
  await nav.getByRole("link", { name: "Blog" }).click();
  await expect(page).toHaveURL(/\/blogs$/);
  await nav.getByRole("link", { name: "Training" }).click();
  await expect(page.locator("#training")).toBeInViewport();
});

test("anchors used by existing links still resolve", async ({ page }) => {
  await page.goto("/");
  for (const id of ["overview", "features", "tui", "inference", "workflow", "whats-new", "open-source"]) {
    await expect(page.locator(`[id="${id}"]`), id).toHaveCount(1);
  }
});

test("mobile menu traps focus, closes on Escape and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("dialog").getByRole("link", { name: "Inference" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator("#inference")).toBeInViewport();
});

test("copy confirms success", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (t: string) => void ((window as never as { copied: string }).copied = t) },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Copy pip install stormlog" }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(1);
  expect(await page.evaluate(() => (window as never as { copied: string }).copied)).toBe("pip install stormlog");
});

test("copy failure selects the command and says so", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("no")) } });
    document.execCommand = () => false;
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Copy pip install stormlog" }).first().click();
  await expect(page.getByText("Clipboard is blocked.")).toBeVisible();
  expect(await page.evaluate(() => getSelection()?.toString())).toBe("pip install stormlog");
});

test("comparison divider: pointer, keyboard, buttons", async ({ page }) => {
  await page.goto("/");
  const slider = page.getByRole("slider", { name: /Divider/ });
  await slider.scrollIntoViewIfNeeded();
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x - 250, box.y + 60, { steps: 5 });
  await page.mouse.up();
  expect(Number(await slider.getAttribute("aria-valuenow"))).toBeLessThan(40);
  await slider.focus();
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute("aria-valuenow", "100");
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveAttribute("aria-valuenow", "98");
  await page.getByRole("button", { name: "Split" }).click();
  await expect(slider).toHaveAttribute("aria-valuenow", "50");
});

test("comparison divider: touch drag", async ({ browser, browserName, baseURL }) => {
  test.skip(browserName !== "chromium", "synthetic touch needs CDP");
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 820, height: 1180 }, baseURL });
  const page = await context.newPage();
  await page.route(CONTRIBUTORS, (route) => route.fulfill({ json: [] }));
  await page.goto("/");
  const slider = page.getByRole("slider", { name: /Divider/ });
  await slider.scrollIntoViewIfNeeded();
  const box = (await slider.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + 80];
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  for (let i = 1; i <= 6; i++)
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + i * 30, y }] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(async () => Number(await slider.getAttribute("aria-valuenow"))).toBeGreaterThan(60);
  await context.close();
});

test("TUI tabs change the capture by click and arrow key", async ({ page }) => {
  await page.goto("/");
  const tui = page.locator("#tui");
  await tui.getByRole("tab", { name: "MLX" }).click();
  await expect(tui.getByRole("tab", { name: "MLX" })).toHaveAttribute("aria-selected", "true");
  await expect(tui.getByRole("tabpanel").locator("img")).toHaveAttribute("src", /tui-mlx-current/);
  await page.keyboard.press("ArrowRight");
  await expect(tui.getByRole("tab", { name: "CLI & Actions" })).toHaveAttribute("aria-selected", "true");
});

test("inference scrubber steps one request per key", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#inference");
  const slider = section.getByRole("slider").first();
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(section.getByText("1 of 130", { exact: true })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(section.getByText("2 of 130", { exact: true })).toBeVisible();
});

test("full size capture opens and closes", async ({ page }) => {
  await page.goto("/");
  await page.locator("#tui").getByRole("button", { name: /full size|full/i }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test.describe("contributors", () => {
  test("success hides bots", async ({ page }) => {
    await page.route(CONTRIBUTORS, (r) => r.fulfill({ json: [person("octocat"), person("x[bot]", "Bot")] }));
    await page.goto("/");
    await expect(page.getByRole("img", { name: "octocat" })).toHaveCount(1);
    await expect(page.getByRole("img", { name: "x[bot]" })).toHaveCount(0);
  });
  test("empty", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("No contributors listed yet")).toBeVisible();
  });
  test("error, then retry", async ({ page }) => {
    let fail = true;
    await page.route(CONTRIBUTORS, (r) =>
      fail ? r.fulfill({ status: 503, body: "" }) : r.fulfill({ json: [person("octocat")] })
    );
    await page.goto("/");
    await expect(page.getByText("GitHub did not return")).toBeVisible();
    fail = false;
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("img", { name: "octocat" })).toHaveCount(1);
  });
});

test("content is readable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/");
  for (const id of ["training", "inference", "workflow", "open-source"]) {
    await expect(page.locator(`#${id} h2`).first()).toBeVisible();
  }
  await context.close();
});

test("workflow works with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const flow = page.locator("#workflow");
  await expect(flow.getByText("Trace the path")).toBeHidden();
  await flow.getByRole("radio", { name: "Inference" }).click();
  await expect(flow.getByText("run.jsonl")).toBeVisible();
});

test("unknown routes return the 404 page", async ({ page }) => {
  const response = await page.goto("/nope");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: /home|back/i }).first()).toBeVisible();
});
