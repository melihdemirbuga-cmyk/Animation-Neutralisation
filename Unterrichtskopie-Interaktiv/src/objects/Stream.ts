import * as THREE from 'three';
export class Stream extends THREE.Mesh<THREE.BufferGeometry,THREE.MeshPhysicalMaterial> {
  positions:Float32Array; segments=28; radial=10;
  constructor(color:string){
    const geometry=new THREE.BufferGeometry();const positions=new Float32Array(29*11*3),indices:number[]=[];
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    for(let j=0;j<28;j++)for(let i=0;i<10;i++){const a=j*11+i,b=a+11;indices.push(a,b,a+1,b,b+1,a+1);}
    geometry.setIndex(indices);
    super(geometry,new THREE.MeshPhysicalMaterial({color,roughness:.09,metalness:0,clearcoat:1,transmission:0,thickness:.08,ior:1.33,envMapIntensity:.25}));this.positions=positions;this.frustumCulled=false;
  }
  update(t:number,side:number,top:number,bottom:number,strength:number){
    this.visible=strength>.005;if(!this.visible)return;
    for(let j=0;j<=this.segments;j++){
      const u=j/this.segments, x=side*(.70-.34*Math.sqrt(u)+.025*Math.sin(u*5.-t*3.));
      const r=.092*Math.sqrt(strength)/Math.pow(1.+u*3.,.25)*(1.+.035*Math.sin(u*25.-t*12.));
      for(let i=0;i<=this.radial;i++){const a=i/this.radial*Math.PI*2,k=(j*(this.radial+1)+i)*3;this.positions[k]=x+Math.cos(a)*r;this.positions[k+1]=top+(bottom-top)*u;this.positions[k+2]=Math.sin(a)*r;}
    }
    this.geometry.attributes.position.needsUpdate=true;this.geometry.computeVertexNormals();
  }
}
