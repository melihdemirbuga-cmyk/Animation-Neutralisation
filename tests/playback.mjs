import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
const context=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});await context.setOffline(true);
const page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.goto(pathToFileURL(path.resolve('Unterricht-starten.html')).href);await page.waitForFunction(()=>window.__film,null,{timeout:60000});
const gpu=await page.evaluate(()=>{const gl=document.getElementById('film').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);});
await page.waitForFunction(()=>window.__film.state().audio.ready);
await page.evaluate(()=>{window.__film.mode('continuous');window.__film.quality('low');});await page.locator('#start').click();await page.evaluate(()=>window.__film.hideUI());
const start=Date.now(),samples=[];
for(let i=0;i<4;i++){
  await page.waitForTimeout(26000);const state=await page.evaluate(()=>window.__film.state());samples.push({wallSeconds:(Date.now()-start)/1000,filmTime:state.t,renderedFrames:state.renderedFrames,scale:state.resolutionScale});
  console.log(JSON.stringify(samples.at(-1)));
}
const end=await page.evaluate(()=>window.__film.state());await page.waitForTimeout(500);const later=await page.evaluate(()=>window.__film.state());
const report={date:new Date().toISOString(),viewport:'1280×720',quality:'Low',gpu,samples,errors,completed:end.t===100&&!end.playing,frozen:end.renderedFrames===later.renderedFrames,audioStopped:!end.audio.playing,audioReady:end.audio.ready};
await page.screenshot({path:'qa/playback-final-720.png'});await writeFile('qa/playback.json',JSON.stringify(report,null,2));await browser.close();
console.log(JSON.stringify(report,null,2));if(!report.completed||!report.frozen||errors.length)process.exitCode=1;
