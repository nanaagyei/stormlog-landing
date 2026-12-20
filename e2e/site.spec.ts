import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const CONTRIBUTORS = "https://api.github.com/repos/**/contributors**";
const POST = "/blogs/memory-leak-walkthrough";
const LEGAL = ["/legal/terms", "/legal/privacy", "/legal/cookies"];
const GUIDES = ["choose-your-first-workflow", "reproducible-inference-profile", "read-an-slo-report", "watch-vllm-for-incidents"].map((slug) => `/blogs/${slug}`);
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
    for (const path of ["/", "/blogs", POST, ...GUIDES, ...LEGAL]) {
      await page.goto(path);
      // Tilted frames project wider than they lay out, so wait for the effects.
      await expect(page.locator("html")).toHaveClass(/lenis/);
      await page.waitForTimeout(200);
      expect(await overflow(page), path).toBeLessThanOrEqual(0);
    }
  });
}

for (const path of ["/", "/blogs", POST, ...GUIDES, ...LEGAL]) {
  test(`no console errors or axe violations on ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    // Axe needs the settled state: mid-scroll words are dimmed on purpose.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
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
  await page.waitForTimeout(400);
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

test("reduced motion: native scroll, finished state, nothing hidden", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await expect(page.locator("#workflow").getByText("One artifact")).toBeVisible();
  await expect(page.getByRole("button", { name: "Pause background motion" })).toBeHidden();
  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll("[data-fade], [data-words] [data-word], [data-mark]")].filter((el) => getComputedStyle(el).opacity !== "1").length
  );
  expect(hidden).toBe(0);
});

test("hero: scroll opens the stack and names its sheets", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  const label = page.locator("#overview li").last();
  await expect(label).toHaveCSS("opacity", "0");
  await page.evaluate(() => scrollTo(0, innerHeight * 1.6));
  await expect(label).toHaveCSS("opacity", "1");
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

for (const path of ["/", "/blogs", POST]) test(`every scroll reveal ends visible on ${path}`, async ({ page }) => {
  await page.goto(path);
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await expect
    .poll(() =>
      page.evaluate(
        () => [...document.querySelectorAll("[data-fade], [data-words] [data-word]")].filter((el) => getComputedStyle(el).opacity !== "1").length
      )
    )
    .toBe(0);
});

test("scroll effects attach after client navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Blog" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Writing on memory/ })).toBeVisible();
  // Below the fold, so it waits for the scroll.
  await expect(page.locator("ol [data-fade]").last()).toHaveCSS("opacity", "0");
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(page.locator("ol [data-fade]").last()).toHaveCSS("opacity", "1");
});

test("release dialog lists the release and copies the upgrade", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /what changed/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { level: 3 })).toHaveCount(4);
  await expect(dialog.getByRole("button", { name: "Copy pip install --upgrade stormlog" })).toBeVisible();
  const overflow = await dialog.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("every framework logo loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("footer").getByText("trademarks of their respective owners")).toBeVisible();
  const logos = page.locator('.logos ul[aria-hidden="false"] img');
  expect(await logos.count()).toBe(10);
  await expect.poll(() => logos.evaluateAll((all: HTMLImageElement[]) => all.filter((img) => !img.naturalWidth).length)).toBe(0);
});

test("logo carousel loops and can be paused", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Pause logo carousel" });
  await toggle.scrollIntoViewIfNeeded();
  const track = page.locator(".logos-track").first();
  const offset = () => track.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  const start = await offset();
  await expect.poll(offset).not.toBe(start);
  // One copy has to cover the screen, or the loop shows a gap or a repeated logo.
  for (const width of [390, 1440, 2560, 3840]) {
    await page.setViewportSize({ width, height: 900 });
    const rows = await page.locator(".logos-row").evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().width)));
    for (const row of rows) expect(row).toBeGreaterThanOrEqual(width);
  }
  // Both copies sit on one line.
  const tops = await track.locator(".logos-row").evaluateAll((all) => all.map((el) => el.getBoundingClientRect().top));
  expect(new Set(tops).size).toBe(1);
  await toggle.click();
  await expect(track).toHaveCSS("animation-play-state", "paused");
});

test("logo carousel is a static list under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const boxes = await page.locator('.logos ul[aria-hidden="false"] li').evaluateAll((all) => all.map((el) => el.getBoundingClientRect()).map((b) => [b.left, b.right - 48]));
  expect(boxes).toHaveLength(14);
  for (const [left, right] of boxes) {
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(390);
  }
});

test("background motion can be paused", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Pause background motion" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
});

test("wheel scrolls the page, but not behind a dialog", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.mouse.move(600, 500);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
  await page.waitForTimeout(1500);
  const before = await page.evaluate(() => scrollY);
  await page.getByRole("button", { name: /what changed/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(500);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(5);
});

test("unknown routes return the 404 page", async ({ page }) => {
  const response = await page.goto("/nope");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: /home|back/i }).first()).toBeVisible();
});

test("every page has its own link preview and icons", async ({ request }) => {
  let html = "";
  const seen = new Set<string>();
  const slugs = ["getting-started", "introducing-stormlog", "jax-and-inference-profiling", "memory-leak-walkthrough", "artifacts-explained", "distributed-diagnostics"];
  for (const path of ["/", "/blogs", ...slugs.map((slug) => `/blogs/${slug}`), ...GUIDES, ...LEGAL]) {
    html = await (await request.get(path)).text();
    const content = (name: string) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1];
    const image = new URL(content("og:image")!);
    expect(content("twitter:image")).toBe(image.href);
    expect(content("twitter:card")).toBe("summary_large_image");
    expect(content("twitter:title")).toBe(content("og:title"));
    seen.add(`${content("og:title")}|${content("og:image:alt")}|${image.pathname}`);
    const body = await (await request.get(image.pathname + image.search)).body();
    expect([body.readUInt32BE(16), body.readUInt32BE(20)], path).toEqual([1200, 630]);
  }
  expect(seen.size).toBe(15);
  const icons = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]*)"/g)];
  expect(icons.length).toBe(3);
  for (const [, href] of icons) expect((await request.get(href)).ok(), href).toBe(true);
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  for (const icon of manifest.icons) expect((await request.get(icon.src)).ok(), icon.src).toBe(true);
});

test("segmented controls show focus", async ({ page }) => {
  await page.goto("/");
  const radio = page.getByRole("radiogroup", { name: "Product view" }).getByRole("radio", { checked: true });
  await radio.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radiogroup", { name: "Product view" }).locator(":focus")).toHaveCSS("outline-style", "solid");
});

test("consent: nothing optional is stored until accepted, and withdrawing deletes it", async ({ page, context }) => {
  // The banner hides from automation.
  await page.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  const stored = () => page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)].sort());
  const visit = async () => {
    const contributors = page.waitForResponse(CONTRIBUTORS).catch(() => null);
    await page.goto("/");
    await page.getByRole("button", { name: /v0\.|new/i }).first().click();
    await page.keyboard.press("Escape");
    return contributors;
  };
  const banner = page.getByRole("region", { name: "Cookie consent" });

  await page.goto("/legal/cookies");
  const listed = (await page.locator("article td:first-child code").allInnerTexts()).map((name) => name.trim()).sort();
  await expect(banner).toBeVisible();
  await visit();
  expect(await stored()).toEqual([]);

  await banner.getByRole("button", { name: "Reject" }).click();
  await expect(banner).toBeHidden();
  await visit();
  expect(await stored()).toEqual(["stormlog:consent"]);

  await page.getByRole("button", { name: "Cookie settings" }).click();
  await page.getByRole("button", { name: "Accept all" }).click();
  await visit();
  await expect.poll(stored).toEqual(listed);

  await page.getByRole("button", { name: "Cookie settings" }).click();
  await page.getByRole("button", { name: "Reject all" }).click();
  await expect.poll(stored).toEqual(["stormlog:consent"]);
  expect(await context.cookies()).toEqual([]);
});

test("consent banner and settings pass axe and fit a phone", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/legal/terms");
  const axe = async () => (await new AxeBuilder({ page }).include("#cc-main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`);
  await expect(page.getByRole("button", { name: "Reject" })).toBeVisible();
  await page.waitForTimeout(600);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  expect(await axe()).toEqual([]);
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await expect(page.getByRole("button", { name: "Reject all" })).toBeVisible();
  await page.waitForTimeout(600);
  expect(await axe()).toEqual([]);
});

