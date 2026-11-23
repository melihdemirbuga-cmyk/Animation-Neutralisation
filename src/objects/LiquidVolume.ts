import * as THREE from 'three';
import { chemistry } from '../config/ChemistryConfig';
import { timelineConfig } from '../config/TimelineConfig';
import { liquidVertex,liquidFragment,surfaceVertex,surfaceFragment } from '../shaders/liquid';
export class LiquidVolume extends THREE.Group {
  body: THREE.Mesh; surface: THREE.Mesh; radius: number;
  uniforms: Record<string,THREE.IUniform>;
  inverse=new THREE.Matrix4(); cameraLocal=new THREE.Vector3();
  constructor(radius:number, kind:number, segments:number){
    super();this.radius=radius;
    this.uniforms={uTime:{value:0},uKind:{value:kind},uMix:{value:0},uIndicator:{value:0},uImpact:{value:timelineConfig.events.dropImpact},uRadius:{value:radius},uHeight:{value:1},uSlope:{value:0},uPlane:{value:1},uSteps:{value:20},uRipple:{value:0},uEnergy:{value:0},uAcid:{value:new THREE.Color(chemistry.indicator.acid)},uBase:{value:new THREE.Color(chemistry.indicator.base)},uNeutral:{value:new THREE.Color(chemistry.indicator.neutral)},uCamera:{value:this.cameraLocal}};
    const cylinder=new THREE.CylinderGeometry(radius,radius,1,segments,1,true);cylinder.translate(0,.5,0);
    this.body=new THREE.Mesh(cylinder,new THREE.ShaderMaterial({uniforms:this.uniforms,vertexShader:liquidVertex,fragmentShader:liquidFragment,transparent:true,depthWrite:false}));
    this.body.renderOrder=1;this.add(this.body);
    // Concentric rings support a real meniscus and surface waves.
    const rings=24, radial=segments, positions:number[]=[],indices:number[]=[];
    for(let j=0;j<=rings;j++)for(let i=0;i<=radial;i++){const a=i/radial*Math.PI*2,r=j/rings*radius;positions.push(Math.cos(a)*r,0,Math.sin(a)*r);}
    for(let j=0;j<rings;j++)for(let i=0;i<radial;i++){const a=j*(radial+1)+i,b=a+radial+1;indices.push(a,b,a+1,b,b+1,a+1);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    this.surface=new THREE.Mesh(geometry,new THREE.ShaderMaterial({uniforms:this.uniforms,vertexShader:surfaceVertex,fragmentShader:surfaceFragment,side:THREE.DoubleSide,transparent:true,depthWrite:false}));this.surface.renderOrder=2;this.add(this.surface);
  }
  update(time:number,height:number,indicator:number,mix:number,energy:number,steps:number){
    this.visible=height>.004;const h=Math.max(.004,height);this.uniforms.uSlope.value=0;this.uniforms.uPlane.value=h;
    this.uniforms.uTime.value=time;this.uniforms.uHeight.value=h;this.uniforms.uIndicator.value=indicator;this.uniforms.uMix.value=mix;this.uniforms.uEnergy.value=energy;this.uniforms.uSteps.value=steps;
    const impact=timelineConfig.events.dropImpact;this.uniforms.uRipple.value=Math.exp(-Math.max(0,time-impact)*1.5)*(time>=impact?1:0)+energy*.5;
  }
  tilt(angle:number,containerHeight:number,averageHeight:number){
    const slope=Math.tan(angle), radius=this.radius;let lo=-Math.abs(slope)*radius,hi=containerHeight+Math.abs(slope)*radius;
    for(let n=0;n<15;n++){
      const level=(lo+hi)/2;let mean=0;
      for(let i=0;i<64;i++){const x=radius*Math.sqrt((i+.5)/64)*Math.cos(i*2.39996323);mean+=Math.max(0,Math.min(containerHeight,level-slope*x))/64;}
      if(mean<averageHeight)lo=level;else hi=level;
    }
    this.uniforms.uHeight.value=containerHeight;this.uniforms.uSlope.value=slope;this.uniforms.uPlane.value=(lo+hi)/2;
  }
  prepareCamera(camera:THREE.Camera){ this.inverse.copy(this.matrixWorld).invert();this.cameraLocal.copy(camera.position).applyMatrix4(this.inverse); }
}
