export const topics = {
  'decimal-convert': 'Fractions → decimals',
  'decimal-to-fraction': 'Decimals → fractions',
  'conversion-mixed': 'Mixed fraction & decimal conversions',
};
const gcd = (a,b) => b ? gcd(b,a%b) : a;
const choose = (values,random) => values[Math.floor(random()*values.length)];
export const levels = ['easy','medium','hard','impossible'];
const pools = {
  medium: [4,20,25,50],
  hard: [8,40,125,200,250,500],
  impossible: [8,40,125,200],
};
export function createQuestion(topic, difficulty='easy', random=Math.random, direction) {
  if(!topics[topic] || !levels.includes(difficulty)) throw new Error('Unknown conversion setting');
  const reverse=direction ? direction==='reverse' : topic==='decimal-to-fraction' || (topic==='conversion-mixed' && random()<.5);
  let n,d;
  if(difficulty==='easy') {
    d=choose([10,100],random);
    // Reverse Easy needs only place value, not a nontrivial reduction.
    const ns=Array.from({length:d-1},(_,i)=>i+1).filter(n=>!reverse||gcd(n,d)===1);
    n=choose(ns,random);
  } else {
    d=choose(pools[difficulty],random);
    n=choose(Array.from({length:d-1},(_,i)=>i+1).filter(n=>gcd(n,d)===1),random);
    if(difficulty==='impossible')n+=(1+Math.floor(random()*3))*d;
  }
  const value=n/d, decimal=String(value), factor=gcd(n,d), reducedN=n/factor,reducedD=d/factor;
  const fraction=`${reducedN}/${reducedD}`;
  const whole=Math.floor(n/d), remainder=n%d;
  const shown=difficulty==='impossible'?`${whole} ${remainder}/${d}`:`${n}/${d}`;
  if(reverse && difficulty==='impossible' && random()<.4) {
    const targetD=d*2,missingN=n*2;
    return {kind:'practice',topic,layout:'calculation',prompt:`${decimal} = □/${targetD}`,answer:String(missingN),
      explanation:`The missing numerator is ${decimal} × ${targetD} = ${missingN}. Check: ${missingN}/${targetD} = ${n}/${d} = ${decimal}.`,
      facts:{n,d,reverse,reducedN,reducedD,missing:true,targetD},skill:'Fraction and decimal conversion',template:'conversion-impossible-missing'};
  }
  return {kind:'practice',topic,layout:'calculation',prompt:reverse?`${decimal} → fraction`:`${shown} → decimal`,
    answer:reverse?fraction:decimal,
    explanation:reverse?`Use place value to write ${decimal} as a fraction over ${10**(decimal.split('.')[1]?.length||0)}. Reduce numerator and denominator by their greatest common factor: ${fraction}. An equivalent mixed number is also accepted.`:
      `${shown} = ${n} ÷ ${d} = ${decimal}.${whole ? ` Whole part: ${whole}; fractional part: ${remainder}/${d}.` : ''}`,
    facts:{n,d,reverse,reducedN,reducedD},skill:'Fraction and decimal conversion',template:`conversion-${difficulty}-${reverse?'reverse':'forward'}`};
}
