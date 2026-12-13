import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
const context=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});await context.setOffline(true);
const page=await context.newPage(),checks=[],errors=[],network=[];
page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
const check=(name,ok,details={})=>{checks.push({name,ok:!!ok,...details});if(!ok)throw new Error(name);};
const state=()=>page.evaluate(()=>window.__lesson.state());
const capture=async name=>{await page.evaluate(()=>window.__lesson.hideUI());await page.waitForTimeout(350);await page.screenshot({path:`qa/${name}.png`});};
const waitModel=()=>page.waitForFunction(()=>window.__lesson.state().inspection?.progress===1,null,{timeout:20000});
const back=async()=>{await page.locator('#return-to-solutions').click();await page.waitForFunction(()=>window.__lesson.state().inspection===null,null,{timeout:15000});};
const signature=value=>JSON.stringify(value);
await mkdir('qa',{recursive:true});
try{
  await page.goto(pathToFileURL(path.resolve('Unterricht-starten.html')).href);await page.waitForFunction(()=>window.__lesson?.state().audio.ready,null,{timeout:60000});
  const initial=await state();check('Beide Ausgangsproben sind zunächst unbenannt',initial.vesselLabels.slice(0,2).every(p=>!p.visible));
  check('Very Low ist als unabhängige H₂O-Auswahl voreingestellt',initial.waterDensity==='very-low'&&initial.quality==='high'&&await page.locator('#water-density').inputValue()==='very-low');
  check('Die Kopie hat keinen Videoexport',await page.locator('[data-video-export],#video-export-dialog').count()===0);
  await page.locator('#start').click();await page.waitForTimeout(900);await page.evaluate(()=>window.__lesson.advance(12));
  check('Kein vorzeitiger Stopp vor dem Indikator',(await state()).playing&&(await state()).waitingAt===null);
  await page.evaluate(()=>{window.__lesson.pause();window.__lesson.seek(0);});await capture('01-zwei-loesungen');
  for(const [t,name] of [[16.95,'02-zwei-indikatortropfen'],[20,'03-farbschlieren'],[25,'04-farben-und-fragezeichen']]){await page.evaluate(t=>window.__lesson.seek(t),t);await capture(name);}
  await page.mouse.move(80,80);await page.locator('#play').click();await page.evaluate(()=>window.__lesson.advance(5));const held=await page.evaluate(()=>({state:window.__lesson.state(),png:window.__lesson.capture()}));
  check('Nach dem Indikator stoppt der Film bei Name / ?',held.state.waitingAt===27&&!held.state.playing&&!held.state.namesRevealed&&held.state.vesselLabels.slice(0,2).every(p=>p.visible&&p.label==='Name / ?'));
  await page.waitForTimeout(700);check('Fragezeichenpause hält Bild und Musik dauerhaft an',await page.evaluate(before=>window.__lesson.state().t===before.state.t&&!window.__lesson.state().audio.playing&&window.__lesson.capture()===before.png,held));
  await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press('Space');await page.keyboard.press('ArrowRight');
  check('Leertaste und Vorspulen umgehen das Aufdecken nicht',!(await state()).namesRevealed&&(await state()).t===27&&!(await state()).playing);
  check('Nur der Namensbutton erscheint an der ersten Pause',await page.locator('#reveal-names').isVisible()&&!await page.locator('#start-mixing').isVisible()&&!await page.locator('#probe-buttons').isVisible());
  await capture('05-stopp-namen-unbekannt');await page.locator('#reveal-names').click();const named=await state();
  check('Ein eigener Klick deckt beide Gefäßnamen auf',named.namesRevealed&&named.vesselLabels[0].label==='Salzsäure'&&named.vesselLabels[1].label==='Natronlauge');
  check('Namen aufdecken startet weder Film noch Musik',named.t===27&&named.waitingAt===27&&!named.playing&&!named.audio.playing);
  check('Beim Mischungsbutton erscheinen die beiden Ausgangsmodellbuttons',await page.locator('[data-sample]:visible').count()===2&&await page.locator('[data-sample="acid"]').isVisible()&&await page.locator('[data-sample="base"]').isVisible()&&!await page.locator('[data-sample="mixture"]').isVisible()&&await page.locator('#start-mixing').isVisible());
  check('Die Mischung bleibt vor ihrem Entstehen auch per Direktaufruf gesperrt',await page.evaluate(()=>window.__lesson.inspect('mixture')===false&&window.__lesson.state().inspection===null));
  await capture('06-namen-aufgedeckt');const beforeMix=await page.evaluate(()=>window.__lesson.capture());
  for(const sample of ['acid','base']){
    await page.locator(`[data-sample="${sample}"]`).click();await waitModel();const first=await state();await page.waitForTimeout(450);const after=await state();
    check(`${sample}: Modell ist schon vor dem Mischen einzeln und bewegt untersuchbar`,after.t===27&&after.waitingAt===27&&!after.playing&&after.inspection.playing&&after.inspection.motionTime>first.inspection.motionTime&&after.visibleModels[sample]&&Object.values(after.visibleModels).filter(Boolean).length===1);
    await capture(`06-${sample}-vor-dem-mischen`);await back();
    check(`${sample}: Rückfahrt erhält die Denkpause und den Mischungsbutton`,await page.evaluate(png=>window.__lesson.capture()===png,beforeMix)&&await page.locator('#start-mixing').isVisible()&&await page.locator('[data-sample]:visible').count()===2);
  }
  await page.locator('#start-mixing').click();
  check('Erst Lösungen mischen setzt die Animation fort',(await state()).playing&&(await state()).t>=27);
  await page.evaluate(()=>{window.__lesson.advance(7);window.__lesson.pause();});
  check('Während des Mischens bleiben die Teilchenbuttons verborgen',await page.locator('[data-sample]:visible').count()===0);await capture('09-mischen');
  await page.mouse.move(80,80);await page.locator('#play').click();await page.evaluate(()=>window.__lesson.advance(100));let s=await state();
  check('Die fertige Mischung stoppt vor jedem automatischen Modellwechsel',s.t===48&&s.waitingAt===48&&!s.playing&&s.inspection===null&&!s.mixtureRevealed);
  check('Erst nach dem Mischen erscheinen alle drei Modellbuttons',await page.locator('[data-sample]:visible').count()===3);
  check('Volumen der Mischung entspricht der Summe beider Portionen',Math.abs(s.volumes.mixture*.96**2-2*s.volumes.acid*.78**2)<1e-8);
  for(const [width,height] of [[1280,720],[1920,1080]]){
    await page.setViewportSize({width,height});await page.waitForTimeout(350);
    const buttons=await page.locator('[data-sample]').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};}));
    check(`Alle drei Modellbuttons sind in ${width}×${height} sichtbar und getrennt`,buttons.every(b=>b.x>=0&&b.y>height*.5&&b.x+b.width<=width&&b.y+b.height<height-100)&&buttons.toSorted((a,b)=>a.x-b.x).every((b,i,a)=>i===0||b.x>a[i-1].x+a[i-1].width),{buttons});
    await capture(`10-mischung-${width}`);
  }
  await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(350);
  const overview=await page.evaluate(()=>window.__lesson.capture());
  for(const [sample,index,filename] of [['acid',0,'07-modell-salzsaeure'],['base',1,'08-modell-natronlauge']]){
    await page.locator(`[data-sample="${sample}"]`).click();await waitModel();const before=await state(),png=await page.evaluate(()=>window.__lesson.capture());
    check(`${sample}: ausschließlich das gewählte Teilchenmodell sichtbar`,before.visibleModels[sample]&&Object.values(before.visibleModels).filter(Boolean).length===1);
    check(`${sample}: Teilchenbewegung startet ohne zusätzlichen Klick`,before.inspection.playing&&before.inspection.motionTime>0&&!before.playing);
    await page.waitForTimeout(650);s=await state();
    check(`${sample}: Ionen bewegen und drehen sich sichtbar`,s.inspection.motionTime>before.inspection.motionTime&&signature(s.ions[index])!==signature(before.ions[index])&&await page.evaluate(png=>window.__lesson.capture()!==png,png));
    check(`${sample}: auch H₂O-Moleküle ändern ihre Position und Orientierung`,signature(s.waterPositions[index])!==signature(before.waterPositions[index]));
    check(`${sample}: Very Low zeigt 24 H₂O-Moleküle und unverändert acht Ionen`,s.waters[index]===24&&s.ions[index].length===8);
    await capture(filename);await page.mouse.move(80,80);await page.locator('#play').click();const still=await page.evaluate(()=>window.__lesson.capture());await page.waitForTimeout(400);
    check(`${sample}: bewusste Pause hält die Teilchen bildgenau an`,!(await state()).inspection.playing&&await page.evaluate(png=>window.__lesson.capture()===png,still));
    if(sample==='acid'){
      const observed=[];
      for(const [density,count] of [['very-low',24],['low',64],['high',112],['ultra',176]]){
        await page.locator('#water-density').selectOption(density);s=await state();observed.push({density,count:s.waters[0],quality:s.quality,ions:s.ions[0].length});
        if(s.waters[0]!==count||s.quality!=='high'||s.ions[0].length!==8)throw new Error('Wasserstufe verändert falsche Eigenschaften');
      }
      check('Alle vier Wasserstufen verändern ausschließlich die H₂O-Anzahl',true,{observed});
      await page.locator('#water-density').selectOption('very-low');await page.locator('#quality').selectOption('low');
      check('Darstellungsqualität und H₂O-Anzahl sind unabhängig',(await state()).quality==='low'&&(await state()).waters[0]===24);
      await page.locator('#quality').selectOption('high');await page.locator('#play').click();await page.waitForTimeout(400);
      check('Pausierte Teilchenbewegung lässt sich fortsetzen',(await state()).inspection.playing);
    }
    await back();check(`${sample}: Rückfahrt stellt die ursprüngliche Übersicht wieder her`,await page.evaluate(png=>window.__lesson.capture()===png,overview));
  }
  await page.locator('[data-sample="mixture"]').click();await waitModel();s=await state();
  check('Mischungszoom zeigt zunächst ausschließlich ein ruhendes Fragezeichen',!s.mixtureRevealed&&!s.inspection.playing&&!Object.values(s.visibleModels).some(Boolean)&&await page.locator('#mixture-question').isVisible());
  await page.evaluate(()=>document.activeElement?.blur());await page.keyboard.press('Space');await page.waitForTimeout(400);
  check('Das Mischungsmodell wird nicht automatisch oder per Leertaste aufgedeckt',!(await state()).mixtureRevealed&&await page.locator('#reveal-model').isVisible());
  await capture('11-mischung-modellfrage');await page.locator('#reveal-model').click();const mixtureBefore=await state();
  check('Aufdecken startet automatisch nur das bewegte Mischungsmodell',mixtureBefore.mixtureRevealed&&mixtureBefore.visibleModels.mixture&&!mixtureBefore.visibleModels.acid&&!mixtureBefore.visibleModels.base&&mixtureBefore.inspection.playing&&!await page.locator('#mixture-question').isVisible());
  await page.waitForTimeout(650);s=await state();
  check('Mischung: Ionen und Wassermoleküle bewegen sich nach dem Aufdecken',signature(s.mixtureIons)!==signature(mixtureBefore.mixtureIons)&&signature(s.waterPositions[2])!==signature(mixtureBefore.waterPositions[2]));
  check('Very Low erhält das elektroneutrale Mischungsmodell mit 56 H₂O-Molekülen',s.mixtureWaters===56&&s.mixtureIons.length===8&&s.mixtureIons.filter(i=>i.kind==='Na⁺').length===4&&s.mixtureIons.filter(i=>i.kind==='Cl⁻').length===4);
  check('Natrium und Chlorid bleiben einatomige Ionen',s.mixtureIons.every(i=>i.atoms.length===1&&['Na','Cl'].includes(i.atoms[0])));
  await capture('12-modell-mischung');await page.mouse.move(80,80);await page.locator('#water-density').selectOption('low');
  check('Wasserstufe Low erhöht auch in der Mischung ausschließlich Wasser',(await state()).mixtureWaters===136&&(await state()).mixtureIons.length===8&&(await state()).inspection.playing);
  await page.locator('#water-density').selectOption('very-low');await page.keyboard.press('Escape');await page.waitForFunction(()=>window.__lesson.state().inspection===null,null,{timeout:15000});
  check('Esc kehrt zur unveränderten Mischung zurück',(await state()).t===48&&(await state()).waitingAt===48);
  await page.mouse.move(80,80);await page.locator('#restart').click();await page.evaluate(()=>window.__lesson.pause());s=await state();
  check('Neustart verdeckt beide Aufdeckungen und alle Modellbuttons',s.t<1&&!s.namesRevealed&&!s.mixtureRevealed&&s.inspection===null&&await page.locator('[data-sample]:visible').count()===0);
  await page.evaluate(()=>window.__lesson.seek(27));await page.locator('#reveal-names').focus();await page.keyboard.press('Enter');s=await state();
  check('Namen aufdecken per Tastatur zeigt beide Ausgangsmodellbuttons',s.namesRevealed&&s.waitingAt===27&&!s.playing&&await page.locator('[data-sample]:visible').count()===2&&!await page.locator('[data-sample="mixture"]').isVisible());
  const originals=JSON.parse(await readFile('qa/original-checksums.json','utf8'));
  for(const file of originals){if(createHash('sha256').update(await readFile(file.Path)).digest('hex').toUpperCase()!==file.Hash)throw new Error('Original verändert: '+file.Path);}
  check('Originaldateien und vorhandenes Video sind unverändert',true,{files:originals.length});
  check('Keine externen Netzwerkanfragen',network.length===0,{network});check('Keine Browser- oder Shaderfehler',errors.length===0,{errors});
  await writeFile('qa/lesson-report.json',JSON.stringify({date:new Date().toISOString(),checks,errors,network,allPassed:true},null,2));console.log(JSON.stringify({checks:checks.length,allPassed:true},null,2));
}catch(error){await page.screenshot({path:'qa/failure.png'}).catch(()=>{});await writeFile('qa/lesson-report.json',JSON.stringify({date:new Date().toISOString(),checks,errors,network,failure:String(error)},null,2));throw error;}
finally{await browser.close();}
