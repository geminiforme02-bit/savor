// Screenshot helper for the S&Savor scroll site.
// Usage:
//   node screenshot.mjs <url> [label] [scrollFraction]
//   scrollFraction = 0..1 of total page scroll (default 0 = top)
// Saves to ./temporary screenshots/screenshot-N[-label].png (auto-incremented).
import puppeteer from "puppeteer-core";
import { mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";

const CHROME =
  "C:\\Users\\welcome\\.cache\\puppeteer\\chrome\\win64-149.0.7827.22\\chrome-win64\\chrome.exe";

const url = process.argv[2] || "http://localhost:3000";
const label = process.argv[3] || "";
const frac = parseFloat(process.argv[4] || "0");

const OUT_DIR = "temporary screenshots";

async function nextName() {
  if (!existsSync(OUT_DIR)) await mkdir(OUT_DIR, { recursive: true });
  const files = await readdir(OUT_DIR).catch(() => []);
  let max = 0;
  for (const f of files) {
    const m = f.match(/^screenshot-(\d+)/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  const n = max + 1;
  return `${OUT_DIR}/screenshot-${n}${label ? "-" + label : ""}.png`;
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--force-color-profile=srgb"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

// wait for the loader to finish (frames preloaded)
await page
  .waitForFunction(() => {
    const l = document.getElementById("loader");
    return l && l.classList.contains("hidden");
  }, { timeout: 60000 })
  .catch(() => console.log("(loader still visible — capturing anyway)"));

// scroll so that the scroll-container animation progress == frac
await page.evaluate((f) => {
  const c = document.getElementById("scroll-container");
  const start = c.offsetTop;                            // master start (top top)
  const range = c.offsetHeight - window.innerHeight;    // master end - start
  const target = f <= 0 ? 0 : start + f * range;
  if (window.lenis) window.lenis.scrollTo(target, { immediate: true });
  else window.scrollTo(0, target);
}, frac);

// let scrub settle and the target frame render
await new Promise((r) => setTimeout(r, 1400));

const file = await nextName();
await page.screenshot({ path: file });
console.log("saved " + file + "  (scroll " + Math.round(frac * 100) + "%)");

await browser.close();
