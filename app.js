const LOGO="logo.jpg";document.querySelectorAll('.mark').forEach(i=>i.src="mark.jpg");
;
// The publishable key is safe in the browser. Never put a secret key here.
const SUPABASE_URL='https://eoswufminimmpzhqtzob.supabase.co';
const SUPABASE_KEY='sb_publishable_GlFA5digTHm6gVS_5ZjZ3A_fgFkDhm1';
const $=id=>document.getElementById(id), all=s=>document.querySelectorAll(s);
let timers=[],chatName=null;
function sure(b,f){const label=b.textContent;let t=0,armed=0;const reset=()=>{clearTimeout(t);armed=0;b.textContent=label};
  b.onclick=()=>{if(!armed){armed=Date.now();b.textContent='Tap again to '+label.toLowerCase();t=setTimeout(reset,3000)}else if(Date.now()-armed>400){reset();f()}};return b}
const later=(f,ms)=>timers.push(setTimeout(f,ms));
function show(id){all('.full').forEach(e=>e.hidden=e.id!==id)}
function stop(){chatName=null;const rb=document.getElementById('revealbar');if(rb)rb.hidden=true;$('more').hidden=true;timers.forEach(clearTimeout);timers=[];$('typing').textContent='';show()}
function add(t,me){const d=document.createElement('div');d.className=me?'msg me':'msg';d.textContent=t;$('log').append(d);d.scrollIntoView();
  if(chatName){const h=load('history')||{};(h[chatName]=h[chatName]||[]).push([t,!!me,Date.now()]);save('history',h)}}
all('nav button').forEach(b=>b.onclick=()=>{all('nav button').forEach(x=>x.removeAttribute('aria-current'));b.setAttribute('aria-current','page');all('main section').forEach(s=>s.hidden=s.id!==b.dataset.tab)});
all('.intent').forEach(b=>b.onclick=()=>all('.intent').forEach(x=>x.setAttribute('aria-pressed',x===b)));
$('find').onclick=()=>{const a=+$('min').value,z=+$('max').value;
  if(a<18||z<a){$('note').textContent='Choose ages 18 and up, with "From" no higher than "To".';return}
  $('note').textContent=''};
all('[data-close]').forEach(b=>b.onclick=stop);
function send(){const t=$('text').value.trim();if(!t)return;$('log').querySelector('.openers')?.remove();if(B&&B.mode==='date'){$('text').value='';return say(t)}const to=chatName&&IDS[chatName];if(!to)return;add(t,true);$('text').value='';
  sb.rpc('send_message',{other:to,body:t}).then(({error})=>{if(error){alert(/slow down/.test(error.message)?'Slow down and try again later.':'Your message was not sent.');$('text').value=t}syncChats()})}
$('send').onclick=send;$('text').onkeydown=e=>{if(e.key==='Enter')send()};
all('[data-soon]').forEach(b=>b.onclick=()=>$('typing').textContent=b.dataset.soon+' is not built yet.');
;
const Q=[
['age','How old are you?','number'],
['gender','What is your gender?','one','Woman,Man,Non-binary'],
['seek','Who are you interested in meeting?','one','Women,Men,Everyone'],
['town','Where do you live?','text'],
['distance','Open to long distance?','one','Yes,No,Maybe'],
['work','What do you do?','one','Student,Working,Self-employed,Other'],
['goal','What are you looking for?','one','Casual,FWB,Serious,Friendship,Not sure yet'],
['ages','What age range would you like?','range'],
['kids','Do you have children?','one','Yes,No'],
['wantKids','Do you want children?','one','Yes,No,Not sure'],
['religion','What is your religion?','text','',1],
['faithMatters','Does religion matter in a partner?','one','Yes,No',1],
['smoke','Do you smoke?','one','No,Sometimes,Yes'],
['drink','Do you drink?','one','No,Sometimes,Yes'],
['hobbies','What are you into?','many','Music,Football,Gaming,Movies,Church,Fitness,Reading,Cooking,Travel,Dancing,Business,Art'],
['vibe','How would you describe your personality?','many','Calm,Funny,Outgoing,Shy,Ambitious,Romantic,Curious,Laid-back'],
['looks','How would you describe your appearance?','text'],
['prefer','What physical qualities do you prefer?','text','',1],
['breakers','Your deal breakers?','many','Smoking,Heavy drinking,Dishonesty,Long distance,Has children,Disrespect',1],
['extra','Anything else a match should know?','text','',1]];
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}push(k,v)};
let B=null,ME={likes:0};
const sb=window.supabase&&window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
let uid=null,prefs={},queue=Promise.resolve();
function push(k,v){if(!uid)return;let row;if(k==='answers')row={answers:v};else if(['mode','modeAt','toured','agreedRules','paused','invites','stats','showlive'].includes(k)){prefs[k]=v;row={prefs:{...prefs}}}else return;
  queue=queue.then(async()=>{const {error}=await sb.from('profiles').update(row).eq('id',uid);if(error)throw error;if(k==='mode'||k==='paused')setTimeout(loadDeck)}).catch(()=>alert('Your change was not saved. Check your connection and try again.'))}
