import * as THREE from 'three';
import {smooth,lerp} from './Timeline';
import { timelineConfig as tc } from '../config/TimelineConfig';
import {visual} from '../config/VisualConfig';
type Key={t:number;p:[number,number,number];look:[number,number,number];fov:number};
export class CameraController {
  camera=new THREE.PerspectiveCamera(38,1,.05,100); target=new THREE.Vector3();
  // Slow editorial shots are connected with zero-velocity cubic easing.
  keys:Key[]=[
    {t:0,p:[-1.1,3.8,12.3],look:[0,1.0,0],fov:36},
    {t:8,p:[.4,3.4,11.4],look:[0,1.25,0],fov:36},
    {t:12,p:[.8,4.2,12.4],look:[0,1.7,0],fov:38},
    {t:15.2,p:[.3,4.0,12.9],look:[0,1.8,0],fov:39},
    {t:18.2,p:[0,3.8,12.8],look:[0,1.7,0],fov:39},
    {t:22,p:[0,4.3,12.2],look:[0,1.6,0],fov:37},
    {t:27,p:[0,4.1,12.2],look:[0,1.45,0],fov:37},
    {t:32,p:[.55,5.5,13.8],look:[0,2.30,0],fov:38},
    {t:37,p:[1.2,4.8,12.3],look:[0,2.05,0],fov:38},
    {t:42,p:[.7,3.6,11.4],look:[0,1.3,0],fov:36},
    {t:48,p:[0,3.7,13.3],look:[0,1.25,0],fov:37},
    {t:52,p:[-1.6,4.5,12.8],look:[-2.1,1.5,0],fov:36},
    {t:57,p:[-3.35,3.3,5.4],look:[-3.45,1.25,0],fov:33},
    {t:62,p:[-3.44,1.7,1.5],look:[-3.45,1.1,-.3],fov:39},
    {t:65,p:[-3.44,1.3,.5],look:[-3.45,1.1,-.7],fov:46}
  ];
  update(t:number,aspect:number){
    let a=this.keys[0],b=this.keys[1];
    for(let i=0;i<this.keys.length-1;i++){a=this.keys[i];b=this.keys[i+1];if(t<=b.t)break;}
    const u=smooth(a.t,b.t,t);
    this.camera.position.set(lerp(a.p[0],b.p[0],u),lerp(a.p[1],b.p[1],u),lerp(a.p[2],b.p[2],u));
    this.target.set(lerp(a.look[0],b.look[0],u),lerp(a.look[1],b.look[1],u),lerp(a.look[2],b.look[2],u));
    this.camera.fov=lerp(a.fov,b.fov,u);
    // Prepare the final macro shot while the laboratory is invisible, avoiding a giant beaker during the return.
    if(t>=65){this.camera.position.set(0,5.2,15.0);this.target.set(0,-1.8,0);this.camera.fov=37;}
    if(visual.cameraMotion!==1){this.camera.position.x*=visual.cameraMotion;}
    this.camera.aspect=aspect;this.camera.lookAt(this.target);this.camera.updateProjectionMatrix();
  }
  inspect(t:number,aspect:number,x:number,height:number,progress:number){
    this.update(t,aspect);const move=smooth(0,.78,progress);
    this.camera.position.lerp(new THREE.Vector3(x+.035,height+.12,.42),move);
    this.target.lerp(new THREE.Vector3(x,height-.07,-.6),move);
    this.camera.fov=lerp(this.camera.fov,43,move);this.camera.lookAt(this.target);this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld(true);
  }
}
