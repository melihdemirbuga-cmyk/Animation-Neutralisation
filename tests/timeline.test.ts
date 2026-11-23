import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Timeline,filmState,seededRandom,canonicalTime} from '../src/core/Timeline.ts';
import {timelineConfig} from '../src/config/TimelineConfig.ts';
test('beliebige Zeitsprünge sind reine Funktionen der Filmzeit',()=>{
  const expected=filmState(37);filmState(99);filmState(2);assert.deepEqual(filmState(37),expected);
  assert.equal(filmState(0).fill,0);assert.equal(filmState(48).fill,1);assert.equal(filmState(48).mixing,1);
});
test('die sechs Szenengrenzen und das offene Ende sind stabil',()=>{
  [0,12,27,48,65,85].forEach((t,i)=>assert.equal(filmState(t).scene,i));
  assert.equal(filmState(100).frozen,true);assert.equal(filmState(110).t,100);
});
test('Pause, Wiedergaberate und Ende',()=>{
  const clock=new Timeline();clock.advance(20);assert.equal(clock.time,0);clock.toggle();clock.speed=.5;clock.advance(10);assert.equal(clock.time,5);clock.seek(99);clock.advance(10);assert.equal(clock.time,100);assert.equal(clock.playing,false);clock.advance(20);assert.equal(clock.time,100);
});
test('Unterrichtsmodus stoppt an jeder Szene ohne die nächste Szene vorwegzunehmen',()=>{
  const clock=new Timeline();assert.equal(clock.mode,'guided');clock.toggle();
  [12,27,48,65,85,100].forEach((end,i)=>{
    clock.advance(1000);assert.equal(clock.time,end);assert.equal(clock.playing,false);assert.equal(clock.waitingAt,end);assert.equal(clock.activeScene,i);
    const hold=clock.presentationTime;clock.advance(10);assert.equal(clock.presentationTime,hold);
    if(i<5){assert.ok(hold<end);assert.equal(clock.continueScene(),true);assert.equal(clock.playing,true);assert.equal(clock.waitingAt,null);assert.equal(clock.activeScene,i+1);}
  });
  assert.equal(clock.presentationTime,100);clock.continueScene();assert.equal(clock.time,0);assert.equal(clock.playing,true);
});
test('Am Stück bleibt ohne Zwischenstopps; Zeitsprünge und Moduswechsel löschen alte Haltepunkte',()=>{
  const clock=new Timeline();clock.setMode('continuous');clock.restart();clock.advance(49);assert.equal(clock.time,49);assert.equal(clock.playing,true);assert.equal(clock.waitingAt,null);
  clock.setMode('guided');clock.seek(10);clock.advance(4);assert.equal(clock.waitingAt,12);clock.seek(60);assert.equal(clock.waitingAt,null);clock.toggle();clock.advance(10);assert.equal(clock.waitingAt,65);
  clock.setMode('continuous');assert.equal(clock.waitingAt,null);assert.equal(clock.playing,false);
});
test('Konfigurierte Gesamtdauer begrenzt auch interaktive Stopps',()=>{
  timelineConfig.duration=120;timelineConfig.sceneDurations=[7,13,23,19,24,14];
  const clock=new Timeline();clock.restart();for(let i=0;i<6;i++){clock.advance(1000);assert.equal(clock.playing,false);assert.equal(clock.activeScene,i);if(i<5)clock.continueScene();}
  assert.equal(clock.time,120);assert.equal(clock.presentationTime,120);
  timelineConfig.duration=100;timelineConfig.sceneDurations=[12,15,21,17,20,15];
});
test('fester Seed reproduziert dieselben Zufallswerte',()=>{
  const a=seededRandom(229117),b=seededRandom(229117);assert.deepEqual(Array.from({length:100},a),Array.from({length:100},b));
});
test('konfigurierbare Gesamtdauer und Szenendauer skalieren alle Filmzustände zusammen',()=>{
  timelineConfig.duration=120;
  assert.equal(canonicalTime(120),100);assert.ok(Math.abs(canonicalTime(60)-50)<1e-10);
  timelineConfig.sceneDurations=[12,15,21,17,40,15];
  const scenes=timelineConfig.scenes;assert.equal(canonicalTime(scenes[4].start),65);assert.equal(canonicalTime(scenes[5].start),85);assert.equal(canonicalTime(120),100);
  timelineConfig.duration=80;assert.equal(filmState(canonicalTime(80)).final,1);assert.equal(filmState(canonicalTime(80)).frozen,true);
  timelineConfig.duration=100;timelineConfig.sceneDurations=[12,15,21,17,20,15];
});
