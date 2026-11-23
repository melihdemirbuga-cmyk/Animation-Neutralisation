import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});await context.setOffline(true);
const page=await context.newPage(),errors=[],network=[],checks=[];
page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
const check=(name,ok)=>{checks.push({name,ok:!!ok});if(!ok)throw new Error(name);};await mkdir('qa',{recursive:true});
await page.goto(pathToFileURL(path.resolve('Unterricht-starten.html')).href);await page.waitForFunction(()=>window.__film?.state().audio.ready,null,{timeout:60000});
check('Szenenstopps sind standardmäßig eingeschaltet',await page.evaluate(()=>window.__film.state().mode==='guided'));
await page.locator('#start').click();await page.evaluate(()=>window.__film.seek(11.8));await page.waitForFunction(()=>window.__film.state().waitingAt===12,null,{timeout:10000});
const boundaries=[12,27,48,65,85,100];
for(let i=0;i<6;i++){
  if(i>0)await page.evaluate(()=>window.__film.advance(1000));
  const stopped=await page.evaluate(()=>window.__film.state());
  check(`Szene ${i+1}: Ende, Musik und Bild halten korrekt an`,stopped.t===boundaries[i]&&!stopped.playing&&!stopped.audio.playing&&stopped.waitingScene===i);
  check(`Szene ${i+1}: genau eine konkrete Aktion`,await page.locator('#scene-action-buttons button:visible').count()===1);
  await page.waitForTimeout(200);const later=await page.evaluate(()=>window.__film.state());check(`Szene ${i+1}: kein automatisches Weiterlaufen`,later.t===stopped.t&&later.renderedFrames===stopped.renderedFrames);
  if(i===1||i===2||i===5)await page.screenshot({path:`qa/interaktion-szene-${i+1}.png`});
  if(i<5){if(i===1)await page.keyboard.press('Space');else await page.locator('#scene-action-buttons button').click();const next=await page.evaluate(()=>window.__film.state());check(`Szene ${i+1}: eine Bedienhandlung startet nur die nächste Szene`,next.playing&&next.waitingAt===null&&next.scene===i+1);}
}
await page.locator('#scene-action-buttons button').click();check('Letzte Aktion startet wieder bei Szene 1',await page.evaluate(()=>{const s=window.__film.state();return s.playing&&s.scene===0&&s.t<2;}));
await page.evaluate(()=>{window.__film.pause();window.__film.seek(10);});await page.locator('#mode').selectOption('continuous',{force:true});
await page.evaluate(()=>{window.__film.play();window.__film.advance(5);window.__film.pause();});check('Am Stück überspringt die automatische Szenenpause',await page.evaluate(()=>{const s=window.__film.state();return s.t===15&&s.waitingAt===null;}));
const indicator=await page.evaluate(()=>window.__film.chemistry);check('Universalindikator ist fachlich bezeichnet',indicator.labels.indicator==='Universalindikator');
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));const base=rgb(indicator.indicator.base),neutral=rgb(indicator.indicator.neutral);
check('Natronlauge blauviolett, Mischung grün konfiguriert',base[2]>base[1]&&base[2]>base[0]&&neutral[1]>neutral[0]&&neutral[1]>neutral[2]);
await page.evaluate(()=>{window.__film.mode('guided');window.__film.seek(26.9);window.__film.play();window.__film.advance(1);});await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(250);await page.screenshot({path:'qa/interaktion-720.png'});
check('Weiter-Button in 720p sichtbar',await page.locator('#scene-action-buttons button').isVisible());check('Keine externen Netzwerkanfragen',network.length===0);check('Keine Browser- oder Shaderfehler',errors.length===0);
await writeFile('qa/interaction-report.json',JSON.stringify({date:new Date().toISOString(),checks,errors,network},null,2));console.log(JSON.stringify({checks:checks.length,allPassed:true,errors,network}));await browser.close();
