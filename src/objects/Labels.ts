import * as THREE from 'three';
export function labelTexture(text: string, options: { color?: string; sub?: string; bg?: boolean; width?: number } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = options.width ?? 768; canvas.height = options.bg?256:192;
  const c=canvas.getContext('2d')!;
  if(options.bg) { c.fillStyle='rgba(10,25,36,.40)'; c.beginPath(); c.roundRect(2,2,canvas.width-4,252,12); c.fill(); c.strokeStyle='rgba(170,205,220,.13)'; c.lineWidth=2; c.stroke(); }
  c.fillStyle=options.color??'#e4edf1'; c.textAlign='center'; c.textBaseline='middle';
  c.font=`500 ${options.sub ? 78 : 90}px "Segoe UI",Arial,sans-serif`;
  const measured=c.measureText(text).width;if(measured>canvas.width-48)c.font=`500 ${Math.floor((options.sub?78:90)*(canvas.width-48)/measured)}px "Segoe UI",Arial,sans-serif`;
  if(!options.bg){c.strokeStyle='rgba(5,15,25,.85)';c.lineWidth=4;c.lineJoin='round';c.strokeText(text,canvas.width/2,options.sub?92:96);}
  c.fillText(text,canvas.width/2,options.sub?92:96);
  if(options.sub){ c.fillStyle='#c1d4df';c.font='40px "Segoe UI",Arial,sans-serif';c.fillText(options.sub,canvas.width/2,180); }
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace; texture.anisotropy=4;return texture;
}
export function spriteLabel(text: string, width = 1.1, color?: string) {
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTexture(text,{color,width:384}),transparent:true,depthWrite:false,depthTest:false}));
  s.scale.set(width,width*192/384,1);s.renderOrder=20;return s;
}
