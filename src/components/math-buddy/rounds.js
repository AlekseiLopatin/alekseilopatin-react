import { unitQuestions } from './unit-practice';
import engine from './engine';
import heroes from './heroes';
import { withChoices } from './curriculum';
import * as conversions from './conversions';

export const statuses = ['unmarked', 'correct', 'attempt', 'none'];
export function createBatch(students, topic, difficulty, format = 'written', number = 1, count = 10) {
  if (![5,10].includes(count)) throw new Error('Invalid batch size');
  const units = topic.startsWith('measure-') ? unitQuestions(topic,difficulty,count) : null;
  const questions = [], seen = new Set();
  for (let i = 0; i < count; i++) {
    if (units) {
      questions.push(format === 'choice' ? withChoices(units[i]) : units[i]);
      continue;
    }
    let q;
    for (let tries = 0; tries < 30; tries++) {
      q = topic === 'conversion-mixed' ? conversions.createQuestion(topic,difficulty,Math.random,i%2?'reverse':'forward') : engine.createQuestion(topic, difficulty);
      const key = JSON.stringify(q);
      if (!seen.has(key)) { seen.add(key); break; }
    }
    questions.push(format === 'choice' && q.kind === 'practice' ? withChoices(q) : q);
  }
  const present = students.flatMap((s, i) => s.present ? [i] : []);
  // Rotate checking partners between rounds; no student checks their own work.
  const offset = present.length > 1 ? 1 + ((number - 1) % (present.length - 1)) : 0;
  const checkers = students.map(() => null);
  if (offset) present.forEach((id, i) => { checkers[id] = present[(i + offset) % present.length]; });
  return { number, topic, difficulty, format, questions, phase: 'solve', index: 0,
    revealed: Array(count).fill(false), manualXP: Array(30).fill(''), leader: null, checkers,
    results: students.map(s => Array(count).fill(s.present ? 'unmarked' : 'absent')), gains: null };
}
export function ready(batch) {
  return batch?.phase === 'review' && batch.revealed.every(Boolean) && batch.results.every(row => row.every(s => s !== 'unmarked'));
}
export function gain(row, leader = false) { return row.reduce((sum, s) => sum + ({ correct: 10, attempt: 3 }[s] || 0), 0) * (leader ? 2 : 1); }
export function awardBatch(group) {
  const b = group.batch;
  if (!ready(b)) return false;
  group.batchUndo = { batch: structuredClone(b), students: structuredClone(group.students), skills: structuredClone(group.skills || {}) };
  group.undo = null;
  group.skills ||= {};
  b.gains = group.students.map((s, i) => {
    const value = gain(b.results[i], b.leader === i); s.xp += value;
    if (b.leader === i) s.turns++;
    b.questions.forEach((q, j) => {
      const status = b.results[i][j];
      if (status === 'absent') return;
      const key = q.topic, rows = group.skills[key] ||= Array.from({ length: 30 }, () => ({ correct: 0, attempt: 0, none: 0 }));
      rows[i][status]++;
    });
    return value;
  });
  b.awardMode = 'detailed'; recordAward(group); b.phase = 'awarded'; return true;
}
export function undoBatch(group) {
  if (!group.batchUndo) return false;
  const old = group.batchUndo;
  old.students.forEach((s, i) => { s.appearance = heroes.sanitize(group.students[i].appearance, s.xp, i); });
  group.students = old.students; group.batch = old.batch; group.skills = old.skills;
  if (group.awardHistory?.length) group.awardHistory.at(-1).undone = true;
  group.batchUndo = null; return true;
}
export function recommendations(group) {
  return Object.entries(group.skills || {}).map(([topic, rows]) => {
    const totals = rows.reduce((a, r) => ({ correct: a.correct + r.correct, total: a.total + r.correct + r.attempt + r.none }), { correct: 0, total: 0 });
    return { topic, ...totals };
  }).filter(r => r.total > 0).sort((a, b) => a.correct / a.total - b.correct / b.total);
}

export const MAX_MANUAL_XP = 1000;
export function abortBatch(group) {
  if (!group.batch || group.batch.phase === 'awarded') return false;
  group.batchCounter = Math.max(group.batchCounter || 0, group.batch.number);
  group.batch = null;
  group.batchUndo = null;
  return true;
}
export function manualGains(group) {
  const values=group.batch?.manualXP;
  if(!Array.isArray(values)||values.length!==30)return null;
  const gains=values.map((raw,i)=>{
    if(!group.students[i].present)return 0;
    if(raw==='')return 0;
    if(typeof raw!=='string'||!/^\d+$/.test(raw))return NaN;
    const n=Number(raw);return n<=MAX_MANUAL_XP&&group.students[i].xp+n<=100000000?n:NaN;
  });
  return gains.every(Number.isSafeInteger)?gains:null;
}
function recordAward(group) {
  const b=group.batch;
  group.awardHistory=[...(group.awardHistory||[]),{round:b.number,mode:b.awardMode,gains:[...b.gains],undone:false}].slice(-100);
}
export function awardManual(group) {
  const b=group.batch,gains=manualGains(group);
  if(!b||b.phase==='awarded'||!gains||!b.manualXP.some(raw=>raw!==''))return false;
  group.batchUndo={batch:structuredClone(b),students:structuredClone(group.students),skills:structuredClone(group.skills||{})};
  group.undo=null;
  gains.forEach((n,i)=>{group.students[i].xp+=n;});
  b.gains=gains;b.awardMode='manual';recordAward(group);b.phase='awarded';
  return true;
}