let A=load('answers')||{},n=0;
Q.forEach(q=>q[4]=['age','gender','seek','town'].includes(q[0])?0:1);
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text||'';if(cls)e.className=cls;return e};
const PAGES=[['The basics','age gender seek town'],['What you want','goal ages distance'],['Your life','work kids wantKids smoke drink religion faithMatters'],['Your vibe','hobbies vibe looks'],['Final touches','prefer breakers extra']];
function ask(){
  const [head,keys]=only?['Edit your answer',only]:PAGES[n],o=$('onboard');o.hidden=false;o.textContent='';o.scrollTop=0;
  const bar=el('div','','bar'),cancel=el('button','Cancel'),fill=el('i');fill.style.width=(n+1)/PAGES.length*100+'%';bar.append(fill);
  const back=el('button','Back');back.style.cssText='align-self:start;margin-top:14px';back.hidden=!n||!!only;bar.hidden=!!only;cancel.style.cssText='align-self:end';cancel.hidden=!snap;
  cancel.onclick=()=>{A=JSON.parse(snap);save('answers',A);snap=only=null;o.hidden=true};
  o.append(bar,cancel,back,el('h1',head));
  const fields=keys.split(' ').map(k=>{
    const [,title,type,opts,optional]=Q.find(q=>q[0]==k);
    o.append(el('h2',title+(optional?' (optional)':'')));
    let get;
    if(type=='one'||type=='many'){
      const box=el('div','','chips'),sel=new Set(A[k]?A[k].split(', '):[]);box.style.marginTop=0;
      opts.split(',').forEach(v=>{const t=el('button',v);t.setAttribute('aria-pressed',sel.has(v));
        t.onclick=()=>{const had=sel.has(v);if(type=='one')sel.clear();had?sel.delete(v):sel.add(v);
          [...box.children].forEach(c=>c.setAttribute('aria-pressed',sel.has(c.textContent)))};box.append(t)});
      o.append(box);get=()=>[...sel].join(', ');
    }else{
      const row=el('div','','row');o.append(row);
      const make=(t,v,label)=>{const i=el('input','','field');i.type=t;i.value=v||'';i.maxLength=200;i.style.marginTop=0;i.setAttribute('aria-label',label);row.append(i);return i};
      if(type=='range'){const [x,y]=A[k]||[18,30],lo=make('number',x,'Youngest'),hi=make('number',y,'Oldest');get=()=>+lo.value>=18&&+hi.value>=+lo.value?[+lo.value,+hi.value]:''}
      else{const i=make(type,A[k],title);get=()=>i.value.trim()}
    }
    return {k,title,type,optional,get};
  });
  const err=el('p'),next=el('button',only?'Save':n==PAGES.length-1?'Finish':'Continue','cta');next.style.flexShrink=0;
  const keep=()=>{fields.forEach(f=>A[f.k]=f.get());save('answers',A)};
  back.onclick=()=>{keep();n--;ask()};
  next.onclick=()=>{
    const miss=fields.find(f=>!f.optional&&!f.get());
    if(miss){err.textContent=miss.type=='range'?'Ages start at 18.':'Still to answer: '+miss.title;return}
    const d=fields.find(f=>f.k=='age');
    if(d){const y=+d.get();if(!(y>0&&y<100)){err.textContent='Check your age.';return}
      if(y<18){const ask=el('div','','full agecheck'),fix=el('button','No, fix my age','cta'),yes=el('button','Yes, I’m '+y);
        ask.setAttribute('role','alertdialog');ask.append(el('h1','Are you '+y+'?'),el('p','Blinder is for adults only. If you confirm, the app will lock on this device.'),fix,yes);
        fix.onclick=()=>{ask.remove();o.querySelector('input[type=number]').focus()};yes.onclick=()=>{ask.remove();save('under18',1);blocked()};document.body.append(ask);fix.focus();return}}
    keep();if(!only&&++n<PAGES.length)ask();else{snap=only=null;finish()}};
  o.append(err,next);
}
function blocked(){const o=$('onboard');o.hidden=false;o.textContent='';o.append(el('h1','Blinder is for adults'),el('p','You need to be 18 or older to use it.'))}
const people=[],everyone=[],seen=new Set(),PRIV=new Set(),IDS={},URLS={},ACTIVE={},AGES={},INFO={};
let loading=0;
async function loadDeck(){if(!uid)return;const run=++loading;await queue;
  const [d,m]=await Promise.all([sb.rpc('deck'),sb.rpc('my_matches')]);
  if(run!==loading)return;if(d.error||m.error){$('note').textContent='Could not load profiles. Check your connection.';return}
  const list=[...d.data,...m.data],paths=list.map(x=>x.photo).filter(Boolean);
  const signed=paths.length?(await sb.storage.from('photos').createSignedUrls(paths,3600)).data||[]:[];
  if(run!==loading)return;
  everyone.length=0;PRIV.clear();seen.clear();
  for(const x of list){IDS[x.name]=x.id;AGES[x.name]=x.ages;ACTIVE[x.name]=x.active;x.private&&PRIV.add(x.name);delete URLS[x.name];
    const u=signed.find(y=>y.path===x.photo);if(u&&u.signedUrl)URLS[x.name]=u.signedUrl;
    INFO[x.name]={work:x.work,quote:x.quote,vibe:x.vibe,life:Object.fromEntries([['Smokes',x.smoke],['Drinks',x.drink],['Children',x.kids]].filter(e=>e[1]))};
    everyone.push([x.name,x.age,x.town,x.goal,x.hobbies.split(', ').filter(Boolean).join(' · '),'#a855f7,#db2777',x.gender])}
  save('revealed',Object.fromEntries(m.data.filter(x=>x.reveal).map(x=>[x.name,x.reveal])));liked.length=0;liked.push(...m.data.map(x=>x.name));liked.forEach(n=>seen.add(n));keepMatches();
  people.length=0;people.push(...everyone.filter(p=>!seen.has(p[0])));at=0;last=null;$('undo').disabled=true;card();if(chatName)revealBar(chatName);syncChats()}
