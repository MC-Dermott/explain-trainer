/* "Mark an answer" tab for the Explain trainer: be the examiner and tick the marks a made-up pupil answer earns.
   Self-contained (own helpers and storage key); the host page calls MKE.show(course, courseKey) to draw it into #app. */
const MKE=(function(){
const SK='explainTrainer.mark.v1';
let ST={};try{ST=JSON.parse(localStorage.getItem(SK))||{}}catch(e){}
const persist=()=>{try{localStorage.setItem(SK,JSON.stringify(ST))}catch(e){}};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let C,CKEY,QS,TOP,A=null,F={src:'all',topic:'all'},INIT=null;
function init(c,k){
 if(INIT===k)return;INIT=k;C=c;CKEY=k;TOP={};C.topics.forEach(t=>TOP[t.k]=t);
 QS=C.raw.map((r,i)=>({i,id:C.idp+i,t:r[0],src:r[1],ctx:r[2],q:r[3],links:r[5],pts:r[6],avoid:r[7]||null,gate:!!r[8],orig:/^Original/.test(r[1]),open:r[10]==='open'}))
  .filter(q=>!q.open&&q.pts.length>=2&&q.links.length>1);
 ST[k]=ST[k]||{n:0,exact:0,judged:0,right:0,over:0,under:0,seen:{}};
 A=null;F.topic='all';
}
const app={set html(v){$('#app').innerHTML=v+statsHTML();wireStats()}};
const tagOf=q=>q.orig?'<span class="tag own">Original question</span>':'<span class="tag sqa">SQA past paper</span>';
function pool(){return QS.filter(q=>(F.src==='all'||(F.src==='sqa'?!q.orig:q.orig))&&(F.topic==='all'||q.t===F.topic))}
function pick(){
 const p=pool();if(!p.length)return null;
 const seen=ST[CKEY].seen;
 // least-recently-marked questions first
 return shuffle(p).sort((a,b)=>(seen[a.id]||0)-(seen[b.id]||0))[0];
}
// Build a made-up pupil answer: some marking points, in order, plus (usually) one common mistake.
function build(q){
 const n=q.pts.length;let inc;
 const r=Math.random();
 if(r<.2)inc=q.pts.map((_,i)=>i);                       // full marks
 else{const k=1+Math.floor(Math.random()*(n-1));inc=shuffle(q.pts.map((_,i)=>i)).slice(0,k).sort((a,b)=>a-b)}
 const segs=inc.map(i=>({t:q.pts[i],pt:i}));
 let wrong=null;
 if(Math.random()<.65||!inc.length){wrong=q.links[1+Math.floor(Math.random()*(q.links.length-1))];
  segs.splice(Math.floor(Math.random()*(segs.length+1)),0,{t:wrong,pt:-1})}
 const gateFail=q.gate&&!inc.includes(0);
 const earned=gateFail?[]:inc;
 return {q,segs,inc,earned,gateFail,ticks:{},done:false};
}
function mark(){
 if(!A){
  const topics=C.topics.filter(t=>QS.some(q=>q.t===t.k));
  app.html=`<div class="card"><h2>Mark a pupil’s answer</h2>
  <p>You will see a question, its marking points and a pupil’s answer. <b>Tick the marks you would award</b>, but only for points the answer clearly makes. Some answers include a mistaken statement that earns nothing, and in some questions a wrong first point means no marks at all. Then see how your marking compares.</p>
  <div class="row"><label>Topic <select id="ft"><option value="all">All topics</option>${topics.map(t=>`<option value="${t.k}" ${F.topic===t.k?'selected':''}>${esc(t.n)}</option>`).join('')}</select></label>
  <label>Questions <select id="fs"><option value="all">All questions</option><option value="sqa" ${F.src==='sqa'?'selected':''}>SQA past papers only</option><option value="own" ${F.src==='own'?'selected':''}>Original questions only</option></select></label></div>
  <div class="row" style="margin-top:8px"><button class="btn" id="go">Start marking</button><span class="mute">${pool().length} questions available</span></div></div>`;
  $('#ft').onchange=e=>{F.topic=e.target.value;mark()};$('#fs').onchange=e=>{F.src=e.target.value;mark()};
  $('#go').onclick=()=>{const q=pick();if(!q)return alert('No questions match those choices.');A=build(q);mark()};
  return;
 }
 const q=A.q,n=q.pts.length;
 let h=`<div class="card"><span class="marks">${n} mark${n>1?'s':''}</span><div class="src">${esc(TOP[q.t].u)} · ${esc(TOP[q.t].n)} · ${q.orig?'':esc(q.src)+' '}${tagOf(q)}</div>
 ${q.ctx?`<div class="ctx">${esc(q.ctx)}</div>`:''}<div class="qtext">${esc(q.q)}</div></div>
 <div class="step"><h3><span class="badge">The pupil’s answer</span></h3>
 <div class="reveal" style="background:#fff">${A.segs.map(s=>`<span class="seg ${A.done?(s.pt<0?'bad':(A.earned.includes(s.pt)?'good':'')):''}">${esc(s.t)}${A.done&&s.pt<0?' <b>— a mistaken statement: no mark</b>':''}</span>`).join('')}</div></div>
 <div class="step"><h3><span class="badge b2">Your marking</span> Which marks does the answer earn?</h3>
 <p class="mute" style="margin:0 0 6px">One mark per point, if the answer clearly makes it. Do not give marks for incorrect statements.${q.gate?' <b>In this question the first point must be right to score the rest.</b>':''}</p>`;
 q.pts.forEach((p,i)=>{
  const t=A.ticks[i]||false,should=A.earned.includes(i),inAns=A.inc.includes(i);
  let cls='mkrow',note='';
  if(A.done){cls+=(t===should)?' ok':' no';
   note=t===should?'':` <b>${should?'The answer does make this point, so it earns the mark.':(A.gateFail&&inAns?'The first point is missing, so no further marks can be given.':'The answer does not make this point.')}</b>`}
  h+=`<label class="${cls}"><input type="checkbox" data-i="${i}" ${t?'checked':''} ${A.done?'disabled':''}><span>${esc(p)}${note}</span></label>`});
 if(!A.done)h+=`<p><button class="btn" id="mksub">Submit my marking</button></p>`;
 else{
  const got=Object.keys(A.ticks).filter(i=>A.ticks[i]).length,exp=A.earned.length;
  const right=q.pts.filter((_,i)=>!!A.ticks[i]===A.earned.includes(i)).length;
  h+=`<div class="fb ${got===exp&&right===n?'ok':'no'}">You gave <b>${got}</b> mark${got===1?'':'s'}; the answer earns <b>${exp}</b>. You judged ${right} of ${n} points correctly.${got>exp?' You were too generous: look for the points the answer does not actually make.':got<exp?' You were too harsh: the answer does make points you did not credit.':right<n?' The total matches but the marks were awarded to the wrong points.':' Well marked.'}</div>
  ${A.gateFail?`<div class="tip">The pupil’s first point is missing, so even though later points appear, the answer scores 0 for this question.</div>`:''}
  ${A.segs.some(s=>s.pt<0)?`<div class="tip"><b>The mistaken statement</b> (shaded red) sounds plausible but is a common error. It earns no mark and, in an exam, would be worth looking out for.</div>`:''}
  ${q.avoid?`<div class="avoid"><b>Careful:</b> ${esc(q.avoid)}</div>`:''}
  <div class="row"><button class="btn" id="nx">Mark another answer</button><button class="btn ghost" id="bk">Change topic</button></div>`}
 h+='</div>';
 app.html=h;
 document.querySelectorAll('[data-i]').forEach(c=>c.onchange=()=>{A.ticks[+c.dataset.i]=c.checked});
 const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
 on('#mksub',()=>{A.done=true;const s=ST[CKEY];const got=Object.keys(A.ticks).filter(i=>A.ticks[i]).length,exp=A.earned.length;
  s.n++;if(got===exp&&q.pts.every((_,i)=>!!A.ticks[i]===A.earned.includes(i)))s.exact++;s.judged+=n;s.right+=q.pts.filter((_,i)=>!!A.ticks[i]===A.earned.includes(i)).length;
  if(got>exp)s.over++;else if(got<exp)s.under++;s.seen[q.id]=Date.now();persist();mark()});
 on('#nx',()=>{const q2=pick();A=build(q2);mark();window.scrollTo(0,0)});
 on('#bk',()=>{A=null;mark()});
}

function statsHTML(){
 const s=ST[CKEY];if(!s||!s.n)return '';const acc=s.judged?Math.round(100*s.right/s.judged):0;
 return `<div class="card"><h2>My marking — ${esc(C.short)}</h2>
 <p>Answers marked: <b>${s.n}</b>. Marked exactly right: <b>${s.exact}</b>. Individual points judged correctly: <b>${acc}%</b>.</p>
 <p>${s.over>s.under?'You tend to be <b>too generous</b>: you award marks for points the answer does not clearly make. Check every point against the wording of the answer.':s.under>s.over?'You tend to be <b>too harsh</b>: look again for points that are made in different words.':'Your marking is balanced: no tendency to be too generous or too harsh.'}</p>
 <button class="btn ghost" id="mkreset">Clear my marking progress</button></div>`;
}
function wireStats(){const r=$('#mkreset');if(r)r.onclick=()=>{if(confirm('Clear the saved marking progress for all courses in this browser?')){ST={};persist();INIT=null;A=null;init(C,CKEY);mark()}}}
return {show(c,k){init(c,k);mark()}};
})();
