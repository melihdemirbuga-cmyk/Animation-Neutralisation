import * as THREE from 'three';
const vertex=/*glsl*/`varying vec3 vWorld,vNormal;varying vec3 vViewNormal;
void main(){vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;vNormal=normalize(mat3(modelMatrix)*normal);vViewNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
/** Shared scene capture includes liquid, so the walls refract the actual contents. */
export function glassMaterial(){return new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,side:THREE.FrontSide,forceSinglePass:true,
  uniforms:{uBackground:{value:null},uResolution:{value:new THREE.Vector2(1,1)},uRefraction:{value:0},uThickness:{value:.045}},
  vertexShader:vertex,
  fragmentShader:/*glsl*/`uniform sampler2D uBackground;uniform vec2 uResolution;uniform float uRefraction,uThickness;
  varying vec3 vWorld,vNormal,vViewNormal;
  void main(){vec3 n=normalize(vNormal),eye=normalize(cameraPosition-vWorld);float nv=abs(dot(n,eye));
    float fresnel=.036+.964*pow(1.-nv,5.);vec3 r=reflect(-eye,n);
    float softbox=exp(-pow((r.x+.52)/.19,4.)-pow((r.y-.50)/.66,4.));
    float rimbox=exp(-pow((r.x-.76)/.12,4.)-pow((r.y-.20)/.82,4.));
    vec3 reflection=vec3(.12,.21,.29)+softbox*vec3(.90,.96,1.)+rimbox*vec3(.38,.63,.84);
    vec2 uv=gl_FragCoord.xy/uResolution;vec2 offset=normalize(vViewNormal).xy*uThickness*.13*(1.-nv*.55);
    vec3 refracted=texture2D(uBackground,clamp(uv+offset,vec2(.001),vec2(.999))).rgb;
    refracted*=mix(vec3(.965,.988,1.),vec3(1.),nv);
    vec3 color=mix(refracted,reflection,fresnel*.80);float edge=pow(1.-nv,3.);
    if(uRefraction<.5){color=reflection;gl_FragColor=vec4(color,.012+edge*.23+softbox*.045);}
    else gl_FragColor=vec4(color,mix(.94,.07,smoothstep(.80,.98,abs(n.y))));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
});}