let matchSig=null,syncing=false;
async function syncChats(){if(!uid||syncing||document.hidden)return;syncing=true;
  try{const [{data,error},rq]=await Promise.all([sb.rpc('inbox'),sb.rpc('my_requests')]);if(error||rq.error)return;
    rq.data.in.forEach(([n,id])=>IDS['req:'+n]=id);save('requests',{in:rq.data.in.map(x=>x[0]),out:rq.data.out});
    const h={},unread=new Set();for(const [n,body,mine,t,fresh] of data.m){(h[n]=h[n]||[]).push([body,mine,t]);if(fresh)unread.add(n)}
    const names=data.s.map(x=>x[0]),sig=JSON.stringify(data.s);
    if(chatName&&IDS[chatName]){const n=chatName;
      if(!names.includes(n))stop();
      else{if(JSON.stringify((h[n]||[]).map(m=>m.slice(0,2)))!==JSON.stringify(((load('history')||{})[n]||[]).map(m=>m.slice(0,2)))){
          chatName=null;$('log').textContent='';(h[n]||[]).forEach(m=>add(m[0],m[1]));chatName=n;if(!h[n])openers(n)}
        if(unread.delete(n))sb.rpc('mark_read',{other:IDS[n]}).then(()=>{})}}
    save('history',h);save('unread',[...unread]);renderChats();
    if(sig!==matchSig){const first=matchSig===null;matchSig=sig;if(!first)setTimeout(loadDeck)}
  }finally{syncing=false}}
