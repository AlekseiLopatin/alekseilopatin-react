const units = {
  length: [['m','cm',100], ['cm','mm',10], ['km','m',1000]],
  mass: [['kg','g',1000], ['g','mg',1000], ['t','kg',1000]],
  volume: [['L','mL',1000], ['L','cm³',1000], ['m³','L',1000]],
};
const extended = {
  length: [['km','cm',100000], ['m','mm',1000]],
  mass: [['kg','mg',1000000], ['t','g',1000000]],
  volume: [['m³','cm³',1000000], ['m³','mL',1000000]],
};
const families = Object.keys(units);
const pools = new Map();

// Store quantities as whole counts of the smaller unit. All factors are powers of ten.
function pool(family, tier, reverse) {
  const key = [family,tier,reverse].join('/');
  if (pools.has(key)) return pools.get(key);
  const rows = [];
  const pairs = tier === 'impossible' && !reverse ? extended[family] : units[family];
  for (const [large,small,factor] of pairs) {
    if (tier === 'hard' && factor !== 1000) continue;
    if (tier === 'impossible' && reverse && factor < 100) continue;
    const add = (amount,compound=false) => rows.push({large,small,factor,amount,compound});
    for (let i=1;i<=12;i++) {
      if (tier==='easy') add(i*factor);
      if (tier==='medium') {
        for (const hundredths of [10,20,25,40,50,60,75,80]) {
          const amount = (100*i+hundredths)*factor/100;
          if (Number.isInteger(amount)) add(amount);
        }
      }
      if (tier==='hard') {
        for (const tail of [3,7,8,15,35,75,105,209,405,806]) add((i-1)*1000+tail);
      }
      if (tier==='impossible') {
        if (reverse) {
          for (const tail of [3,7,9,15,28]) add(i*factor+tail,true);
        } else {
          for (const tail of [5,13,25,45,75,83,30,70]) {
            const amount = ((i-1)*100+tail)*factor/10000;
            if (Number.isInteger(amount)) add(amount);
          }
        }
      }
    }
  }
  pools.set(key,rows);
  return rows;
}

export function unitQuestions(topic,tier,count=1,random=Math.random) {
  const mixed = topic==='measure-mixed';
  const start = mixed ? Math.floor(random()*families.length) : families.indexOf(topic.slice(8));
  const offset = random()<0.5 ? 0 : 1;
  const remaining = new Map();
  return Array.from({length:count},(_,i)=>{
    const family = families[(start+(mixed?i:0))%families.length];
    const reverse = tier!=='easy' && (i+offset)%2===1;
    const key = family+reverse;
    if (!remaining.has(key)) remaining.set(key,[...pool(family,tier,reverse)]);
    const options = remaining.get(key);
    const [row] = options.splice(Math.floor(random()*options.length),1);
    const {large,small,factor,amount,compound} = row;
    const major = amount/factor;
    const whole = Math.floor(major), part = amount%factor;
    const left = compound ? `${whole} ${large} ${part} ${small}` : reverse ? `${amount} ${small}` : `${major} ${large}`;
    const target = reverse ? large : small;
    const answer = reverse ? `${major} ${large}` : `${amount} ${small}`;
    const calculation = compound ? `${whole} + ${part} ÷ ${factor}` : reverse ? `${amount} ÷ ${factor}` : `${major} × ${factor}`;
    return {kind:'practice',topic,layout:'calculation',prompt:`${left} = ___ ${target}`,answer,
      explanation:`1 ${large} = ${factor} ${small}.  ${calculation} = ${answer}.`,
      template:`units-${family}-${tier}`,skill:`${family} conversion`,facts:{...row,reverse,family}};
  });
}
