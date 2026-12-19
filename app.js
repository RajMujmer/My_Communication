'use strict';
if(top!==self){document.documentElement.textContent='';throw new Error('framed')}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const h=(t,a,...k)=>{const e=document.createElement(t);for(const n in a||{})n==='class'?e.className=a[n]:e.setAttribute(n,a[n]);e.append(...k.flat(9).map(c=>c instanceof Node?c:String(c??'')));return e};
const put=(e,...k)=>e.replaceChildren(...k.flat(9).map(c=>c instanceof Node?c:String(c??'')));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const day=()=>new Date().toLocaleDateString('en-CA');
const say=(t,r=.9)=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).slice(0,400));u.lang='en-IN';u.rate=r;speechSynthesis.speak(u)}catch(e){}};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};
const KEY=/^[a-z]{4,12}:\d{1,5}$/,DATE=/^\d{4}-\d\d-\d\d$/,SK='ff_state_v4';
const DECKS={idioms:'Idioms',phrasal:'Phrasal verbs',vocab:'Vocabulary',collocations:'Collocations',confused:'Confusing words'};
const FILL=['um','uh','uhm','hmm','like','basically','actually','literally','you know','i mean','kind of','sort of'];
const D={decks:{},pairs:[],sent:[],qs:[],phr:{},gr:[],tone:[],sims:[],err:[]};
const def=()=>({cards:{},saved:[],days:[],sims:{},xp:0,nw:{d:'',n:0,x:10},set:{lvl:'',hi:true,dark:matchMedia('(prefers-color-scheme: dark)').matches}});
let S=def(),K=null,SALT=null;
function sane(o){const s=def();if(!o||typeof o!=='object')return s;
 for(const[k,v]of Object.entries(o.cards&&typeof o.cards==='object'?o.cards:{}).slice(0,8000))if(KEY.test(k)&&v&&Number.isFinite(v.box)&&Number.isFinite(v.due))s.cards[k]={box:Math.min(5,Math.max(0,v.box|0)),due:v.due};
 s.saved=(Array.isArray(o.saved)?o.saved:[]).filter(k=>typeof k==='string'&&KEY.test(k)).slice(0,300);
 s.days=(Array.isArray(o.days)?o.days:[]).filter(d=>typeof d==='string'&&DATE.test(d)).slice(-400);
 for(const[k,v]of Object.entries(o.sims&&typeof o.sims==='object'?o.sims:{}).slice(0,200))if(/^[a-z]{2,6}\d{1,3}$/.test(k)&&v&&Number.isFinite(v.best)){const c=x=>Math.min(100,Math.max(0,x|0));s.sims[k]={best:c(v.best),last:c(v.last),n:Math.min(9999,Math.max(0,v.n|0))}}
 s.xp=Number.isFinite(o.xp)?Math.max(0,Math.min(1e7,o.xp|0)):0;
 const n=o.nw&&typeof o.nw==='object'?o.nw:{};s.nw={d:DATE.test(n.d)?n.d:'',n:Math.min(500,n.n|0),x:Math.min(500,Math.max(10,(n.x|0)||10))};
 const e=o.set&&typeof o.set==='object'?o.set:{};s.set={lvl:['A1','A2','B1','B2'].includes(e.lvl)?e.lvl:'',hi:e.hi!==false,dark:!!e.dark};return s}
