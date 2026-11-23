import {FilmRenderer} from './Renderer';
import {Laboratory} from '../scenes/Laboratory';
import {MolecularWorld} from '../scenes/MolecularWorld';
import {CameraController} from './CameraController';
import {Timeline,filmState,canonicalTime,sceneAt} from './Timeline';
import {type Quality} from '../config/VisualConfig';
import {Score} from '../audio/Score';
export class AnimationEngine {
  timeline=new Timeline();music=new Score();view:FilmRenderer;lab:Laboratory;model:MolecularWorld;camera=new CameraController();
  onFrame:((time:number,playing:boolean)=>void)|undefined;
  last=0;lastRendered=-1;dirty=true;frameSum=0;frameCount=0;renderedFrames=0;performanceMS=0;
  constructor(canvas:HTMLCanvasElement){
    this.view=new FilmRenderer(canvas);this.lab=new Laboratory(this.view.environment);this.model=new MolecularWorld(this.view.environment);
    this.resize();window.addEventListener('resize',()=>this.resize());document.addEventListener('visibilitychange',()=>{this.last=0;if(document.hidden)this.music.stop();});
    requestAnimationFrame(this.frame);
  }
  resize(){this.view.resize(innerWidth,innerHeight);this.dirty=true;}
  seek(time:number){this.timeline.seek(time);this.music.stop();this.dirty=true;this.draw();}
  quality(q:Quality){
    this.view.setQuality(q);this.lab.quality=q;this.model.quality=q;
    this.dirty=true;this.draw();
  }
  draw(){
    const t=canonicalTime(this.timeline.presentationTime),aspect=this.view.width/this.view.height;
    this.camera.update(t,aspect);
    const state=filmState(t);if(state.model<1||state.final>0)this.lab.update(t);
    if(t>=57)this.model.update(t,aspect);
    this.view.render(t,this.lab,this.model,this.camera.camera);this.lastRendered=this.timeline.time;this.dirty=false;this.renderedFrames++;
    this.onFrame?.(this.timeline.time,this.timeline.playing);
  }
  frame=(now:number)=>{
    const delta=this.last?Math.max((now-this.last)/1000,0):0;this.last=now;
    if(!document.hidden)this.timeline.advance(delta);
    this.music.sync(this.timeline.time,this.timeline.playing,this.timeline.speed);
    if(this.dirty||this.lastRendered!==this.timeline.time){
      const start=performance.now();this.draw();const elapsed=performance.now()-start;this.performanceMS=elapsed;
      if(this.timeline.playing){this.frameSum+=Math.min(120,Math.max(elapsed,delta*1000));this.frameCount++;if(this.frameCount>=60){this.view.adapt(this.frameSum/this.frameCount);this.frameCount=0;this.frameSum=0;}}
    }
    requestAnimationFrame(this.frame);
  };
  state(){
    return { ...filmState(canonicalTime(this.timeline.presentationTime)),t:this.timeline.time,scene:this.timeline.activeScene,mode:this.timeline.mode,waitingAt:this.timeline.waitingAt,waitingScene:this.timeline.waitingAt===null?null:this.timeline.activeScene,playing:this.timeline.playing,speed:this.timeline.speed,quality:this.view.quality,renderedFrames:this.renderedFrames,renderMS:this.performanceMS,resolutionScale:this.view.adaptiveScale,audio:this.music.state(),
      volumes:{acid:this.lab.acid.liquid.uniforms.uHeight.value,base:this.lab.base.liquid.uniforms.uHeight.value,mixture:this.lab.mixture.liquid.uniforms.uHeight.value},
      camera:this.camera.camera.position.toArray(),modelPositions:[this.model.left.position.toArray(),this.model.right.position.toArray()],
      ions:[this.model.left,this.model.right].map(world=>world.ions.map(ion=>({kind:ion.kind,position:ion.root.position.toArray(),rotation:ion.root.children[0].quaternion.toArray(),atoms:ion.root.children[0].children.map(atom=>atom.userData.element).filter(Boolean)}))),
      waters:[this.model.left.oxygenWater.count,this.model.right.oxygenWater.count]
    };
  }
}
