import { timelineConfig } from '../config/TimelineConfig.ts';
import {interactionConfig,type PlaybackMode} from '../config/InteractionConfig.ts';
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const smooth = (a: number, b: number, t: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
export function seededRandom(seed: number) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function sceneAt(t: number) { return Math.max(0, timelineConfig.scenes.findIndex((s, i) => t >= s.start && (t < s.end || i === 5))); }
/** Remaps configurable scene lengths to the director's 100-second reference timeline. */
export function canonicalTime(t:number){
  const keys=[0,12,27,48,65,85,100],i=sceneAt(t),scene=timelineConfig.scenes[i];
  return lerp(keys[i],keys[i+1],clamp((t-scene.start)/(scene.end-scene.start)));
}
export function filmState(time: number) {
  const t = clamp(time, 0, 100), e = timelineConfig.events;
  return {
    t, scene: [12,27,48,65,85,100].findIndex(end=>t<end||end===100), indicator: smooth(e.dropImpact, e.indicatorSettled, t),
    fill: smooth(e.pourStart, e.pourEnd, t), mixing: smooth(e.pourEnd - 2, e.mixed, t),
    model: smooth(e.diveStart + 8, e.diveEnd, t), approach: smooth(e.approachStart, e.approachEnd, t),
    final: smooth(e.finalStart, e.finalEnd, t), frozen: t >= 100
  };
}
export class Timeline {
  time = 0; playing = false; speed = 1;mode:PlaybackMode=interactionConfig.defaultMode;waitingAt:number|null=null;
  /** Hold the completed scene, without revealing the first frame of the next scene. */
  get presentationTime(){return this.waitingAt!==null&&this.time<timelineConfig.duration?Math.max(0,this.time-.0001):this.time;}
  get activeScene(){return sceneAt(this.presentationTime);}
  setMode(mode:PlaybackMode){this.mode=mode;this.waitingAt=null;}
  seek(t: number) { this.time = clamp(t, 0, timelineConfig.duration);this.waitingAt=null;if(this.time===timelineConfig.duration){this.playing=false;if(this.mode==='guided')this.waitingAt=this.time;} }
  continueScene(){if(this.waitingAt===null)return false;if(this.time>=timelineConfig.duration)this.restart();else{this.waitingAt=null;this.playing=true;}return true;}
  toggle() {if(this.waitingAt!==null){this.continueScene();return;}if(this.time>=timelineConfig.duration)this.time=0;this.playing=!this.playing;}
  advance(seconds: number) {
    if(!this.playing)return;
    const next=clamp(this.time+Math.max(0,seconds)*this.speed,0,timelineConfig.duration);
    if(this.mode==='guided'){
      const boundary=timelineConfig.scenes.find(scene=>scene.end>this.time+1e-8&&scene.end<=next+1e-8)?.end;
      if(boundary!==undefined){this.time=clamp(boundary,0,timelineConfig.duration);this.waitingAt=this.time;this.playing=false;return;}
    }
    this.time=next;if(this.time>=timelineConfig.duration)this.playing=false;
  }
  restart() { this.time = 0;this.waitingAt=null; this.playing = true; }
}
