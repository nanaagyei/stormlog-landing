// Review screenshots. Usage: node e2e/screenshots.mjs [baseURL] [outDir]
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "docs/website-redesign/screenshots";
const browser = await chromium.launch();

async function open(path, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  await page.goto(base + path);
  await page.waitForLoadState("networkidle");
  // Scroll through once so lazy images load before a full-page capture.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300);
  return page;
}
const shot = (target, name, options = {}) =>
  target.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 82, ...options });

const d = await open("/", 1440, 900);
await shot(d, "home-desktop", { fullPage: true });
await shot(d, "hero-desktop");
const frame = d.getByRole("region", { name: "Stormlog in the terminal" });
await frame.getByRole("radio", { name: "Inference" }).click();
await d.waitForTimeout(900);
await shot(frame, "product-frame-inference");
await d.getByRole("button", { name: /v0\.|new/i }).first().click();
await d.waitForTimeout(400);
await shot(d, "whats-new-desktop");
await d.keyboard.press("Escape");
// The sticky header would cover section captures.
await d.addStyleTag({ content: "header{position:static!important}" });
for (const [id, name] of [["training", "training"], ["before-after", "before-after"], ["inference", "inference"], ["diagnosis", "diagnostic"], ["compare", "run-comparison"], ["tui", "tui"], ["workflow", "workflow"], ["quickstart", "quickstart"]]) {
  await shot(d.locator(`#${id}`), name);
}
await d.locator("#diagnosis").getByRole("tab").nth(1).click();
await shot(d.locator("#diagnosis"), "diagnostic-alternatives");
await d.locator("#tui").getByRole("tab", { name: "MLX" }).click();
await d.waitForTimeout(800);
await shot(d.locator("#tui"), "tui-mlx");
await shot(d.locator("footer"), "footer");

// Scroll and pointer states, with motion on.
const gpu = await chromium.launch({ args: ["--use-gl=angle", "--enable-gpu"] });
const x = await gpu.newPage({ viewport: { width: 1440, height: 900 } });
await x.goto(base);
await x.waitForTimeout(2000);
await x.mouse.move(900, 400);
await x.mouse.move(1000, 470, { steps: 20 });
await x.waitForTimeout(700);
await shot(x, "motion-hero-cursor");
for (const [name, at] of [["motion-hero-open", 1.6], ["motion-mission", 3.6]]) {
  await x.evaluate((v) => scrollTo(0, innerHeight * v), at);
  await x.waitForTimeout(1800);
  await shot(x, name);
}
for (const id of ["features", "workflow"]) {
  await x.evaluate((v) => scrollTo(0, document.getElementById(v).getBoundingClientRect().top + scrollY + 250), id);
  await x.waitForTimeout(1800);
  await shot(x, `motion-${id}`);
}
await x.evaluate(() => scrollTo(0, document.body.scrollHeight));
await x.waitForTimeout(3500);
const word = await x.locator("footer canvas").boundingBox();
await x.mouse.move(word.x + 400, word.y + 120, { steps: 8 });
await x.mouse.move(word.x + 520, word.y + 150, { steps: 15 });
await x.waitForTimeout(350);
await shot(x, "motion-footer-cursor");
await x.goto(`${base}/blogs`);
await x.waitForTimeout(2500);
await shot(x, "motion-blog");
await x.goto(`${base}/nope`);
await x.waitForTimeout(3000);
await shot(x, "not-found");
await gpu.close();

const t = await open("/", 820, 1180);
await shot(t, "home-tablet", { fullPage: true });
const m = await open("/", 390, 844);
await shot(m, "home-mobile", { fullPage: true });
await shot(m, "hero-mobile");
await m.getByRole("button", { name: "Open menu" }).click();
await m.waitForTimeout(400);
await shot(m, "nav-mobile");

const b = await open("/blogs", 1440, 900);
await shot(b, "blog-listing", { fullPage: true });
const p = await open("/blogs/memory-leak-walkthrough", 1440, 900);
await shot(p, "blog-article");
const pm = await open("/blogs/memory-leak-walkthrough", 390, 844);
await shot(pm, "blog-article-mobile");
await browser.close();