/* storage and encryption */
const te=new TextEncoder(),td=new TextDecoder();
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const dkey=async(pin,salt)=>{const k=await crypto.subtle.importKey('raw',te.encode(pin),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
async function save(){try{const j=JSON.stringify(S);if(K){const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},K,te.encode(j));localStorage[SK]=JSON.stringify({e:1,s:b64(SALT),iv:b64(iv),c:b64(c)})}else localStorage[SK]=j}catch(e){}}
const stored=()=>{try{const r=localStorage[SK];return r?JSON.parse(r):null}catch(e){return null}};
const okL=l=>!S.set.lvl||!l||l===S.set.lvl;
const streak=()=>{let n=0,d=new Date();if(!S.days.includes(day()))d.setDate(d.getDate()-1);while(S.days.includes(d.toLocaleDateString('en-CA'))){n++;d.setDate(d.getDate()-1)}return n};
const head=()=>put($('#chips'),h('span',{class:'chip'},'🔥 '+streak()),h('span',{class:'chip'},'⭐ '+S.xp));
function mark(xp){if(!S.days.includes(day()))S.days.push(day());S.xp+=xp;save();head()}
/* data (validated) */
const fj=async n=>{const r=await fetch('data/'+n+'.json');if(!r.ok)throw new Error(n+' '+r.status);return r.json()};
const cell=x=>String(x??'').slice(0,400),lg=x=>String(x??'').slice(0,900);
const rx=a=>(Array.isArray(a)?a.slice(0,500):[]).flatMap(r=>{try{return[[new RegExp(cell(r[0]).slice(0,300),'gi'),cell(r[1]),cell(r[2])]]}catch(e){return[]}});
async function loadCore(){
 for(const n of['questions','pairs','sentences','phrases','rules','simulators']){try{const j=await fj(n);
  if(n==='questions')D.qs=j.slice(0,5000).map(r=>[cell(r[0]),cell(r[1]),cell(r[2])]);
  if(n==='pairs')D.pairs=j.slice(0,2000).map(r=>[cell(r[0]),cell(r[1])]);
  if(n==='sentences')D.sent=j.slice(0,30000).map(r=>[cell(r[0]),cell(r[1])]);
  if(n==='phrases')for(const k of Object.keys(j).slice(0,50))D.phr[cell(k)]=(Array.isArray(j[k])?j[k]:[]).slice(0,200).map(cell);
  if(n==='rules'){D.gr=rx(j.gr);D.tone=rx(j.tone)}
  if(n==='simulators')D.sims=(Array.isArray(j.roles)?j.roles:[]).slice(0,12).filter(r=>/^[a-z]{2,6}$/.test(r.id)).map(r=>({id:r.id,name:cell(r.name),icon:cell(r.icon),items:(Array.isArray(r.items)?r.items:[]).slice(0,30).filter(a=>Array.isArray(a)&&/^[a-z]{2,6}\d{1,3}$/.test(a[0])).map(a=>({id:a[0],title:cell(a[1]),lvl:cell(a[2]),mode:a[3]==='w'?'w':'s',sec:Math.min(600,Math.max(30,+a[4]||90)),sit:lg(a[5]),task:lg(a[6]),rub:(Array.isArray(a[7])?a[7]:[]).slice(0,10).map(x=>({l:cell(x[0]),re:cell(x[1]).slice(0,220)})),ph:(Array.isArray(a[8])?a[8]:[]).slice(0,8).map(cell),model:lg(a[9])}))}))}catch(e){D.err.push(n)}}}
async function getDeck(n){if(!(n in DECKS))return null;if(!(n in D.decks)){try{D.decks[n]=(await fj(n)).slice(0,20000).map(r=>Array.from({length:6},(_,i)=>cell(Array.isArray(r)?r[i]:'')))}catch(e){D.decks[n]=null;D.err.push(n)}}return D.decks[n]}
/* tabs */
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#nav button').forEach(x=>x.classList.toggle('on',x===b));$$('.tab').forEach(t=>t.classList.toggle('on',t.id==='p-'+b.dataset.t));if(b.dataset.t==='me')renderMe();if(b.dataset.t==='sim'&&!sCur&&!sT)simHome()};
/* learn: flashcards with spaced repetition */
let deck='idioms',cur=null,flipped=false;
async function nextCard(){
 const A=await getDeck(deck),box=$('#card');
 if(!A){cur=null;put(box,h('p',{class:'bad'},'Could not load this deck. Open the app from its https link, not from a file.'));return}
 const now=Date.now(),q=$('#q').value.trim().toLowerCase();if(S.nw.d!==day())S.nw={d:day(),n:0,x:10};
 const ids=[];A.forEach((c,i)=>{if(okL(c[3])&&(!q||(c[0]+' '+c[1]).toLowerCase().includes(q)))ids.push(i)});
 const key=i=>deck+':'+i,due=ids.filter(i=>S.cards[key(i)]&&S.cards[key(i)].due<=now);let i;
 if(due.length)i=pick(due);else if(S.nw.n<S.nw.x){const f=ids.filter(i=>!S.cards[key(i)]);if(f.length)i=pick(f)}
 flipped=false;$('#cinfo').textContent=`Due now: ${due.length} · New today: ${S.nw.n}/${S.nw.x} · Cards in view: ${ids.length}`;
 if(i===undefined){cur=null;put(box,h('h3',{},'All caught up 🎉'),h('p',{class:'mute'},'Reviews come back on their due day.'),h('button',{id:'more'},'Study 10 more new cards'));$('#sv').textContent='☆';return}
 cur=i;drawCard()}
