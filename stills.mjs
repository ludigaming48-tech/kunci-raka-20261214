import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import fs from 'fs'; import path from 'path';
const comp = process.argv[2] || 'Preview';
const items = process.argv[3].split(',').map(s => { const [n,f]=s.split(':'); return [n, +f]; });
const dir = process.argv[4] || 'out'; fs.mkdirSync(dir,{recursive:true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {chromiumOptions:{gl:'swangle'}});
const composition = await selectComposition({serveUrl, id: comp, puppeteerInstance: browser});
for (const [name, frame] of items) {
  const t0=Date.now();
  await renderStill({composition, serveUrl, output: path.join(dir, name+'.png'), frame,
    puppeteerInstance: browser, timeoutInMilliseconds: 300000});
  console.log(name, frame, ((Date.now()-t0)/1000).toFixed(1)+'s');
}
await browser.close({silent:true});
