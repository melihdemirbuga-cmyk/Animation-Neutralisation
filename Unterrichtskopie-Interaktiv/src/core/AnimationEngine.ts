import {FilmRenderer} from './Renderer';
import {Laboratory} from '../scenes/Laboratory';
import {MolecularWorld} from '../scenes/MolecularWorld';
import {CameraController} from './CameraController';
import {Timeline,filmState,canonicalTime,smooth,clamp} from './Timeline';
import {type Quality,type WaterDensity} from '../config/VisualConfig';
import {Score} from '../audio/Score';
export type Sample='acid'|'base'|'mixture';
type Inspection={sample:Sample;progress:number;direction:1|-1;motionTime:number;playing:boolean};
export class AnimationEngine {
  timeline=new Timeline();music=new Score();view:FilmRenderer;lab:Laboratory;model:MolecularWorld;camera=new CameraController();
  onFrame:((time:number,playing:boolean)=>void)|undefined;
  frameObservers=new Set<(time:number,playing:boolean)=>void>();
  exportSize:{width:number;height:number}|null=null;exporting=false;
  inspection:Inspection|null=null;mixtureRevealed=false;
  last=0;lastRendered=-1;dirty=true;frameSum=0;frameCount=0;renderedFrames=0;performanceMS=0;
  constructor(canvas:HTMLCanvasElement){
    this.view=new FilmRenderer(canvas);this.lab=new Laboratory(this.view.environment);this.model=new MolecularWorld(this.view.environment);
    this.resize();window.addEventListener('resize',()=>this.resize());document.addEventListener('visibilitychange',()=>{this.last=0;if(document.hidden)this.music.stop();});
    requestAnimationFrame(this.frame);
  }
  resize(){this.view.resize(this.exportSize?.width??innerWidth,this.exportSize?.height??innerHeight);this.dirty=true;}
  seek(time:number){this.inspection=null;this.timeline.seek(time);this.music.stop();this.last=0;this.dirty=true;this.draw();}
  inspect(sample:Sample){
    const stop=this.timeline.waitingAt;
    if(this.inspection||!this.timeline.namesRevealed||(stop!==27&&stop!==48)||sample==='mixture'&&stop!==48)return false;
    this.timeline.playing=false;this.music.stop();this.inspection={sample,progress:0,direction:1,motionTime:0,playing:sample!=='mixture'||this.mixtureRevealed};this.last=0;this.dirty=true;this.draw();return true;
  }
  revealMixture(){if(this.inspection?.sample==='mixture'&&this.inspection.progress===1&&this.inspection.direction===1){this.mixtureRevealed=true;this.inspection.playing=true;this.last=0;this.dirty=true;this.draw();}}
  returnToSolutions(){if(this.inspection){this.inspection.direction=-1;this.inspection.playing=false;this.last=0;this.dirty=true;}}
  restart(){this.inspection=null;this.mixtureRevealed=false;this.timeline.restart();this.music.stop();this.last=0;this.dirty=true;this.draw();}
  quality(q:Quality){
    this.view.setQuality(q);this.lab.quality=q;this.model.quality=q;
    this.dirty=true;this.draw();
  }
  waterDensity(density:WaterDensity){this.model.waterDensity=density;this.dirty=true;this.draw();}
  draw(){
    const t=canonicalTime(this.timeline.presentationTime),aspect=this.view.width/this.view.height;
    this.lab.update(t);this.lab.setNames(this.timeline.namesRevealed,t);
    let blend=0;
    if(this.inspection){
      const {sample,progress,motionTime}=this.inspection,cup=sample==='acid'?this.lab.acid:sample==='base'?this.lab.base:this.lab.mixture;
      const height=cup.liquid.uniforms.uHeight.value+.108;
      this.camera.inspect(t,aspect,cup.position.x,height,progress);blend=smooth(.45,.94,progress);
      this.model.inspect(sample,motionTime,aspect,this.mixtureRevealed);
    }else this.camera.update(t,aspect);
    this.view.render(t,this.lab,this.model,this.camera.camera,blend);this.lastRendered=this.timeline.time;this.dirty=false;this.renderedFrames++;
    this.onFrame?.(this.timeline.time,this.timeline.playing);
    for(const observer of this.frameObservers)observer(this.timeline.time,this.timeline.playing);
  }
  frame=(now:number)=>{
    const delta=this.last?Math.max((now-this.last)/1000,0):0;this.last=now;
    if(!document.hidden){
      if(this.inspection){
        const inspection=this.inspection,previous=inspection.progress;
        inspection.progress=clamp(inspection.progress+delta*inspection.direction/2.8);
        if(inspection.playing)inspection.motionTime+=delta;
        if(previous!==inspection.progress||inspection.playing)this.dirty=true;
        if(inspection.direction===-1&&inspection.progress===0){this.inspection=null;this.dirty=true;}
      }else this.timeline.advance(delta);
    }
    this.music.sync(this.timeline.time,this.timeline.playing,this.timeline.speed);
    if(this.dirty||this.lastRendered!==this.timeline.time){
      const start=performance.now();this.draw();const elapsed=performance.now()-start;this.performanceMS=elapsed;
      if(this.timeline.playing){this.frameSum+=Math.min(120,Math.max(elapsed,delta*1000));this.frameCount++;if(this.frameCount>=60){this.view.adapt(this.frameSum/this.frameCount);this.frameCount=0;this.frameSum=0;}}
    }
    requestAnimationFrame(this.frame);
  };
  state(){
    return { ...filmState(canonicalTime(this.timeline.presentationTime)),t:this.timeline.time,scene:this.timeline.activeScene,mode:this.timeline.mode,waitingAt:this.timeline.waitingAt,waitingScene:this.timeline.waitingAt===null?null:this.timeline.activeScene,playing:this.timeline.playing,speed:this.timeline.speed,quality:this.view.quality,renderedFrames:this.renderedFrames,renderMS:this.performanceMS,resolutionScale:this.view.adaptiveScale,audio:this.music.state(),
      namesRevealed:this.timeline.namesRevealed,mixtureRevealed:this.mixtureRevealed,waterDensity:this.model.waterDensity,inspection:this.inspection?{...this.inspection}:null,
      visibleModels:{acid:this.inspection!==null&&this.model.left.visible&&this.inspection.progress>=.94,base:this.inspection!==null&&this.model.right.visible&&this.inspection.progress>=.94,mixture:this.inspection!==null&&this.model.mixture.visible&&this.inspection.progress>=.94},
      vesselLabels:[this.lab.acid,this.lab.base,this.lab.mixture].map(cup=>({visible:cup.visible&&cup.namePlate?.visible,label:cup.namePlate?.userData.label})),
      volumes:{acid:this.lab.acid.liquid.uniforms.uHeight.value,base:this.lab.base.liquid.uniforms.uHeight.value,mixture:this.lab.mixture.liquid.uniforms.uHeight.value},
      camera:this.camera.camera.position.toArray(),modelPositions:[this.model.left.position.toArray(),this.model.right.position.toArray()],
      ions:[this.model.left,this.model.right].map(world=>world.ions.map(ion=>({kind:ion.kind,position:ion.root.position.toArray(),rotation:ion.root.children[0].quaternion.toArray(),atoms:ion.root.children[0].children.map(atom=>atom.userData.element).filter(Boolean)}))),
      waters:[this.model.left.oxygenWater.count,this.model.right.oxygenWater.count],mixtureWaters:this.model.mixture.oxygenWater.count,
      mixtureIons:this.model.mixture.ions.map(ion=>({kind:ion.kind,position:ion.root.position.toArray(),atoms:ion.root.children[0].children.map(atom=>atom.userData.element).filter(Boolean)})),
      waterPositions:[this.model.left,this.model.right,this.model.mixture].map(world=>Array.from(world.oxygenWater.instanceMatrix.array.slice(0,Math.min(3,world.oxygenWater.count)*16)))
    };
  }
}
