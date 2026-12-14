import {it,expect} from 'vitest';
import {createBatch} from './rounds';
import engine from './engine';
import saves from './saves';
import {unitQuestions} from './unit-practice';

const scales = {
  length:{mm:1,cm:10,m:1000,km:1000000},
  mass:{mg:1,g:1000,kg:1000000,t:1000000000},
  volume:{'cm³':1,mL:1,L:1000,'m³':1000000},
};
for(const family of ['length','mass','volume','mixed']) {
  for(const tier of ['easy','medium','hard','impossible']) {
    it(`${family} / ${tier}: exact quantities, level and distinct prompts`,()=>{
      const topic='measure-'+family;
      const state=engine.createState(),group=state.classes[0];
      group.batch=createBatch(group.students,topic,tier);
      expect(saves.validate(state).classes[0].batch.questions).toHaveLength(10);
      for(const random of [()=>0,()=>0.99999,Math.random]){
        const sheet=unitQuestions(topic,tier,10,random);
        expect(new Set(sheet.map(q=>q.prompt)).size).toBe(10);
        const covered=new Set();
        for(const q of sheet){
          const [left,target]=q.prompt.split(' = ___ ');
          const [a,u,b,v]=left.split(' '), [answer,unit]=q.answer.split(' ');
          const category=Object.keys(scales).find(k=>Object.hasOwn(scales[k],u));
          covered.add(category);
          const scale=scales[category];
          expect(unit).toBe(target);
          expect(Number(answer)*scale[target]).toBeCloseTo(Number(a)*scale[u]+(b?Number(b)*scale[v]:0),5);
          expect(q.explanation).toContain(q.answer);
          const places=Math.max(...[a,answer].map(x=>x.split('.')[1]?.length||0));
          if(tier==='easy'){expect(places).toBe(0);expect(scale[u]).toBeGreaterThan(scale[target]);}
          if(tier==='medium'){expect(places).toBeGreaterThan(0);expect(places).toBeLessThan(3);}
          if(tier==='hard'){expect(places).toBe(3);expect((a.includes('.')?a:answer).split('.')[1]).toContain('0');}
          if(tier==='impossible')expect(Boolean(b)||scale[u]/scale[target]>=1000).toBe(true);
        }
        expect(covered.size).toBe(family==='mixed'?3:1);
      }
    });
  }
}
