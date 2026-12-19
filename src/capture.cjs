#!/usr/bin/env node
// usage: node capture.cjs <startFrame> <endFrame> <durSec>
const puppeteer = require('puppeteer-core');
const fs = require('fs'); const path = require('path');
const FPS = 24, W = 720, H = 1280;
const START = parseInt(process.argv[2] || '0', 10);
const END = parseInt(process.argv[3] || '240', 10);
const OUT = path.join(__dirname, '..', 'frames');
fs.mkdirSync(OUT, { recursive: true });
function chromePath() {
  const cands = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium', '/usr/bin/chromium-browser',
    process.env.HOME + '/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'];
  for (const c of cands) if (c && fs.existsSync(c)) return c;
  throw new Error('chrome not found');
}
(async () => {
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: true,
    args: ['--no-sandbox','--allow-file-access-from-files','--use-angle=swiftshader',
      '--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage',
      '--force-device-scale-factor=1'] });
  const page = await browser.newPage();
  page.on('console', m => console.log('[page]', m.type(), m.text()));
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'film.html'), { waitUntil: 'load' });
  await page.waitForFunction('window.__ready', { timeout: 20000 });
  const t0 = Date.now();
  for (let i = START; i < END; i++) {
    await page.evaluate((tt) => window.__renderAt(tt), i / FPS);
    await page.screenshot({ path: path.join(OUT, 'f_' + String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 88 });
    if ((i + 1) % 240 === 0) console.log(`shard ${START}-${END}: ${i + 1 - START}/${END - START} ${((Date.now()-t0)/1000).toFixed(1)}s`);
  }
  console.log(`shard ${START}-${END} DONE ${END-START} frames in ${((Date.now()-t0)/1000).toFixed(1)}s`);
  await browser.close();
})().catch(e => { console.error('CAPTURE FAIL', e); process.exit(1); });
