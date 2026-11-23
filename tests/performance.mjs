import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1920,height:1080}});await page.goto(pathToFileURL(path.resolve('Unterricht-starten.html')).href);await page.waitForFunction(()=>window.__film);
const samples=[];
await page.evaluate(()=>window.__film.mode('continuous'));
for(const quality of ['high','low'])for(const t of [34,60,72]){
  await page.evaluate(({quality,t})=>{window.__film.pause();window.__film.quality(quality);window.__film.seek(t);window.__film.play();window.__film.hideUI();},{quality,t});
  const before=await page.evaluate(()=>window.__film.state());const wall=Date.now();await page.waitForTimeout(4000);const after=await page.evaluate(()=>{window.__film.pause();return window.__film.state();});
  samples.push({quality,start:t,viewport:'1920×1080',fps:(after.renderedFrames-before.renderedFrames)/((Date.now()-wall)/1000),scale:after.resolutionScale});console.log(JSON.stringify(samples.at(-1)));
}
await writeFile('qa/performance.json',JSON.stringify({date:new Date().toISOString(),samples},null,2));await browser.close();
