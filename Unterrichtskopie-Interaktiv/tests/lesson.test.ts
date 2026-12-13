import test from 'node:test';
import assert from 'node:assert/strict';
import {Timeline} from '../src/core/Timeline.ts';

test('Die ersten beiden Einstellungen laufen bis nach dem Indikator ohne Zwischenstopp',()=>{
  const clock=new Timeline();clock.restart();clock.advance(12);assert.equal(clock.time,12);assert.equal(clock.playing,true);assert.equal(clock.waitingAt,null);
  clock.advance(100);assert.equal(clock.time,27);assert.equal(clock.playing,false);assert.equal(clock.waitingAt,27);assert.equal(clock.namesRevealed,false);
});
test('Die Denkpause ist dauerhaft und nimmt das Mischgefäß nicht vorweg',()=>{
  const clock=new Timeline();clock.restart();clock.advance(40);clock.advance(300);assert.equal(clock.time,27);assert.ok(clock.presentationTime<27);
  clock.toggle();assert.equal(clock.playing,false);assert.equal(clock.namesRevealed,false);assert.equal(clock.continueScene(),false);
});
test('Namen aufdecken ist ein eigener Zwischenschritt ohne Wiedergabe',()=>{
  const clock=new Timeline();clock.restart();assert.equal(clock.revealNames(),false);clock.advance(27);assert.equal(clock.revealNames(),true);
  assert.equal(clock.namesRevealed,true);assert.equal(clock.waitingAt,27);assert.equal(clock.playing,false);clock.advance(50);assert.equal(clock.time,27);
});
test('Erst nach dem Aufdecken lässt sich das Mischen starten und es hält am Ende an',()=>{
  const clock=new Timeline();clock.restart();clock.advance(27);clock.revealNames();assert.equal(clock.continueScene(),true);clock.advance(100);
  assert.equal(clock.time,48);assert.equal(clock.waitingAt,48);assert.equal(clock.playing,false);clock.toggle();assert.equal(clock.playing,false);assert.equal(clock.time,48);
});
test('Auch Zeitsprünge überspringen die anfängliche Aufdeckpause nicht',()=>{
  const clock=new Timeline();clock.seek(48);assert.equal(clock.time,27);assert.equal(clock.waitingAt,27);assert.equal(clock.namesRevealed,false);
  clock.revealNames();clock.seek(48);assert.equal(clock.time,48);clock.seek(-10);assert.equal(clock.time,0);
});
test('Neustart verdeckt die Namen erneut',()=>{
  const clock=new Timeline();clock.seek(27);clock.revealNames();clock.continueScene();clock.advance(21);clock.restart();
  assert.equal(clock.namesRevealed,false);assert.equal(clock.time,0);assert.equal(clock.waitingAt,null);assert.equal(clock.playing,true);
});
test('Geschwindigkeit und durchgehender Modus umgehen die Pflichtstopps nicht',()=>{
  const clock=new Timeline();clock.setMode('continuous');clock.speed=1.5;clock.restart();clock.advance(40);assert.equal(clock.time,27);assert.equal(clock.playing,false);
});
