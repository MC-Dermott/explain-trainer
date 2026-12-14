/* Save / move progress: export the browser's saved progress to a file, import it on another device. Shared by both pages. */
const PIO={
 keys:['higherExplainTrainer.v1','explainTrainer.flash.v1','explainTrainer.flash.limit','explainTrainer.open.v1','explainTrainer.mark.v1','explainTrainer.markopen.v1','explainTrainer.course'],
 html(){return '<div class="card"><h2>Save or move my progress</h2><p class="mute">Your progress is stored only in this browser on this device. Download a file to back it up, or to carry it to another device or browser, then load it there. It covers both the Explain Question Trainer and the flashcards, for every course. Loading a file replaces the progress already saved on that device.</p><div class="row"><button class="btn" id="pioExp">Download my progress</button><label class="btn ghost" style="cursor:pointer">Load a progress file<input type="file" id="pioImp" accept=".json,application/json" hidden></label></div><div id="pioMsg" class="mute" style="margin-top:8px"></div></div>'},
 say(t,bad){const m=document.getElementById('pioMsg');if(m){m.textContent=t;m.style.color=bad?'#b3261e':'#1b7f4b'}},
 wire(){
  const ex=document.getElementById('pioExp'),im=document.getElementById('pioImp');if(!ex||!im)return;
  ex.onclick=()=>{
   const data={};try{PIO.keys.forEach(k=>{const v=localStorage.getItem(k);if(v!==null)data[k]=v})}catch(e){return PIO.say('This browser is blocking saved progress, so there is nothing to download.',true)}
   if(!Object.keys(data).length)return PIO.say('No progress saved in this browser yet.',true);
   const blob=new Blob([JSON.stringify({app:'explain-trainer-progress',version:1,saved:new Date().toISOString(),data})],{type:'application/json'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='explain-trainer-progress-'+new Date().toISOString().slice(0,10)+'.json';
   document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
   PIO.say('Downloaded. Keep the file somewhere safe, then use “Load a progress file” on any other device.');
  };
  im.onchange=()=>{
   const f=im.files[0];if(!f)return;if(f.size>5e6)return PIO.say('That file is too big to be a progress file.',true);
   const rd=new FileReader();
   rd.onload=()=>{
    let j;try{j=JSON.parse(rd.result)}catch(e){return PIO.say('That is not a progress file (it could not be read).',true)}
    if(!j||j.app!=='explain-trainer-progress'||!j.data||typeof j.data!=='object')return PIO.say('That is not a progress file from this trainer.',true);
    const ks=Object.keys(j.data).filter(k=>PIO.keys.includes(k));if(!ks.length)return PIO.say('The file contains no progress.',true);
    for(const k of ks){if(typeof j.data[k]!=='string')return PIO.say('The file looks damaged.',true);if(k.endsWith('.v1')){try{JSON.parse(j.data[k])}catch(e){return PIO.say('The file looks damaged.',true)}}}
    if(!confirm('Replace the progress saved on this device with the file from '+(j.saved||'').slice(0,10)+'?'))return;
    try{ks.forEach(k=>localStorage.setItem(k,j.data[k]))}catch(e){return PIO.say('This browser would not save the progress.',true)}
    location.reload();
   };
   rd.readAsText(f);im.value='';
  };
 }
};

/* The same menu on every trainer page: shows where you are and keeps the chosen course. */
function setMenu(page,k){
 const base='https://mc-dermott.github.io/explain-trainer/';
 const el=document.getElementById('menu');if(!el)return;
 el.innerHTML=[['index','⌂ Home'],['explain','Explain questions'],['openended','Open-ended'],['flashcards','Flashcards']]
  .map(p=>'<a href="'+base+p[0]+'.html?course='+k+'"'+(p[0]===page?' class="on" aria-current="page"':'')+'>'+p[1]+'</a>').join('');
}
