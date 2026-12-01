// Home link preview and raster icons. Usage: node e2e/brand-assets.mjs [baseURL] (production build)
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3100";
const browser = await chromium.launch({ args: ["--use-gl=angle", "--enable-gpu"] });

// The hero, at the 1.91:1 shape link previews use.
const hero = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await hero.goto(base);
await hero.waitForSelector("#overview canvas.opacity-100");
await hero.addStyleTag({ content: 'header, [aria-label="Pause background motion"] { visibility: hidden !important }' });
await hero.waitForTimeout(3000);
await hero.screenshot({ path: "src/app/opengraph-image.png" });

const svg = readFileSync("src/app/icon.svg", "utf8");
async function icon(size, { rounded = true, scale = 0.76 } = {}) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const art = svg.replace("scale(.76)", `scale(${scale})`).replace('rx="7"', rounded ? 'rx="7"' : "");
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${art}`);
  const png = await page.screenshot({ omitBackground: true });
  await page.close();
  return png;
}
writeFileSync("src/app/apple-icon.png", await icon(180, { rounded: false, scale: 0.6 }));
for (const size of [192, 512]) writeFileSync(`public/images/android-chrome-${size}x${size}.png`, await icon(size));
// Maskable icons keep the mark inside the central 80% circle.
writeFileSync("public/images/maskable-512x512.png", await icon(512, { rounded: false, scale: 0.54 }));

// favicon.ico: a directory of PNGs.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((size) => icon(size)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(size, at);
  head.writeUInt8(size, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(pngs[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += pngs[i].length;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([head, ...pngs]));
await browser.close();
