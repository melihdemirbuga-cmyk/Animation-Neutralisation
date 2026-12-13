import * as THREE from 'three';
import { Beaker } from '../objects/Beaker';
import { Pipette } from '../objects/Pipette';
import { Stream } from '../objects/Stream';
import {chemistry as chem} from '../config/ChemistryConfig';
import {visual, type Quality} from '../config/VisualConfig';
import {filmState,smooth,lerp} from '../core/Timeline';
import {timelineConfig as tc} from '../config/TimelineConfig';
export class Laboratory {
  scene=new THREE.Scene(); acid:Beaker; base:Beaker; mixture:Beaker;
  transfers:Beaker[]=[];pivots:THREE.Group[]=[];pipettes:Pipette[]=[];streams:Stream[]=[];
  key:THREE.DirectionalLight; quality:Quality='high'; centerShadow:THREE.Mesh|undefined;
  glasses:THREE.Mesh[]=[];lipPoint=new THREE.Vector3();
  constructor(environment:THREE.Texture){
    this.scene.background=new THREE.Color(visual.background);this.scene.environment=environment;this.scene.fog=new THREE.Fog(visual.background,24,55);
    this.scene.add(new THREE.HemisphereLight('#c5deef','#27343e',.65*visual.lightIntensity));
    this.key=new THREE.DirectionalLight('#f1f2f0',2*visual.lightIntensity);this.key.position.set(-5,10,6);this.key.castShadow=true;this.key.shadow.mapSize.set(2048,2048);this.key.shadow.camera.left=-10;this.key.shadow.camera.right=10;this.key.shadow.camera.top=10;this.key.shadow.camera.bottom=-8;this.key.shadow.normalBias=.025;this.key.shadow.bias=-.0005;this.key.shadow.radius=4;this.scene.add(this.key);
    const rim=new THREE.DirectionalLight('#a4ceea',1.5*visual.lightIntensity);rim.position.set(5,5,-5);this.scene.add(rim);
    const fill=new THREE.PointLight('#b9a8de',8,20,2);fill.position.set(0,5,2);this.scene.add(fill);
    const table=new THREE.Mesh(new THREE.BoxGeometry(80,.22,80),new THREE.MeshStandardMaterial({color:visual.table,roughness:.37,metalness:.035,envMap:environment,envMapIntensity:.08}));table.position.y=-.12;table.receiveShadow=true;this.scene.add(table);
    // Subtle contact pools anchor glass to the worktop without dark transmissive shadows.
    for(const [x,r] of [[-3.45,.96],[3.45,.96],[0,1.15]]){
      const g=new THREE.PlaneGeometry(r*2.5,r*2.5);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;void main(){float r=length(vUv-.5)*2.;gl_FragColor=vec4(.015,.024,.03,exp(-r*r*6.)*.58);}' });
      const shadow=new THREE.Mesh(g,m);shadow.rotation.x=-Math.PI/2;shadow.position.set(x,.001,0);this.scene.add(shadow);if(x===0)this.centerShadow=shadow;
    }
    // Minimal architectural recesses provide motivated reflection and depth.
    const back=new THREE.Mesh(new THREE.PlaneGeometry(80,30),new THREE.ShaderMaterial({vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;void main(){vec2 p=(vUv-vec2(.5,.42))*vec2(5.,2.);float light=exp(-dot(p,p)*3.);gl_FragColor=vec4(mix(vec3(.008,.016,.026),vec3(.033,.066,.096),light),1.);}' }));back.position.set(0,7,-9);this.scene.add(back);
    for(const x of [-6,6]){
      const lamp=new THREE.Mesh(new THREE.BoxGeometry(.24,3.2,.04),new THREE.MeshBasicMaterial({color:'#7c9aab',transparent:true,opacity:.12}));lamp.position.set(x,3.8,-7.6);this.scene.add(lamp);
      const backlight=new THREE.PointLight('#c1def1',12,13,2);backlight.position.set(x*.55,3.7,-2.4);this.scene.add(backlight);
    }
    const seg=visual.quality.ultra.segments;
    this.acid=new Beaker(.83,2.3,0,seg,chem.labels.acid);this.acid.position.x=-3.45;this.scene.add(this.acid);
    this.base=new Beaker(.83,2.3,1,seg,chem.labels.base);this.base.position.x=3.45;this.scene.add(this.base);
    this.mixture=new Beaker(1.01,2.6,2,seg,'Mischung');this.scene.add(this.mixture);
    for(let i=0;i<2;i++){
      const side=i===0?-1:1;
      const pipette=new Pipette();pipette.position.set(side*3.45,3.8,0);this.pipettes.push(pipette);this.scene.add(pipette);
      const pivot=new THREE.Group(),transfer=new Beaker(.70,2.45,i,64,undefined,-side);
      transfer.position.set(side*.70,-2.45,0);pivot.add(transfer);this.transfers.push(transfer);this.pivots.push(pivot);this.scene.add(pivot);
      const stream=new Stream(i===0?chem.indicator.acid:chem.indicator.base);this.streams.push(stream);this.scene.add(stream);
      const clampMaterial=new THREE.MeshStandardMaterial({color:'#34424e',metalness:.72,roughness:.36,envMap:environment,envMapIntensity:.25});
      const cradle=new THREE.Mesh(new THREE.TorusGeometry(.75,.025,8,48,Math.PI),clampMaterial);cradle.rotation.x=-Math.PI/2;cradle.position.set(side*.7,-1.12,0);pivot.add(cradle);
      const arm=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,5.0,10),clampMaterial);arm.rotation.z=Math.PI/2;arm.position.set(side*3.25,-1.12,-.73);pivot.add(arm);
    }
    this.glasses=[this.acid.glass,this.base.glass,this.mixture.glass,...this.transfers.map(c=>c.glass),...this.pipettes.map(p=>p.glass)];
  }
  update(t:number){
    const s=filmState(t),e=tc.events,steps=visual.quality[this.quality].raySteps;
    if(this.centerShadow)this.centerShadow.visible=t>=e.receiverEnter;
    this.acid.liquid.update(t,chem.referenceLiquidHeight,s.indicator,0,0,steps);
    this.base.liquid.update(t,chem.referenceLiquidHeight,s.indicator,0,0,steps);
    this.mixture.visible=t>=e.receiverEnter;this.mixture.position.set(0,0,lerp(-6.5,0,smooth(e.receiverEnter,e.receiverEnter+2.4,t)));
    const active=smooth(e.pourStart,e.pourStart+.7,t)*(1-smooth(e.pourEnd-.7,e.pourEnd,t));
    this.mixture.liquid.update(t,chem.mixtureLiquidHeight*s.fill,1,s.mixing,active*(1-s.mixing),steps);
    for(let i=0;i<2;i++){
      const side=i===0?-1:1,p=this.pipettes[i];
      p.visible=t>=e.pipettesEnter&&t<e.indicatorSettled+1.8;
      p.position.y=lerp(7.5,3.05,smooth(e.pipettesEnter,e.dropRelease-1.5,t))+smooth(e.indicatorSettled-.8,e.indicatorSettled+1.8,t)*5;
      const falling=Math.max(0,Math.min(1,(t-e.dropRelease)/(e.dropImpact-e.dropRelease)));
      p.drop.visible=t<e.dropImpact;p.drop.position.y=-.09-falling*falling*(3.05-(chem.referenceLiquidHeight+.108)-.09);
      const growth=smooth(e.dropRelease-1.8,e.dropRelease,t),elongation=lerp(1.48,1.0,falling)+Math.sin(falling*10.)*.05;
      const size=(.35+.65*growth)*.93;p.drop.scale.set(size/Math.sqrt(elongation),size*elongation,size/Math.sqrt(elongation));
      p.neck.visible=t<e.dropRelease;p.neck.scale.set(lerp(1,.12,growth),lerp(.6,1.1,growth),lerp(1,.12,growth));
      const pivot=this.pivots[i],cup=this.transfers[i];
      pivot.visible=t>=e.transferEnter&&t<43;
      pivot.position.set(side*.70,lerp(8,4.10,smooth(e.transferEnter,e.pourStart-.7,t))+smooth(e.pourEnd+.4,43,t)*5,0);
      const initialHeight=chem.referenceLiquidHeight*chem.referenceInnerRadius**2/(.65**2);
      let lo=.0,hi=1.51;const remaining=initialHeight*(1-s.fill);
      for(let k=0;k<11;k++){const a=(lo+hi)/2,slope=Math.tan(a);let mean=0;for(let j=0;j<48;j++){const x=.65*Math.sqrt((j+.5)/48)*Math.cos(j*2.39996323);mean+=Math.max(0,Math.min(2.30,2.34-slope*(.70+x)))/48;}if(mean>remaining)lo=a;else hi=a;}
      const angle=side*(lo+hi)*.5*smooth(e.pourStart-1.4,e.pourStart,t)*(1-smooth(e.pourEnd+.2,42.7,t));pivot.rotation.z=angle;
      pivot.position.x+=side*.14*Math.cos(angle);pivot.position.y+=Math.abs(.14*Math.sin(angle));
      cup.liquid.update(t,initialHeight*(1-s.fill),1,0,0,steps);cup.liquid.tilt(angle,2.30,initialHeight*(1-s.fill));
      this.streams[i].update(t,side,4.12,chem.mixtureLiquidHeight*s.fill+.12,active);
    }
  }
  prepareCamera(camera:THREE.Camera){this.scene.updateMatrixWorld(true);for(const cup of [this.acid,this.base,this.mixture,...this.transfers])cup.liquid.prepareCamera(camera);}
  setNames(revealed:boolean,t:number){
    for(const [cup,name] of [[this.acid,chem.labels.acid],[this.base,chem.labels.base]] as const){
      const label=revealed?name:'Name / ?';if(cup.namePlate?.userData.label!==label)cup.setName(name,!revealed);
      if(cup.namePlate)cup.namePlate.visible=revealed||t>=24;
    }
    if(this.mixture.namePlate)this.mixture.namePlate.visible=t>=44;
  }
  setGlassCapture(capture:boolean,texture:THREE.Texture,width:number,height:number,refract=false){
    for(const glass of this.glasses){glass.visible=!capture;const mat=glass.material as THREE.ShaderMaterial;mat.uniforms.uBackground.value=texture;mat.uniforms.uResolution.value.set(width,height);mat.uniforms.uRefraction.value=refract?1:0;}
    for(const cup of [this.acid,this.base,this.mixture,...this.transfers])cup.markings.visible=!capture;
  }
}
