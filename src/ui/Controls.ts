import type {AnimationEngine} from '../core/AnimationEngine';
import {timelineConfig} from '../config/TimelineConfig';
import {visual,type Quality} from '../config/VisualConfig';
import {sceneAt,smooth,filmState,canonicalTime} from '../core/Timeline';
import {Vector3} from 'three';
import {interactionConfig,type PlaybackMode,type SceneAction} from '../config/InteractionConfig';
const get=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const clock=(seconds:number)=>`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
export class Controls {
  welcome=get('welcome');controls=get('controls');menu=get('scene-menu');notes=get<HTMLDialogElement>('notes');seek=get<HTMLInputElement>('seek');time=get<HTMLOutputElement>('time');play=get<HTMLButtonElement>('play');labels=get('model-labels');connections=get('connections');
  started=false;hidden=false;lastInput=performance.now();hideTimer:number|undefined;
  projected=new Vector3();
  gate=get('scene-actions');gateButtons=get('scene-action-buttons');lastGateScene=-1;
  constructor(public engine:AnimationEngine){
    this.seek.max=String(timelineConfig.duration);
    get<HTMLSelectElement>('mode').value=engine.timeline.mode;
    get<HTMLSelectElement>('mode').onchange=event=>{engine.timeline.setMode((event.target as HTMLSelectElement).value as PlaybackMode);engine.music.stop();engine.dirty=true;engine.draw();this.activity();};
    get('start').onclick=()=>this.start();this.play.onclick=()=>this.toggle();get('restart').onclick=()=>this.restart();
    get('fullscreen').onclick=()=>this.fullscreen();get('hide-ui').onclick=()=>this.setHidden(true);
    get('mute').onclick=()=>{engine.music.setMuted(!engine.music.muted);get('mute').setAttribute('aria-pressed',String(engine.music.muted));get('mute').textContent=engine.music.muted?'♪̸':'♪';get('mute').setAttribute('aria-label',engine.music.muted?'Musik einschalten':'Musik stummschalten');};
    get<HTMLInputElement>('volume').value=String(engine.music.volume);
    get<HTMLInputElement>('volume').oninput=event=>engine.music.setVolume(Number((event.target as HTMLInputElement).value));
    get('preview-scenes').onclick=()=>{this.dismiss();this.showMenu(true);};
    get('scenes-toggle').onclick=()=>this.showMenu(this.menu.hidden);
    get('info').onclick=get('info-open').onclick=()=>this.openNotes();get('notes-close').onclick=()=>this.notes.close();
    this.notes.addEventListener('click',event=>{if(event.target===this.notes){const r=this.notes.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)this.notes.close();}});
    get<HTMLSelectElement>('speed').onchange=event=>{engine.timeline.speed=Number((event.target as HTMLSelectElement).value);};
    get<HTMLSelectElement>('quality').onchange=event=>engine.quality((event.target as HTMLSelectElement).value as Quality);
    this.seek.oninput=()=>{engine.seek(Number(this.seek.value));this.activity();};
    timelineConfig.scenes.forEach((scene,i)=>{const button=document.createElement('button');button.innerHTML=`<span class="scene-index">0${i+1}</span><span>${scene.title}</span><small>${clock(scene.start)}</small>`;button.onclick=()=>{this.dismiss();engine.seek(scene.start);this.showMenu(false);this.activity();};button.dataset.scene=String(i);this.menu.append(button);});
    document.addEventListener('keydown',e=>this.key(e));document.addEventListener('pointermove',()=>this.activity(),{passive:true});document.addEventListener('pointerdown',event=>{if(event.target===get('film')&&this.started){this.showMenu(false);this.activity();}});
    this.controls.addEventListener('pointerenter',()=>{this.lastInput=performance.now();});
    engine.onFrame=(t,p)=>this.update(t,p);this.setHidden(true);
    setInterval(()=>{if(this.started&&engine.timeline.playing&&!this.controls.matches(':hover')&&this.menu.hidden&&!this.notes.open&&performance.now()-this.lastInput>visual.autoHideMilliseconds)this.setHidden(true);},250);
  }
  dismiss(){this.started=true;this.welcome.classList.add('dismissed');this.setHidden(false);}
  start(){this.dismiss();void this.engine.music.unlock();if(this.engine.timeline.waitingAt!==null)this.engine.timeline.continueScene();else this.engine.timeline.playing=true;this.engine.last=0;this.update(this.engine.timeline.time,this.engine.timeline.playing);this.activity();}
  toggle(){if(!this.started){this.start();return;}this.engine.timeline.toggle();if(this.engine.timeline.playing)void this.engine.music.unlock();else this.engine.music.stop();this.engine.last=0;this.update(this.engine.timeline.time,this.engine.timeline.playing);this.activity();}
  restart(){this.dismiss();void this.engine.music.unlock();this.engine.timeline.restart();this.engine.last=0;this.engine.seek(0);this.activity();}
  activity(){this.lastInput=performance.now();if(this.started&&!this.notes.open)this.setHidden(false);}
  setHidden(hidden:boolean){this.hidden=hidden;this.controls.classList.toggle('hidden',hidden);this.gate.classList.toggle('hidden',hidden);document.body.classList.toggle('cinema',hidden&&this.started);if(hidden)this.showMenu(false);}
  runAction(action:SceneAction){
    const clock=this.engine.timeline;void this.engine.music.unlock();
    if(action.targetScene===clock.activeScene+1&&clock.waitingAt!==null)clock.continueScene();
    else if(action.targetScene===0)clock.restart();
    else{clock.seek(timelineConfig.scenes[action.targetScene].start);clock.playing=true;}
    this.engine.last=0;this.engine.music.stop();this.engine.dirty=true;this.engine.draw();this.activity();
  }
  showMenu(show:boolean){this.menu.hidden=!show;get('scenes-toggle').setAttribute('aria-expanded',String(show));if(show)this.setHidden(false);}
  openNotes(){this.engine.timeline.playing=false;this.engine.music.stop();this.notes.showModal();this.update(this.engine.timeline.time,false);}
  async fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await get('app').requestFullscreen();}catch{this.activity();}}
  key(e:KeyboardEvent){
    if(this.notes.open||e.ctrlKey||e.metaKey||e.altKey)return;const target=e.target as HTMLElement;if(['INPUT','SELECT','TEXTAREA'].includes(target.tagName))return;
    const key=e.key.toLowerCase();
    if(key===' '){e.preventDefault();this.toggle();}
    else if(key==='f')void this.fullscreen();else if(key==='r')this.restart();
    else if(key==='h'){this.lastInput=performance.now();this.setHidden(!this.hidden);}
    else if(key==='m'){get('mute').click();this.activity();}
    else if(key==='arrowright'||key==='arrowleft'){e.preventDefault();this.dismiss();this.engine.seek(this.engine.timeline.time+(key==='arrowright'?5:-5));this.activity();}
    else if(/^[1-6]$/.test(key)){this.dismiss();this.engine.seek(timelineConfig.scenes[Number(key)-1].start);this.activity();}
  }
  update(t:number,playing:boolean){
    this.seek.value=String(t);this.seek.style.setProperty('--progress',`${t/timelineConfig.duration*100}%`);this.time.textContent=`${clock(t)} / ${clock(timelineConfig.duration)}`;
    this.play.textContent=playing?'Ⅱ':'▶';this.play.setAttribute('aria-label',playing?'Pausieren':'Wiedergabe fortsetzen');
    const i=this.engine.timeline.activeScene;get('current-scene').textContent=`0${i+1} / ${timelineConfig.scenes[i].title}`;this.menu.querySelectorAll('button').forEach((b,index)=>b.classList.toggle('active',index===i));
    const waiting=this.engine.timeline.mode==='guided'&&this.engine.timeline.waitingAt!==null;this.gate.hidden=!waiting;
    if(waiting&&this.lastGateScene!==i){
      this.lastGateScene=i;this.gateButtons.replaceChildren();get('scene-action-count').textContent=`SZENE ${i+1} / ${timelineConfig.scenes.length}`;
      for(const action of interactionConfig.actions[i]??[]){const button=document.createElement('button');button.className='scene-next';button.textContent=action.label+(action.targetScene===0?' ↺':' →');button.onclick=()=>this.runAction(action);this.gateButtons.append(button);}
      this.setHidden(true);this.gate.classList.remove('hidden');document.body.classList.remove('cinema');
    }else if(!waiting)this.lastGateScene=-1;
    const ct=canonicalTime(this.engine.timeline.presentationTime),s=filmState(ct);this.labels.style.opacity=String(smooth(58.5,61,ct));this.labels.classList.toggle('final',s.final>.5);this.connections.style.opacity=String(s.final*.9);
    const mark=this.labels.querySelector('.model-mark') as HTMLElement;
    mark.style.top=ct<94?'5.2%':'46%';mark.style.opacity=String(ct<94?1-smooth(91,92.4,ct):smooth(96,98,ct));
    if(ct<57)return;
    const names=[this.labels.querySelector('.acid-name') as HTMLElement,this.labels.querySelector('.base-name') as HTMLElement];
    const worlds=[this.engine.model.left,this.engine.model.right],cups=[this.engine.lab.acid,this.engine.lab.base];let path='';
    for(let n=0;n<2;n++){
      this.projected.copy(worlds[n].position);this.projected.y+=2.30;this.projected.project(this.engine.model.camera);
      const bx=(this.projected.x*.5+.5)*1000,by=(.5-this.projected.y*.5)*1000;
      names[n].style.left=`${bx/10}%`;names[n].style.top=`${by/10}%`;names[n].style.opacity=String(smooth(63,65,ct));
      this.projected.copy(cups[n].position);this.projected.y+=.05;this.projected.project(this.engine.camera.camera);
      const ax=(this.projected.x*.5+.5)*1000,ay=(.5-this.projected.y*.5)*1000;
      path+=`M${ax} ${ay+8} C${ax} ${ay+60} ${bx} ${by-70} ${bx} ${by-17} `;
    }
    this.connections.querySelector('path')!.setAttribute('d',path);
  }
}