test("footer links every policy, and unknown policies are not found", async ({ page, request }) => {
  await page.goto("/blogs");
  const links = page.getByRole("navigation", { name: "Legal" }).getByRole("link");
  expect(await links.evaluateAll((all) => all.map((a) => a.getAttribute("href")))).toEqual(LEGAL);
  expect((await request.get("/legal/nope")).status()).toBe(404);
});

test("absolute addresses have no doubled slashes", async ({ request }) => {
  for (const path of ["/sitemap.xml", "/robots.txt", "/", POST]) {
    const body = await (await request.get(path)).text();
    expect(body, path).toContain("https://www.stormlog.dev");
    expect(body.match(/https:\/\/www\.stormlog\.dev\/\/[^"<\s]*/g) ?? [], path).toEqual([]);
  }
});

test("blog figures respond to the keyboard", async ({ page }) => {
  await page.goto("/blogs/watch-vllm-for-incidents");
  const figure = page.locator("figure:not([data-rehype-pretty-code-figure])").filter({ has: page.locator("[aria-live]") });
  const summary = figure.locator("[aria-live]");
  await expect(summary).toContainText("first fired at 199 s");
  await figure.getByRole("slider", { name: /hold_seconds/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(summary).toContainText("first fired at 204 s");

  await page.goto("/blogs/choose-your-first-workflow");
  const picker = page.locator("figure").filter({ hasText: "Pick an entry point" }).last();
  // The radios are visually hidden inside their labels, so click what a visitor sees.
  await picker.getByText("An inference server").click();
  await picker.getByText("Live, in a terminal").click();
  await expect(picker.locator("[aria-live]")).toContainText("stormlog infer watch");
});

test.describe("newsletter form", () => {
  const form = (page: Page) => page.locator("#newsletter");

  test("morphs to a spinner, then confirms with a toast", async ({ page }) => {
    await page.route("**/api/subscribe", async (route) => {
      await new Promise((r) => setTimeout(r, 400));
      await route.fulfill({ json: { status: "subscribed" } });
    });
    await page.goto("/");
    await form(page).getByLabel("Email address").fill("someone@example.com");
    await form(page).getByRole("button", { name: "Subscribe" }).click();
    await expect(form(page).getByRole("button", { name: "Subscribing" })).toHaveAttribute("aria-busy", "true");
    await expect(form(page).getByRole("button", { name: "Subscribed" })).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "You're subscribed" })).toBeVisible();
    await expect(form(page).getByLabel("Email address")).toHaveValue("");
  });

  test("tells a returning subscriber they're already on the list", async ({ page }) => {
    await page.route("**/api/subscribe", (route) => route.fulfill({ json: { status: "already" } }));
    await page.goto("/");
    await form(page).getByLabel("Email address").fill("someone@example.com");
    await form(page).getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByRole("status").filter({ hasText: "already subscribed" })).toBeVisible();
  });

  test("shows the server's error and lets the visitor retry", async ({ page }) => {
    await page.route("**/api/subscribe", (route) => route.fulfill({ status: 502, json: { error: "Something went wrong on our side. Please try again." } }));
    await page.goto("/");
    const input = form(page).getByLabel("Email address");
    await input.fill("someone@example.com");
    await form(page).getByRole("button", { name: "Subscribe" }).click();
    await expect(form(page)).toContainText("Something went wrong on our side");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(form(page).getByRole("button", { name: "Subscribe" })).toBeEnabled();
  });

  test("rejects an invalid address without calling the server", async ({ page }) => {
    let called = false;
    await page.route("**/api/subscribe", (route) => ((called = true), route.fulfill({ json: { status: "subscribed" } })));
    await page.goto("/");
    await form(page).getByLabel("Email address").fill("not-an-email");
    await form(page).getByRole("button", { name: "Subscribe" }).click();
    await expect(form(page)).toContainText("Enter a valid email address.");
    expect(called).toBe(false);
  });
});

test("subscribe API validates input before calling MailerLite", async ({ request }) => {
  expect((await request.post("/api/subscribe", { data: { email: "nope" } })).status()).toBe(400);
  const bot = await request.post("/api/subscribe", { data: { email: "a@b.co", company: "Acme" } });
  expect(await bot.json()).toEqual({ status: "subscribed" });
});