function drawCard(){const c=D.decks[deck][cur];
 put($('#card'),h('div',{class:'mute'},`${DECKS[deck]} · ${c[3]||'All levels'}`),h('div',{class:'front'},c[0]),
  flipped?[h('p',{},c[1]),S.set.hi&&c[4]?h('p',{},'🇮🇳 '+c[4]):'',h('p',{class:'ex'},c[2]),h('small',{},c[5])]:h('small',{class:'mute'},'Think of the meaning, then Flip'));
 $('#sv').textContent=S.saved.includes(deck+':'+cur)?'★':'☆'}
function flip(){if(cur===null)return;flipped=true;drawCard();const c=D.decks[deck][cur];say(c[0]+'. '+c[2],.85)}
function grade(good){if(cur===null)return;if(!flipped)return flip();
 const k=deck+':'+cur,old=S.cards[k],c=old||{box:0},iv=[0,1,3,7,16,35];if(!old)S.nw.n++;c.box=good?Math.min(5,c.box+1):0;c.due=Date.now()+iv[c.box]*864e5;S.cards[k]=c;mark(good?3:1);nextCard()}
$('#flip').onclick=flip;$('#good').onclick=()=>grade(true);$('#again').onclick=()=>grade(false);
$('#spk').onclick=()=>{if(cur!==null)say(D.decks[deck][cur][0])};
$('#sv').onclick=()=>{if(cur===null)return;const k=deck+':'+cur,i=S.saved.indexOf(k);i<0?S.saved.length<300&&S.saved.push(k):S.saved.splice(i,1);save();drawCard()};
$('#card').onclick=e=>{if(e.target.id==='more'){S.nw.x+=10;nextCard()}};
$('#deck').onchange=e=>{deck=e.target.value;nextCard()};$('#q').oninput=()=>nextCard();
$('#lvl').onchange=e=>{S.set.lvl=e.target.value;save();nextCard();nextQ()};
document.addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||!$('#p-learn').classList.contains('on'))return;
 if(e.key===' '){e.preventDefault();flip()}else if(e.key==='1')grade(false);else if(e.key==='2')grade(true)});
/* text analysis: grammar, tone, fillers */
function analyze(raw){const text=raw.replace(/[’‘]/g,"'").slice(0,3000),R=[],I=[];let m;
 for(const f of FILL){const re=new RegExp('\\b'+f+'\\b','gi');while((m=re.exec(text)))R.push([m.index,m.index+m[0].length,'f'])}
 const fills=R.length;
 for(const[list,k]of[[D.gr,'g'],[D.tone,'t']])for(const[re,en,hi]of list){re.lastIndex=0;while((m=re.exec(text))){if(!m[0].length){re.lastIndex++;continue}R.push([m.index,m.index+m[0].length,k]);I.push({k,t:m[0],en:k==='t'?'Try: '+en:en,hi:k==='t'?'':hi})}}
 return{text,R,I,fills}}
