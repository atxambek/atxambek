// Review helper: bundle once, render many half-size stills.
// Usage: node scripts/review_stills.mjs <outDir> <compositionId>:<frame>[,<frame>...] ...
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [outDir, ...specs] = process.argv.slice(2);
if (!outDir || specs.length === 0) {
  console.error('usage: node scripts/review_stills.mjs <outDir> <id>:<f1,f2,...> ...');
  process.exit(1);
}
fs.mkdirSync(outDir, {recursive: true});
const browserExecutable = process.env.REMOTION_CHROME === 'download' ? null : '/opt/pw-browsers/chromium_headless_shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable});
for (const spec of specs) {
  const [id, frames] = spec.split(':');
  const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser, browserExecutable});
  for (const fr of frames.split(',')) {
    const output = path.join(outDir, `${id}_${String(fr).padStart(4, '0')}.png`);
    await renderStill({serveUrl, composition, frame: Number(fr), output, scale: 0.5, puppeteerInstance: browser, overwrite: true, browserExecutable});
    console.log(output);
  }
}
await browser.close({silent: true});
