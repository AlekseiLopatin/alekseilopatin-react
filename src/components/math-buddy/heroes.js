
  'use strict';
  const characters = ['Cat','Rabbit','Bear','Fox','Dragon','Robot','Owl','Panda'];
  const colors = {sky:'#93b3d3',sand:'#cfb28c',leaf:'#a6b985',lavender:'#c4a5cc',peach:'#dfac86',mint:'#8dbbb0'};
  const items = [
    {id:'round',slot:'glasses',name:'Round glasses',level:2},
    {id:'cap',slot:'hat',name:'Explorer cap',level:3},
    {id:'leaf',slot:'frame',name:'Forest frame',level:4},
    {id:'scarf',slot:'costume',name:'Adventure scarf',level:5},
    {id:'star',slot:'glasses',name:'Star glasses',level:6},
    {id:'crown',slot:'hat',name:'Hero crown',level:7},
    {id:'gold',slot:'frame',name:'Golden frame',level:8},
    {id:'cape',slot:'costume',name:'Superhero cape',level:9},
    {id:'wizard',slot:'hat',name:'Wizard hat',level:10},
    {id:'square',slot:'glasses',name:'Square glasses',level:2},
    {id:'sun',slot:'glasses',name:'Sunglasses',level:4},
    {id:'heart',slot:'glasses',name:'Heart glasses',level:5},
    {id:'cowboy',slot:'hat',name:'Cowboy hat',level:6},
    {id:'beanie',slot:'hat',name:'Winter beanie',level:7},
    {id:'tophat',slot:'hat',name:'Top hat',level:8}
  ].sort((a,b)=>a.level-b.level);
  const slots = ['glasses','hat','costume','frame'];
  const level = xp => 1+Math.floor(xp/100);
  const defaultAppearance = i => ({character:i%6,color:Object.keys(colors)[i%6],glasses:null,hat:null,costume:null,frame:null});
  function sanitize(appearance,xp,index=0){
    const a=appearance||{}, next=defaultAppearance(index);
    if(Number.isInteger(a.character)&&a.character>=0&&a.character<characters.length) next.character=a.character;
    if(Object.hasOwn(colors,a.color)) next.color=a.color;
    for(const slot of slots) next[slot]=items.some(item=>item.id===a[slot]&&item.slot===slot&&item.level<=level(xp))?a[slot]:null;
    return next;
  }
  function svg(appearance){
    const a=appearance, color=colors[a.color]||colors.sky;
    const features=[
      '<path d="M23 28L22 6L40 23M56 23L74 6L74 28"/>',
      '<ellipse cx="31" cy="18" rx="8" ry="17"/><ellipse cx="65" cy="18" rx="8" ry="17"/>',
      '<circle cx="25" cy="23" r="11"/><circle cx="71" cy="23" r="11"/>',
      '<path d="M20 34L13 4L40 24M56 24L83 4L76 34"/><path d="M65 69Q92 72 90 44L77 51L73 61Z"/><path d="M90 44L77 51L83 56Z" fill="#fff2d4"/>',
      '<path d="M24 55L3 26L5 61L26 69M72 55L93 26L91 61L70 69" fill="#9a78b5"/><path d="M28 26L23 6L40 23M56 23L73 6L68 26" fill="#f7d88c"/><path d="M66 65Q87 83 92 62L86 57Q84 72 72 59Z"/><path d="M42 22L48 5L54 22Z" fill="#f4bd6b"/>',
      '<path d="M48 22V8"/><circle cx="48" cy="6" r="4"/><rect x="12" y="31" width="9" height="21" rx="3"/><rect x="75" y="31" width="9" height="21" rx="3"/>',
      '<path d="M20 34L18 8L39 24M57 24L78 8L76 34"/><ellipse cx="20" cy="58" rx="12" ry="18"/><ellipse cx="76" cy="58" rx="12" ry="18"/>',
      '<circle cx="25" cy="23" r="12" fill="#35404b"/><circle cx="71" cy="23" r="12" fill="#35404b"/>'
    ][a.character];
    const frame=a.frame?`<rect x="3" y="2" width="90" height="77" rx="20" fill="none" stroke="${a.frame==='gold'?'#e3bb55':'#75aa73'}" stroke-width="3" stroke-dasharray="${a.frame==='gold'?'4 3':'12 4'}"/>`:'';
    const costume=a.costume==='cape'?'<path d="M28 51L12 78H84L68 51Z" fill="#9a5da5" stroke="#35493c" stroke-width="2"/>':'';
    const face=a.character===5?'<rect x="26" y="29" width="44" height="23" rx="5" fill="#3c5b52"/><path d="M33 37h8m14 0h8" stroke="#b0e6cb" stroke-width="4"/>':'<ellipse cx="36" cy="39" rx="3" ry="4" fill="#35493c"/><ellipse cx="60" cy="39" rx="3" ry="4" fill="#35493c"/><path d="M43 47Q48 53 53 47" fill="none" stroke="#35493c" stroke-width="2.2" stroke-linecap="round"/>';
    let glasses=a.glasses==='round'?'<g fill="none" stroke="#3b3148" stroke-width="2.5"><circle cx="35" cy="40" r="10"/><circle cx="61" cy="40" r="10"/><path d="M45 40H51"/></g>':a.glasses==='star'?'<g fill="#ffe18a" stroke="#735c35" stroke-width="1.5"><path d="M35 29L38 36L46 36L40 42L42 50L35 46L28 50L30 42L24 36L32 36Z"/><path d="M61 29L64 36L72 36L66 42L68 50L61 46L54 50L56 42L50 36L58 36Z"/></g>':'';
    let hat=a.hat==='cap'?'<path d="M24 25Q28 5 52 12Q68 15 70 26H20M55 26H81" fill="#4f8c78" stroke="#35493c" stroke-width="3"/>':a.hat==='crown'?'<path d="M27 24L23 8L38 15L48 3L58 15L73 8L69 24Z" fill="#e8c45d" stroke="#795f32" stroke-width="2"/>':a.hat==='wizard'?'<path d="M20 26L45 2L63 23L78 28Z" fill="#7564b3" stroke="#3b3148" stroke-width="2"/><path d="M43 12L47 17L40 17Z" fill="#ffe18a"/>':'';

    if(a.glasses==='square')glasses='<g fill="none" stroke="#34304d" stroke-width="3"><rect x="24" y="31" width="22" height="19" rx="2"/><rect x="50" y="31" width="22" height="19" rx="2"/><path d="M46 39H50"/></g>';
    if(a.glasses==='sun')glasses='<g fill="#283041" stroke="#191f29" stroke-width="2"><path d="M22 32H46L42 48H27ZM50 32H74L69 48H54Z"/><path d="M46 36H50"/><path d="M28 35L35 35M56 35L63 35" stroke="#bacce5"/></g>';
    if(a.glasses==='heart')glasses='<g fill="#e78fa4" stroke="#82485a" stroke-width="2"><path d="M35 50L24 39C17 28 31 24 35 33C40 24 53 28 46 39ZM61 50L50 39C43 28 57 24 61 33C66 24 79 28 72 39Z"/><path d="M46 37H50"/></g>';
    if(a.glasses==='star')glasses+='<path d="M46 39H50" stroke="#735c35" stroke-width="2"/>';
    if(a.hat==='cap')hat='<path d="M23 25Q24 5 48 7Q70 7 72 25Z" fill="#497d77" stroke="#35493c" stroke-width="2"/><path d="M48 8V24M46 25Q68 20 86 29L52 30" fill="#385e66" stroke="#35493c" stroke-width="2"/>';
    if(a.hat==='cowboy')hat='<path d="M24 25L28 8Q37 5 48 13Q60 5 68 8L72 25" fill="#b47b46" stroke="#62442d" stroke-width="2"/><path d="M10 20Q14 34 48 29Q82 34 86 20Q70 26 48 24Q26 26 10 20Z" fill="#cf9b60" stroke="#62442d" stroke-width="2"/><path d="M27 21H70" stroke="#62442d" stroke-width="4"/>';
    if(a.hat==='beanie')hat='<path d="M25 24Q25 5 48 5Q71 5 71 24" fill="#c67a73" stroke="#743d4f" stroke-width="2"/><circle cx="48" cy="5" r="4" fill="#f0c9ae"/><rect x="23" y="20" width="50" height="9" rx="3" fill="#ebaf99" stroke="#743d4f" stroke-width="2"/>';
    if(a.hat==='tophat')hat='<path d="M30 24L27 3H68L65 24Z" fill="#464168" stroke="#292844" stroke-width="2"/><path d="M29 19H66" stroke="#d4a44b" stroke-width="5"/><ellipse cx="48" cy="26" rx="32" ry="5" fill="#464168" stroke="#292844" stroke-width="2"/>';
    const head=a.character===3?'<path d="M21 27L48 22L75 27L70 46L48 65L26 46Z"/>':a.character===4?'<path d="M25 26Q48 14 68 26L77 48Q76 65 52 64L23 54Z"/>':`<rect x="19" y="19" width="58" height="43" rx="${a.character===5?9:20}"/>`;
    const mask=a.character===3?'<path d="M25 40L48 51L71 40L67 50L48 64L29 50Z" fill="#fff2d4"/><path d="M43 51H53L48 57Z" fill="#35493c"/>':a.character===4?'<ellipse cx="56" cy="53" rx="18" ry="10" fill="#b1cb8a"/><circle cx="62" cy="50" r="2" fill="#35493c"/><path d="M43 57Q51 62 60 57" fill="none" stroke="#35493c" stroke-width="2"/>':a.character===6?'<ellipse cx="35" cy="39" rx="15" ry="17" fill="#f6e1b8"/><ellipse cx="61" cy="39" rx="15" ry="17" fill="#f6e1b8"/><path d="M43 49L48 58L53 49Z" fill="#ca8739"/>':a.character===7?'<ellipse cx="35" cy="39" rx="11" ry="14" fill="#35404b"/><ellipse cx="61" cy="39" rx="11" ry="14" fill="#35404b"/><circle cx="35" cy="38" r="4" fill="white"/><circle cx="61" cy="38" r="4" fill="white"/>':'';
    return `<svg class="avatar" viewBox="0 0 96 82" aria-hidden="true">${frame}${costume}<g fill="${a.character===7?'#f6f0dd':color}" stroke="#35493c" stroke-width="2.4" stroke-linejoin="round">${features}<path d="M24 55Q15 70 28 74H69Q82 70 72 55"/>${head}</g>${mask}${face}${glasses}${hat}${a.costume==='scarf'?'<path d="M26 58H70V65H53V77H43V65H26Z" fill="#d47564" stroke="#864e46" stroke-width="2"/>':''}</svg>`;
  }
  const api={characters,colors,items,slots,level,defaultAppearance,sanitize,svg};
export default api;
