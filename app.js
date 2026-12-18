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
const D={decks:{},pairs:[],sent:[],qs:[],phr:{},gr:[],tone:[],err:[]};
const def=()=>({cards:{},saved:[],days:[],xp:0,nw:{d:'',n:0,x:10},set:{lvl:'',hi:true,dark:matchMedia('(prefers-color-scheme: dark)').matches}});
let S=def(),K=null,SALT=null;
function sane(o){const s=def();if(!o||typeof o!=='object')return s;
 for(const[k,v]of Object.entries(o.cards&&typeof o.cards==='object'?o.cards:{}).slice(0,8000))if(KEY.test(k)&&v&&Number.isFinite(v.box)&&Number.isFinite(v.due))s.cards[k]={box:Math.min(5,Math.max(0,v.box|0)),due:v.due};
 s.saved=(Array.isArray(o.saved)?o.saved:[]).filter(k=>typeof k==='string'&&KEY.test(k)).slice(0,300);
 s.days=(Array.isArray(o.days)?o.days:[]).filter(d=>typeof d==='string'&&DATE.test(d)).slice(-400);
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
const cell=x=>String(x??'').slice(0,400);
const rx=a=>(Array.isArray(a)?a.slice(0,500):[]).flatMap(r=>{try{return[[new RegExp(cell(r[0]).slice(0,300),'gi'),cell(r[1]),cell(r[2])]]}catch(e){return[]}});
async function loadCore(){
 for(const n of['questions','pairs','sentences','phrases','rules']){try{const j=await fj(n);
  if(n==='questions')D.qs=j.slice(0,5000).map(r=>[cell(r[0]),cell(r[1]),cell(r[2])]);
  if(n==='pairs')D.pairs=j.slice(0,2000).map(r=>[cell(r[0]),cell(r[1])]);
  if(n==='sentences')D.sent=j.slice(0,30000).map(r=>[cell(r[0]),cell(r[1])]);
  if(n==='phrases')for(const k of Object.keys(j).slice(0,50))D.phr[cell(k)]=(Array.isArray(j[k])?j[k]:[]).slice(0,200).map(cell);
  if(n==='rules'){D.gr=rx(j.gr);D.tone=rx(j.tone)}}catch(e){D.err.push(n)}}}
async function getDeck(n){if(!(n in DECKS))return null;if(!(n in D.decks)){try{D.decks[n]=(await fj(n)).slice(0,20000).map(r=>Array.from({length:6},(_,i)=>cell(Array.isArray(r)?r[i]:'')))}catch(e){D.decks[n]=null;D.err.push(n)}}return D.decks[n]}
/* tabs */
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#nav button').forEach(x=>x.classList.toggle('on',x===b));$$('.tab').forEach(t=>t.classList.toggle('on',t.id==='p-'+b.dataset.t));if(b.dataset.t==='me')renderMe()};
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
 put($('#tiles'),[['🔥 '+streak(),'day streak'],[S.xp,'XP'],[cs.filter(c=>c.box>=4).length,'well known'],[cs.filter(c=>c.due<=now).length,'due now'],[S.saved.length,'saved']].map(([a,b])=>h('div',{class:'tile'},h('b',{},a),h('small',{},b))));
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
