import * as THREE from 'three';
import { glassMaterial } from '../materials/GlassMaterial';
import { labelTexture } from './Labels';
import { LiquidVolume } from './LiquidVolume';
import { chemistry } from '../config/ChemistryConfig';
export class Beaker extends THREE.Group {
  liquid:LiquidVolume; glass:THREE.Mesh; radius:number; height:number;markings=new THREE.Group();
  namePlate:THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>|undefined;private nameTextures:Record<string,THREE.Texture>={};
  constructor(radius:number,height:number,kind:number,segments:number,label?:string,spoutX=0){
    super();this.radius=radius;this.height=height;const wall=.045;this.add(this.markings);
    // Closed lathe profile: thick base, outer wall, rounded lip, inner wall, inner floor.
    const profile=[[0,.014],[radius-.05,.014],[radius+.012,.035],[radius+.035,.085],[radius+.035,height-.045],[radius+.045,height-.012],[radius+.033,height+.018],[radius+.006,height+.028],[radius-.016,height+.013],[radius-.023,height-.018],[radius-wall,height-.055],[radius-wall,.14],[radius-wall-.025,.105],[0,.105]].map(([x,y])=>new THREE.Vector2(x,y));
    const deform=(g:THREE.BufferGeometry)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z);const dot=r>.01?(spoutX?x*spoutX/r:z/r):0;const w=Math.pow(Math.max(0,dot),42)*Math.max(0,Math.min(1,(y-height+.18)/.16));if(r>.01)p.setXYZ(i,x*(1+.14/r*w),y+.025*w,z*(1+.14/r*w));}p.needsUpdate=true;g.computeVertexNormals();return g;};
    this.glass=new THREE.Mesh(deform(new THREE.LatheGeometry(profile,segments)),glassMaterial());this.glass.renderOrder=4;this.glass.castShadow=false;this.add(this.glass);
    const lipGeometry=new THREE.TorusGeometry(radius+.006,.009,8,segments);lipGeometry.rotateX(Math.PI/2);lipGeometry.translate(0,height,0);deform(lipGeometry);
    const lip=new THREE.Mesh(lipGeometry,new THREE.MeshBasicMaterial({color:'#adcfdf',transparent:true,opacity:.30,depthWrite:false}));lip.renderOrder=5;this.markings.add(lip);
    this.liquid=new LiquidVolume(radius-wall-.005,kind,segments);this.liquid.position.y=.108;this.add(this.liquid);
    // Fine etched graduations: attached to the front of the glass, with readable highlights.
    const points:number[]=[];
    for(let i=0;i<7;i++){const y=.38+i*(height-.65)/7;const x=radius*.57;const z=Math.sqrt(radius*radius-x*x)+.039;points.push(x,y,z,x+(i%2===0?.17:.10),y,z-.025);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));const marks=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:'#c3d6dd',transparent:true,opacity:.33,depthWrite:false}));marks.renderOrder=6;this.markings.add(marks);
    if(label){
      const plane=new THREE.Mesh(new THREE.PlaneGeometry(radius*1.95,.70),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));
      plane.position.set(0,.49,radius+.049);plane.renderOrder=8;this.namePlate=plane;this.markings.add(plane);this.setName(label,false);
    }
  }
  setName(name:string,unknown:boolean){
    if(!this.namePlate)return;
    const key=unknown?'?':name;
    if(!this.nameTextures[key]){
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=320;const ctx=canvas.getContext('2d')!;
      ctx.fillStyle='rgba(6,19,29,.77)';ctx.beginPath();ctx.roundRect(3,3,762,314,16);ctx.fill();ctx.strokeStyle='rgba(194,218,230,.32)';ctx.lineWidth=3;ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f0f3f5';
      if(unknown){ctx.font='500 65px "Segoe UI",Arial,sans-serif';ctx.fillText('Name',384,91);ctx.font='500 148px "Segoe UI",Arial,sans-serif';ctx.fillText('?',384,224);}
      else {let size=86;ctx.font=`600 ${size}px "Segoe UI",Arial,sans-serif`;while(ctx.measureText(name).width>710){ctx.font=`600 ${--size}px "Segoe UI",Arial,sans-serif`;}ctx.fillText(name,384,164);}
      const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;this.nameTextures[key]=texture;
    }
    this.namePlate.material.map=this.nameTextures[key];this.namePlate.material.needsUpdate=true;this.namePlate.userData.label=unknown?'Name / ?':name;
  }
}