function show(a,box,extra){const R=a.R.slice().sort((x,y)=>x[0]-y[0]);const nodes=[];let p=0;
 for(const[s,e,c]of R){if(s<p)continue;nodes.push(a.text.slice(p,s),h('mark',{class:c},a.text.slice(s,e)));p=e}nodes.push(a.text.slice(p));
 put(box,extra||'',h('p',{},nodes),a.I.length?a.I.map(i=>h('div',{class:'iss '+i.k},h('b',{},i.t),' ',i.en,S.set.hi&&i.hi?h('small',{},i.hi):'')):h('p',{class:'mute'},'No rule flags found. The rules catch only common mistakes, so ask a friend to check important text.'))}
/* write tab */
$('#chk').onclick=()=>{const t=$('#draft').value.trim();if(!t)return;show(analyze(t),$('#wres'));mark(2)};
$('#clr').onclick=()=>{$('#draft').value='';put($('#wres'))};
function phr(){const c=$('#pcat').value;put($('#plist'),(D.phr[c]||[]).map(p=>h('div',{class:'pl'},h('span',{},p),h('button',{'data-s':p,'aria-label':'Listen'},'🔊'),h('button',{'data-c':p,'aria-label':'Copy'},'⧉'))))}
$('#pcat').onchange=phr;
$('#plist').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)say(b.dataset.s);if(b.dataset.c)navigator.clipboard&&navigator.clipboard.writeText(b.dataset.c).then(()=>toast('Copied'))};
/* speak tab */
function nextQ(e){const A=D.qs.filter(q=>q[0]===$('#scn').value),L=A.filter(q=>okL(q[1]));if(!A.length)return;const q=pick(L.length?L:A);$('#prompt').textContent=q[2];if(e)say(q[2])}
$('#nq').onclick=nextQ;$('#scn').onchange=nextQ;
let jt=null,left=60;
$('#jam').onclick=()=>{if(jt){clearInterval(jt);jt=null;left=60;$('#jam').textContent='Start';$('#clock').textContent='60s';$('#jb').style.width='100%';return}
 $('#jam').textContent='Stop';jt=setInterval(()=>{left--;$('#clock').textContent=left+'s';$('#jb').style.width=left/60*100+'%';if(left<=0){clearInterval(jt);jt=null;left=60;$('#jam').textContent='Start';toast('Time is up!');mark(5)}},1000)};
let mr,chunks,aurl;
$('#rec').onclick=async()=>{if(mr&&mr.state==='recording'){mr.stop();return}
 try{const st=await navigator.mediaDevices.getUserMedia({audio:true});chunks=[];mr=new MediaRecorder(st);mr.ondataavailable=e=>chunks.push(e.data);
  mr.onstop=()=>{st.getTracks().forEach(t=>t.stop());if(aurl)URL.revokeObjectURL(aurl);aurl=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType}));$('#aud').src=aurl;$('#aud').hidden=false;$('#rec').textContent='🎙 Record again'};
  mr.start();$('#rec').textContent='⏹ Stop'}catch(e){toast('Microphone is blocked or unavailable')}};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let sr=null,t0=0,said='';
