import './ui/style.css';
import {AnimationEngine} from './core/AnimationEngine';
import {Controls} from './ui/Controls';
import {type Quality} from './config/VisualConfig';
import {chemistry} from './config/ChemistryConfig';
import {type PlaybackMode} from './config/InteractionConfig';
declare global { interface Window { __film: {seek:(t:number)=>void;state:()=>ReturnType<AnimationEngine['state']>;mode:(mode:PlaybackMode)=>void;quality:(q:Quality)=>void;pause:()=>void;play:()=>void;advance:(seconds:number)=>void;capture:()=>string;hideUI:()=>void;audioSample:(start?:number,seconds?:number)=>string;chemistry:typeof chemistry}; } }
try{
  const canvas=document.getElementById('film') as HTMLCanvasElement;
  const engine=new AnimationEngine(canvas),ui=new Controls(engine);
  engine.draw();
  window.__film={seek:t=>{ui.dismiss();engine.seek(t);},state:()=>engine.state(),mode:mode=>{engine.timeline.setMode(mode);(document.getElementById('mode') as HTMLSelectElement).value=mode;engine.dirty=true;engine.draw();},quality:q=>engine.quality(q),pause:()=>{engine.timeline.playing=false;engine.music.stop();ui.update(engine.timeline.time,false);},play:()=>ui.start(),advance:seconds=>{engine.timeline.advance(seconds);if(!engine.timeline.playing)engine.music.stop();engine.draw();},capture:()=>canvas.toDataURL('image/png'),hideUI:()=>ui.setHidden(true),audioSample:(start,seconds)=>engine.music.wav(start,seconds),chemistry};
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();engine.timeline.playing=false;const error=document.getElementById('error')!;error.hidden=false;error.textContent='Die Grafikverbindung wurde unterbrochen. Bitte die Seite neu laden und gegebenenfalls die Qualität „Low“ wählen.';});
}catch(error){
  const panel=document.getElementById('error')!;panel.hidden=false;panel.textContent='Die 3D-Darstellung konnte nicht gestartet werden. Bitte die Datei in einem aktuellen Chrome, Edge, Firefox oder Safari mit aktivierter Hardwarebeschleunigung öffnen. '+String(error);console.error(error);
}
