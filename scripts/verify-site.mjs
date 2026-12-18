import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

const CHROMIUM_PATH =
  process.env.CHROMIUM_PATH ||
  path.join(
    process.env.LOCALAPPDATA || '',
    'ms-playwright',
    'chromium-1255',
    'chrome-win64',
    'chrome.exe'
  );

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const SCREENSHOT_DIR =
  process.env.QA_SCREENSHOT_DIR || path.resolve(process.cwd(), '.qa-screenshots');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function startStaticServer(rootDir) {
  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(rootDir, reqPath === '/' ? 'index.html' : reqPath);
      const stat = await fs.stat(filePath).catch(() => null);
      if (!stat || stat.isDirectory()) {
        filePath = path.join(rootDir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      const body = await fs.readFile(filePath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(body);
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
    }
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function snap(cdp, page, filename) {
  await page.waitForTimeout(300);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  await fs.writeFile(path.join(SCREENSHOT_DIR, filename), Buffer.from(data, 'base64'));
}

async function run() {
  await fs.mkdir(SCREENSHOT_DIR, { recursive: true });
  const { server, url } = await startStaticServer(DIST_DIR);
  const browser = await chromium.launch({
    executablePath: CHROMIUM_PATH,
    headless: true,
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    // 1. Desktop QA Pass (1440x900)
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await desktop.newPage();
    const desktopCdp = await desktop.newCDPSession(page);
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1800);
    await snap(desktopCdp, page, '01-desktop-hero.png');

    await page.locator('#about').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await snap(desktopCdp, page, '01b-desktop-about.png');

    // Check WebGL Hero canvas presence
    const heroCanvasExists = await page.locator('#hero-stage canvas').count();
    console.log('Hero WebGL canvas count:', heroCanvasExists);

    // Check horizontal overflow
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    console.log('Desktop horizontal overflow:', desktopOverflow);

    // Scroll & inspect Collection Worlds
    await page.locator('#collections').scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await page.getByRole('tab', { name: /Aged Bonsai/i }).click();
    await page.waitForTimeout(350);
    await snap(desktopCdp, page, '02-desktop-collections.png');

    // Test Interactive Catalogue Search + Filters + 360° Modal
    await page.locator('#catalogue').scrollIntoViewIfNeeded();
    await page.locator('#catalogue article').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await snap(desktopCdp, page, '02b-desktop-catalogue.png');
    await page.fill('#plant-search', 'Bonsai');
    await page.waitForTimeout(200);
    const filteredCards = await page.locator('#catalogue article').count();
    console.log('Catalogue search "Bonsai" results:', filteredCards);
    await page.fill('#plant-search', '');
    await page.getByRole('button', { name: /Pet-Safe/i }).click();
    const petSafeCount = await page.locator('#catalogue article').count();
    console.log('Catalogue Pet-Safe results:', petSafeCount);
    await page.getByRole('button', { name: /Pet-Safe/i }).click();
    await page.waitForTimeout(300);

    // Open 360° Modal on first specimen
    await page.getByRole('button', { name: /360° 3D View/i }).first().click();
    await page.waitForTimeout(1000);
    const modal3DCanvas = await page.locator('[role="dialog"] canvas').count();
    console.log('Modal 360° 3D canvas count:', modal3DCanvas);
    await snap(desktopCdp, page, '03-desktop-360-modal.png');
    await page.getByRole('button', { name: /Close specimen detail modal/i }).click();
    await page.waitForTimeout(300);

    // Test 3D Garden Walkthrough
    await page.locator('#walkthrough').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: 'Basalt Water Mirror', exact: true }).click();
    await page.waitForTimeout(1500);
    const walkthroughCanvas = await page.locator('#walkthrough canvas').count();
    console.log('Walkthrough 3D canvas count:', walkthroughCanvas);
    await snap(desktopCdp, page, '04-desktop-walkthrough.png');
    await page.getByRole('button', { name: 'Lanterns', exact: true }).click();
    await page.waitForTimeout(400);

    // Test Landscaping tabs & Request Site Quotation flow
    await page.locator('#landscaping').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.getByRole('tab', { name: /Commercial & Residential/i }).click();
    await page.waitForTimeout(250);
    await page.getByRole('button', { name: /Request Site Quotation/i }).click();
    await page.waitForTimeout(300);
    const quoteServiceVal = await page.locator('#quote-service').inputValue();
    console.log('Quote form preselected service:', quoteServiceVal);

    // Test Landscaping & Before/After Gallery + Lightbox
    await page.locator('#gallery').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.fill('#before-after-range', '35');
    await snap(desktopCdp, page, '05-desktop-before-after.png');

    await page.getByRole('button', { name: /The Canopy Sky Terrace/i }).last().click();
    await page.waitForTimeout(400);
    const lightboxVisible = await page.getByRole('dialog').isVisible();
    console.log('Lightbox modal visible:', lightboxVisible);
    await page.getByRole('button', { name: /Next gallery project/i }).click();
    await page.waitForTimeout(250);
    await page.getByRole('button', { name: /Close full screen gallery/i }).click();

    // Test Care Guidance tabs
    await page.locator('#care').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await page.getByRole('tab', { name: /Root-Zone Hydration/i }).click();
    await page.waitForTimeout(200);

    // Test Contact, Google Maps iframe, and Quote Request Form
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const mapSrc = await page.locator('#contact iframe').getAttribute('src');
    console.log('Google Maps iframe src:', mapSrc);
    await page.fill('#quote-name', 'Rohan Sharma');
    await page.fill('#quote-phone', '+91 9845012345');
    await page.fill('#quote-city', 'Sadashivanagar');
    await page.getByRole('button', { name: /Prepare Quotation Brief/i }).click();
    await page.waitForTimeout(300);
    const briefPrepared = await page.getByText(/Consultation Dossier Prepared/i).isVisible();
    console.log('Quote brief prepared:', briefPrepared);
    await snap(desktopCdp, page, '06-desktop-contact-quote.png');

    // Scroll all images into view and await image decode to verify zero broken images
    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      for (const img of imgs) {
        img.scrollIntoView({ behavior: 'instant', block: 'center' });
        await new Promise((r) => setTimeout(r, 110));
      }
      await Promise.all(
        imgs.map((img) =>
          img.complete && img.naturalWidth > 0
            ? img.decode().catch(() => {})
            : new Promise((res) => {
                img.addEventListener('load', () => res(), { once: true });
                img.addEventListener('error', () => res(), { once: true });
                setTimeout(res, 3500);
              })
        )
      );
    });
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute('src'))
    );
    console.log('Broken images count:', brokenImages.length, brokenImages);

    // 2. Mobile QA Pass (390x844)
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mobile.newPage();
    const mobileCdp = await mobile.newCDPSession(mPage);
    mPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`MOBILE: ${msg.text()}`);
    });
    mPage.on('pageerror', (err) => pageErrors.push(`MOBILE: ${err.message}`));

    await mPage.goto(url, { waitUntil: 'domcontentloaded' });
    await mPage.waitForTimeout(900);
    await snap(mobileCdp, mPage, '07-mobile-hero.png');

    const mobileOverflow = await mPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    console.log('Mobile horizontal overflow:', mobileOverflow);

    // Test mobile drawer menu
    await mPage.getByRole('button', { name: /Open navigation menu/i }).click();
    await mPage.waitForTimeout(350);
    await snap(mobileCdp, mPage, '08-mobile-menu.png');
    await mPage.getByRole('button', { name: /Close navigation menu/i }).click();

    console.log('Console errors:', consoleErrors.length, consoleErrors);
    console.log('Page errors:', pageErrors.length, pageErrors);

    if (
      consoleErrors.length > 0 ||
      pageErrors.length > 0 ||
      brokenImages.length > 0 ||
      desktopOverflow ||
      mobileOverflow
    ) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
