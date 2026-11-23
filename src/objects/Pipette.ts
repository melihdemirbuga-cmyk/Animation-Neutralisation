import * as THREE from 'three';
import { glassMaterial } from '../materials/GlassMaterial';
import { labelTexture } from './Labels';
import {chemistry} from '../config/ChemistryConfig';
export class Pipette extends THREE.Group {
  drop:THREE.Mesh;glass:THREE.Mesh;neck:THREE.Mesh;
  constructor(){
    super();
    const p=[[.027,0],[.045,.18],[.085,.58],[.085,1.55],[.09,1.6],[.06,1.62],[.06,.60],[.024,.20],[.012,.02]].map(([x,y])=>new THREE.Vector2(x,y));
    this.glass=new THREE.Mesh(new THREE.LatheGeometry(p,24),glassMaterial());this.glass.renderOrder=8;this.add(this.glass);
    const stock=new THREE.MeshPhysicalMaterial({color:chemistry.indicator.stock,roughness:.12,metalness:0,clearcoat:1});
    const inside=new THREE.Mesh(new THREE.CylinderGeometry(.048,.03,.82,20),stock);inside.position.y=1.03;this.add(inside);
    const bulb=new THREE.Mesh(new THREE.CapsuleGeometry(.135,.31,8,16),new THREE.MeshStandardMaterial({color:'#29343d',roughness:.5}));bulb.position.y=1.86;this.add(bulb);
    this.drop=new THREE.Mesh(new THREE.SphereGeometry(.088,24,16),stock);this.add(this.drop);
    this.neck=new THREE.Mesh(new THREE.CylinderGeometry(.018,.026,.12,16),stock);this.neck.position.y=-.045;this.add(this.neck);
    const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTexture(chemistry.labels.indicator,{width:768}),transparent:true,depthWrite:false}));tag.position.set(0,2.35,0);tag.scale.set(1.8,.45,1);this.add(tag);
  }
}
