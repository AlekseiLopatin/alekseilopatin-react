import { it, expect } from 'vitest';
import * as conversions from './conversions';
import engine from './engine';
import saves from './saves';
import heroes from './heroes';
import { createBatch,awardManual,awardBatch,undoBatch,manualGains,abortBatch } from './rounds';

function rng(){let seed=789;return ()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);}
const setup=()=>{const state=engine.createState(),g=state.classes[0];g.batch=createBatch(g.students,'conversion-mixed','medium');return {state,g};};
it('conversion difficulty follows reduced denominators and exact decimal places in both directions',()=>{
  const random=rng();
  for(const topic of Object.keys(conversions.topics))for(const level of conversions.levels)for(let i=0;i<500;i++){
    const q=conversions.createQuestion(topic,level,random),f=q.facts,value=f.n/f.d;
    if(f.missing){expect(Number(q.answer)/f.targetD).toBe(value);}
    else if(f.reverse){const [n,d]=q.answer.split('/').map(Number);expect(n/d).toBe(value);expect(n).toBe(f.reducedN);expect(d).toBe(f.reducedD);}
    else expect(Number(q.answer)).toBe(value);
    if(level==='medium'){expect([4,20,25,50]).toContain(f.reducedD);expect((String(value).split('.')[1]||'').length).toBe(2);}
    if(level==='hard'){expect([8,40,125,200,250,500]).toContain(f.reducedD);expect((String(value).split('.')[1]||'').length).toBe(3);}
    if(level==='impossible')expect(value).toBeGreaterThan(1);
    expect(q.prompt+q.answer+q.explanation).not.toMatch(/NaN|undefined|Infinity/);
  }
});
it('new worksheets contain ten alternating directions; legacy five-question saves still load',()=>{
  const {state,g}=setup();expect(g.batch.questions).toHaveLength(10);expect(g.batch.results[0]).toHaveLength(10);
  expect(g.batch.questions.map(q=>q.facts.reverse)).toEqual([false,true,false,true,false,true,false,true,false,true]);
  expect(saves.validate(state).classes[0].batch.questions).toHaveLength(10);
  g.batch=createBatch(g.students,'decimal-convert','easy','written',1,5);
  expect(saves.validate(state).classes[0].batch.questions).toHaveLength(5);
});
it('manual award adds final XP once without leader multiplier or false accuracy records',()=>{
  const {state,g}=setup();g.batch.leader=0;g.batch.manualXP[0]='35';g.batch.manualXP[1]='100';
  expect(awardManual(g)).toBe(true);expect(g.students[0].xp).toBe(35);expect(g.students[1].xp).toBe(100);expect(g.skills).toBeUndefined();expect(g.students[0].turns).toBe(0);
  expect(awardManual(g)).toBe(false);expect(awardBatch(g)).toBe(false);
  const restored=saves.validate(JSON.parse(JSON.stringify(state))).classes[0];
  expect(restored.awardHistory[0].mode).toBe('manual');expect(restored.batch.phase).toBe('awarded');
  restored.students[1].appearance.glasses='square';restored.students[1].appearance.character=7;
  expect(undoBatch(restored)).toBe(true);expect(restored.students[1].xp).toBe(0);expect(restored.students[1].appearance.glasses).toBe(null);expect(restored.students[1].appearance.character).toBe(7);expect(restored.awardHistory[0].undone).toBe(true);expect(restored.batch.phase).toBe('solve');
  expect(saves.validate({...state,classes:[restored,...state.classes.slice(1)]}).classes[0].batch.manualXP[1]).toBe('100');
});
it('manual award validates input and excludes absentees; explicit zero can close a round',()=>{
  const {g}=setup();expect(awardManual(g)).toBe(false);
  for(const invalid of ['-1','1.5','1001','1e2','NaN']){g.batch.manualXP[0]=invalid;expect(manualGains(g)).toBe(null);expect(awardManual(g)).toBe(false);}
  g.batch.manualXP[0]='0';g.students[1].present=false;g.batch.manualXP[1]='100';
  expect(awardManual(g)).toBe(true);expect(g.students[1].xp).toBe(0);
});
it('draft XP and talking state survive reload and classes remain independent',()=>{
  const {state,g}=setup();g.talking=true;g.batch.manualXP[2]='42';const next=saves.validate(state);
  expect(next.classes[0].talking).toBe(true);expect(next.classes[0].batch.manualXP[2]).toBe('42');expect(next.classes[1].talking).toBeUndefined();
});
it('abort discards only unawarded work and draft XP; existing progress and history survive',()=>{
  const {state,g}=setup();g.students[0].xp=345;g.batch.manualXP[0]='99';g.batch.phase='review';g.batch.results[0][0]='correct';g.skills={};g.awardHistory=[];
  const before=structuredClone(g.students);
  expect(abortBatch(g)).toBe(true);expect(g.batch).toBe(null);expect(g.students).toEqual(before);expect(g.skills).toEqual({});expect(g.awardHistory).toEqual([]);expect(g.batchCounter).toBe(1);
  expect(saves.validate(state).classes[0].batchCounter).toBe(1);expect(abortBatch(g)).toBe(false);
  g.batch=createBatch(g.students,'decimal-convert','medium');g.batch.manualXP[0]='10';awardManual(g);expect(abortBatch(g)).toBe(false);expect(g.students[0].xp).toBe(355);
});
it('eight distinct SVG characters accept all unlocked accessories and preserve old IDs',()=>{
  expect(heroes.characters).toEqual(['Cat','Rabbit','Bear','Fox','Dragon','Robot','Owl','Panda']);
  const base=heroes.defaultAppearance(0),drawings=heroes.characters.map((_,i)=>heroes.svg({...base,character:i}));expect(new Set(drawings).size).toBe(8);
  for(let i=0;i<8;i++)for(const item of heroes.items){
    const appearance=heroes.sanitize({...base,character:i,[item.slot]:item.id},1000);
    expect(appearance[item.slot]).toBe(item.id);expect(heroes.svg(appearance)).not.toMatch(/undefined|NaN/);
  }
  expect(heroes.items.find(i=>i.id==='star').level).toBe(6);expect(heroes.items.find(i=>i.id==='cap').level).toBe(3);
});
