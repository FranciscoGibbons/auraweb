import { chromium, type Browser } from "playwright";

declare global {
  // eslint-disable-next-line no-var
  var __aura_browser__: Promise<Browser> | undefined;
}

async function getBrowser(): Promise<Browser> {
  if (!globalThis.__aura_browser__) {
    globalThis.__aura_browser__ = chromium.launch({ headless: true });
  }
  return globalThis.__aura_browser__;
}

export type Shots = { mobile: Buffer; desktop: Buffer };

/**
 * Capture mobile + desktop PNG screenshots of `url`.
 * Total time budget ~12s; errors propagate to caller.
 */
export async function captureShots(url: string): Promise<Shots> {
  const browser = await getBrowser();
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (compatible; AuraBot/0.1; +https://aura.lat)",
    locale: "es-AR",
    timezoneId: "America/Argentina/Buenos_Aires",
  });

  try {
    const [mobile, desktop] = await Promise.all([
      captureOne(context, url, { width: 390, height: 844, isMobile: true }),
      captureOne(context, url, { width: 1280, height: 800, isMobile: false }),
    ]);
    return { mobile, desktop };
  } finally {
    await context.close();
  }
}

async function captureOne(
  context: Awaited<ReturnType<Browser["newContext"]>>,
  url: string,
  viewport: { width: number; height: number; isMobile: boolean },
): Promise<Buffer> {
  const page = await context.newPage();
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  try {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 12_000 });
    // give CSS/fonts a brief moment
    await page.waitForTimeout(800);
    return await page.screenshot({ type: "png", fullPage: false });
  } finally {
    await page.close();
  }
}
