import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import sharp from 'sharp';

const CHROMIUM_PATH =
  process.env.CHROMIUM_PATH ||
  path.join(
    process.env.LOCALAPPDATA || '',
    'ms-playwright',
    'chromium-1255',
    'chrome-win64',
    'chrome.exe'
  );

const ROOT_DIR = process.cwd();
const OUT_ROOT = path.join(ROOT_DIR, 'public', 'images');

const RENDER_JOBS = [
  // Category hero plates (1200x900 editorial landscape)
  {
    out: 'categories/indoor',
    width: 1200,
    height: 900,
    kind: 'category',
    modelType: 'monstera',
    companionType: 'fiddle',
    companionType2: 'palm',
    accentHex: '#2E6F4E',
    angleOffset: 0.25,
    mood: 'ivory',
  },
  {
    out: 'categories/outdoor',
    width: 1200,
    height: 900,
    kind: 'category',
    modelType: 'palm',
    companionType: 'citrus',
    companionType2: 'flowering',
    accentHex: '#3B7A57',
    angleOffset: 0.4,
    mood: 'ivory',
  },
  {
    out: 'categories/flowering',
    width: 1200,
    height: 900,
    kind: 'category',
    modelType: 'flowering',
    companionType: 'flowering',
    companionType2: 'planter',
    accentHex: '#F3ECE0',
    angleOffset: 0.3,
    mood: 'ivory',
  },
  {
    out: 'categories/fruit',
    width: 1200,
    height: 900,
    kind: 'category',
    modelType: 'citrus',
    companionType: 'citrus',
    companionType2: 'medicinal',
    accentHex: '#D88D2B',
    angleOffset: 0.35,
    mood: 'ivory',
  },
  {
    out: 'categories/medicinal',
    width: 1200,
    height: 900,
    kind: 'category',
    modelType: 'medicinal',
    companionType: 'planter',
    companionType2: 'citrus',
    accentHex: '#4E7A56',
    angleOffset: 0.2,
    mood: 'ivory',
  },
  {
    out: 'categories/bonsai',
    width: 1200,
    height: 900,
    kind: 'category',
    modelType: 'bonsai',
    companionType: 'planter',
    companionType2: 'bonsai',
    accentHex: '#254C36',
    angleOffset: -0.2,
    mood: 'forest',
  },
  {
    out: 'categories/pots',
    width: 1200,
    height: 900,
    kind: 'category',
    modelType: 'planter',
    companionType: 'medicinal',
    companionType2: 'planter',
    accentHex: '#C49E5B',
    angleOffset: 0.3,
    mood: 'ivory',
  },

  // Individual botanical plates (900x1125 editorial 4:5 portrait)
  { out: 'plants/monstera-deliciosa', width: 900, height: 1125, kind: 'plant', modelType: 'monstera', accentHex: '#2E6F4E', angleOffset: 0.2, mood: 'forest' },
  { out: 'plants/fiddle-leaf-fig', width: 900, height: 1125, kind: 'plant', modelType: 'fiddle', accentHex: '#356647', angleOffset: 0.4, mood: 'ivory' },
  { out: 'plants/kentia-palm', width: 900, height: 1125, kind: 'plant', modelType: 'palm', accentHex: '#3B7A57', angleOffset: 0.15, mood: 'ivory' },
  { out: 'plants/calathea-orbifolia', width: 900, height: 1125, kind: 'plant', modelType: 'monstera', accentHex: '#508D6E', angleOffset: 1.15, mood: 'ivory' },
  { out: 'plants/bird-of-paradise', width: 900, height: 1125, kind: 'plant', modelType: 'palm', accentHex: '#2A6345', angleOffset: 0.85, mood: 'ivory' },
  { out: 'plants/bismarck-palm', width: 900, height: 1125, kind: 'plant', modelType: 'palm', accentHex: '#63807A', angleOffset: 1.65, mood: 'forest' },
  { out: 'plants/areca-palm', width: 900, height: 1125, kind: 'plant', modelType: 'palm', accentHex: '#4F8A5B', angleOffset: 2.1, mood: 'ivory' },
  { out: 'plants/peace-lily', width: 900, height: 1125, kind: 'plant', modelType: 'flowering', accentHex: '#F2EBE0', angleOffset: 0.25, mood: 'ivory' },
  { out: 'plants/ivory-orchid', width: 900, height: 1125, kind: 'plant', modelType: 'flowering', accentHex: '#FAF3E3', angleOffset: 1.1, mood: 'forest' },
  { out: 'plants/champagne-hibiscus', width: 900, height: 1125, kind: 'plant', modelType: 'flowering', accentHex: '#C49E5B', angleOffset: 2.2, mood: 'ivory' },
  { out: 'plants/calamondin-citrus', width: 900, height: 1125, kind: 'plant', modelType: 'citrus', accentHex: '#D88D2B', angleOffset: 0.3, mood: 'ivory' },
  { out: 'plants/mango-graft', width: 900, height: 1125, kind: 'plant', modelType: 'citrus', accentHex: '#E09D3B', angleOffset: 1.4, mood: 'ivory' },
  { out: 'plants/thai-guava', width: 900, height: 1125, kind: 'plant', modelType: 'citrus', accentHex: '#638A4E', angleOffset: 2.3, mood: 'ivory' },
  { out: 'plants/krishna-tulsi', width: 900, height: 1125, kind: 'plant', modelType: 'medicinal', accentHex: '#4E5D3E', angleOffset: 0.35, mood: 'ivory' },
  { out: 'plants/aloe-vera', width: 900, height: 1125, kind: 'plant', modelType: 'medicinal', accentHex: '#638C6D', angleOffset: 1.0, mood: 'ivory' },
  { out: 'plants/ashwagandha-rosemary', width: 900, height: 1125, kind: 'plant', modelType: 'medicinal', accentHex: '#4C7358', angleOffset: 2.1, mood: 'ivory' },
  { out: 'plants/ficus-bonsai', width: 900, height: 1125, kind: 'plant', modelType: 'bonsai', accentHex: '#254C36', angleOffset: -0.25, mood: 'forest' },
  { out: 'plants/juniper-bonsai', width: 900, height: 1125, kind: 'plant', modelType: 'bonsai', accentHex: '#2F5B42', angleOffset: 0.55, mood: 'forest' },
  { out: 'plants/jade-bonsai', width: 900, height: 1125, kind: 'plant', modelType: 'bonsai', accentHex: '#4F7A4D', angleOffset: 1.45, mood: 'ivory' },
  { out: 'plants/travertine-planter', width: 900, height: 1125, kind: 'plant', modelType: 'planter', accentHex: '#D8CEBA', angleOffset: 0.3, mood: 'ivory' },
  { out: 'plants/terracotta-urn', width: 900, height: 1125, kind: 'plant', modelType: 'planter', accentHex: '#B66F4B', angleOffset: -0.45, mood: 'ivory' },
  { out: 'plants/brass-care-kit', width: 900, height: 1125, kind: 'plant', modelType: 'planter', accentHex: '#C49E5B', angleOffset: 0.6, mood: 'forest' },

  // Architectural Landscaping & Before-After Transformation Renders (1440x900)
  {
    out: 'gallery/terrace-before',
    width: 1440,
    height: 900,
    kind: 'arch',
    archVariant: 'terrace-before',
    camPos: [5.6, 2.85, 6.1],
    lookAt: [-0.7, 1.05, -1.2],
  },
  {
    out: 'gallery/terrace-after',
    width: 1440,
    height: 900,
    kind: 'arch',
    archVariant: 'terrace-after',
    camPos: [5.6, 2.85, 6.1],
    lookAt: [-0.7, 1.05, -1.2],
  },
  {
    out: 'gallery/courtyard-before',
    width: 1440,
    height: 900,
    kind: 'arch',
    archVariant: 'courtyard-before',
    camPos: [5.2, 2.4, 5.8],
    lookAt: [-0.5, 1.0, -1.1],
  },
  {
    out: 'gallery/courtyard-after',
    width: 1440,
    height: 900,
    kind: 'arch',
    archVariant: 'courtyard-after',
    camPos: [5.2, 2.4, 5.8],
    lookAt: [-0.5, 1.0, -1.1],
  },
  {
    out: 'gallery/villa-estate',
    width: 1440,
    height: 900,
    kind: 'arch',
    archVariant: 'villa-estate',
    camPos: [-1.5, 2.1, 6.4],
    lookAt: [0.4, 1.2, -2.0],
  },
  {
    out: 'gallery/commercial-atrium',
    width: 1440,
    height: 900,
    kind: 'arch',
    archVariant: 'commercial-atrium',
    camPos: [4.2, 2.2, 5.2],
    lookAt: [-1.2, 1.3, -1.6],
  },
  // Service feature images
  {
    out: 'services/garden-landscaping',
    width: 1200,
    height: 800,
    kind: 'arch',
    archVariant: 'courtyard-after',
    camPos: [4.8, 2.1, 5.4],
    lookAt: [0.2, 0.9, -0.8],
  },
  {
    out: 'services/terrace-after',
    width: 1200,
    height: 800,
    kind: 'arch',
    archVariant: 'terrace-after',
    camPos: [5.2, 2.6, 5.6],
    lookAt: [-0.8, 1.1, -1.2],
  },
  {
    out: 'services/commercial-atrium',
    width: 1200,
    height: 800,
    kind: 'arch',
    archVariant: 'commercial-atrium',
    camPos: [3.8, 1.9, 4.9],
    lookAt: [-1.0, 1.2, -1.4],
  },
];

