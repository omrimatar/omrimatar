// מרנדר פרק: פותח את נגן הסצנות בדפדפן ללא ממשק, מצלם כל פריים ומעביר ל-ffmpeg.
// node tools/render.mjs <episode-id> [--draft] [--stills 1,5,9] [--from s] [--to s]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { serve, ROOT } from './serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const id = args[0];
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const draft = args.includes('--draft');
const stills = opt('--stills');
const bdir = path.join(ROOT, 'build', id);
const tl = JSON.parse(fs.readFileSync(path.join(bdir, 'timeline.json'), 'utf8'));

const fps = draft ? 15 : tl.fps;
const scale = draft ? 1 : 2; // 540x960 CSS × 2 = 1080x1920
const tFrom = Number(opt('--from') ?? 0);
const tTo = Math.min(Number(opt('--to') ?? tl.duration), tl.duration);

const server = await serve();
const port = server.address().port;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: scale });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('  [page]', m.text()); });
page.on('pageerror', (e) => { console.error('  [page error]', e.message); });
await page.goto(`http://127.0.0.1:${port}/engine/player.html?ep=${encodeURIComponent(id)}&render=1${draft ? '&draft=1' : ''}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });

async function frameAt(t) {
  await page.evaluate((tt) => window.renderAt(tt), t);
  return page.screenshot({ type: 'jpeg', quality: 93 });
}

if (stills) {
  const out = path.join(bdir, 'stills');
  fs.mkdirSync(out, { recursive: true });
  for (const s of stills.split(',').map(Number)) {
    await page.evaluate((tt) => window.renderAt(tt), s);
    await page.screenshot({ path: path.join(out, `t${s.toFixed(2)}.png`) });
    console.log('  still', s);
  }
} else {
  const outFile = path.join(bdir, 'video.mp4');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', draft ? 'veryfast' : 'medium', '-crf', draft ? '26' : '18',
    '-r', String(fps), outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.ceil((tTo - tFrom) * fps);
  const t0 = Date.now();
  for (let i = 0; i < total; i++) {
    const buf = await frameAt(tFrom + i / fps);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % fps === 0) {
      const el = (Date.now() - t0) / 1000;
      process.stdout.write(`\r  פריים ${i}/${total}  (${(i / Math.max(el, 0.01)).toFixed(1)} fps)   `);
    }
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  process.stdout.write('\n');
}

await browser.close();
server.close();