$('#okstt').onchange=e=>$('#stt').disabled=!(e.target.checked&&SR);
$('#stt').onclick=()=>{if(sr){sr.stop();return}
 sr=new SR();sr.continuous=true;sr.interimResults=true;sr.lang='en-IN';said='';t0=Date.now();let fin='';
 sr.onresult=e=>{let i='';for(let k=e.resultIndex;k<e.results.length;k++){const r=e.results[k];r.isFinal?fin+=r[0].transcript+' ':i+=r[0].transcript}said=fin;$('#tr').textContent=fin+i};
 sr.onend=()=>{sr=null;$('#stt').textContent='Start live captions';const w=(said.match(/[A-Za-z']+/g)||[]).length,secs=(Date.now()-t0)/1000;
  if(w>3){const a=analyze(said);show(a,$('#sres'),h('p',{},`${w} words · ${Math.round(w/(secs/60))} words/min · ${a.fills} filler words · ${a.I.length} rule flags`));mark(10)}};
 sr.start();$('#stt').textContent='Stop and check'};
/* listen tab */
let dk='';const nw=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z' ]/g,'').split(/\s+/).filter(Boolean);
function newDK(){const L=D.sent.filter(s=>okL(s[1]));if(!L.length)return;dk=pick(L)[0];$('#din').value='';put($('#dout'));say(dk,.85)}
function diff(a,b){const T=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)T[i][j]=a[i]===b[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);
 let i=0,j=0;const o=[];
 while(i<a.length||j<b.length){if(i<a.length&&j<b.length&&a[i]===b[j]){o.push(h('span',{class:'m'},a[i]+' '));i++;j++}else if(j<b.length&&(i>=a.length||T[i][j+1]>=T[i+1][j])){o.push(h('span',{class:'x'},b[j]+' '));j++}else{o.push(h('span',{class:'l'},a[i]+' '));i++}}
 return{o,sc:a.length?Math.round(T[0][0]/a.length*100):0}}
$('#dplay').onclick=()=>dk?say(dk,.85):newDK();$('#dslow').onclick=()=>dk?say(dk,.55):newDK();$('#dnew').onclick=newDK;
$('#dchk').onclick=()=>{if(!dk)return newDK();const r=diff(nw(dk),nw($('#din').value));put($('#dout'),r.o,h('br'),h('b',{},r.sc+'% correct. '),h('small',{},'Green is right, red is extra, underlined is missing.'));if(r.sc>=80)mark(8)};
let mp=null;
function newMP(){if(!D.pairs.length)return;mp=pick(D.pairs).slice();mp.t=pick(mp);put($('#mopts'),mp.slice(0,2).map(w=>h('button',{'data-w':w},w)));put($('#mfb'));say(mp.t,.7)}
$('#mplay').onclick=()=>mp?say(mp.t,.7):newMP();
$('#mopts').onclick=e=>{const w=e.target.dataset.w;if(!w)return;if(w===mp.t){$('#mfb').textContent='Correct! +3 XP';mark(3);setTimeout(newMP,900)}else $('#mfb').textContent='Not quite. Listen again.'};
/* me tab: stats, saved, settings, security, backup */
async function renderMe(){const now=Date.now(),cs=Object.values(S.cards);
 put($('#tiles'),[['🔥 '+streak(),'day streak'],[S.xp,'XP'],[cs.filter(c=>c.box>=4).length,'well known'],[cs.filter(c=>c.due<=now).length,'due now'],[S.saved.length,'saved'],[Object.values(S.sims).reduce((a,v)=>a+v.n,0),'drills done']].map(([a,b])=>h('div',{class:'tile'},h('b',{},a),h('small',{},b))));
 const items=[];for(const k of S.saved){const[d,i]=k.split(':'),A=await getDeck(d),c=A&&A[+i];if(c)items.push(h('div',{class:'pl'},h('span',{},h('b',{},c[0]),' · '+c[1]),h('button',{'data-u':k,'aria-label':'Remove'},'✕')))}
 put($('#saved'),items.length?items:h('small',{class:'mute'},'Star a card to save it here.'));
 $('#sh').checked=S.set.hi;$('#sd').checked=S.set.dark;
 $('#dstat').textContent=D.err.length?'Could not load: '+[...new Set(D.err)].join(', ')+'. Upload the data folder next to index.html.':'All learning data loaded.';
 $('#pmsg').textContent=K?'PIN is ON: your progress is encrypted.':'PIN is OFF: progress is stored without encryption.'}
$('#saved').onclick=e=>{const k=e.target.dataset.u;if(k){S.saved=S.saved.filter(x=>x!==k);save();renderMe()}};
const theme=()=>document.documentElement.dataset.theme=S.set.dark?'dark':'light';
$('#sh').onchange=e=>{S.set.hi=e.target.checked;save()};$('#sd').onchange=e=>{S.set.dark=e.target.checked;theme();save()};
$('#pset').onclick=async()=>{const p=$('#npin').value;if(!/^\d{6,}$/.test(p)){$('#pmsg').textContent='Use 6 or more digits.';return}SALT=crypto.getRandomValues(new Uint8Array(16));K=await dkey(p,SALT);await save();$('#npin').value='';renderMe();toast('PIN set')};
$('#poff').onclick=async()=>{K=null;await save();renderMe();toast('PIN removed')};
$('#exp').onclick=()=>{const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),download:'fluentforge-progress.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('#imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||f.size>2e6)return toast('File is too large');try{S=sane(JSON.parse(await f.text()));theme();await save();head();nextCard();renderMe();toast('Imported')}catch(x){toast('That file is not valid')}};
let wp=0;$('#wipe').onclick=()=>{if(!wp){wp=1;$('#wipe').textContent='Tap again to confirm';setTimeout(()=>{wp=0;$('#wipe').textContent='Delete everything'},4000);return}
 try{localStorage.removeItem(SK)}catch(e){}(window.caches?caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))):Promise.resolve()).finally(()=>location.reload())};

