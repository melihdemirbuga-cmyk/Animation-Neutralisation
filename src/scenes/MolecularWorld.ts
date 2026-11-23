import * as THREE from 'three';
import { MolecularSystem } from '../objects/MolecularSystem';
import {visual,type Quality} from '../config/VisualConfig';
import {filmState,smooth,lerp} from '../core/Timeline';
export class MolecularWorld {
  scene=new THREE.Scene(); camera=new THREE.PerspectiveCamera(39,1,.05,70);left=new MolecularSystem(-1);right=new MolecularSystem(1);
  divider:THREE.Line;quality:Quality='high';
  constructor(environment:THREE.Texture){
    this.scene.background=new THREE.Color('#0b1825');this.scene.environment=environment;this.scene.environmentIntensity=.42;this.scene.fog=new THREE.Fog('#0b1825',13,25);
    this.scene.add(new THREE.HemisphereLight('#c6e1f3','#1b2c45',.85));
    const key=new THREE.DirectionalLight('#f0f5ff',2.1);key.position.set(-4,6,8);this.scene.add(key);
    const rim=new THREE.DirectionalLight('#8fa9de',1.4);rim.position.set(4,2,-4);this.scene.add(rim);
    this.scene.add(this.left,this.right);
    // A restrained spatial boundary dissolves before the motion stops; worlds never overlap.
    const points=[];for(let i=0;i<55;i++){const y=-2.3+i*.084;points.push(new THREE.Vector3(0,y,-1.8));}
    this.divider=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineDashedMaterial({color:'#7294ad',transparent:true,opacity:.18,dashSize:.045,gapSize:.09,depthWrite:false}));this.divider.computeLineDistances();this.scene.add(this.divider);
    // Only a very soft radial falloff gives the model spatial depth, with no decorative particles.
    const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(32,20),new THREE.ShaderMaterial({vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;void main(){vec2 p=vUv-.5;float a=exp(-dot(p*vec2(2.,2.8),p*vec2(2.,2.8))*4.);gl_FragColor=vec4(mix(vec3(.008,.019,.034),vec3(.035,.075,.11),a),1.);}' }));backdrop.position.z=-5;this.scene.add(backdrop);
  }
  update(t:number,aspect:number){
    const s=filmState(t),reveal=smooth(60,65,t),count=visual.quality[this.quality].waterPerWorld;
    const distance=lerp(3.20,2.88,s.approach), y=lerp(.1,-2.35,s.final);
    this.left.position.set(-distance,y,0);this.right.position.set(distance,y,0);
    this.left.update(t,count);this.right.update(t,count);
    this.divider.position.y=y;(this.divider.material as THREE.LineDashedMaterial).opacity=.21*(1-s.approach);
    this.camera.position.set(lerp(-3.20,0,reveal),lerp(.4,.3,reveal),lerp(8.8,15.9,reveal));
    // Slow depth drift does not change the chemical configuration.
    this.camera.position.z-=Math.sin(smooth(65,85,t)*Math.PI)*.28;
    this.camera.lookAt(lerp(-3.20,0,reveal),0,0);this.camera.fov=39;this.camera.aspect=aspect;this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld(true);
  }
}