async function run() {
  const server = await createServer({
    root: ROOT_DIR,
    server: { host: '127.0.0.1', port: 4199, strictPort: false },
    logLevel: 'silent',
  });
  await server.listen();
  const resolvedUrl = server.resolvedUrls?.local?.[0] || 'http://127.0.0.1:4199/';
  const baseUrl = `${resolvedUrl.replace(/\/$/, '')}/scripts/studio-render.html`;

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

  try {
    const onlyFilter = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',') || null;
    const jobsToRun = onlyFilter
      ? RENDER_JOBS.filter((j) => onlyFilter.some((f) => j.out.includes(f)))
      : RENDER_JOBS;

    const page = await browser.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__STUDIO_READY__ === true, { timeout: 20000 });

    for (const job of jobsToRun) {
      await page.setViewportSize({ width: job.width, height: job.height });
      const dataUrl = await page.evaluate((payload) => window.renderStudioScene(payload), job);
      const base64 = dataUrl.split(',')[1];
      const pngBuffer = Buffer.from(base64, 'base64');

      const outBase = path.join(OUT_ROOT, job.out);
      await fs.mkdir(path.dirname(outBase), { recursive: true });

      // Generate optimized WebP and AVIF concurrently
      await Promise.all([
        sharp(pngBuffer).webp({ quality: 88, effort: 4 }).toFile(`${outBase}.webp`),
        sharp(pngBuffer).avif({ quality: 62, effort: 4 }).toFile(`${outBase}.avif`),
      ]);
      console.log(`Rendered: ${job.out}.webp & .avif`);
    }
  } finally {
    await browser.close();
    await server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