/* role simulators: timed spoken and written drills with rubric checklists */
let sRole=null,sCur=null,sMode='s',sT=null,sLeft=0,sRec=null,sCaps=null,sSaid='',sT0=0,sChk=[],sSaved=false,sAUrl=null;
const SC=()=>{const r=D.sims.find(x=>x.id===sRole);return r?r.items.filter(x=>okL(x.lvl)):[]};
const findSc=id=>{for(const r of D.sims)for(const x of r.items)if(x.id===id)return x;return null};
const secs=()=>sMode==='s'?sCur.sec:sCur.sec*2;
function simHome(){sCur=null;const box=$('#simbox');
 if(!D.sims.length)return put(box,h('p',{class:'bad'},'Simulator data not loaded. Upload data/simulators.json next to the other data files.'));
 put(box,h('p',{class:'mute'},'Timed practice for real work situations. Pick a role, then a scenario.'),
  h('div',{},D.sims.map(r=>h('button',{class:'rl'+(sRole===r.id?' on':''),'data-r':r.id},r.icon+' '+r.name))),
  sRole?SC().map(x=>{const b=S.sims[x.id];return h('button',{class:'sc','data-s':x.id},h('b',{},x.title),b?h('span',{class:'best'},'Best '+b.best+'%'):'',h('br'),h('small',{},`${x.lvl} · ${x.mode==='w'?'✍️ written':'🎙 spoken'} · ${x.sec}s`))}):'')}
function simDetail(){const s=sCur;
 put($('#simbox'),h('button',{'data-a':'back'},'← All scenarios'),h('h3',{},s.title),
  h('div',{class:'ctx'},h('b',{},'Situation: '),s.sit),h('div',{class:'ctx'},h('b',{},'Your task: '),s.task),
  s.ph.length?h('div',{},h('small',{class:'mute'},'Useful phrases (tap to hear)'),h('div',{class:'row'},s.ph.map(p=>h('button',{class:'ph','data-say':p},p)))):'',
  h('div',{class:'row'},h('b',{},'Answer by:'),h('button',{class:sMode==='s'?'on':'','data-m':'s'},'🎙 Speak'),h('button',{class:sMode==='w'?'on':'','data-m':'w'},'✍️ Write')),
  sMode==='s'&&SR?h('label',{class:'mute'},h('input',{type:'checkbox',id:'simcc'}),'Live captions so the answer can be checked automatically (my voice is sent to my browser’s speech service)'):'',
  h('p',{class:'mute'},`Time limit: ${secs()} seconds. The timer starts when you tap Start.`),h('button',{class:'pri','data-a':'start'},'Start timer'))}
