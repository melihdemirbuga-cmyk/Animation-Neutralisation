import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const folder=process.argv[2]||'qa/revision';
await mkdir(folder,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.goto(pathToFileURL(path.resolve('Unterricht-starten.html')).href);await page.waitForFunction(()=>window.__film,null,{timeout:60000});
await page.evaluate(()=>{document.getElementById('welcome').style.display='none';});
for(const t of [5,17.7,20,25,35.5,43,53,60.5,64,74,90,94,100]){
  await page.evaluate(t=>{window.__film.pause();window.__film.seek(t);window.__film.hideUI();},t);await page.waitForTimeout(200);
  await page.screenshot({path:path.join(folder,`${String(t).replace('.','-')}.png`)});
}
await writeFile(path.join(folder,'errors.json'),JSON.stringify(errors,null,2));console.log(JSON.stringify({folder,errors}));await browser.close();
