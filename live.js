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
    list.forEach(({d,p})=>{const row=el('div','','row2'),i=el('i',p.url?'':p[0][0]),m=el('div'),acts=el('div');
      if(p.url){i.style.backgroundImage=`url("${p.url}")`;i.style.backgroundSize='cover'}
      const state=p.url?'Photo open':d.i_asked&&d.they_asked?'Revealed':d.i_asked?'Waiting for them to agree':d.they_asked?'They want to reveal':'Photo covered';
      m.style.flex='1';m.append(el('b',p[0]),el('small',state));
      const btn=(t,f)=>{const b=el('button',t);b.onclick=async()=>{b.disabled=true;try{await f();renderChats()}catch(e){b.disabled=false;b.textContent=e.message}};acts.append(b)};
      if(!p.url&&!d.i_asked)btn(d.they_asked?'Agree to reveal':'Ask to reveal',()=>run('reveal',{target:p.id}));
      const rb=el('button','Report');rb.onclick=()=>modal('Why are you reporting?','They will also be blocked.',[...['Fake profile','Harassment','Seems under 18','Something else'].map(t=>[t,async()=>{try{await run('block',{target:p.id,reason:t});show();renderChats();refilter()}catch(e){alert(e.message)}}]),['Cancel',()=>show()]]);acts.append(rb);
      btn('Block',async()=>{await run('block',{target:p.id});refilter()});
      row.append(i,m,acts);s.append(row)})}
  catch(e){say(e.message)}};

// Turn off demo-only extras on the deck.
open=()=>{};shown=false;$('live')?.remove();
if($('info'))$('info').hidden=true;$('undo').style.visibility='hidden';
document.querySelectorAll('[data-tab=likes]').forEach(b=>b.addEventListener('click',()=>renderChats()));
document.querySelectorAll('[data-tab=deck]').forEach(b=>b.addEventListener('click',()=>{if(!people[at])refilter()}));
people.length=0;at=0;card();
// Wait for supabase.js, then load. The delay lets a new photo finish uploading.
setTimeout(()=>db?.auth.onAuthStateChange((e,s)=>{if(s&&(e=='INITIAL_SESSION'||e=='SIGNED_IN'))setTimeout(refilter,1500)}),0);
})();
