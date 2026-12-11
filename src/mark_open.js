/* "Mark an answer" tab for the Open-ended trainer: read a made-up pupil answer to a 3-mark open-ended question and decide
   which mark (0-3) it deserves, then compare with the mark it was written to earn. The answers are the trainer's own sample
   answers worth 3, 2 and 1 marks. Host calls MKO.show({C,key,OQ,OPENX,LEVELS,esc,shuffle,tagOf}) to draw into #app. */
const MKO=(function(){
const SK='explainTrainer.markopen.v1';
let ST={};try{ST=JSON.parse(localStorage.getItem(SK))||{}}catch(e){}
const persist=()=>{try{localStorage.setItem(SK,JSON.stringify(ST))}catch(e){}};
const $=s=>document.querySelector(s);
let H,A=null,F={topic:'all'},KEY=null;
const stat=()=>{ST[H.key]=ST[H.key]||{n:0,exact:0,near:0,over:0,under:0,seen:{}};return ST[H.key]};
function pool(){return H.OQ.filter(q=>F.topic==='all'||q.topic.k===F.topic)}
function build(q){
 const x=H.OPENX[H.key][q.i];
 const all=[{m:3,t:q.links[0],why:'Every idea is relevant, the ideas are joined in a logical order, and the whole question is answered.'},
            {m:2,t:x.l2,why:x.w2},{m:1,t:x.l1,why:x.w1}];
 const a=H.shuffle(all.slice())[0];
 return {q,ans:a,pick:undefined,done:false};
}
function next(){
 const p=pool(),seen=stat().seen;
 return H.shuffle(p).sort((a,b)=>(seen[a.i]||0)-(seen[b.i]||0))[0];
}
function show(h){
 H=h;if(KEY!==h.key){KEY=h.key;A=null;F.topic='all'}
 const s=stat();
 if(!A){
  const topics=[];H.OQ.forEach(q=>{if(!topics.some(t=>t.k===q.topic.k))topics.push(q.topic)});
  $('#app').innerHTML=`<div class="card"><h2>Mark a pupil’s open-ended answer</h2>
  <p>Open-ended questions have no list of marking points: they are marked from <b>0 to 3 on how well the answer shows understanding</b>. You will see a question and a pupil’s answer. Decide which mark it deserves, then see the mark it was written to earn and what it is missing.</p>
  <div class="row"><label>Topic <select id="mot"><option value="all">All topics</option>${topics.map(t=>`<option value="${t.k}" ${F.topic===t.k?'selected':''}>${H.esc(t.n)}</option>`).join('')}</select></label></div>
  <div class="row" style="margin-top:8px"><button class="btn" id="mgo" ${pool().length?'':'disabled'}>Start marking</button><span class="mute">${pool().length} question${pool().length===1?'':'s'} available</span></div></div>`+stats();
  $('#mot').onchange=e=>{F.topic=e.target.value;show(H)};
  $('#mgo').onclick=()=>{A=build(next());show(H)};
  wire();return;
 }
 const q=A.q,m=A.ans.m;
 let r=`<div class="card"><span class="marks">3 marks</span><div class="src">${H.esc(q.topic.u)} · ${H.esc(q.topic.n)} · ${H.tagOf(q)}</div>
 ${q.ctx?`<div class="ctx">${H.esc(q.ctx)}</div>`:''}<div class="qtext">${H.esc(q.q)}</div></div>
 <div class="step"><h3><span class="badge">The pupil’s answer</span></h3><div class="reveal" style="background:#fff">${H.esc(A.ans.t)}</div></div>
 <div class="step"><h3><span class="badge b2">Your marking</span> Which mark does this answer deserve?</h3>
 <p class="mute" style="margin:0 0 6px">Think about whether the physics is correct and relevant, whether the ideas are linked in a logical order, and whether the whole question is answered.</p>
 <details><summary>Ideas a full-marks answer joins together</summary><ul class="pr">${q.ideas.map(t=>`<li>${H.esc(t)}</li>`).join('')}</ul></details>
 ${H.LEVELS.map(d=>{const v=+d[0];let c='rad';if(A.done)c+=v===m?' ok':(v===A.pick?' no':'');
   return `<label class="${c}" style="${A.done&&v===m?'background:#f1fbf5;border-radius:8px':(A.done&&v===A.pick?'background:#fff4f4;border-radius:8px':'')}"><input type="radio" name="mm" value="${v}" ${A.pick===v?'checked':''} ${A.done?'disabled':''}><span><b>${d[0]}</b> — ${H.esc(d[1])}</span></label>`}).join('')}`;
 if(!A.done)r+=`<p><button class="btn" id="msub" ${A.pick===undefined?'disabled':''}>Submit my mark</button></p>`;
 else{
  const d=A.pick-m;
  r+=`<div class="fb ${d===0?'ok':'no'}">You gave <b>${A.pick}</b> mark${A.pick===1?'':'s'}; this answer was written to earn <b>${m}</b>. ${d===0?'Well marked.':d>0?'You were too generous.':'You were too harsh.'}</div>
  <div class="reveal ${m===3?'':'prin'}"><b>${m===3?'Why this earns full marks':'What this answer is missing'}:</b> ${H.esc(A.ans.why)}</div>
  ${q.avoid?`<div class="avoid"><b>Careful:</b> ${H.esc(q.avoid)}</div>`:''}
  <div class="row"><button class="btn" id="mnx">Mark another answer</button><button class="btn ghost" id="mbk">Change topic</button></div>`;
 }
 r+='</div>';
 $('#app').innerHTML=r+stats();
 document.querySelectorAll('input[name=mm]').forEach(c=>c.onchange=()=>{A.pick=+c.value;const b=$('#msub');if(b)b.disabled=false});
 const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
 on('#msub',()=>{if(A.pick===undefined)return;A.done=true;const d=A.pick-m;
  s.n++;if(d===0)s.exact++;else if(Math.abs(d)===1)s.near++;if(d>0)s.over++;else if(d<0)s.under++;s.seen[q.i]=Date.now();persist();show(H)});
 on('#mnx',()=>{A=build(next());show(H);window.scrollTo(0,0)});
 on('#mbk',()=>{A=null;show(H)});
 wire();
}
function stats(){
 const s=stat();if(!s.n)return '';
 return `<div class="card"><h2>My marking — ${H.esc(H.C.short)}</h2>
 <p>Answers marked: <b>${s.n}</b>. Marked exactly right: <b>${s.exact}</b> (${Math.round(100*s.exact/s.n)}%). One mark out: <b>${s.near}</b>.</p>
 <p>${s.over>s.under?'You tend to be <b>too generous</b>: check that every idea is correct, relevant and linked before giving a high mark.':s.under>s.over?'You tend to be <b>too harsh</b>: look again for ideas that are made in different words and for links between them.':'Your marking is balanced: no tendency to be too generous or too harsh.'}</p>
 <button class="btn ghost" id="mreset">Clear my marking progress</button></div>`;
}
function wire(){const r=$('#mreset');if(r)r.onclick=()=>{if(confirm('Clear the saved marking progress for all courses in this browser?')){ST={};persist();A=null;show(H)}}}
return {show};
})();
