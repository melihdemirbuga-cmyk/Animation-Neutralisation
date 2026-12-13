type SceneTiming={start:number;end:number;title:string};
export const timelineConfig = {
  duration: 100,
  sceneDurations: [12,15,21,17,20,15],
  get scenes():SceneTiming[]{
    const titles=['Die Ausgangsstoffe','Zwei Gegensätze','Das überraschende Ereignis','In die unsichtbare Welt','Zwei Teilchenwelten','Der ungelöste Moment'];
    const scale=this.duration/this.sceneDurations.reduce((a,b)=>a+b,0);let start=0;
    return this.sceneDurations.map((length,i)=>{const end=i===this.sceneDurations.length-1?this.duration:start+length*scale,scene={start,end,title:titles[i]};start=end;return scene;});
  },
  events: {
    pipettesEnter: 12, dropRelease: 16.78, dropImpact: 17.15, indicatorSettled: 23.5,
    receiverEnter: 27, transferEnter: 29, pourStart: 32, pourEnd: 40,
    mixed: 44, diveStart: 52, diveEnd: 65, approachStart: 85, approachEnd: 91,
    finalStart: 91, finalEnd: 98
  }
};
