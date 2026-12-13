export const fieldGLSL=/*glsl*/`
float hash(vec3 p){p=fract(p*.3183099+vec3(.13,.37,.71));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 advect(vec3 p,float t){float a=.62*sin(p.y*2.7+t*.39)+.22*t;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;p+=vec3(sin(p.y*4.1+t*.63)*.16,cos(p.z*3.2-t*.47)*.17,sin(p.x*3.7+t*.51)*.19);return p;}
float excess(vec3 p){
  if(uKind<1.5)return uKind<.5?1.:-1.;if(uMix>.9999)return 0.;
  float age=max(0.,uTime-32.);vec3 q=advect(p,age*.74);
  float fold=(noise(q*3.7+vec3(0,-age*.44,0))-.5)*1.1;
  float stretch=sin(q.y*6.+q.z*3.+age*.6)*.18;
  float depth=clamp((uHeight-p.y)/max(uHeight,.1),0.,1.);
  float boundary=mix(p.x,q.x,smoothstep(.05,.65,depth)*min(age*.22,.85))+min(age*.20,1.)*(fold+stretch);
  // Acid enters on the left; base on the right. Diffusion removes the signed excess.
  return -tanh(boundary*4.5)*pow(1.-uMix,1.65);
}
vec3 indicatorColor(float e){float acid=smoothstep(.025,.58,e),base=smoothstep(.025,.58,-e);return mix(mix(uNeutral,uAcid,acid),uBase,base);}
float indicatorDensity(vec3 p){
  if(uKind>1.5)return 1.;if(uTime<uImpact)return 0.;if(uIndicator>.9999)return 1.;
  float age=uTime-uImpact,depth=uHeight-p.y,head=age*.67;vec3 q=advect(p*1.8,age);
  vec2 center=vec2(sin(depth*5.4-age*.8),cos(depth*4.1+age*.65))*.10*min(age,1.);
  float width=.045+age*.052+depth*.052;
  float stem=exp(-dot(p.xz-center,p.xz-center)/(width*width));
  float bulb=exp(-pow((depth-head)/(.10+age*.11),2.))*exp(-dot(p.xz-center,p.xz-center)/pow(width*2.7,2.));
  float front=1.-smoothstep(head-.04,head+.28,depth);
  float filaments=.65+.35*sin(q.x*15.+q.z*12.+noise(q*5.)*4.);
  float plume=clamp((stem*.85+bulb*.80)*front*filaments,0.,1.);
  return mix(plume,1.,pow(uIndicator,2.7));
}
vec3 volumeColor(vec3 p,float path,float density,vec3 pigment){float thickness=1.-exp(-path*(.48+density*1.8));vec3 clear=vec3(.055,.11,.15);vec3 illuminated=pigment*(.50+.23*clamp(p.y/max(uHeight,.01),0.,1.));return mix(clear,illuminated,thickness*clamp(density*1.35,0.,1.));}
`;
export const liquidVertex=/*glsl*/`uniform float uHeight;varying vec3 vLocal,vWorld,vNormal;void main(){vec3 p=position;p.y*=uHeight;vLocal=p;vec4 w=modelMatrix*vec4(p,1.);vWorld=w.xyz;vNormal=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const liquidFragment=/*glsl*/`
uniform float uTime,uKind,uMix,uIndicator,uImpact,uRadius,uHeight,uSteps,uSlope,uPlane;uniform vec3 uAcid,uBase,uNeutral,uCamera;varying vec3 vLocal,vWorld,vNormal;
${fieldGLSL}
void main(){
  if(vLocal.y+uSlope*vLocal.x>uPlane+.003)discard;
  vec3 rd=normalize(vLocal-uCamera);float aa=dot(rd.xz,rd.xz),bb=dot(vLocal.xz,rd.xz),cc=dot(vLocal.xz,vLocal.xz)-uRadius*uRadius;
  float travel=(-bb+sqrt(max(0.,bb*bb-aa*cc)))/max(.00001,aa),dn=rd.y+uSlope*rd.x;
  float cap=rd.y>0.?(uHeight-vLocal.y)/max(.00001,rd.y):(-vLocal.y)/min(-.00001,rd.y);
  if(dn>.00001)cap=min(cap,(uPlane-vLocal.y-uSlope*vLocal.x)/dn);travel=clamp(min(travel,cap),0.,2.*uRadius+uHeight);
  vec3 optical=vec3(0.);float density=0.;
  for(int i=0;i<32;i++){if(float(i)>=uSteps)break;vec3 p=vLocal+rd*(float(i)+.5)*travel/uSteps;float d=indicatorDensity(p);optical+=indicatorColor(excess(p))*d/uSteps;density+=d/uSteps;}
  vec3 color=volumeColor(vLocal,travel,density,optical/max(density,.0001));
  float edge=pow(1.-abs(dot(normalize(vNormal),normalize(cameraPosition-vWorld))),4.);color+=vec3(.09,.16,.21)*edge;
  gl_FragColor=vec4(color,mix(.065,.88,clamp(density*1.65,0.,1.)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const surfaceVertex=/*glsl*/`
uniform float uTime,uRadius,uRipple,uEnergy,uPlane,uSlope,uImpact;varying vec3 vLocal,vNormal,vWorld;
float heightAt(vec2 p){float r=length(p),edge=pow(clamp(r/uRadius,0.,1.),20.),age=max(0.,uTime-uImpact);
float ring=sin(r*31.-age*16.)*exp(-pow((r-age*.67)/.19,2.))*uRipple*.017;
float flow=(sin(p.x*8.+uTime*2.4)*cos(p.y*6.-uTime*1.8)+sin(p.x*3.-p.y*5.+uTime))*uEnergy*.009;
return uPlane-uSlope*p.x-.018*(1.-edge)+(ring+flow)*(1.-edge);}
void main(){vec3 p=position;p.y=heightAt(p.xz);float e=.003;
float dx=(heightAt(p.xz+vec2(e,0))-heightAt(p.xz-vec2(e,0)))/(2.*e),dz=(heightAt(p.xz+vec2(0,e))-heightAt(p.xz-vec2(0,e)))/(2.*e);
vLocal=p;vNormal=normalize(mat3(modelMatrix)*vec3(-dx,1.,-dz));vec4 w=modelMatrix*vec4(p,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const surfaceFragment=/*glsl*/`
uniform float uTime,uKind,uMix,uIndicator,uImpact,uRadius,uHeight,uRipple,uEnergy;uniform vec3 uAcid,uBase,uNeutral;varying vec3 vLocal,vWorld,vNormal;
${fieldGLSL}
void main(){vec3 p=vLocal;if(p.y<0.||p.y>uHeight+.04)discard;float d=indicatorDensity(p);vec3 color=mix(vec3(.10,.19,.24),indicatorColor(excess(p))*.54,d);
vec3 eye=normalize(cameraPosition-vWorld),n=normalize(vNormal),r=reflect(-eye,n);float fresnel=.02+.98*pow(1.-abs(dot(eye,n)),5.);
float reflection=exp(-pow((r.x+.30)/.11,4.)-pow((r.z+.84)/.40,4.));color=mix(color,vec3(.42,.60,.73),fresnel*.4);color+=reflection*vec3(.23,.31,.34)*(.18+fresnel);
gl_FragColor=vec4(color,mix(.16,.88,d));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
