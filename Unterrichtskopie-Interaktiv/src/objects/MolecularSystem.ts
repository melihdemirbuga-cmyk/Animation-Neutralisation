import * as THREE from 'three';
import {chemistry as chem} from '../config/ChemistryConfig';
import {visual} from '../config/VisualConfig';
import {seededRandom} from '../core/Timeline';
import {spriteLabel} from './Labels';
type Motion={base:THREE.Vector3;phase:number;speed:number;axis:THREE.Vector3};
type Ion={root:THREE.Group;motion:Motion;label:THREE.Sprite;kind:string};
const sphere=new THREE.SphereGeometry(1,28,20),waterSphere=new THREE.SphereGeometry(1,12,8),cylinder=new THREE.CylinderGeometry(1,1,1,8);
const oxygen=new THREE.MeshPhysicalMaterial({color:chem.atoms.oxygen,roughness:.38,metalness:0,clearcoat:.15});
const hydrogen=new THREE.MeshPhysicalMaterial({color:chem.atoms.hydrogen,roughness:.42,metalness:0});
const bondMaterial=new THREE.MeshStandardMaterial({color:'#a8b8c6',roughness:.42});
const sodium=new THREE.MeshPhysicalMaterial({color:chem.atoms.sodium,roughness:.36,metalness:0,clearcoat:.12});
const chloride=new THREE.MeshPhysicalMaterial({color:chem.atoms.chloride,roughness:.36,metalness:0,clearcoat:.12});
function atom(group:THREE.Group,material:THREE.Material,radius:number,p:THREE.Vector3){const m=new THREE.Mesh(sphere,material);m.position.copy(p);m.scale.setScalar(radius);m.userData.element=material===oxygen?'O':material===hydrogen?'H':material===sodium?'Na':'Cl';group.add(m);}
function bond(group:THREE.Group,to:THREE.Vector3){const m=new THREE.Mesh(cylinder,bondMaterial);m.position.copy(to).multiplyScalar(.5);m.scale.set(.045,to.length(),.045);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().normalize());group.add(m);}
export function hydrogenDirections(kind:string){
  if(kind==='H₃O⁺')return [new THREE.Vector3(.95,-.32,0),new THREE.Vector3(-.475,-.32,.823),new THREE.Vector3(-.475,-.32,-.823)].map(p=>p.normalize());
  if(kind==='OH⁻')return [new THREE.Vector3(.82,.57,0)];
  const a=chem.waterAngleDegrees*Math.PI/360;return [new THREE.Vector3(-Math.sin(a),Math.cos(a),0),new THREE.Vector3(Math.sin(a),Math.cos(a),0)];
}
export class MolecularSystem extends THREE.Group {
  ions:Ion[]=[]; waters:Motion[]=[]; oxygenWater:THREE.InstancedMesh;hydrogenWater:THREE.InstancedMesh;bonds:THREE.InstancedMesh;
  instanceDummy=new THREE.Object3D();q=new THREE.Quaternion();positionTemp=new THREE.Vector3();offset=new THREE.Vector3();axisY=new THREE.Vector3(0,1,0);maxWater:number;
  directions=hydrogenDirections('H₂O');
  spatialScale=1;
  constructor(side:number){
    super();this.spatialScale=side===0?Math.cbrt(2):1;const random=seededRandom(visual.seed+(side<0?0:side>0?1000:2000));this.maxWater=side===0?visual.quality.ultra.waterPerWorld*2+8:visual.quality.ultra.waterPerWorld;
    const waterO=new THREE.MeshStandardMaterial({color:chem.atoms.oxygen,roughness:.55,transparent:true,opacity:.14,depthWrite:false});
    const waterH=new THREE.MeshStandardMaterial({color:chem.atoms.hydrogen,roughness:.55,transparent:true,opacity:.13,depthWrite:false});
    this.oxygenWater=new THREE.InstancedMesh(waterSphere,waterO,this.maxWater);this.hydrogenWater=new THREE.InstancedMesh(waterSphere,waterH,this.maxWater*2);this.bonds=new THREE.InstancedMesh(cylinder,waterH,this.maxWater*2);
    for(const mesh of [this.oxygenWater,this.hydrogenWater,this.bonds]){mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;this.add(mesh);}
    const kinds=side<0?['H₃O⁺','Cl⁻']:side>0?['Na⁺','OH⁻']:['Na⁺','Cl⁻'];
    // Deliberately irregular positions. Neither ion type is singled out by its motion.
    const locations=[[-1.30,.72,.30],[.38,.85,-.35],[1.28,-.17,.30],[-.80,-.93,.25],[.03,-.18,.65],[1.40,.95,-.60],[-1.50,-.10,-.65],[.40,-1.0,-.40]];
    const labelOffsets=[[-.30,.62],[.10,.55],[.20,.60],[-.40,-.30],[-.13,.58],[.20,.58],[-.40,.18],[.35,-.27]];
    for(let i=0;i<chem.ionPairsPerWorld*2;i++){
      const kind=kinds[i%2],root=new THREE.Group(),molecule=new THREE.Group();root.add(molecule);
      if(kind==='Na⁺'||kind==='Cl⁻')atom(molecule,kind==='Na⁺'?sodium:chloride,kind==='Na⁺'?.235:.30,new THREE.Vector3());
      else{atom(molecule,oxygen,.225,new THREE.Vector3());for(const d of hydrogenDirections(kind)){const end=d.multiplyScalar(.37);bond(molecule,end);atom(molecule,hydrogen,.125,end);}}
      const label=spriteLabel(kind,1);(label.material as THREE.SpriteMaterial).sizeAttenuation=false;const labelWidth=kind==='H₃O⁺'?.098:.092;label.scale.set(labelWidth,labelWidth*.5,1);const labelOffset=labelOffsets[i%8];label.position.set(labelOffset[0],labelOffset[1],.20);label.visible=chem.showParticleLabels;root.add(label);this.add(root);
      const xyz=locations[i%locations.length];const base=new THREE.Vector3(xyz[0],xyz[1],xyz[2]);
      this.ions.push({root,label,kind,motion:{base,phase:random()*Math.PI*2,speed:.38+random()*.24,axis:new THREE.Vector3(random(),random(),random()).normalize()}});
    }
    for(let i=0;i<this.maxWater;i++){
      let base=new THREE.Vector3();
      for(let attempt=0;attempt<100;attempt++){
        base.set((random()-.5)*4.5,(random()-.5)*3.1,(random()-.5)*3.2);
        if((base.x/2.35)**2+(base.y/1.75)**2+(base.z/1.8)**2<1.2&&this.ions.every(ion=>ion.motion.base.distanceTo(base)>.87))break;
      }
      this.waters.push({base,phase:random()*Math.PI*2,speed:.45+random()*.40,axis:new THREE.Vector3(random()-.5,random()-.5,random()-.5).normalize()});
    }
  }
  positionAt(m:Motion,t:number,out:THREE.Vector3,amplitude:number){
    const v=t*m.speed,p=m.phase;
    return out.set(m.base.x+amplitude*(Math.sin(v+p)+.3*Math.sin(v*1.73+p*2.)),m.base.y+amplitude*.7*(Math.sin(v*1.37+p*1.3)),m.base.z+amplitude*.8*Math.cos(v*.83+p*.7)).multiplyScalar(this.spatialScale);
  }
  update(t:number,count:number){
    const time=t-58;
    for(const ion of this.ions){this.positionAt(ion.motion,time,ion.root.position,.26);const molecule=ion.root.children[0];molecule.quaternion.setFromAxisAngle(ion.motion.axis,time*ion.motion.speed*.44+ion.motion.phase);ion.label.visible=chem.showParticleLabels&&t>=64;}
    this.oxygenWater.count=count;this.hydrogenWater.count=count*2;this.bonds.count=count*2;
    for(let i=0;i<count;i++){
      const m=this.waters[i];this.positionAt(m,time,this.positionTemp,.34);this.q.setFromAxisAngle(m.axis,time*m.speed+m.phase);
      this.instanceDummy.position.copy(this.positionTemp);this.instanceDummy.quaternion.copy(this.q);this.instanceDummy.scale.setScalar(.084);this.instanceDummy.updateMatrix();this.oxygenWater.setMatrixAt(i,this.instanceDummy.matrix);
      for(let j=0;j<2;j++){
        this.offset.copy(this.directions[j]).multiplyScalar(.155).applyQuaternion(this.q);
        this.instanceDummy.position.copy(this.positionTemp).add(this.offset);this.instanceDummy.scale.setScalar(.048);this.instanceDummy.updateMatrix();this.hydrogenWater.setMatrixAt(i*2+j,this.instanceDummy.matrix);
        this.instanceDummy.position.copy(this.positionTemp).addScaledVector(this.offset,.5);this.instanceDummy.quaternion.setFromUnitVectors(this.axisY,this.offset.normalize());this.instanceDummy.scale.set(.019,.155,.019);this.instanceDummy.updateMatrix();this.bonds.setMatrixAt(i*2+j,this.instanceDummy.matrix);
      }
    }
    this.oxygenWater.instanceMatrix.needsUpdate=true;this.hydrogenWater.instanceMatrix.needsUpdate=true;this.bonds.instanceMatrix.needsUpdate=true;
  }
}