async function simStart(){
 const cc=!!($('#simcc')&&$('#simcc').checked&&SR);sLeft=secs();sT0=Date.now();sSaid='';if(sAUrl){URL.revokeObjectURL(sAUrl);sAUrl=null}
 put($('#simbox'),h('h3',{},sCur.title),h('div',{class:'ctx'},sCur.sit),h('div',{class:'ctx'},h('b',{},'Task: '),sCur.task),
  h('div',{class:'row'},h('b',{id:'simclock',class:'big'},sLeft+'s'),h('div',{class:'bar'},h('i',{id:'simb'}))),
  sMode==='w'?[h('textarea',{id:'simtx',rows:'8',maxlength:'1500',placeholder:'Write your answer here'}),h('small',{id:'simwc',class:'mute'},'0 words')]:h('p',{id:'simtr',class:'mute'},cc?'Live captions appear here…':'Speak now. Your recording stays on this device.'),
  h('div',{class:'row'},h('button',{class:'pri','data-a':'finish'},'Finish now')));
 if(sMode==='w'){const t=$('#simtx');t.oninput=()=>$('#simwc').textContent=(t.value.match(/[A-Za-z']+/g)||[]).length+' words';t.focus()}
 sT=setInterval(()=>{sLeft--;const c=$('#simclock');if(c){c.textContent=sLeft+'s';$('#simb').style.width=Math.max(0,sLeft/secs()*100)+'%'}if(sLeft<=0)simFinish()},1000);
 if(sMode==='s'){
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true});if(!sT){st.getTracks().forEach(t=>t.stop());return}
   const ch=[];sRec=new MediaRecorder(st);sRec.ondataavailable=e=>ch.push(e.data);
   sRec.onstop=()=>{st.getTracks().forEach(t=>t.stop());sAUrl=URL.createObjectURL(new Blob(ch,{type:sRec.mimeType}));const a=$('#simaud');if(a){a.src=sAUrl;a.hidden=false}};sRec.start()}
  catch(e){toast('Microphone unavailable. The timer still works.')}
  if(cc&&sT){sCaps=new SR();sCaps.continuous=true;sCaps.interimResults=true;sCaps.lang='en-IN';let fin='';
   sCaps.onresult=e=>{let i='';for(let k=e.resultIndex;k<e.results.length;k++){const r=e.results[k];r.isFinal?fin+=r[0].transcript+' ':i+=r[0].transcript}sSaid=fin;const t=$('#simtr');if(t)t.textContent=fin+i};
   sCaps.onerror=()=>{};try{sCaps.start()}catch(e){}}}}
function simFinish(){if(!sT)return;clearInterval(sT);sT=null;
 const el=Math.round((Date.now()-sT0)/1000),tx=$('#simtx'),written=tx?tx.value:'',cc=!!sCaps;
 if(sRec&&sRec.state==='recording')sRec.stop();if(sCaps){try{sCaps.stop()}catch(e){}}
 setTimeout(()=>{sCaps=null;simResult(sMode==='w'?written:sSaid,Math.min(el,secs()))},cc?600:0)}
function simScore(){const p=Math.round(sChk.filter(Boolean).length/(sChk.length||1)*100),e=$('#simsc');if(e)e.textContent=p+'%';return p}
function simResult(text,el){const s=sCur,a=text.trim().length>2?analyze(text):null,words=(text.match(/[A-Za-z']+/g)||[]).length;
 const auto=s.rub.map(r=>{if(!a||!r.re)return null;try{return new RegExp(r.re,'i').test(a.text)}catch(e){return null}});
 sChk=auto.map(x=>x===true);sSaved=false;
 const T=(v,l)=>h('div',{class:'tile'},h('b',{},v),h('small',{},l)),g=a?a.I.filter(i=>i.k==='g').length:0,t=a?a.I.filter(i=>i.k==='t').length:0;
 put($('#simbox'),h('button',{'data-a':'back'},'← All scenarios'),h('h3',{},s.title),
  h('div',{class:'row'},h('div',{class:'score',id:'simsc'}),h('div',{class:'tiles'},[T(words,'words'),T(el+'s','time used'),a?T(a.fills,'filler words'):'',a?T(g,'grammar flags'):'',a?T(t,'tone flags'):''])),
  h('h3',{},'Rubric checklist'),
  h('div',{class:'chk'},s.rub.map((r,i)=>{const c=h('input',{type:'checkbox','data-k':String(i)});c.checked=sChk[i];
   return h('label',{},c,h('span',{},r.l,' ',auto[i]===true?h('small',{class:'ok'},'✓ found in your answer'):auto[i]===false?h('small',{},'not found automatically, tick it if you did say it'):h('small',{},'self-check'))) })),
  a?'':h('p',{class:'mute'},'There was no text to check automatically (spoken without captions). Tick the checklist honestly, or ask a friend to listen.'),
  h('p',{class:'mute'},'Automatic checks look for keywords, so they are a guide and not a judge.'),
  sMode==='s'?h('audio',{id:'simaud',controls:'',hidden:''}):'',
  a?h('details',{},h('summary',{},'Language feedback on your answer'),h('div',{id:'simlang'})):'',
  h('details',{},h('summary',{},'See a model answer'),h('p',{},s.model),h('button',{'data-say':s.model},'🔊 Listen')),
  h('div',{class:'row'},h('button',{class:'pri','data-a':'save'},'Save result'),h('button',{'data-a':'retry'},'Try again'),h('button',{'data-a':'next'},'Next scenario')));
 if(a)show(a,$('#simlang'));if(sMode==='s'&&sAUrl){const au=$('#simaud');au.src=sAUrl;au.hidden=false}simScore()}
function simSave(){if(sSaved)return toast('Already saved');const p=simScore(),b=S.sims[sCur.id]||{best:0,n:0,last:0};S.sims[sCur.id]={best:Math.max(b.best,p),n:Math.min(9999,b.n+1),last:p};sSaved=true;mark(10);toast('Saved: '+p+'%')}
$('#simbox').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.say)return say(d.say,.85);
 if(d.r){sRole=d.r;return simHome()}
 if(d.s){sCur=findSc(d.s);if(!sCur)return;sMode=sCur.mode;return simDetail()}
 if(d.m){sMode=d.m;return simDetail()}
 if(d.a==='back'){if(sT){clearInterval(sT);sT=null;if(sRec&&sRec.state==='recording')sRec.stop();if(sCaps){try{sCaps.stop()}catch(x){}sCaps=null}}return simHome()}
 if(d.a==='start')return simStart();if(d.a==='finish')return simFinish();if(d.a==='save')return simSave();if(d.a==='retry')return simDetail();
 if(d.a==='next'){const L=SC(),i=L.findIndex(x=>x.id===sCur.id);sCur=L[(i+1)%L.length]||sCur;sMode=sCur.mode;return simDetail()}};
$('#simbox').onchange=e=>{const k=e.target.dataset.k;if(k!==undefined){sChk[+k]=e.target.checked;simScore()}};
/* lock screen with attempt delay and idle lock */
let bad=0,idle;
$('#unl').onclick=async()=>{const o=stored();if(!o||!o.e)return $('#lock').hidden=true;
 try{const k=await dkey($('#pin').value,ub(o.s)),p=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(o.iv)},k,ub(o.c));S=sane(JSON.parse(td.decode(p)));K=k;SALT=ub(o.s);bad=0;$('#pin').value='';$('#lerr').textContent='';$('#lock').hidden=true;await start2()}
 catch(e){bad++;$('#unl').disabled=true;$('#lerr').textContent='Wrong PIN. Wait '+Math.min(60,2**bad)+' seconds.';setTimeout(()=>{$('#unl').disabled=false;$('#lerr').textContent=''},Math.min(60,2**bad)*1e3)}};
const bump=()=>{clearTimeout(idle);if(K)idle=setTimeout(()=>{$('#lock').hidden=false;$('#pin').focus()},3e5)};
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,bump,{passive:true}));
/* start */
let ready=false;
async function start2(){theme();head();$('#lvl').value=S.set.lvl;bump();if(ready)return nextCard();ready=true;
 put($('#deck'),Object.entries(DECKS).map(([k,v])=>h('option',{value:k},v)));$('#deck').value=deck;
 await loadCore();
 put($('#scn'),[...new Set(D.qs.map(q=>q[0]))].map(k=>h('option',{},k)));nextQ();
 put($('#pcat'),Object.keys(D.phr).map(k=>h('option',{},k)));phr();await nextCard();
 if(/^https:|^http:\/\/localhost/.test(location.href)&&navigator.serviceWorker)navigator.serviceWorker.register('sw.js').catch(()=>{})}
(async()=>{const o=stored();if(o&&o.e){$('#lock').hidden=false;theme();return}S=sane(o);await start2()})();
