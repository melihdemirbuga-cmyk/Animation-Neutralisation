import {audioConfig} from '../config/AudioConfig';
import {seededRandom,canonicalTime} from '../core/Timeline';
import {timelineConfig} from '../config/TimelineConfig';
/** A slow suspended modal score; no beat, speech, stingers, or final harmonic resolution. */
export class Score {
  context:AudioContext|undefined;master:GainNode|undefined;source:AudioBufferSourceNode|undefined;voice:GainNode|undefined;
  buffer:AudioBuffer|undefined;ready:Promise<void>;muted=false;volume=audioConfig.volume;enabled=audioConfig.enabled;
  sourceOffset=0;startedAt=0;sourceRate=1;peak=0;rms=0;error='';lastPlaying=false;
  constructor(){this.ready=this.compose().catch(e=>{this.error=String(e);this.enabled=false;});}
  async compose(){
    const rate=audioConfig.sampleRate,duration=100,offline=new OfflineAudioContext(2,rate*duration,rate);
    const master=offline.createGain();master.gain.value=.42;master.connect(offline.destination);
    const filter=offline.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1700;filter.Q.value=.45;filter.connect(master);
    const reverb=offline.createConvolver(),random=seededRandom(98172),impulse=offline.createBuffer(2,rate*3.6,rate);
    for(let ch=0;ch<2;ch++){const a=impulse.getChannelData(ch);for(let i=0;i<a.length;i++)a[i]=(random()*2-1)*Math.pow(1-i/a.length,3)*.20;}
    reverb.buffer=impulse;const wet=offline.createGain();wet.gain.value=.30;reverb.connect(wet);wet.connect(master);
    const chords=[{at:0,notes:[146.832,220,293.665,329.628]},{at:18,notes:[130.813,195.998,293.665,440]},{at:38,notes:[116.541,174.614,261.626,329.628]},{at:58,notes:[146.832,220,261.626,329.628]},{at:78,notes:[146.832,220,293.665,329.628]}];
    for(const chord of chords)for(let n=0;n<chord.notes.length;n++){
      const pan=offline.createStereoPanner();pan.pan.value=(n-1.5)*.24;pan.connect(filter);pan.connect(reverb);
      for(let voice=0;voice<2;voice++){
        const oscillator=offline.createOscillator(),gain=offline.createGain();oscillator.type='sine';oscillator.frequency.value=chord.notes[n]*(voice===0?1:2);
        oscillator.detune.value=(voice===0?-1:1)*(1.3+n*.35);oscillator.connect(gain);gain.connect(pan);
        const begin=chord.at,end=Math.min(100,begin+29),level=voice===0?.066:.010;
        gain.gain.setValueAtTime(0,begin);gain.gain.linearRampToValueAtTime(level,Math.min(begin+6,end));gain.gain.setValueAtTime(level*.83,Math.min(begin+18,end));gain.gain.linearRampToValueAtTime(0,end);
        oscillator.start(begin);oscillator.stop(end);
      }
    }
    // A few soft glass-like harmonics add depth without marking chemical events.
    for(const [i,at] of [9,24,49,69,83].entries()){
      const o=offline.createOscillator(),g=offline.createGain(),p=offline.createStereoPanner();o.frequency.value=[587.33,440,523.25,659.25,587.33][i];o.type='sine';p.pan.value=i%2?.28:-.28;
      g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.008,at+1.8);g.gain.exponentialRampToValueAtTime(.00001,at+9);o.connect(g);g.connect(p);p.connect(filter);p.connect(reverb);o.start(at);o.stop(at+9);
    }
    const buffer=await offline.startRendering();let sum=0,peak=0;
    for(let ch=0;ch<2;ch++){
      const a=buffer.getChannelData(ch);for(let i=0;i<a.length;i++){
        const t=i/rate,fade=Math.min(1,t/audioConfig.fadeIn)*Math.max(0,Math.min(1,(audioConfig.fadeOutEnd-t)/(audioConfig.fadeOutEnd-audioConfig.fadeOutStart)));
        a[i]*=fade;peak=Math.max(peak,Math.abs(a[i]));
      }
    }
    const normalize=peak>0?.72/peak:1;
    for(let ch=0;ch<2;ch++){const a=buffer.getChannelData(ch);for(let i=0;i<a.length;i++){a[i]*=normalize;sum+=a[i]*a[i];}}
    this.peak=peak*normalize;this.rms=Math.sqrt(sum/(buffer.length*2));this.buffer=buffer;
  }
  async unlock(){
    if(!this.enabled)return;
    try{if(!this.context){this.context=new AudioContext();this.master=this.context.createGain();this.master.gain.value=this.muted?0:this.volume;this.master.connect(this.context.destination);}await this.context.resume();}catch(e){this.error=String(e);}
  }
  setVolume(value:number){this.volume=Math.max(0,Math.min(1,value));this.applyGain();}
  captureAudio(){
    if(!this.context||!this.master||this.context.state!=='running')throw new Error('Die Musik konnte nicht für den Export gestartet werden.');
    const destination=this.context.createMediaStreamDestination(),master=this.master;
    master.connect(destination);
    return {stream:destination.stream,release:()=>{try{master.disconnect(destination);}catch{}for(const track of destination.stream.getTracks())track.stop();}};
  }
  setMuted(value:boolean){this.muted=value;this.applyGain();}
  applyGain(){if(this.context&&this.master)this.master.gain.setTargetAtTime(this.muted?0:this.volume,this.context.currentTime,.035);}
  stop(){const source=this.source,voice=this.voice,ctx=this.context;this.source=undefined;this.voice=undefined;if(source){try{if(ctx&&voice){const now=ctx.currentTime;voice.gain.cancelScheduledValues(now);voice.gain.setValueAtTime(voice.gain.value,now);voice.gain.linearRampToValueAtTime(0,now+.015);source.stop(now+.016);source.onended=()=>{source.disconnect();voice.disconnect();};}else{source.stop();source.disconnect();}}catch{source.disconnect();}}}
  sync(time:number,playing:boolean,speed:number){
    const ctx=this.context,offset=canonicalTime(time);
    if(!playing||offset>=100||document.hidden){this.stop();this.lastPlaying=false;return;}
    if(!this.enabled||!ctx||ctx.state!=='running'||!this.buffer)return;
    const before=Math.max(0,time-.01),after=Math.min(timelineConfig.duration,time+.01);
    const rate=Math.max(.05,(canonicalTime(after)-canonicalTime(before))/(after-before))*speed;
    const expected=this.sourceOffset+(ctx.currentTime-this.startedAt)*this.sourceRate;
    if(!this.source||Math.abs(expected-offset)>.18||Math.abs(this.sourceRate-rate)>.005){
      this.stop();const source=ctx.createBufferSource(),voice=ctx.createGain();voice.gain.setValueAtTime(0,ctx.currentTime);voice.gain.linearRampToValueAtTime(1,ctx.currentTime+.015);source.buffer=this.buffer;source.playbackRate.value=rate;source.connect(voice);voice.connect(this.master!);source.start(0,Math.min(offset,99.999));this.voice=voice;
      this.source=source;this.sourceOffset=offset;this.startedAt=ctx.currentTime;this.sourceRate=rate;
    }
    this.lastPlaying=true;
  }
  state(){return {ready:!!this.buffer,unlocked:this.context?.state==='running',playing:!!this.source,muted:this.muted,volume:this.volume,peak:this.peak,rms:this.rms,offset:this.source&&this.context?this.sourceOffset+(this.context.currentTime-this.startedAt)*this.sourceRate:null,rate:this.sourceRate,error:this.error};}
  wav(start=0,seconds=12){
    if(!this.buffer)return '';
    const buffer=this.buffer,rate=buffer.sampleRate,length=Math.min(Math.floor(seconds*rate),buffer.length-Math.floor(start*rate)),bytes=new ArrayBuffer(44+length*4),view=new DataView(bytes);
    const str=(offset:number,text:string)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i));};str(0,'RIFF');view.setUint32(4,36+length*4,true);str(8,'WAVE');str(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,2,true);view.setUint32(24,rate,true);view.setUint32(28,rate*4,true);view.setUint16(32,4,true);view.setUint16(34,16,true);str(36,'data');view.setUint32(40,length*4,true);
    const offset=Math.floor(start*rate);for(let i=0;i<length;i++)for(let ch=0;ch<2;ch++)view.setInt16(44+i*4+ch*2,Math.max(-1,Math.min(1,buffer.getChannelData(ch)[offset+i]*this.volume))*32767,true);
    let binary='';const a=new Uint8Array(bytes);for(let i=0;i<a.length;i+=8192)binary+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(binary);
  }
}
