import { useState } from 'react';
import { awardManual, manualGains, MAX_MANUAL_XP, undoBatch } from './rounds';

export default function QuickXP({ group:g, mutate }) {
  const [selected,setSelected]=useState([]),[amount,setAmount]=useState('10'),[confirm,setConfirm]=useState(false);
  const b=g.batch,gains=manualGains(g),locked=b.phase==='awarded';
  const entered=b.manualXP?.some(value=>value!=='');
  const ready=gains&&entered&&!locked;
  function setValue(i,value){mutate(c=>{if(c.batch.phase!=='awarded'&&c.students[i].present){c.batch.manualXP||=Array(30).fill('');c.batch.manualXP[i]=value;}});}
  function bulk(){if(!/^\d+$/.test(amount)||Number(amount)>MAX_MANUAL_XP)return;mutate(c=>{if(c.batch.phase==='awarded')return;c.batch.manualXP||=Array(30).fill('');selected.forEach(i=>{if(c.students[i].present)c.batch.manualXP[i]=amount;});});}
  return <div className="mb-quick-xp">
    <div className="mb-quick-tools"><p><strong>XP to add</strong> · Tab moves to the next student. Blank means 0.<br/>Amounts are final: no leader multiplier, no correctness statistics.</p><button disabled={locked} onClick={()=>setSelected(g.students.flatMap((s,i)=>s.present?[i]:[]))}>Select present</button><button disabled={locked} onClick={()=>setSelected([])}>Clear selection</button><label>Selected pupils<input aria-label="XP for selected pupils" type="number" min="0" max={MAX_MANUAL_XP} value={amount} onChange={e=>setAmount(e.target.value)}/></label><button disabled={locked||!selected.length||!/^\d+$/.test(amount)||Number(amount)>MAX_MANUAL_XP} onClick={bulk}>Set amount</button></div>
    <div className="mb-quick-grid">{g.students.map((s,i)=><label className="mb-quick-student" key={i}><input type="checkbox" tabIndex={-1} aria-label={`Select ${s.name}`} disabled={locked||!s.present} checked={selected.includes(i)} onChange={e=>setSelected(old=>e.target.checked?[...old,i]:old.filter(n=>n!==i))}/><span title={s.name}>{s.name}<small>{s.present?`${s.xp} XP`:'Absent'}</small></span><input aria-label={`XP to add for ${s.name}`} inputMode="numeric" type="number" min="0" max={MAX_MANUAL_XP} step="1" disabled={locked||!s.present} value={b.manualXP?.[i]??''} placeholder="0" onChange={e=>setValue(i,e.target.value)}/></label>)}</div>
    <div className="mb-stage-footer"><span role="status">{gains?`${gains.filter(n=>n>0).length} pupils · ${gains.reduce((a,b)=>a+b,0)} XP total`:`Enter whole numbers from 0 to ${MAX_MANUAL_XP}. Total XP must stay below 100,000,001.`}</span><button disabled={!g.batchUndo} onClick={()=>mutate(undoBatch)}>Undo last award</button><button className="mb-primary" disabled={!ready} onClick={()=>setConfirm(true)}>Review XP</button></div>
    {confirm&&<dialog className="mb-confirm" ref={node=>{if(node&&!node.open)node.showModal();}} onCancel={()=>setConfirm(false)} aria-label="Confirm manual XP"><h2>Add these XP amounts?</h2><p>This finishes the round. No answer marking is required. You can undo the award.</p><ul className="mb-xp-preview">{gains?.flatMap((n,i)=>n>0?[<li key={i}>{g.students[i].name}: +{n} XP</li>]:[])}</ul>{gains?.every(n=>n===0)&&<p>No XP will be added.</p>}<button autoFocus onClick={()=>setConfirm(false)}>Cancel</button><button className="mb-primary" onClick={()=>{mutate(awardManual);setConfirm(false);}}>Confirm XP</button></dialog>}
  </div>;
}
