// Captures docs screenshots from a shot list, on mock data, through the adapty-demo-videos recorder.
//
//   node .claude/skills/mock-screenshots/scripts/shoot.mjs <shot-list.mjs> [--only a.webp,b.webp] [--out dir] [--network]
//
// Writes WebP files to src/assets/shared/img/ unless --out is set. Run it from the docs repo root.
// --network prints each API response, to find the one that feeds a screen.
// The shot-list format is in the skill's SKILL.md.
import { execFileSync } from 'child_process';
import { existsSync, mkdirSync } from 'fs';
import { dirname, resolve } from 'path';
import { pathToFileURL } from 'url';

import sharp from 'sharp';

const args = process.argv.slice(2);
const opt = key => {
  const i = args.indexOf(`--${key}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const listPath = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!listPath) {
  console.error('Usage: node shoot.mjs <shot-list.mjs> [--only a.webp,b.webp] [--out dir] [--network]');
  process.exit(1);
}

// Next to the main checkout, so that a run from a git worktree finds the same clone.
const mainCheckout = () => {
  try {
    const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' });
    return dirname(common.trim());
  } catch {
    return process.cwd();
  }
};
const videos = resolve(process.env.DEMO_VIDEOS_REPO ?? resolve(mainCheckout(), '../adapty-demo-videos'));
const targetModule = resolve(videos, 'recorder/target.mjs');
if (!existsSync(targetModule)) {
  console.error(`Can't find the recorder at ${videos}. Set DEMO_VIDEOS_REPO to your adapty-demo-videos clone.`);
  process.exit(1);
}

const { default: list } = await import(pathToFileURL(resolve(listPath)).href);
const { openTarget } = await import(pathToFileURL(targetModule).href);

const outDir = resolve(opt('out') ?? 'src/assets/shared/img');
const only = opt('only')?.split(',');
const shots = list.shots.filter(s => !only || only.includes(s.file));
if (!shots.length) {
  console.error(`No shots to take. Files in the list: ${list.shots.map(s => s.file).join(', ')}`);
  process.exit(1);
}

const DPR = 2;
const BOX_COLOR = '#6720ff';
const BOX_STROKE = 3.5; // CSS px: 7 px in the saved image
const BOX_RADIUS = 7; // CSS px

const target = list.target ?? 'dashboard';
const viewport = list.viewport ?? { width: 1440, height: 900 };
const session = await openTarget({
  target,
  // The dashboard target shoots the mock server you run. The others check out a branch: the local clone can
  // be stale or mid-work, so they default to what is shipped.
  branch: list.branch ?? (target === 'dashboard' ? undefined : 'master'),
  featureFlags: list.featureFlags,
  flags: list.flags,
  mockScenario: list.mockScenario,
  storage: list.storage,
  flow: list.flow,
  headless: true,
  dpr: DPR,
  viewport,
});
const { page } = session;

if (args.includes('--network')) {
  page.on('response', r => {
    if (['fetch', 'xhr'].includes(r.request().resourceType())) console.log(`  ${r.status()} ${r.request().method()} ${r.url()}`);
  });
}

// A clip or box is a CSS selector, a rectangle in CSS pixels, or an array of either: the smallest rectangle
// that holds them all. `pad` grows a selector's box on every side.
const rectOf = async (target, pad = 0) => {
  if (!target) return null;
  if (Array.isArray(target)) {
    const rects = await Promise.all(target.map(t => rectOf(t, pad)));
    const x = Math.min(...rects.map(r => r.x));
    const y = Math.min(...rects.map(r => r.y));
    return {
      x,
      y,
      width: Math.max(...rects.map(r => r.x + r.width)) - x,
      height: Math.max(...rects.map(r => r.y + r.height)) - y,
    };
  }
  if (typeof target !== 'string') return target;
  const rect = await page.locator(target).first().boundingBox({ timeout: 8000 });
  if (!rect) throw new Error(`Not visible: ${target}`);
  return { x: rect.x - pad, y: rect.y - pad, width: rect.width + 2 * pad, height: rect.height + 2 * pad };
};

// Drawn on the image, because the dashboard's CSP rules out an overlay in the page. Where the outline would
// touch the image edge, the image grows by a margin in its own background color: never crop to the outline.
const drawBox = async (png, box) => {
  const img = sharp(png);
  const { width, height } = await img.metadata();
  const s = BOX_STROKE * DPR;
  const x0 = box.x * DPR;
  const y0 = box.y * DPR;
  const x1 = x0 + box.width * DPR;
  const y1 = y0 + box.height * DPR;
  const pad = {
    left: Math.max(0, Math.ceil(s - x0) + 2),
    top: Math.max(0, Math.ceil(s - y0) + 2),
    right: Math.max(0, Math.ceil(x1 + s - width) + 2),
    bottom: Math.max(0, Math.ceil(y1 + s - height) + 2),
  };
  const [r, g, b] = await sharp(png).extract({ left: Math.min(width - 1, 2), top: Math.min(height - 1, 2), width: 1, height: 1 }).raw().toBuffer();
  const base = await img.extend({ ...pad, background: { r, g, b } }).png().toBuffer();
  const W = width + pad.left + pad.right;
  const H = height + pad.top + pad.bottom;
  // The stroke runs inside the box, as a centered SVG stroke inset by half its width.
  const rect = `<rect x="${x0 + pad.left + s / 2}" y="${y0 + pad.top + s / 2}" width="${x1 - x0 - s}" height="${y1 - y0 - s}" rx="${BOX_RADIUS * DPR}" fill="none" stroke="${BOX_COLOR}" stroke-width="${s}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${rect}</svg>`;
  return sharp(base).composite([{ input: Buffer.from(svg) }]);
};

// Client-side navigation keeps the mock's in-memory writes, such as a created app or saved settings.
const clientGo = async route => {
  const go = path =>
    page.evaluate(p => {
      history.pushState({}, '', p);
      dispatchEvent(new PopStateEvent('popstate'));
    }, path);
  // Leave the page first, so a shot on the same route starts fresh; discard what the last shot typed.
  for (const path of ['/apps', route]) {
    await go(path);
    await page.waitForTimeout(300);
    const leave = page.getByRole('button', { name: 'Leave without saving' });
    if (await leave.count()) {
      await leave.click();
      await page.waitForTimeout(300);
      await go(path);
    }
    await page.waitForLoadState('networkidle').catch(() => {});
  }
};

let failed = false;
try {
  // setup may return values for the routes: { app: 'abc' } fills `/apps/{app}/settings`.
  const vars = (await list.setup?.(page)) || {};
  const fill = route => route.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
  for (const shot of shots) {
    try {
      await page.setViewportSize(shot.viewport ?? viewport);
      if (shot.route) {
        if (list.client) await clientGo(fill(shot.route));
        else await page.goto(fill(shot.route));
      }
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(600);
      await session.tidy?.(page);
      await shot.prepare?.(page, vars);

      // The dashboard's CSP blocks inline styles, so taking the element out is the only way to hide it.
      for (const selector of shot.remove ?? []) {
        const removed = await page.locator(selector).evaluateAll(els => els.map(e => e.remove()).length);
        if (!removed) console.warn(`  ${shot.file}: remove matched nothing: ${selector}`);
      }
      await page.waitForTimeout(shot.settle ?? 800);

      const vp = page.viewportSize();
      let clip = await rectOf(shot.clip, shot.pad ?? 0);
      if (clip) {
        const x = Math.max(0, clip.x);
        const y = Math.max(0, clip.y);
        clip = { x, y, width: Math.min(clip.width, vp.width - x), height: Math.min(clip.height, vp.height - y) };
      }
      // hold: keep focus and the pointer where prepare left them, for a menu that closes without them.
      if (!shot.hold) {
        await page.evaluate(() => {
          document.activeElement?.blur?.();
          getSelection().removeAllRanges();
        });
        await page.mouse.move(0, 0);
      }
      await page.waitForTimeout(250);

      const frame = clip ?? { x: 0, y: 0, width: vp.width, height: vp.height };
      const box = await rectOf(shot.box, shot.boxPad ?? 8);
      if (box) {
        const out = box.x < frame.x - 8 || box.y < frame.y - 8 || box.x + box.width > frame.x + frame.width + 8 || box.y + box.height > frame.y + frame.height + 8;
        if (out) throw new Error(`box falls outside the frame: scroll it into view in prepare, or use a taller viewport`);
      }

      const png = await page.screenshot({ clip: clip ?? undefined });
      const file = resolve(outDir, shot.file);
      mkdirSync(dirname(file), { recursive: true });
      const image = box ? await drawBox(png, { ...box, x: box.x - frame.x, y: box.y - frame.y }) : sharp(png);
      const { width, height, size } = await image.webp({ quality: 90 }).toFile(file);
      console.log(`${file} ${width}x${height} ${Math.round(size / 1024)} KB`);
    } catch (err) {
      failed = true;
      console.error(`${shot.file} failed: ${err.message.split('\n')[0]}`);
      await page.screenshot({ path: resolve(outDir, `${shot.file}.failed.png`) }).catch(() => {});
    }
  }
} finally {
  await session.close();
}
process.exit(failed ? 1 : 0);