setInterval(syncChats,4000);
all('nav button').forEach(b=>b.addEventListener('click',()=>loadDeck()));
const mode=()=>load('mode')||'public';
const opened=n=>(load('revealed')||{})[n]=='yes';
const covered=n=>!opened(n)&&(mode()=='private'||PRIV.has(n));
const range=a=>{const l=Math.floor(a/5)*5;return Math.max(18,l)+'–'+(l+4)};
const faceSample=(g,glass)=>{const w=g=='Woman',m=g=='Man';
  const rad=(id,c1,c2,c3)=>`<radialGradient id='${id}' cx='.38' cy='.3' r='.85'><stop stop-color='${c1}'/><stop offset='.6' stop-color='${c2}'/><stop offset='1' stop-color='${c3}'/></radialGradient>`;
  const curls=[[100,120,30],[122,88,34],[160,78,36],[196,96,32],[210,132,28],[92,156,28],[212,168,28],[90,192,24],[214,202,24]].map(([x,y,r])=>`<circle cx='${x}' cy='${y}' r='${r}' fill='url(#h)'/>`).join('');
  const eye=x=>`<ellipse cx='${x}' cy='165' rx='15' ry='${w?14:12}' fill='#fff'/><circle cx='${x}' cy='167' r='10' fill='url(#i)'/><circle cx='${x}' cy='167' r='4.5' fill='#14081f'/><circle cx='${x-3}' cy='163' r='3' fill='#fff'/><path d='M${x-17} 160q17 -${w?17:12} 34 0' fill='none' stroke='#1c0d2e' stroke-width='${w?5:3.5}' stroke-linecap='round'/><path d='M${x-15} ${w?139:142}q15 -8 30 0' fill='none' stroke='#2a1248' stroke-width='${w?4:6}' stroke-linecap='round'/>`;
  const figure=w||m?`${w?curls:''}<path d='M130 214h40v62q-20 18-40 0Z' fill='url(#s)'/><ellipse cx='150' cy='234' rx='22' ry='9' fill='#5c2f1f' opacity='.35'/>
  <path d='${w?'M54 420c4-104 44-154 96-154s92 50 96 154Z':'M28 420c2-106 46-154 122-154s120 48 122 154Z'}' fill='url(#c)'/><path d='${w?'M118 270q32 36 64 0':'M108 270q42 50 84 0'}' fill='none' stroke='#f5d0fe' stroke-width='${w?7:12}' stroke-linecap='round'/>
  <circle cx='94' cy='176' r='13' fill='url(#s)'/><circle cx='206' cy='176' r='13' fill='url(#s)'/>
  <path d='${w?'M94 154c0-76 112-76 112 0 0 52-32 82-56 82s-56-30-56-82Z':'M94 150c0-76 112-76 112 0l-4 48q-18 40-52 42-34-2-52-42Z'}' fill='url(#s)'/>
  ${w?"<path d='M92 158c-4-74 66-100 116-44 4 14 4 28 0 40-12-22-30-34-52-36-14 20-38 32-64 40Z' fill='url(#h)'/><circle cx='94' cy='196' r='7' fill='#f9a8d4'/><circle cx='206' cy='196' r='7' fill='#f9a8d4'/>":"<path d='M93 156c-12-66 22-98 62-98 44 0 66 36 52 98l-8-34q-48 10-98 0Z' fill='url(#h)'/><g fill='url(#h)'><circle cx='112' cy='88' r='17'/><circle cx='138' cy='72' r='20'/><circle cx='170' cy='74' r='20'/><circle cx='192' cy='94' r='15'/></g>"}
  ${eye(124)}${eye(176)}<path d='M146 192q4 6 10 0' fill='none' stroke='#8a4a32' stroke-width='3.5' stroke-linecap='round'/>
  <g fill='#e11d6a' opacity='.18'><ellipse cx='112' cy='196' rx='13' ry='8'/><ellipse cx='188' cy='196' rx='13' ry='8'/></g>
  <path d='M132 209q18 ${w?15:12} 36 0q-18 5-36 0Z' fill='${w?'#b4236b':'#7a3428'}' stroke='${w?'#b4236b':'#7a3428'}' stroke-width='3' stroke-linejoin='round'/>`:'';
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 420'><defs>${rad('g',w?'#f9a8e0':'#c4a5ff',w?'#b13bd6':'#6d3bea','#2e1065')}${rad('s','#e0a075','#b9734c','#8a4a32')}${rad('h','#6b3fa0','#2a1248','#12061f')}${rad('c',w?'#ff7ac0':'#a78bfa',w?'#d41c94':'#6d28d9',w?'#7a1470':'#2e1065')}${rad('i','#c98a3c','#7a4318','#3b1f0a')}</defs><rect width='300' height='420' fill='url(#g)'/><g fill='#fff' opacity='.08'>${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<rect y='${i*36+8}' width='300' height='13'/>`).join('')}</g>${glass?`<filter id='fr' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='3.2'/></filter><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/><feColorMatrix type='saturate' values='0'/></filter><linearGradient id='sh' x1='0' y1='0' x2='1' y2='1'><stop stop-color='#fff' stop-opacity='.34'/><stop offset='.38' stop-color='#fff' stop-opacity='.06'/><stop offset='.5' stop-color='#fff' stop-opacity='.2'/><stop offset='.62' stop-color='#fff' stop-opacity='.04'/><stop offset='1' stop-color='#fff' stop-opacity='.16'/></linearGradient><g filter='url(#fr)' transform='translate(0 30)'>${figure}</g><rect width='300' height='420' fill='url(#sh)'/><rect width='300' height='420' filter='url(#n)' opacity='.12'/>`:figure}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`};
const avatar=g=>faceSample(g,true);
const cover=p=>'linear-gradient(transparent 55%,rgba(31,12,80,.93)),'+avatar(p[6]);
const pic=p=>covered(p[0])?cover(p):art(p);
const ageOf=p=>AGES[p[0]];
const placeOf=p=>PRIV.has(p[0])?'Private profile':p[2];
const shared=p=>fits(p).filter(t=>!(PRIV.has(p[0])&&t.includes('both in')));
function modeStep(back){
  const o=$('onboard');o.hidden=false;o.className='full';o.textContent='';o.scrollTop=0;
  let choice=null;const go=el('button','Choose a mode to continue','cta');go.disabled=true;
  o.append(el('h1','Who sees your photo?'),el('p','Everyone adds a real photo. You decide when people see it.'));
  const grid=el('div','','modes'),info=el('ul','','modeinfo glass');info.hidden=true;info.setAttribute('aria-live','polite');
  [['public','Public mode','Photos show',['You see photos of other public people.','Everyone can see your photo.','Private profiles stay covered until you both agree.']],
   ['private','Private mode','Avatars only',['You see every profile, but no photos.','Nobody sees your photo, only your nickname, age range and interests.','After a match, photos open for both of you only if you both agree.']]].forEach(([k,t,short,lines])=>{
    const b=el('button','','modeopt'),face=el('i');b.setAttribute('aria-pressed','false');
    face.style.backgroundImage=k=='private'?avatar(A.gender):PH?`url(${PH})`:art(['You',24,'','','','#a855f7,#db2777',A.gender]);
    b.append(face,el('b',t),el('span',short));
    b.onclick=()=>{choice=k;grid.querySelectorAll('.modeopt').forEach(x=>x.setAttribute('aria-pressed',x==b));info.hidden=false;info.textContent='';info.append(...lines.map(x=>el('li',x)));go.disabled=false;go.textContent='Use '+t};grid.append(b)});
  o.append(grid,info,el('p','After choosing, you can only change mode again after 2 weeks. Photos already revealed stay revealed unless you unmatch.','modenote'),go);
  go.onclick=()=>{if(choice!=load('mode'))save('modeAt',Date.now());save('mode',choice);o.hidden=true;modeLabel();card();if(back)back()};
  if(load('mode')){const c=el('button','Cancel');c.onclick=()=>o.hidden=true;o.append(c)}
}
function changeMode(){
  const left=14-Math.floor((Date.now()-(load('modeAt')||0))/864e5);
  if(left<=0)return modeStep();
  modal('You changed mode recently','You can change again in '+left+(left==1?' day.':' days.'),[['OK',()=>show()]]);
}
function modeLabel(){const b=$('modebtn');if(b)b.textContent=(mode()=='private'?'Private':'Public')+' mode ›';b.setAttribute('aria-label',b.textContent.slice(0,-2)+', change')}
function showPhotos(list){const v=el('div','','viewer');v.setAttribute('role','dialog');v.setAttribute('aria-label','Open photos');
  const stage=el('div','','stage'),x=el('button','Back to chat');x.onclick=()=>v.remove();
  list.forEach(([bg,t])=>{const b=el('button','','shot');b.setAttribute('aria-label',t+', tap to enlarge');b.style.backgroundImage=bg.slice(bg.indexOf('url('));b.append(el('span',t));
    b.onclick=()=>{const big=stage.classList.toggle('one');[...stage.children].forEach(c=>c.hidden=big&&c!==b)};stage.append(b)});
  v.append(el('b','The blinds are open'),el('small','Tap a photo to enlarge it'),stage,x);v.onkeydown=e=>{if(e.key=='Escape')v.remove()};document.body.append(v);x.focus()}
function revealBar(name){
  const bar=$('revealbar'),p=everyone.find(x=>x[0]==name),r=load('revealed')||{};bar.textContent='';bar.hidden=!p||(!covered(name)&&r[name]!='yes');
  if(bar.hidden)return;
  if(r[name]=='yes'){const list=[[art(p),name],[`url(${load('photo')})`,'You']],dock=el('button','','dock'),duo=el('span','','duo'),txt=el('span');
    list.forEach(([bg])=>{const i=el('i');i.style.backgroundImage=bg;duo.append(i)});txt.append(el('b','Photos are open'),el('small','Tap to see them'));
    dock.append(duo,txt);dock.onclick=()=>showPhotos(list);bar.append(dock);return}
  if(r[name]=='no'){bar.append(el('b','Photos stay covered'),el('p',name+' isn’t ready. They can ask you when they are.'));return}
  const answer=yes=>async()=>{const {error}=await sb.rpc('reveal',{other:IDS[name],yes});if(error)alert('That did not save. Try again.');syncChats()};
  const btn=(t,y)=>Object.assign(el('button',t,y?'cta':''),{onclick:answer(y)});
  if(r[name]=='incoming'){bar.append(el('b',name+' asked to reveal photos'),el('p','Both photos open together, only if you both say yes.'),btn('Yes, reveal',true),btn('Not now',false));return}
  const b=btn(r[name]=='asked'?'Waiting for '+name+'…':'Ask to reveal photos',true);b.disabled=r[name]=='asked';bar.append(el('b','Photos are covered'),el('p','Both photos open together, only if you both say yes.'),b);
}
const suits=(gender,age,lo,hi)=>(A.seek=='Women'?gender=='Woman':A.seek=='Men'?gender=='Man':true)&&age>=lo&&age<=hi;
function refilter(){loadDeck()}
let at=0,PH=load('photo'),last=null,snap=null,only=null;
const liked=load('liked')||[],gone=new Set(load('gone')||[]),banlist=new Set(load('blocked')||[]);
const keepMatches=()=>{save('liked',liked);save('gone',[...gone]);save('blocked',[...banlist])};
const unlike=name=>{const i=liked.indexOf(name);if(i>-1)liked.splice(i,1)};
const setPhoto=()=>['avatar','avatar2','myphoto'].forEach(id=>$(id).style.backgroundImage=PH?`url(${PH})`:'');
const art=p=>{if(URLS[p[0]])return `linear-gradient(transparent 50%,rgba(31,12,80,.93)),url("${URLS[p[0]]}")`;const [x,y]=p[5].split(','),n=p[0].length+p[1],skin=['#8d5a3b','#a9714b','#6f432c','#c08a63'][n%4],hair=['#1c1026','#2b1630','#141024'][n%3],w=p[6]=='Woman';
  const back=w?(n%2?`<circle cx='150' cy='128' r='86' fill='${hair}'/>`:`<path d='M70 140a80 84 0 0 1 160 0l12 112H58Z' fill='${hair}'/>`):'';
  const top=w?`<path d='M92 136c-6-90 122-94 116 0-22-4-48-18-60-40-8 20-30 36-56 40Z' fill='${hair}'/>`:`<path d='M94 ${n%2?122:132}c-8-84 120-84 112 0l-12-30q-44 16-88 0Z' fill='${hair}'/>`;
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 420'><defs><linearGradient id='g' x1='1' x2='0' y2='1'><stop stop-color='${y}'/><stop offset='1' stop-color='${x}'/></linearGradient></defs><rect width='300' height='420' fill='url(#g)'/><g fill='#fff' opacity='.09'>${[0,1,2,3,4,5,6].map(i=>`<rect y='${i*34+10}' width='300' height='12'/>`).join('')}</g>${back}<path d='M40 420c0-112 46-176 110-176s110 64 110 176Z' fill='#3b1d72'/><path d='M126 180h48v70q-24 22-48 0Z' fill='${skin}'/><ellipse cx='150' cy='142' rx='57' ry='67' fill='${skin}'/>${top}<path d='M121 142q9-8 18 0M161 142q9-8 18 0M128 172q22 18 44 0' fill='none' stroke='#2a1430' stroke-width='4' stroke-linecap='round'/></svg>`;
  return `linear-gradient(transparent 50%,rgba(31,12,80,.93)),url("data:image/svg+xml,${encodeURIComponent(svg)}")`};
function hints(hobbies,goal,town,age){const out=[],mine=(A.hobbies||'').split(', '),both=hobbies.filter(h=>mine.includes(h));
  if(both.length)out.push('You both like '+both.join(' and '));
  if(goal&&goal==A.goal&&goal!='Not sure yet')out.push('You’re both looking for: '+goal);
  if(town&&town.toLowerCase()==(A.town||'').trim().toLowerCase())out.push('You’re both in '+town);
  if(age&&A.ages&&age>=A.ages[0]&&age<=A.ages[1])out.push('In your age range');return out}
const fits=p=>hints(p[4].split(' · '),p[3],p[2],p[1]);
function lookAgain(){const a=el('button','Look again','cta');a.onpointerdown=e=>e.stopPropagation();
  a.onclick=async()=>{a.disabled=true;await queue;const {error}=await sb.rpc('look_again');if(error){a.disabled=false;alert('That did not work. Try again.');return}await loadDeck()};return a}
function card(){
  for(let i=people.length-1;i>=at;i--)if(liked.includes(people[i][0])||gone.has(people[i][0])||banlist.has(people[i][0]))people.splice(i,1);
  const c=$('card'),p=people[at],q=people[at+1];c.textContent='';c.style.transition='none';c.style.transform='';c.classList.toggle('blank',!p||!!load('paused'));
  $('under').hidden=!q;if(q)$('under').style.backgroundImage=pic(q);$('swipes').hidden=!p;
  if(!p){c.style.backgroundImage='none';const b=el('button','Change preferences','cta');b.onpointerdown=e=>e.stopPropagation();b.onclick=()=>{only=null;n=1;snap=JSON.stringify(A);ask()};
    c.append(el('h1','No more cards'),el('p','That’s everyone who fits who you want to meet and your age range.'),lookAgain(),b);return}
  if(load('paused')){$('under').hidden=$('swipes').hidden=true;c.style.backgroundImage='none';const b=el('button','Resume my profile','cta');b.onpointerdown=e=>e.stopPropagation();b.onclick=()=>pause(false);
    c.append(el('h1','You’re paused'),el('p','Nobody new can find you. Your chats still work.'),b);return}
  c.style.backgroundImage=pic(p);if(covered(p[0]))c.append(el('div',mode()=='private'?'Photos are covered in Private mode':'Private profile. Opens if you both agree','why'));
  const name=el('h1',p[0]+' '),tags=el('div','','tags');name.append(el('span',String(ageOf(p))));
  p[4].split(' · ').concat(p[3]).forEach(t=>tags.append(el('span',t)));
  c.append(name,el('p',placeOf(p)),tags,el('b','LIKE','stamp yes'),el('b','NOPE','stamp no'));
  const h=shared(p);if(h.length)c.insertBefore(el('p','✦ '+h[0]),tags);
}
function swipe(yes,detail){const p=people[at];if(!p)return;const name=p[0];seen.add(name);at++;card();
  const mine=last={name,liked:yes};$('undo').disabled=false;if(yes)bump('likes',1);
  queue=queue.then(async()=>{const {data,error}=await sb.rpc('swipe',{other:IDS[name],yes,note:detail||null});if(error)throw error;
    if(!data)return;if(last===mine){last=null;$('undo').disabled=true}if(!liked.includes(name))liked.push(name);keepMatches();openChat(name);
    modal('It’s a match',['You and '+name+' like each other.','',...(covered(name)?['Photos are covered. Ask to reveal in the chat.']:[]),...shared(p)].join('\n'),[['Say hi',()=>show('chat')],['Keep browsing',stop]])
  }).catch(()=>alert('That swipe was not saved. Check your connection.'))}
$('undo').onclick=()=>{if(busy||!last)return;const mine=last;last=null;$('undo').disabled=true;
  queue=queue.then(async()=>{const {data,error}=await sb.rpc('undo_swipe',{other:IDS[mine.name]});if(error)throw error;
    if(!data)return;seen.delete(mine.name);at=Math.max(0,at-1);if(mine.liked)bump('likes',-1);card()}).catch(()=>alert('Undo did not work. Try again.'))};
let x0=null,y0=0,busy=false;const c=$('card');
const stamps=dx=>{const y=c.querySelector('.yes'),n=c.querySelector('.no');if(y){y.style.opacity=Math.max(0,Math.min(1,dx/90));n.style.opacity=Math.max(0,Math.min(1,-dx/90))}};
const move=(dx,dy)=>{c.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/18}deg)`;stamps(dx)};
const settle=()=>{x0=null;c.style.transition='transform .25s';c.style.transform='';stamps(0)};
function fly(yes,dy=0,detail){if(busy||!people[at]||load('paused'))return;busy=true;x0=null;
  c.style.transition='transform .32s ease-in';move((yes?1:-1)*(innerWidth/2+c.offsetWidth),dy);
  setTimeout(()=>{busy=false;swipe(yes,detail)},320)}
$('like').onclick=()=>fly(true);$('nope').onclick=()=>fly(false);
c.onpointerdown=e=>{if(busy||!people[at]||load('paused'))return;x0=e.clientX;y0=e.clientY;c.style.transition='none';c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{if(x0!=null)move(e.clientX-x0,(e.clientY-y0)/4)};
c.onpointerup=e=>{if(x0==null)return;const d=e.clientX-x0;Math.abs(d)>90?fly(d>0,(e.clientY-y0)/4):settle()};
c.onpointercancel=settle;
addEventListener('keydown',e=>{if($('deck').hidden||document.querySelector('.full:not([hidden]),#tour,#sheet:not([hidden])')||/INPUT|SELECT/.test(e.target.tagName))return;
  if(e.key=='ArrowRight')fly(true);if(e.key=='ArrowLeft')fly(false)});
function editList(){const box=$('edit').lastElementChild;box.textContent='';
  Q.forEach(([k,title])=>{const v=Array.isArray(A[k])?A[k].join(' to '):A[k],b=el('button',title+' '+(v?'('+v+')':'(not answered)'));b.style.cssText='display:block;width:100%;text-align:left;margin-top:8px';
    b.onclick=()=>{only=k;snap=JSON.stringify(A);ask()};box.append(b)})}
function done(){refilter();editList();if(A.ages){$('min').value=A.ages[0];$('max').value=A.ages[1]}$('mine').textContent=[A.age+' · '+A.town,A.goal&&'Looking for: '+A.goal,A.hobbies,A.vibe,A.extra].filter(Boolean).join('\n');card();window.tour&&tour()}
function finish(){if(PH&&!load('mode'))return modeStep(finish);if(PH){$('onboard').hidden=true;setPhoto();done()}else photoStep()}
function photoStep(){
  const o=$('onboard');o.hidden=false;o.textContent='';o.scrollTop=0;
  const pick=el('input');pick.type='file';pick.accept='image/*';pick.hidden=true;
  const box=el('label','Tap to add your photo');box.id='preview';box.append(pick);
  const next=el('button','OK, use this photo','cta'),swap=el('button',PH?'Change picture':'Choose picture'),err=el('p');swap.type='button';swap.style.cssText='width:100%;min-height:48px;margin-bottom:8px;border-radius:99px';swap.onclick=()=>pick.click();let url=PH||'';
  if(PH){box.style.backgroundImage=`url(${PH})`;box.firstChild.textContent=''}
  pick.onchange=()=>{const f=pick.files[0];setTimeout(()=>pick.value='');if(!f)return;const img=new Image(),src=URL.createObjectURL(f);
    img.onload=()=>{const s=Math.min(1,700/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=img.width*s;cv.height=img.height*s;
      cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);url=cv.toDataURL('image/jpeg',.8);swap.textContent='Change picture';box.style.backgroundImage=`url(${url})`;box.firstChild.textContent='';err.textContent='';URL.revokeObjectURL(src)};
    img.onerror=()=>err.textContent='That file could not be opened. Try another photo.';img.src=src};
  next.onclick=async()=>{if(!url){err.textContent='Add a photo to continue.';return}
    next.disabled=true;err.textContent='Saving…';const path=uid+'/photo.jpg';
    let r=await sb.storage.from('photos').upload(path,await (await fetch(url)).blob(),{upsert:true,contentType:'image/jpeg'});
    if(!r.error)r=await sb.from('profiles').update({photo_path:path}).eq('id',uid);
    next.disabled=false;if(r.error){err.textContent='Your photo was not saved. Try again.';return}
    err.textContent='';PH=url;save('photo',url);setPhoto();finish()};
  const rule=el('div','','glass facerule'),tiles=el('div','','facetiles');
  const sample=faceSample(A.gender=='Man'?'Man':'Woman'),hide="<svg viewBox='0 60 300 300' aria-hidden='true'><g fill='#14081f'><rect x='100' y='148' width='46' height='34' rx='12'/><rect x='154' y='148' width='46' height='34' rx='12'/><path d='M144 158h12v7h-12z'/></g><path d='M104 194q46-12 92 0-8 46-46 48-38-2-46-48Z' fill='#fff'/></svg>";
  [['Clear face','ok'],['Blurry','no blur'],['Face hidden','no',hide]].forEach(([label,kind,extra])=>{const f=el('figure','',kind),i=el('i'),face=el('span');face.style.backgroundImage=sample;i.append(face);if(extra)i.insertAdjacentHTML('beforeend',extra);f.append(i,el('figcaption',(kind=='ok'?'✓ ':'✕ ')+label));tiles.append(f)});
  rule.append(el('b','Let your face show'),el('p','Profiles without a clear photo that shows your face will be deleted.'),tiles);
  o.append(el('h1',PH?'Change your photo':'Add your photo'),el('p',PH?'Tap the picture to choose a new one.':'A clear photo of you. It is required.'),box,rule,err,swap,next);
  if(PH){const c=el('button','Cancel');c.onclick=()=>o.hidden=true;o.append(c)}
}
$('logout').onclick=async()=>{await queue;await sb.auth.signOut();localStorage.clear();location.reload()};
$('redo').onclick=()=>{n=0;only=null;snap=JSON.stringify(A);ask()};
$('rephoto').onclick=photoStep;
function logo(){const i=el('img','','logo');i.src=LOGO;i.alt='Blinder. Tap. Match. Unblind.';return i}
function start(){$('onboard').className='full';$('myname').textContent=(load('account')||{}).name||'';A.age&&'extra' in A?finish():ask()}
function auth(mode){
  const o=$('onboard');o.hidden=false;o.textContent='';o.scrollTop=0;
  const input=(label,max,type)=>{const i=el('input','','field');i.type=type||'text';i.maxLength=max;i.placeholder=label;i.autocomplete='off';i.setAttribute('aria-label',label);return i};
  const err=el('p');err.setAttribute('role','alert');
  o.className='full auth';
  const link=(text,to)=>{const b=el('button',text);b.style.cssText='border:0;background:none;color:var(--lav);margin-top:10px';b.onclick=()=>auth(to);return b};
  if(mode=='login'){
    const code=input('Code',8),pin=input('PIN',6,'password'),go=el('button','Log in','cta');pin.inputMode='numeric';
    go.onclick=async()=>{const c=code.value.trim().toUpperCase(),p=pin.value.trim();go.disabled=true;err.textContent='';
        const {error}=await sb.auth.signInWithPassword(cred(c,p));
        if(error){err.textContent=error.status===400?'That code and PIN do not match an account.':'Could not connect. Try again.';go.disabled=false;return}
        boot()};
      o.append(logo(),el('h1','Welcome back'),el('p','Log in with your code and PIN.'),code,pin,err,go,link('New here? Create an account','signup'));return;
  }
  const name=input('Username',20),go=el('button','Create account','cta');
  go.onclick=async()=>{const v=name.value.trim();
    if(!/^\w{3,20}$/.test(v)){err.textContent='Use 3 to 20 letters, numbers or underscores.';return}
    const set='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint32Array(9));
    const code=[...r.slice(0,8)].map(x=>set[x%set.length]).join(''),pin=String(r[8]%1000000).padStart(6,'0');
    go.disabled=true;const {data,error}=await sb.rpc('username_free',{name:v});go.disabled=false;
    if(error){err.textContent='Could not connect. Try again.';return}
    if(!data){err.textContent='That username is taken.';return}
    keys(v,code,pin)};
  const tip=el('p','3 to 20 letters, numbers or underscores.'),ideas=el('div'),more=el('button','More name ideas');
  ideas.style.cssText='display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0';tip.setAttribute('aria-live','polite');
  const pickOne=a=>a[Math.floor(Math.random()*a.length)];
  const isFree=async v=>{const {data,error}=await sb.rpc('username_free',{name:v});return error?null:data};
  const suggest=async()=>{more.disabled=true;const base=name.value.replace(/\W/g,'').replace(/\d+$/,'').slice(0,14),set=new Set();
    while(set.size<8)set.add((base.length>2&&set.size<4?base+pickOne(['_','',''])+'':pickOne(['Sunny','Quiet','Bold','Lucky','Calm','Swift','Mellow','Brave'])+pickOne(['Owl','Lion','Fox','Kudu','Panda','Robin','Otter','Heron']))+Math.floor(10+Math.random()*90));
    const list=[...set],free=await Promise.all(list.map(isFree));ideas.textContent='';
    list.filter((v,i)=>free[i]).slice(0,4).forEach(v=>{const b=el('button',v);b.type='button';b.onclick=()=>{name.value=v;name.oninput()};ideas.append(b)});more.disabled=false};
  let wait;name.oninput=()=>{clearTimeout(wait);err.textContent='';const v=name.value.trim();
    if(!/^\w{3,20}$/.test(v)){tip.textContent='3 to 20 letters, numbers or underscores.';return}
    tip.textContent='Checking…';wait=setTimeout(async()=>{const ok=await isFree(v);if(name.value.trim()!==v)return;tip.textContent=ok===null?'Could not check. Check your connection.':ok?'✓ '+v+' is available':'✗ '+v+' is taken. Try one below.';if(ok===false)suggest()},400)};
  more.onclick=suggest;suggest();
  o.append(logo(),el('h1','Create your account'),el('p','Pick a username. Matches see it, so leave out your real name.'),name,tip,ideas,more,err,go,link('Already have an account? Log in','login'));
}
function keys(username,code,pin){
  const o=$('onboard');o.textContent='';o.scrollTop=0;
  const card=el('div','','glass');card.style.cssText='padding:18px;border-radius:20px;font-size:24px;letter-spacing:.12em;text-align:center';
  card.append(el('p','Code: '+code),el('p','PIN: '+pin));
  const copy=el('button','Copy code and PIN'),go=el('button','I have saved them','cta');go.disabled=true;
  const box=(before,id,label,after)=>{const l=el('label'),t=el('input'),x=el('span',before),k=el('button',label);l.style.cssText='display:flex;gap:10px;margin:12px 0';t.type='checkbox';k.type='button';k.style.cssText='border:0;background:none;color:var(--lav);text-decoration:underline;padding:0';k.onclick=e=>{e.preventDefault();legal(id)};x.append(k,after);l.append(t,x);return [l,t]};
  const [l1,t1]=box('I am 18 or older and I agree to the ','terms','Terms and Conditions','.');
  const [l2,t2]=box('I have read the ','privacy','Privacy Policy',' and consent to my information, including sensitive details I choose to give, being processed as it describes, even outside my country.');
  t1.onchange=t2.onchange=()=>go.disabled=!(t1.checked&&t2.checked);
  copy.onclick=()=>{const t='Blinder\nCode: '+code+'\nPIN: '+pin;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>copy.textContent='Copied',()=>copy.textContent='Copy failed. Write them down')};
  const fail=el('p');fail.setAttribute('role','alert');
  go.onclick=async()=>{go.disabled=true;fail.textContent='';
    const {data,error}=await sb.auth.signUp({...cred(code,pin),options:{data:{username}}});
    if(error||!data.session){go.disabled=false;fail.textContent='The account could not be created. The username may have just been taken, or the connection failed.';return}
    boot()};
  o.append(logo(),el('h1','Save these now'),el('p','You need both to log in. If you lose them, your account and data are gone.'),card,copy,l1,l2,fail,go,Object.assign(el('button','Back'),{onclick:()=>auth('signup')}));
}
function cred(c,p){return {email:c.toLowerCase()+'@users.blinder.app',password:c+':'+p}}
function notice(title,text,retry){const o=$('onboard');o.hidden=false;o.className='full auth';o.textContent='';o.append(logo(),el('h1',title),el('p',text));if(retry)o.append(Object.assign(el('button','Try again','cta'),{onclick:()=>location.reload()}))}
async function boot(){
  if(load('under18'))return blocked();
  if(!sb)return notice('No connection','Blinder needs the internet to start.',1);
  const {data:{session}}=await sb.auth.getSession();
  if(!session)return auth('signup');
  const {data:p,error}=await sb.from('profiles').select('*').eq('id',session.user.id).single();
  if(error)return notice('Could not load your account','Check your connection and try again.',1);
  if(p.banned){await sb.auth.signOut();return notice('Account closed','This account has been removed for breaking the rules.')}
  uid=null;prefs=p.prefs;A=p.answers;n=0;
  for(const k of ['mode','modeAt','toured','agreedRules','paused','invites','stats','showlive'])k in prefs?save(k,prefs[k]):localStorage.removeItem(k);
  save('answers',A);save('account',{name:p.username,agreed:{version:1,at:p.agreed_at}});
  PH=null;localStorage.removeItem('photo');
  if(p.photo_path){const {data}=await sb.storage.from('photos').download(p.photo_path);
    if(!data)return notice('Could not load your photo','Check your connection and try again.',1);
    PH=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(data)});save('photo',PH)}
  uid=p.id;save('session',1);setPhoto();$('onboard').hidden=true;$('paused').checked=!!load('paused');start();loadDeck()}
addEventListener('load',boot);
all('[data-tab]').forEach(b=>b.onclick=()=>{all('nav button').forEach(x=>x.toggleAttribute('aria-current',x.dataset.tab===b.dataset.tab));all('main section').forEach(s=>s.hidden=s.id!==b.dataset.tab)});
