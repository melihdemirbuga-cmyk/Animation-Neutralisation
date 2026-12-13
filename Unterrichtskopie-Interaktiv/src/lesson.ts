import './ui/lesson.css';
import {AnimationEngine,type Sample} from './core/AnimationEngine';
import {LessonControls} from './ui/LessonControls';
import type {Quality} from './config/VisualConfig';
declare global { interface Window { __lesson:{state:()=>ReturnType<AnimationEngine['state']>;seek:(t:number)=>void;advance:(seconds:number)=>void;pause:()=>void;quality:(q:Quality)=>void;inspect:(sample:Sample)=>boolean;capture:()=>string;hideUI:()=>void}; } }
try{
  const canvas=document.getElementById('film') as HTMLCanvasElement,engine=new AnimationEngine(canvas),ui=new LessonControls(engine);
  engine.draw();
  window.__lesson={state:()=>engine.state(),seek:t=>{ui.dismiss();engine.seek(t);},advance:seconds=>{engine.timeline.advance(seconds);if(!engine.timeline.playing)engine.music.stop();engine.draw();},pause:()=>{engine.timeline.playing=false;engine.music.stop();engine.draw();},quality:q=>engine.quality(q),inspect:sample=>engine.inspect(sample),capture:()=>canvas.toDataURL('image/png'),hideUI:()=>ui.setHidden(true)};
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();engine.timeline.playing=false;engine.music.stop();const panel=document.getElementById('error')!;panel.hidden=false;panel.textContent='Die Grafikverbindung wurde unterbrochen. Bitte neu laden und gegebenenfalls die Qualität Low wählen.';});
}catch(error){const panel=document.getElementById('error')!;panel.hidden=false;panel.textContent='Die 3D-Darstellung konnte nicht gestartet werden. Bitte einen aktuellen Browser mit WebGL 2 und Hardwarebeschleunigung verwenden. '+String(error);console.error(error);}
