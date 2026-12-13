import type {AnimationEngine,Sample} from '../core/AnimationEngine';
import {Vector3} from 'three';
import {smooth} from '../core/Timeline';
import {visual,type Quality,type WaterDensity} from '../config/VisualConfig';

const get=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const format=(t:number)=>`00:${String(Math.floor(t)).padStart(2,'0')}`;
const names:Record<Sample,string>={acid:'Salzsäure',base:'Natronlauge',mixture:'Mischung'};
export class LessonControls {
  started=false;hidden=true;lastInput=performance.now();projected=new Vector3();
  controls=get('controls');welcome=get('welcome');seek=get<HTMLInputElement>('seek');notes=get<HTMLDialogElement>('notes');
  constructor(public engine:AnimationEngine){
    get('start').onclick=()=>this.start();get('play').onclick=()=>this.toggle();get('restart').onclick=()=>this.restart();
    get('reveal-names').onclick=()=>this.revealNames();get('start-mixing').onclick=()=>this.mix();
    get('reveal-model').onclick=()=>engine.revealMixture();get('return-to-solutions').onclick=()=>engine.returnToSolutions();
    document.querySelectorAll<HTMLButtonElement>('[data-sample]').forEach(button=>button.onclick=()=>{engine.inspect(button.dataset.sample as Sample);this.activity();});
    get('fullscreen').onclick=()=>void this.fullscreen();get('hide-ui').onclick=()=>this.setHidden(true);
    get('mute').onclick=()=>{engine.music.setMuted(!engine.music.muted);get('mute').setAttribute('aria-pressed',String(engine.music.muted));get('mute').textContent=engine.music.muted?'♪̸':'♪';get('mute').setAttribute('aria-label',engine.music.muted?'Musik einschalten':'Musik stummschalten');};
    get<HTMLInputElement>('volume').value=String(engine.music.volume);get<HTMLInputElement>('volume').oninput=e=>engine.music.setVolume(Number((e.target as HTMLInputElement).value));
    get<HTMLSelectElement>('speed').onchange=e=>engine.timeline.speed=Number((e.target as HTMLSelectElement).value);
    get<HTMLSelectElement>('quality').onchange=e=>engine.quality((e.target as HTMLSelectElement).value as Quality);
    get<HTMLSelectElement>('water-density').value=engine.model.waterDensity;
    get<HTMLSelectElement>('water-density').onchange=e=>engine.waterDensity((e.target as HTMLSelectElement).value as WaterDensity);
    this.seek.oninput=()=>{engine.seek(Number(this.seek.value));this.activity();};
    get('info').onclick=get('info-open').onclick=()=>this.openNotes();get('notes-close').onclick=()=>this.notes.close();
    document.addEventListener('keydown',e=>this.key(e));document.addEventListener('pointermove',()=>this.activity(),{passive:true});
    engine.onFrame=()=>this.update();this.setHidden(true);
    setInterval(()=>{if(this.started&&engine.timeline.playing&&!this.controls.matches(':hover')&&!this.notes.open&&performance.now()-this.lastInput>visual.autoHideMilliseconds)this.setHidden(true);},250);
  }
  dismiss(){this.started=true;this.welcome.classList.add('dismissed');this.setHidden(false);}
  start(){this.dismiss();if(this.engine.timeline.waitingAt===null){void this.engine.music.unlock();this.engine.timeline.playing=true;this.engine.last=0;}this.engine.dirty=true;this.engine.draw();}
  revealNames(){if(this.engine.timeline.revealNames()){this.engine.draw();get('start-mixing').focus({preventScroll:true});this.activity();}}
  mix(){if(this.engine.timeline.continueScene()){void this.engine.music.unlock();this.engine.last=0;this.engine.dirty=true;this.engine.draw();this.activity();}}
  toggle(){
    if(!this.started){this.start();return;}
    const inspection=this.engine.inspection;
    if(inspection){if(inspection.progress===1&&inspection.direction===1&&(inspection.sample!=='mixture'||this.engine.mixtureRevealed)){inspection.playing=!inspection.playing;this.engine.last=0;this.engine.dirty=true;this.engine.draw();}return;}
    this.engine.timeline.toggle();if(this.engine.timeline.playing)void this.engine.music.unlock();else this.engine.music.stop();this.engine.last=0;this.engine.draw();this.activity();
  }
  restart(){this.dismiss();void this.engine.music.unlock();this.engine.restart();this.activity();}
  activity(){this.lastInput=performance.now();if(this.started&&!this.notes.open)this.setHidden(false);}
  setHidden(hidden:boolean){this.hidden=hidden;this.controls.classList.toggle('hidden',hidden);document.body.classList.toggle('cinema',hidden&&this.started&&this.engine.timeline.playing&&!this.engine.inspection);}
  openNotes(){this.engine.timeline.playing=false;if(this.engine.inspection)this.engine.inspection.playing=false;this.engine.music.stop();this.notes.showModal();this.update();}
  async fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await get('app').requestFullscreen();}catch{this.activity();}}
  key(e:KeyboardEvent){
    if(this.notes.open||e.ctrlKey||e.metaKey||e.altKey)return;
    const target=e.target as HTMLElement;if(['INPUT','SELECT','TEXTAREA'].includes(target.tagName)||target.isContentEditable)return;
    const key=e.key.toLowerCase();if(key===' '&&target.closest('button,a'))return;
    if(key===' '){e.preventDefault();this.toggle();}else if(key==='r')this.restart();else if(key==='f')void this.fullscreen();else if(key==='m')get('mute').click();else if(key==='h')this.setHidden(!this.hidden);
    else if(key==='escape'&&this.engine.inspection){e.preventDefault();this.engine.returnToSolutions();}
    else if((key==='arrowleft'||key==='arrowright')&&!this.engine.inspection){e.preventDefault();this.dismiss();this.engine.seek(this.engine.timeline.time+(key==='arrowright'?5:-5));this.activity();}
  }
  update(){
    const clock=this.engine.timeline,t=clock.time,inspection=this.engine.inspection;
    this.seek.value=String(t);this.seek.style.setProperty('--progress',`${t/48*100}%`);get('time').textContent=`${format(t)} / 00:48`;this.seek.disabled=!!inspection;
    get<HTMLSelectElement>('speed').disabled=!!inspection;
    const moving=inspection?inspection.playing:clock.playing;
    const play=get<HTMLButtonElement>('play');play.textContent=moving?'Ⅱ':'▶';play.setAttribute('aria-label',inspection?(moving?'Teilchenbewegung pausieren':'Teilchenbewegung starten'):(moving?'Pausieren':'Wiedergabe fortsetzen'));
    play.disabled=!!inspection&&(inspection.progress!==1||inspection.direction!==1||inspection.sample==='mixture'&&!this.engine.mixtureRevealed)||!inspection&&clock.waitingAt!==null&&(clock.waitingAt===48||!clock.namesRevealed);
    get('current-stage').textContent=inspection?`Teilchenansicht · ${names[inspection.sample]}`:clock.waitingAt===27?(clock.namesRevealed?'Namen aufgedeckt':'Lösungen erkennen'):clock.waitingAt===48?'Die Mischung':t<12?'Zwei Lösungen':t<27?'Universalindikator':'Lösungen mischen';
    const namePause=this.started&&clock.waitingAt===27&&!inspection;
    get('lesson-actions').hidden=!namePause;get('reveal-names').hidden=!namePause||clock.namesRevealed;get('start-mixing').hidden=!namePause||!clock.namesRevealed;
    const probes=this.started&&clock.namesRevealed&&(clock.waitingAt===27||clock.waitingAt===48)&&!inspection;
    get('probe-buttons').hidden=!probes;
    if(probes){for(const button of document.querySelectorAll<HTMLButtonElement>('[data-sample]')){
      const sample=button.dataset.sample as Sample;button.hidden=sample==='mixture'&&t<48;if(button.hidden)continue;
      const cup=sample==='acid'?this.engine.lab.acid:sample==='base'?this.engine.lab.base:this.engine.lab.mixture;
      this.projected.set(cup.position.x,-.49,cup.position.z+.4).project(this.engine.camera.camera);
      button.style.left=`${(this.projected.x*.5+.5)*100}%`;button.style.top=`${(.5-this.projected.y*.5)*100}%`;
    }}
    get('inspection-overlay').hidden=!inspection;
    if(inspection){
      const opacity=smooth(.56,.94,inspection.progress);get('inspection-heading').style.opacity=String(opacity);get('inspection-name').textContent=names[inspection.sample];
      const question=inspection.sample==='mixture'&&!this.engine.mixtureRevealed;get('mixture-question').hidden=!question;get('mixture-question').style.opacity=String(opacity);
      get<HTMLButtonElement>('reveal-model').disabled=inspection.progress!==1||inspection.direction!==1;
      get('return-to-solutions').textContent=inspection.direction===-1?'Zurück zu den Lösungen …':'← Zurück zu den Lösungen';get<HTMLButtonElement>('return-to-solutions').disabled=inspection.direction===-1;
    }
  }
}
