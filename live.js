// Real people, matches and photo reveal. Loads before supabase.js.
(()=>{
if(!window.supabase)return;
let db;const make=window.supabase.createClient;
window.supabase.createClient=(...a)=>(db=make(...a));
const run=async(fn,args)=>{const r=await db.rpc(fn,args);if(r.error)throw r.error;return r.data};
const photo=async id=>(await db.storage.from('photos').createSignedUrl(id+'/photo',3600)).data?.signedUrl;
let problem='',ticket=0,retried=false;

const entry=async d=>{
  const p=[d.name,d.age,d.town||'',d.goal||'',(d.hobbies||'').split(', ').join(' · '),'#7c3aed,#db2777',d.gender];
  Object.assign(p,{id:d.id,private:d.private,url:d.photo?await photo(d.id):null});return p};
const bg=p=>p.url?`linear-gradient(transparent 50%,rgba(31,12,80,.93)),url("${p.url}")`:cover(p);

card=()=>{
  const c=$('card'),p=people[at],q=people[at+1],paused=!!load('paused');
  c.textContent='';c.style.transition='none';c.style.transform='';c.classList.toggle('blank',!p||paused);
  $('under').hidden=!q||paused;if(q)$('under').style.backgroundImage=bg(q);$('swipes').hidden=!p||paused;
  if(!p||paused){c.style.backgroundImage='none';
    const b=el('button',paused?'Resume my profile':'Check again','cta');b.onpointerdown=e=>e.stopPropagation();b.onclick=paused?()=>pause(false):()=>refilter();
    c.append(el('h1',paused?'You’re paused':'No one new yet'),el('p',paused?'Nobody new can find you.':problem||'Nobody else fits your choices right now.'),b);return}
  c.style.backgroundImage=bg(p);
  if(!p.url)c.append(el('div',mode()=='private'?'Photos are covered in Private mode':'Private profile. Opens if you both agree','why'));
  const name=el('h1',p[0]+' '),tags=el('div','','tags');name.append(el('span',String(p[1])));
  [...p[4].split(' · '),p[3]].filter(Boolean).forEach(t=>tags.append(el('span',t)));
  c.append(name,el('p',p.private?'Private profile':p[2]),tags,el('b','LIKE','stamp yes'),el('b','NOPE','stamp no'));
};

refilter=async()=>{const mine=++ticket;at=0;people.length=0;problem='Looking…';card();
  try{const id=(await db.auth.getSession()).data.session?.user.id;if(!id){problem='Log in to see people.';return card()}
    const u=await db.from('profiles').update({answers:load('answers')||{},mode:load('mode'),paused:!!load('paused')}).eq('id',id);if(u.error)throw u.error;
    const list=await Promise.all((await run('deck')).map(entry));if(mine!=ticket)return;
    people.length=0;people.push(...list);at=0;problem='';
    if(!list.length&&!retried){retried=true;setTimeout(refilter,4000)}}
  catch(e){problem=e.message}
  card()};

swipe=async yes=>{const p=people[at];if(!p)return;at++;card();
  try{if(await run('swipe',{target:p.id,yes}))modal('It’s a match','You and '+p[0]+' like each other.',[['See matches',()=>{show();document.querySelector('nav [data-tab=likes]')?.click()}],['Keep browsing',()=>show()]]);
    if(at>=people.length)refilter()}
  catch(e){problem=e.message;people.length=at=0;card()}};

renderChats=async()=>{const s=$('likes'),top=s.querySelector('.top');
  const say=t=>{s.textContent='';if(top)s.append(top);s.append(el('p',t))};
  try{const list=await Promise.all((await run('matches')).map(async d=>({d,p:await entry(d)})));
    if(!list.length)return say('No matches yet.');
    s.textContent='';if(top)s.append(top);
    const rank=x=>{const i=inbox.findIndex(m=>m.id==x.p.id);return i<0?1e9:i};list.sort((a,b)=>rank(a)-rank(b));
    if(window.Notification&&Notification.permission=='default'){const b=el('button','Turn on notifications','cta');b.onclick=async()=>{await Notification.requestPermission();renderChats()};s.append(b)}
    list.forEach(({d,p})=>{const row=el('div','','row2'),i=el('i',p.url?'':p[0][0]),m=el('div'),acts=el('div');
      if(p.url){i.style.backgroundImage=`url("${p.url}")`;i.style.backgroundSize='cover'}
      const state=p.url?'Photo open':d.i_asked&&d.they_asked?'Revealed':d.i_asked?'Waiting for them to agree':d.they_asked?'They want to reveal':'Photo covered';
      const msg=inbox.find(x=>x.id==p.id),small=el('small',msg?(msg.me?'You: ':'')+msg.body.slice(0,40):state);
      m.style.flex='1';m.style.minWidth='0';small.style.cssText='display:block;overflow-wrap:anywhere';m.append(el('b',p[0]+(msg?.unread?` (${msg.unread} new)`:'')),small);
      const btn=(t,f)=>{const b=el('button',t);b.onclick=async()=>{b.disabled=true;try{await f();renderChats()}catch(e){b.disabled=false;b.textContent=e.message}};acts.append(b)};
      btn('Chat',async()=>chat(p.id,p[0]));
      if(!p.url&&!d.i_asked)btn(d.they_asked?'Agree to reveal':'Ask to reveal',()=>run('reveal',{target:p.id}));
      const rb=el('button','Report');rb.onclick=()=>modal('Why are you reporting?','They will also be blocked.',[...['Fake profile','Harassment','Seems under 18','Something else'].map(t=>[t,async()=>{try{await run('block',{target:p.id,reason:t});show();renderChats();refilter()}catch(e){alert(e.message)}}]),['Cancel',()=>show()]]);acts.append(rb);
      btn('Block',async()=>{await run('block',{target:p.id});refilter()});
      row.append(i,m,acts);s.append(row)})}
  catch(e){say(e.message)}};


// Chat: checks for new messages every 3 seconds while the screen is open.
const box=el('div','','full');box.id='livechat';box.hidden=true;
box.style.cssText='flex-direction:column;padding:16px;z-index:6';
const back=el('button','‹ Back'),title=el('b'),log=el('div'),note=el('p'),input=el('input','','field'),go=el('button','Send','cta'),head=el('div'),bar=el('div');
head.style.cssText=bar.style.cssText='display:flex;gap:10px;align-items:center';
log.style.cssText='flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:12px 0';
note.setAttribute('role','status');input.placeholder='Message';input.maxLength=1000;input.style.cssText='flex:1;min-width:0;margin:0';go.style.cssText='width:auto;margin:0';
const flag=el('button','Report');flag.style.marginLeft='auto';
flag.onclick=()=>{const id=other,leave=()=>{session++;clearTimeout(timer);show();renderChats();refilter()};
  modal('Report and block?','They will not be able to message you.',[...['Fake profile','Harassment','Seems under 18','Something else'].map(t=>[t,async()=>{try{await run('block',{target:id,reason:t});leave()}catch(e){alert(e.message)}}]),['Cancel',()=>{show('livechat');restart()}]])};
head.append(back,title,flag);bar.append(input,go);box.append(head,log,note,bar);document.body.append(box);
let other=null,lastId=0,timer,session=0;
const poll=async()=>{const mine=session;
  if(box.hidden)return;
  try{const rows=await run('thread',{other,after:lastId});if(mine!=session)return;
    rows.forEach(m=>{const d=el('div',m.body,m.me?'msg me':'msg'),meta=el('small',new Date(m.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));
      meta.style.cssText='display:block;text-align:right;font-size:11px;opacity:.75';if(m.me){const t=el('span',' ✓');t.dataset.id=m.id;meta.append(t)}d.append(meta);d.style.cssText=`max-width:80%;padding:10px 14px;border-radius:16px;overflow-wrap:anywhere;flex:none;align-self:${m.me?'flex-end':'flex-start'};background:${m.me?'#7c3aed;color:#fff':'var(--glass);border:1px solid var(--line)'}`;log.append(d);lastId=m.id});
    if(rows.length)log.scrollTop=log.scrollHeight;
    if(!document.hidden&&rows.some(m=>!m.me))await run('read_chat',{other});
    const r=await run('receipts',{other});if(mine!=session)return;
    log.querySelectorAll('[data-id]').forEach(t=>{const n=+t.dataset.id;t.textContent=n<=r.delivered?' ✓✓':' ✓';t.style.color=n<=r.read?'#7dd3fc':'';t.title=n<=r.read?'Read':n<=r.delivered?'Delivered':'Sent'})}
  catch(e){if(mine==session)note.textContent=e.message}
  if(mine==session)timer=setTimeout(poll,3000)};
const restart=()=>{clearTimeout(timer);session++;poll()};
const chat=(id,name)=>{other=id;lastId=0;title.textContent=name;log.textContent=note.textContent=input.value='';show('livechat');box.style.display='';restart()};
const send=async()=>{const t=input.value.trim();if(!t||go.disabled)return;go.disabled=true;note.textContent='';
  try{await run('send_message',{target:other,body:t});input.value='';restart()}catch(e){note.textContent=e.message}
  go.disabled=false};
go.onclick=send;input.onkeydown=e=>{if(e.key=='Enter')send()};
back.onclick=()=>{session++;clearTimeout(timer);show();renderChats()};

// Inbox: unread badge, previews and notifications while the app is running.
let inbox=[],seen=null,checking=false;
const tabs=[...document.querySelectorAll('nav [data-tab=likes]')],pageTitle=document.title;
const badge2=()=>{const n=inbox.reduce((t,m)=>t+m.unread,0);
  tabs.forEach(t=>{let b=t.querySelector('.unread');if(!b){b=el('span','','unread');b.style.cssText='display:inline-block;min-width:18px;padding:0 5px;margin-left:4px;border-radius:9px;background:#e11d48;color:#fff;font-size:11px;line-height:18px';t.append(b)}b.textContent=n>99?'99+':n;b.hidden=!n});
  document.title=n?`(${n}) ${pageTitle}`:pageTitle;
  navigator.setAppBadge&&(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(()=>{})};
const notify=async m=>{
  if(!window.Notification||Notification.permission!='granted'||(!document.hidden&&!box.hidden&&other==m.id))return;
  const reg=await navigator.serviceWorker.getRegistration();
  reg?.showNotification(m.name,{body:'Sent you a message',icon:'/icon-192.png',tag:m.id})};
const check=async()=>{if(checking||!db)return;checking=true;
  try{const me=(await db.auth.getSession()).data.session?.user.id;
    if(!me){inbox=[];seen=null}else{
      const list=await run('inbox');
      if(seen&&seen.me==me)list.filter(m=>!m.me&&m.unread&&m.last_id>(seen[m.id]||0)).forEach(m=>notify(m).catch(()=>{}));
      const changed=JSON.stringify(list)!=JSON.stringify(inbox);inbox=list;seen={me};list.forEach(m=>seen[m.id]=m.last_id);
      if(changed&&box.hidden&&!$('likes').hidden)renderChats()}
    badge2()}catch(e){console.warn('Inbox:',e.message)}
  checking=false};
setInterval(check,6000);setTimeout(check,2000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){check();if(!box.hidden)restart()}});

// Hide the demo tabs (Blind, Lounge) and their pop-up invites.
document.querySelectorAll('nav [data-tab=play],nav [data-tab=discover]').forEach(b=>b.style.display='none');
banner=()=>{};$('banner').hidden=true;
document.querySelectorAll('#settings label').forEach(l=>{if(l.textContent.includes('Blind date invites'))l.hidden=true});

// Remove demo leftovers and controls that do nothing yet.
$('status').textContent='';
$('replay').hidden=true;
const baseModal=modal;modal=(t,x,acts)=>baseModal(t,x,acts.filter(a=>!a[0].includes('mock-up')));
const tidy=()=>{
  document.querySelectorAll('#settings label').forEach(l=>{if(l.textContent.includes('activity status'))l.style.display='none'});
  document.querySelectorAll('#settings p').forEach(p=>{if(p.textContent.includes('see anyone else’s status')||p.textContent.includes("see anyone else's status"))p.hidden=true;
    if(p.textContent.includes('In this preview'))p.textContent='Your profile, photo, likes and messages are stored on our online service so matching and chat can work.'});
  document.querySelectorAll('a[href="mailto:support@example.com"]').forEach(x=>{x.hidden=true;if(x.previousElementSibling?.textContent=='Help')x.previousElementSibling.hidden=true});
  document.querySelectorAll('#settings small').forEach(x=>{if(x.textContent.includes('status either')){x.hidden=true;if(x.previousElementSibling)x.previousElementSibling.style.display='none'}});
  const h=$('help'),text='People you block can’t find you or message you.';
  if(h&&h.querySelector('p')?.textContent!=text){const t=h.querySelector('h2');if(t){h.textContent='';h.append(t,el('p',text))}}
  document.querySelectorAll('span').forEach(x=>{if((x.textContent=='Liked'||x.textContent=='Peeked')&&x.parentElement.style.display!='none')x.parentElement.style.display='none'})};
new MutationObserver(tidy).observe(document.body,{subtree:true,childList:true});tidy();
// Show the real number of matches on the profile screen.
$('avatar2')?.addEventListener('click',async()=>{try{const n=(await run('matches')).length;
  document.querySelectorAll('span').forEach(x=>{if(x.textContent=='Matches')x.parentElement.querySelector('b').textContent=n})}catch(e){console.warn(e.message)}});

// Install button and update notice.
const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
let prompted=null;
const strip=(text,label,act,close)=>{const d=el('div'),b=el('button',label),x=el('button','✕');x.setAttribute('aria-label','Not now');
  d.style.cssText='position:fixed;left:12px;right:12px;top:calc(8px + env(safe-area-inset-top));max-width:436px;margin:auto;z-index:20;display:flex;gap:10px;align-items:center;padding:10px 14px;border-radius:16px;background:#2a1650;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.3)';
  const t=el('span',text);t.style.flex='1';b.style.cssText='background:#fff;color:#2a1650;border-radius:99px;padding:8px 14px;font-weight:700';x.style.color='#fff';
  b.onclick=act;x.onclick=()=>{d.remove();close?.()};d.append(t,b,x);document.body.append(d);return d};
const install=async()=>{
  if(prompted){prompted.prompt();await prompted.userChoice;prompted=null;promo?.remove();return}
  modal('Install Blinder',ios?'Open this site in Safari, tap the Share button, then “Add to Home Screen”. Open Blinder from your home screen and log in with your code and PIN.':'Open your browser menu and tap “Install app” or “Add to Home screen”.',[['Got it',()=>show()]])};
let promo=null;
const offer=()=>{if(!promo&&!installed&&!load('noinstall'))promo=strip('Get the Blinder app','Install',install,()=>save('noinstall',1))};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompted=e;offer()});
addEventListener('appinstalled',()=>{promo?.remove();prompted=null});
if(ios)offer();
if(!installed){const b=el('button','Install app');b.onclick=install;$('logout').before(b,' ')}

let version=null,told=false;
const newer=async()=>{try{const tags=await Promise.all(['/','/live.js','/app.js','/style.css'].map(async u=>(await fetch(u,{method:'HEAD',cache:'no-store'})).headers.get('etag')));
  const v=tags.join();if(version===null)version=v;else if(v!==version&&!told){told=true;strip('A new version is ready','Update',()=>location.reload(),()=>{told=false;version=v})}}catch{}};
newer();setInterval(newer,300000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)newer()});

// Turn off demo-only extras on the deck.
open=()=>{};shown=false;$('live')?.remove();
if($('info'))$('info').hidden=true;$('undo').style.visibility='hidden';
document.querySelectorAll('[data-tab=likes]').forEach(b=>b.addEventListener('click',()=>renderChats()));
document.querySelectorAll('[data-tab=deck]').forEach(b=>b.addEventListener('click',()=>{if(!people[at])refilter()}));
people.length=0;at=0;card();
// Wait for supabase.js, then load. The delay lets a new photo finish uploading.
setTimeout(()=>db?.auth.onAuthStateChange((e,s)=>{if(s&&(e=='INITIAL_SESSION'||e=='SIGNED_IN'))setTimeout(refilter,1500)}),0);
})();
