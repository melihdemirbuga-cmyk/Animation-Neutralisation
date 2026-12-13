import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {FXAAShader} from 'three/addons/shaders/FXAAShader.js';
import {visual,type Quality} from '../config/VisualConfig';
import {filmState,smooth} from './Timeline';
import type {Laboratory} from '../scenes/Laboratory';
import type {MolecularWorld} from '../scenes/MolecularWorld';
const compositeFragment=/*glsl*/`
uniform sampler2D uLab,uMolecular;uniform float uModel,uFinal,uTime,uPost;uniform vec2 uResolution;varying vec2 vUv;
vec3 lab(vec2 uv){return texture2D(uLab,uv).rgb;}
void main(){
  vec2 uv=vUv;vec3 a=lab(uv),b=texture2D(uMolecular,uv).rgb;
  // A focus pull accompanies the continuous zoom; it never blacks out the image.
  float edge=smoothstep(.12,.62,length(uv-.5));
  float blur=sin(uModel*3.14159)*edge*.003*uPost;
  if(blur>.00001)a=(a*2.+lab(uv+vec2(blur,0))+lab(uv-vec2(blur,0))+lab(uv+vec2(0,blur))+lab(uv-vec2(0,blur)))/6.;
  float radial=length((uv-vec2(.48,.51))*vec2(1.4,1.));
  float reveal=smoothstep(radial*.17,radial*.17+.81,uModel);
  if(uModel>.999)reveal=1.;
  vec3 color=mix(a,b,reveal);
  float bottom=1.-smoothstep(.43,.62,uv.y);
  vec3 finalImage=mix(a,b,bottom);
  color=mix(color,finalImage,uFinal);
  color*=1.-.15*pow(length((uv-.5)*vec2(1.1,.85)),2.)*uPost;
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
export class FilmRenderer {
  renderer:THREE.WebGLRenderer;environment:THREE.Texture;labTarget:THREE.WebGLRenderTarget;modelTarget:THREE.WebGLRenderTarget;glassTarget:THREE.WebGLRenderTarget;
  compositeScene=new THREE.Scene();screenCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);composite:THREE.ShaderMaterial;
  composer:EffectComposer;fxaa:ShaderPass;quality:Quality='high';width=1;height=1;adaptiveScale=1;
  constructor(canvas:HTMLCanvasElement){
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});
    this.renderer.setClearColor(visual.background);this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=visual.exposure;this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    const pmrem=new THREE.PMREMGenerator(this.renderer),room=new RoomEnvironment();this.environment=pmrem.fromScene(room,.04).texture;room.dispose();pmrem.dispose();
    const params={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true};
    this.labTarget=new THREE.WebGLRenderTarget(1,1,params);this.modelTarget=new THREE.WebGLRenderTarget(1,1,params);this.glassTarget=new THREE.WebGLRenderTarget(1,1,params);
    this.composite=new THREE.ShaderMaterial({uniforms:{uLab:{value:this.labTarget.texture},uMolecular:{value:this.modelTarget.texture},uModel:{value:0},uFinal:{value:0},uTime:{value:0},uPost:{value:1},uResolution:{value:new THREE.Vector2(1,1)}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:compositeFragment,depthTest:false,depthWrite:false});
    this.compositeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.composite));
    this.composer=new EffectComposer(this.renderer,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType}));
    this.composer.addPass(new RenderPass(this.compositeScene,this.screenCamera));this.composer.addPass(new OutputPass());this.fxaa=new ShaderPass(FXAAShader);this.composer.addPass(this.fxaa);
  }
  resize(width:number,height:number){
    this.width=width;this.height=height;
    const ratio=Math.min(devicePixelRatio||1,visual.quality[this.quality].pixelRatio)*this.adaptiveScale;
    this.renderer.setPixelRatio(ratio);this.renderer.setSize(width,height,false);this.composer.setPixelRatio(ratio);this.composer.setSize(width,height);
    this.labTarget.setSize(Math.round(width*ratio),Math.round(height*ratio));this.modelTarget.setSize(Math.round(width*ratio),Math.round(height*ratio));
    this.glassTarget.setSize(Math.round(width*ratio),Math.round(height*ratio));
    this.fxaa.material.uniforms.resolution.value.set(1/(width*ratio),1/(height*ratio));this.composite.uniforms.uResolution.value.set(width*ratio,height*ratio);
  }
  setQuality(quality:Quality){this.quality=quality;this.adaptiveScale=1;this.renderer.shadowMap.enabled=visual.quality[quality].shadows;this.composite.uniforms.uPost.value=visual.quality[quality].post?1:0;this.resize(this.width,this.height);}
  render(t:number,lab:Laboratory,model:MolecularWorld,labCamera:THREE.Camera,modelBlend?:number){
    const state=modelBlend===undefined?filmState(t):{model:modelBlend,final:0};this.composite.uniforms.uModel.value=state.model;this.composite.uniforms.uFinal.value=state.final;this.composite.uniforms.uTime.value=t;
    if(state.model<1||state.final>0){
      lab.prepareCamera(labCamera);
      if(this.quality!=='low'){
        lab.setGlassCapture(true,this.glassTarget.texture,this.glassTarget.width,this.glassTarget.height);
        this.renderer.setRenderTarget(this.glassTarget);this.renderer.render(lab.scene,labCamera);
      }
      lab.setGlassCapture(false,this.glassTarget.texture,this.glassTarget.width,this.glassTarget.height,this.quality!=='low');
      this.renderer.setRenderTarget(this.labTarget);this.renderer.render(lab.scene,labCamera);
    }
    if(state.model>0){this.renderer.setRenderTarget(this.modelTarget);this.renderer.render(model.scene,model.camera);}
    this.renderer.setRenderTarget(null);
    if(visual.quality[this.quality].post)this.composer.render();else this.renderer.render(this.compositeScene,this.screenCamera);
  }
  adapt(averageFrame:number){
    if(!visual.adaptiveResolution)return;
    const limit=this.quality==='low'?31.5:23;
    if(averageFrame>limit&&this.adaptiveScale>.65){this.adaptiveScale=Math.max(.65,this.adaptiveScale-.1);this.resize(this.width,this.height);}
    else if(averageFrame<19&&this.adaptiveScale<1){this.adaptiveScale=Math.min(1,this.adaptiveScale+.05);this.resize(this.width,this.height);}
  }
}
