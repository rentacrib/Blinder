(()=>{
const box=$('discover');
const btn=(t,f,c)=>{const b=el('button',t,c);b.onclick=f;return b};
const panel=(c,...k)=>{const d=el('div','','glass pad '+c);d.append(...k);return d};
const view=(t,back)=>{box.textContent='';if(back)box.append(btn('Back',typeof back=='function'?back:home));box.append(el('h1',t),el('p','Lounge chats are anonymous. Your identity is only shown if you both agree to connect.','hint'))};
const composer=(hint,go)=>{const d=el('div','','send glass'),i=el('input');i.maxLength=500;i.placeholder=hint;i.setAttribute('aria-label',hint);const s=()=>{const v=i.value.trim();if(v){i.value='';go(v)}};i.onkeydown=e=>{if(e.key=='Enter')s()};d.append(i,btn('Send',s));return d};
const rooms=[['Late Night','Why are you still up?'],['Student Life','Which module is finishing you?'],['Relationships','A green flag nobody mentions?'],['Unpopular Opinions','Defend one.'],['Random','Best part of today?']];
const safety=(report,block,id,redraw)=>{const t=el('div','','tools2'),b=btn('Block',()=>{});
  sure(b,async()=>{if(await act(block,id))redraw()});t.append(btn('Report',async()=>{if(await act(report,id))redraw()}),b);return t};
let showName=false;
const nameSwitch=()=>{const l=el('label'),x=el('input');x.type='checkbox';x.checked=showName;x.onchange=()=>showName=x.checked;l.style.cssText='display:flex;gap:10px;align-items:center;min-height:44px';l.append(x,'Show my name if we already chat');return l};
// unseen counts, remembered on this device
let S=JSON.parse(localStorage.getItem('loungeSeen')||'null'),N=null,mineDrop=[];
const top_=l=>l.reduce((m,x)=>Math.max(m,x[0]),0);
const unseen=(l,last,mine)=>l.filter(x=>x[0]>(last||0)&&!x[mine]).length;
const tag=n=>n?' · '+n+' new':'';
const keep=()=>localStorage.setItem('loungeSeen',JSON.stringify(S));
function paint(){const b=document.querySelector('nav [data-tab=discover]');if(!S||!N)return;
  const n=N.rooms.reduce((t,r,i)=>t+unseen(r,S.r[i],3),0)+N.posts.reduce((t,p)=>t+unseen(p.c,S.p[p.id],2),0)+unseen(mineDrop,S.d,2);
  let x=b.querySelector('.count');if(!x){x=el('span','','count');b.style.position='relative';x.style.cssText='position:absolute;top:2px;left:50%;margin-left:6px;min-width:18px;padding:0 5px;border-radius:9px;background:#e11d48;color:#fff;font:700 11px/18px system-ui;text-align:center';b.append(x)}
  x.hidden=!n;x.textContent=n>99?'99+':n}
function see(kind,id,list){if(!S)return;if(kind==='d')S.d=Math.max(S.d||0,top_(list));else S[kind][id]=Math.max(S[kind][id]||0,top_(list));
  if(N){if(kind==='r')N.rooms[id]=list;else if(kind==='p'){const p=N.posts.find(x=>x.id==id);if(p)p.c=list}else mineDrop=list}keep();paint()}
async function poll(){if(!uid||document.hidden)return;const {data,error}=await sb.rpc('lounge');if(error)return;N=data;
  if(data.mine){const r=await sb.rpc('drop_thread',{p_rid:null});if(!r.error)mineDrop=r.data||[]}
  if(!S){S={r:{},p:{},d:top_(mineDrop)};data.rooms.forEach((r,i)=>S.r[i]=top_(r));data.posts.forEach(p=>S.p[p.id]=top_(p.c));keep()}paint()}
setTimeout(poll,3000);setInterval(poll,8000);
const opened_=new Set();let D=null,filter='All',screen=0,timer=0;
async function fetchD(){const {data,error}=await sb.rpc('lounge');if(!error)D=data;return !error}
async function go(draw){const run=++screen;clearInterval(timer);if(!await fetchD()){if(run===screen){view('Lounge');box.append(el('p','Could not load. Check your connection.'),btn('Try again',()=>go(draw)))}return}if(run===screen)draw()}
async function act(kind,id,val,other){const {error}=await sb.rpc('act',{kind,id:id??null,val:val??null,other:other??null});if(error)alert(/slow down/.test(error.message)?'Slow down and try again later.':'That did not work. Try again.');await fetchD();return !error}
const busiest=()=>D.talking.indexOf(Math.max(...D.talking));
const ICON={moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',cap:'<path d="M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.5V16c3 2.500 8 2.500 11 0v-4.500M21.500 9.500V15"/>',heart:'<path d="M12 20S3.5 15 3.5 9a4.5 4.5 0 0 1 8.500-2 4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11z"/>',flame:'<path d="M12 3c1 4 6 5.500 6 11a6 6 0 0 1-12 0c0-2.500 1.500-4 2.500-5 0 2 1 3 2 3 .5-3.500 0-6 1.500-9z"/>',shuffle:'<path d="M3 7h4l9 10h5M3 17h4l2.500-2.800M13.500 9.800 16 7h5M18 4l3 3-3 3M18 14l3 3-3 3"/>',quote:'<path d="M4 5h16v11H10l-5 4v-4H4zM8.500 9.500h7M8.500 12.500h4"/>',smile:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c2 2.5 5 2.5 7 0M9 9.5v.1M15 9.5v.1"/>',help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .9-1 1.700M12 16.500v.1"/>',lock:'<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',users:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.5-3.5 2.500-5 5.500-5s5 1.500 5.500 5M15.500 6.500a3 3 0 0 1 0 5.500M17 14.500c2 .5 3.200 2 3.500 4.500"/>',bulb:'<path d="M9 17h6M10 20h4M12 3a6 6 0 0 0-3.500 10.800c.5.5.7 1.200.7 1.700h5.600c0-.5.2-1.200.7-1.700A6 6 0 0 0 12 3z"/>',user:'<circle cx="12" cy="8.500" r="3.500"/><path d="M5 20c.5-4 3-6 7-6s6.500 2 7 6"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
const ic=(n,c)=>{const x=el('span','',c||'ic');x.setAttribute('aria-hidden','true');x.innerHTML='<svg viewBox="0 0 24 24">'+ICON[n]+'</svg>';return x};
const ib=(n,text,f,c)=>{const b=btn('',f,c);b.append(ic(n),document.createTextNode(text));return b};
const KIND={'Confession':['quote',285],'Funny Thought':['smile',35],'Question':['help',205],'Secret':['lock',335]};
const ago=at=>{if(!at)return'';const m=Math.max(0,(Date.now()-at)/60000);return m<1?'now':m<60?Math.floor(m)+'m ago':m<1440?Math.floor(m/60)+'h ago':Math.floor(m/1440)+'d ago'};
const more=(...k)=>{const d=el('details','','more'),m=el('summary','⋯');m.setAttribute('aria-label','More options');d.append(m,...k);return d};
function postCard(p,redraw){const [icon,h]=KIND[p.t]||KIND.Confession,c=el('article','','glass card2');c.style.setProperty('--h',h);
  const head=el('div','','head'),who=el('div');who.append(el('b',p.mine?'You':'Anonymous'),el('small',p.t+(M[p.id]?' · '+ago(M[p.id][0]):'')));head.append(ic(icon,'ava'),who);
  if(!p.mine)head.append(more(btn('Connect',async e=>{const b=e.target;if(await act('request',p.id,showName?'show':null))b.textContent='Request sent'}),nameSwitch(),btn('Report',async()=>{await act('report',p.id);redraw()})));
  const react=el('div','','reacts');[['Relate','users'],['Support','heart'],['Funny','smile'],['Interesting','bulb']].forEach(([k,i])=>{const b=ib(i,String(p.r[k]||0),async()=>{await act(k,p.id);redraw()});b.setAttribute('aria-label',k);b.title=k;react.append(b)});
  c.append(head,el('p',p.b,'big'),react);const last=p.c[p.c.length-1];if(last){const q=el('div','','msg peek');q.textContent=last[1];q.onclick=()=>thread(p.id);c.append(q)}
  c.append(btn((p.c.length?'Replies '+p.c.length:'Be the first to reply')+tag(S?unseen(p.c,S.p[p.id],2):0),()=>thread(p.id),'wide'));return c}
const fab=f=>{const b=ib('plus','',f,'fab');b.setAttribute('aria-label','New post');return b};
let writing=false,kind='Confession';
function home(){go(async()=>{await meta();view('Lounge');
  const h=el('div','','drophero');h.append(el('small','Daily Drop · '+D.streak+' day streak'),el('h2',D.q),el('small',D.answers.length+(D.answers.length==1?' answer':' answers')+' from others today'),btn((D.mine?'See the responses':'Answer to unfrost others')+tag(S?unseen(mineDrop,S.d,2):0),drop,'wide'));
  const strip=el('div','','strip');rooms.forEach(([name],i)=>{const n=S?unseen(D.rooms[i],S.r[i],3):0,b=btn('',()=>room(i),'story'+(D.talking[i]?' on':''));b.append(ic(['moon','cap','heart','flame','shuffle'][i],'ava'),el('small',name));if(n)b.append(el('i',n));b.setAttribute('aria-label',name+', '+D.talking[i]+' talking'+tag(n));strip.append(b)});
  box.append(h,el('h2','Rooms'),strip,el('h2','Confessions'));D.posts.slice(0,8).forEach(p=>box.append(postCard(p,home)));
  if(!D.posts.length)box.append(el('p','No confessions yet. Start one.','hint'));
  box.append(btn('All confessions'+tag(S?D.posts.reduce((t,p)=>t+unseen(p.c,S.p[p.id],2),0):0),feed,'wide'),fab(()=>{writing=true;feed()}))})}
function list(){go(()=>{view('Chat rooms',true);rooms.forEach((r,i)=>box.append(btn(r[0]+' · '+D.talking[i]+' talking'+tag(S?unseen(D.rooms[i],S.r[i],3):0),()=>room(i),'roombtn')))})}
function room(i){go(()=>{const [name,start]=rooms[i];view(name,list);const count=el('p'),log=el('div'),note=el('p');let last='';
  const draw=()=>{see('r',i,D.rooms[i]);count.textContent=D.talking[i]+' talking · swipe left to hop';const sig=JSON.stringify(D.rooms[i]);if(sig===last)return;last=sig;log.textContent='';
    [[0,'Blinder Host · team',start,false],...D.rooms[i]].forEach(([id,who,text,mine])=>{const d=el('div','','post');d.append(el('small',mine?'You':who),el('div',text));
      if(id&&!mine){const t=el('div','','tools2');t.append(btn('Whisper',async()=>{if(await act('request',id,showName?'show':null))note.textContent='Private chat request sent to '+who+'. They must accept.'}),btn('Report',async()=>{if(await act('report',id)){note.textContent='Reported. Thank you.';draw()}}),sure(el('button','Block'),async()=>{await act('block',id);draw()}));d.append(t)}log.append(d)})};
  const hop=()=>room((i+1)%rooms.length);let x=0;log.ontouchstart=e=>x=e.touches[0].clientX;log.ontouchend=e=>{if(x-e.changedTouches[0].clientX>80)hop()};
  box.append(count,btn('Next room',hop),nameSwitch(),log,note,composer('Say something',async v=>{await act('room',i,v);draw()}));draw();
  timer=setInterval(async()=>{if(!log.isConnected)return clearInterval(timer);if(!document.hidden&&!$('discover').hidden&&await fetchD()&&log.isConnected)draw()},5000)})}
function feed(){go(showFeed)}
function showFeed(){const y=scrollY;requestAnimationFrame(()=>scrollTo(0,y));view('Confessions',true);
  const bar=el('div','','reacts');['All',...Object.keys(KIND)].forEach(t=>{const b=btn(t,()=>{filter=t;showFeed()});b.setAttribute('aria-pressed',t==filter);bar.append(b)});box.append(bar);
  if(writing){const w=el('div','','glass card2'),pick=el('div','','reacts');if(KIND[filter])kind=filter;
    Object.keys(KIND).forEach(k=>{const b=ib(KIND[k][0],k,()=>{kind=k;[...pick.children].forEach(x=>x.setAttribute('aria-pressed',x===b))});b.setAttribute('aria-pressed',k==kind);pick.append(b)});
    w.append(pick,composer('Post anonymously',async v=>{writing=false;filter='All';await act(kind,null,v);await meta();showFeed()}),btn('Cancel',()=>{writing=false;showFeed()}));box.append(w)}
  D.posts.filter(p=>filter=='All'||p.t==filter).forEach(p=>box.append(postCard(p,showFeed)));
  box.append(fab(()=>{writing=true;showFeed();scrollTo(0,0)}));if(!Object.keys(M).length)meta().then(()=>{if(box.querySelector('.fab'))showFeed()})}
let thread,dthread;
function drop(){go(showDrop)}
function showDrop(){view('Daily Drop',true);
  const h=el('div','','drophero');h.append(el('small',D.streak+' day streak'),el('h2',D.q));box.append(h);
  if(!D.mine)box.append(composer('Your answer unfrosts the rest',async v=>{await act('answer',null,v);showDrop()}));
  else{const m=el('div','','msg me');m.append(el('div',D.mine));box.append(m,btn('Replies'+tag(S?unseen(mineDrop,S.d,2):0),()=>dthread(null,D.mine),'wide'));if(D.minecount)box.append(el('p',D.minecount+' relate to your answer','hint'))}
  D.answers.forEach(([rid,text,n,done])=>{const d=el('article','','glass card2'+(D.mine?'':' frost'));d.style.setProperty('--h',(rid*67)%360);
    const head=el('div','','head');head.append(ic('user','ava'),el('b','Anonymous'));d.append(head,el('p',text,'big'));
    if(D.mine){head.append(more(...safety('dreport','dblock',rid,showDrop).children));const r=el('div','','reacts');
      r.append(ib('users',(done?'Related ':'Relate ')+n,async()=>{if(!done&&await act('relate',rid))showDrop()}),btn('Replies',()=>dthread(rid,text)));d.append(r)}
    else d.append(el('small',n+' relate'));box.append(d)});
  const cal=el('div','','reacts'),past=el('p');D.past.forEach(([day,q])=>cal.append(btn(day,()=>past.textContent=q)));box.append(el('h2','Past drops'),cal,past)}
document.querySelector('nav [data-tab=discover]').addEventListener('click',home);

document.querySelector('[data-soon]')?.remove();
// Group-chat view: times, day dividers, bubbles, replies
document.head.append(el('style','#discover .card2{padding:16px;border-radius:22px;margin-bottom:14px;display:flex;flex-direction:column;gap:10px;background-image:linear-gradient(140deg,hsl(var(--h) 85% 60%/.18),transparent 70%)}.head{display:flex;gap:10px;align-items:center}.head small{display:block;opacity:.65}.ava{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--grad);flex:none}.big{font-size:19px;line-height:1.45;margin:0;overflow-wrap:anywhere}.reacts{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}.reacts button{border-radius:99px;min-height:40px}.reacts [aria-pressed=true]{background:var(--grad);color:#fff}#discover .wide{width:100%;min-height:46px;border-radius:99px;margin-bottom:12px}.peek{cursor:pointer;max-width:90%;animation:none}.more{margin-left:auto;text-align:right}.more summary{list-style:none;cursor:pointer;font-size:24px;min-width:40px;text-align:center}.drophero{background:var(--grad);color:#fff;border-radius:26px;padding:22px;margin-bottom:18px;box-shadow:0 14px 34px #7b2ff73d}.drophero h2{font-size:25px;color:#fff;margin:8px 0}.drophero .wide{background:#fff;color:#3b1675;margin:12px 0 0;font-weight:700}.strip{display:flex;gap:12px;overflow-x:auto;padding:6px 2px 12px}#discover .story{flex:none;width:76px;background:none;border:0;box-shadow:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:6px;position:relative}.story .ava{width:62px;height:62px;font-size:26px;opacity:.6}.story.on .ava{opacity:1;box-shadow:0 0 0 3px #fff,0 0 0 6px #a855f7}.story i{position:absolute;top:0;right:4px;background:#e11d48;color:#fff;border-radius:9px;padding:0 6px;font:700 11px/18px system-ui}#discover .fab{position:fixed;right:18px;bottom:calc(186px + env(safe-area-inset-bottom));width:58px;height:58px;border-radius:50%;background:var(--grad);color:#fff;font-size:30px;z-index:3}.roomtop{display:flex;align-items:center;gap:8px}.roomtop p{flex:1;margin:0;font-size:13px}.chat{display:flex;flex-direction:column;gap:6px;max-height:55vh;overflow-y:auto;padding:4px 2px;overscroll-behavior:contain}.chat .msg{align-self:flex-start;cursor:pointer;animation:none;flex:none}.chat .msg.me{align-self:flex-end;color:#fff}.who{font-weight:700;font-size:13px}.time{display:block;text-align:right;font-size:11px;opacity:.65}.day{align-self:center;font-size:12px;opacity:.7;padding:2px 10px}.quote{border-left:3px solid currentColor;padding-left:8px;margin:2px 0 4px;font-size:13px;opacity:.75}'));
let M={};
const meta=async()=>{const {data}=await sb.rpc('lounge_meta');if(data)M=data};
const colour=s=>'hsl('+[...s].reduce((h,c)=>(h*31+c.charCodeAt(0))%360,7)+' 70% 45%)';
const day=d=>{const t=new Date(),y=new Date(Date.now()-864e5);return d.toDateString()==t.toDateString()?'Today':d.toDateString()==y.toDateString()?'Yesterday':d.toLocaleDateString(undefined,{day:'numeric',month:'short'})};
// items: {id,key,who,text,mine,actions()}
document.head.append(el('style','#discover svg{fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.ic{display:inline-flex;vertical-align:-3px;margin-right:6px}.ic svg{width:17px;height:17px}.ava svg{width:19px;height:19px}.fab .ic{margin:0}#discover .fab svg{width:24px;height:24px}#discover>h1{letter-spacing:-.025em}#discover>h2{font-size:16px;font-weight:650;letter-spacing:-.01em;margin:22px 0 12px}#discover button{letter-spacing:.005em;font-weight:550}#discover .card2,#discover .glass{border-radius:18px;border:1px solid rgba(255,255,255,.55);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 1px 2px rgba(49,20,97,.06),0 12px 28px -14px rgba(49,20,97,.28);-webkit-backdrop-filter:blur(22px) saturate(140%);backdrop-filter:blur(22px) saturate(140%)}.big{font-size:17px;line-height:1.55;letter-spacing:-.005em}.head b{font-weight:650;font-size:15px}.head small{font-size:12px;letter-spacing:.01em}.ava{width:38px;height:38px;color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 5px 12px -5px rgba(76,29,149,.55)}.story .ava{width:58px;height:58px;opacity:.72}.story.on .ava{opacity:1;box-shadow:0 0 0 2px rgba(255,255,255,.95),0 0 0 3.5px #a855f7,inset 0 1px 0 rgba(255,255,255,.4),0 8px 16px -7px rgba(76,29,149,.6)}.story .ava svg{width:24px;height:24px}.story small{font-size:12px;line-height:1.3}.drophero{position:relative;border-radius:20px;border:1px solid rgba(255,255,255,.22);background-image:linear-gradient(160deg,rgba(255,255,255,.16),transparent 45%),var(--grad);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 2px 4px rgba(49,20,97,.12),0 18px 36px -16px rgba(91,33,182,.55)}.drophero h2{font-size:22px;font-weight:650;letter-spacing:-.018em;line-height:1.3}.drophero small{font-size:12px;letter-spacing:.03em;opacity:.88}#discover .drophero .wide{border-radius:14px;box-shadow:inset 0 -1px 0 rgba(59,22,117,.08),0 6px 14px -8px rgba(30,8,70,.5)}#discover .wide{border-radius:14px}.reacts button{min-height:40px;padding:0 13px;font-size:13px;font-variant-numeric:tabular-nums;border:1px solid rgba(124,58,237,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 1px 2px rgba(49,20,97,.07)}#discover .msg{border-radius:18px 18px 18px 6px;box-shadow:0 1px 2px rgba(49,20,97,.08),0 8px 18px -12px rgba(49,20,97,.35)}#discover .msg.me{border-radius:18px 18px 6px 18px}.who{font-weight:650;letter-spacing:.01em}#discover .fab{display:grid;place-items:center;padding:0;width:54px;height:54px;border:1px solid rgba(255,255,255,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 12px 24px -8px rgba(91,33,182,.6)}.story i{box-shadow:0 0 0 1.5px #fff}'));
function chat(){const log=el('div','','chat');let sig='',open=null,first=true,seen=0;
  log.show=(items,lastSeen)=>{if(first)seen=lastSeen||0;const s=JSON.stringify([items.map(x=>[x.id,M[x.key]]),open]);if(s===sig)return;sig=s;
    const bottom=first||log.scrollHeight-log.scrollTop-log.clientHeight<80,y=log.scrollTop;log.textContent='';let prev='',marked=false,line=null;
    if(!items.length)log.append(el('p','No messages yet.','hint'));
    items.forEach(x=>{const [at,qwho,qtext]=M[x.key]||[],d=at&&new Date(at);
      if(d&&day(d)!==prev){prev=day(d);log.append(el('div',prev,'day'))}
      if(seen&&!marked&&!x.mine&&x.id>seen){marked=true;line=el('div','New messages','day');log.append(line)}
      const b=el('div','',x.mine?'msg me':'msg');
      if(!x.mine){const w=el('div',x.who,'who');w.style.color=colour(x.who);b.append(w)}
      if(qwho){const q=el('div','','quote');q.append(el('b',qwho),el('div',qtext));b.append(q)}
      b.append(el('div',x.text));if(d)b.append(el('span',d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),'time'));
      if(x.actions){b.tabIndex=0;b.onclick=e=>{if(e.target.closest('button'))return;open=open===x.id?null:x.id;log.show(items)};b.onkeydown=e=>{if(e.key==='Enter'&&e.target===b)b.click()}}
      log.append(b);if(open===x.id&&x.actions){const t=el('div','','tools2');t.append(...x.actions());if(x.mine)t.style.alignSelf='flex-end';log.append(t)}});
    requestAnimationFrame(()=>{log.scrollTop=first&&line?line.offsetTop-log.offsetTop-40:bottom?log.scrollHeight:y;first=false})};
  return log}
const every=(log,fn)=>{timer=setInterval(()=>{if(!log.isConnected)return clearInterval(timer);if(!document.hidden&&!$('discover').hidden)fn()},5000)};

room=i=>go(async()=>{const [name,start]=rooms[i],lastSeen=S&&S.r[i];view(name,list);
  const count=el('p'),log=chat(),note=el('p'),bar=el('div','','tools2');let reply=null;bar.hidden=true;
  const setReply=r=>{reply=r;bar.hidden=!r;bar.textContent='';if(r){bar.append(el('small','Replying to '+r.who+': '+r.text.slice(0,50)),btn('Cancel',()=>setReply(null)));input.querySelector('input').focus()}};
  const draw=()=>{count.textContent=D.talking[i]+' talking · tap to reply, swipe left to hop';see('r',i,D.rooms[i]);
    log.show([{id:0,text:start,who:'Blinder Host · team'},...D.rooms[i].map(([id,who,text,mine])=>({id,key:id,who,text,mine,actions:()=>{
      const a=[btn('Reply',()=>setReply({id,who:mine?'yourself':who,text}))];
      if(!mine){const block=el('button','Block');sure(block,async()=>{await act('block',id);draw()});
        a.push(btn('Whisper',async()=>{if(await act('request',id,showName?'show':null))note.textContent='Private chat request sent to '+who+'. They must accept.'}),btn('Report',async()=>{if(await act('report',id)){note.textContent='Reported. Thank you.';draw()}}),block)}
      return a}}))],lastSeen)};
  const input=composer('Message',async v=>{const q=reply;setReply(null);const {error}=await sb.rpc('room_say',{p_room:i,p_body:v,p_quote:q?q.id:null});
    if(error){alert(/slow down/.test(error.message)?'Slow down and try again later.':'Not sent. Try again.');input.querySelector('input').value=v;return}await fetchD();await meta();draw()});
  const top=el('div','','roomtop');top.append(count,btn('Next ›',()=>room((i+1)%rooms.length)),more(nameSwitch()));box.append(top,log,note,bar,input);await meta();draw();
  let x=0;log.ontouchstart=e=>x=e.touches[0].clientX;log.ontouchend=e=>{if(x-e.changedTouches[0].clientX>80)room((i+1)%rooms.length)};
  every(log,async()=>{if(await fetchD()&&log.isConnected){await meta();draw()}})});

thread=id=>go(async()=>{const p=D.posts.find(x=>x.id==id);view('Replies',feed);if(!p){box.append(el('p','This post is no longer available.'));return}
  const log=chat(),lastSeen=S&&S.p[id];
  const draw=()=>{const c=(D.posts.find(x=>x.id==id)||{c:[]}).c;see('p',id,c);
    log.show(c.map(([cid,text,mine])=>({id:cid,key:cid,who:'Anonymous',text,mine,actions:mine?null:()=>[...safety('report','block',cid,draw).children]})),lastSeen)};
  box.append(panel('',el('small',p.t),el('h2',p.b)),log,composer('Reply',async v=>{await act('comment',id,v);await meta();draw()}));await meta();draw();
  every(log,async()=>{if(await fetchD()&&log.isConnected){await meta();draw()}})});

dthread=(rid,text)=>go(async()=>{view('Replies',drop);const log=chat(),lastSeen=!rid&&S&&S.d;
  const call=async extra=>{const {data,error}=await sb.rpc('drop_thread',{p_rid:rid,...extra});if(error&&extra)alert(/slow down/.test(error.message)?'Slow down and try again later.':'Not sent. Try again.');return error?null:data};
  const draw=async extra=>{const rows=await call(extra);if(!rows||!log.isConnected)return;await meta();if(!rid)see('d',0,rows);
    log.show(rows.map(([id,body,mine])=>({id,key:'d'+id,who:'Anonymous',text:body,mine,actions:mine?null:()=>[btn('Report',()=>draw({p_report:id}))]})),lastSeen)};
  box.append(panel('',el('small',rid?'Anonymous':'You'),el('div',text)),log,composer('Reply',v=>draw({p_val:v})));await draw();every(log,()=>draw())});

})();
;
(()=>{
let stage=0,last=null,waiting=0,asked=false,busyB=false;
const controls=on=>{$('blinds').hidden=$('blindtools').hidden=!on;$('again').hidden=true;$('text').disabled=$('send').disabled=false};
const topics=['What’s a small thing that made your week?','Which song do you never skip?','What would your perfect Saturday look like?'];let t=0;
const args=()=>({intent:document.querySelector('.intent[aria-pressed=true]').textContent.trim().split(' ')[0],lo:+$('min').value||18,hi:+$('max').value||99});
const call=async(op,extra)=>{const {data,error}=await sb.rpc('blind',{op,sid:B&&B.sid||null,...args(),...extra});if(error&&/slow down/.test(error.message))alert('Slow down and try again later.');return error?null:data};
window.say=async v=>{add(v,true);B.sent++;await call('say',{val:v});if(v.trim().toLowerCase()=='bye'){await call('leave');left()}};
$('starter').onclick=()=>say('Topic: '+topics[t++%topics.length]);
const left=()=>{B=null;add('They left the chat. That happens, and there are more people to meet.');$('again').hidden=false;$('blindtools').hidden=true;$('text').disabled=$('send').disabled=true};
const note=x=>$('searchnote').textContent=x;
function search(msg){
  stop();if(load('paused')){$('note').textContent='Your profile is paused. Resume it on your profile page.';return}controls(false);show('searching');
  clearTimeout(waiting);hideBanner();$('later').hidden=true;note(msg||'Checking who’s on Blind now…');B={mode:'search',sent:0}}
$('again').onclick=()=>search();
function offer(){B.mode='offer';$('invite').querySelector('h1').textContent='Someone is online';show('invite');$('accept').disabled=false;B.until=Date.now()+20000;if(Date.now()-joining<60000){joining=0;$('accept').click()}}
const idle=()=>![...all('.full')].some(e=>!e.hidden)&&$('sheet')?.hidden!==false;
function hideBanner(){$('banner').hidden=true}
function banner(title,text,yes,join){const x=$('banner');x.textContent='';const no=el('button','✕');no.setAttribute('aria-label','Not now');const ok=el('button',yes,'cta');no.onclick=hideBanner;ok.onclick=()=>{hideBanner();join()};
  const row=el('div','','row');row.append(no,ok);x.append(el('b',title),el('p',text),row);x.hidden=false;setTimeout(hideBanner,20000)}
const toPlay=()=>document.querySelector('nav [data-tab=play]').click();
$('later').onclick=()=>{if(B)B.mode='later';stop();document.querySelector('nav [data-tab=deck]').click()};
$('accept').onclick=async()=>{$('accept').disabled=true;$('count').textContent='Waiting for them to accept…';if(B){B.accepted=true;await call('accept')}};
$('reveal').onclick=async()=>{$('reveal').disabled=true;$('reveal').textContent='Waiting for them to agree…';await call('step')};
function open(){B.mode='date';stage=0;show('chat');controls(true);$('log').textContent='';$('who').textContent='Stranger';$('blinds').className='';$('profile').textContent='';$('slats').style.transform='';$('reveal').disabled=false;$('reveal').textContent='Open the blinds (1 of 3)'}
async function unveil(st){stage=st.stage;const box=$('profile');box.textContent='';$('slats').style.transform=`scaleY(${(3-stage)/3})`;
  const hob=(st.hobbies||'').split(', ').filter(Boolean),who=st.name?st.name+', '+st.age+' · '+st.town:'';let face;
  if(stage==3){face=el('div','Their photo');face.className='face3';box.append(face)}
  if(who)box.append(el('span',who));box.append(el('small',hob.join(', ')+' · '+st.goal));
  if(stage<3){$('reveal').disabled=false;$('reveal').textContent=`Open the blinds (${stage+1} of 3)`;const h=stage==1?hints(hob,st.goal):[];if(h.length)$('log').prepend(el('p','✦ '+h.join(' · '),'hint'));return}
  const name=st.name;B=null;last=name;$('reveal').textContent='Blinds fully open';$('who').textContent=name;await loadDeck();
  if(URLS[name]){face.textContent='';face.style.background=`url("${URLS[name]}") center/cover`}
  chatName=name;$('more').hidden=false;
  modal('The blinds are open','Meet '+who+'. You both chose this.',[['Keep chatting',()=>show('chat')]]);
  const stageBox=el('div','','unblind');stageBox.append(el('b',name[0]),el('i'),el('i'));$('modal').firstChild.prepend(stageBox)}
async function beat(){if(!B||busyB||!uid)return;const me=B;
  const gone=(me.mode=='search'&&$('searching').hidden)||(me.mode=='offer'&&$('invite').hidden)||(me.mode=='date'&&$('chat').hidden&&$('modal').hidden);
  busyB=true;try{
  if(gone){await call(me.sid?'leave':'cancel');if(B===me)B=null;return}
  if(!me.sid){const r=await call('search');if(!r||B!==me)return;
    if(r.sid){me.sid=r.sid;if(me.mode=='later')banner('Your blind date is ready','Someone who fits your choices said yes.','Join',()=>{toPlay();stop();B=me;offer()});else offer()}
    else if(me.mode=='search'){const n=r.online;note(n?'Nobody on Blind right now. We’ve invited '+n+(n>1?' online people who fit':' online person who fits')+' your choices.':'Nobody online fits right now. Try another intention or a wider age range.');$('later').hidden=!n}
    return}
  const st=await call('poll');if(!st||B!==me)return;
  if(me.mode=='later'){if(st.done){B=null;hideBanner()}return}
  if(st.done&&st.stage<3){if(me.mode=='date')left();else{busyB=false;search('No answer, so we’re looking again.')}return}
  if(me.mode=='offer'){if(st.live)open();else if(!me.accepted)$('count').textContent='Accept within '+Math.max(0,Math.ceil((me.until-Date.now())/1000))+' seconds'}
  if(me.mode=='date'){const theirs=st.msgs.filter(m=>!m[0]);for(let k=me.got||0;k<theirs.length;k++)add(theirs[k][1]);me.got=theirs.length;
    if(st.stage>stage)await unveil(st)}
  }finally{busyB=false}}
setInterval(beat,1500);
let joining=0;
const free=()=>[...all('.full')].every(e=>e.hidden||e.id=='chat'||e.id=='settings')&&$('sheet')?.hidden!==false;
setInterval(async()=>{if(!uid||B||document.hidden)return;const r=await call('peek');
  if(load('invites')===0||load('paused')||!r||!r.ready||B||Date.now()-asked<180000||!free())return;asked=Date.now();
  banner('Someone wants a blind date','You fit what they’re looking for.','I’m in',()=>{joining=Date.now();toPlay();if(load('agreedRules'))search();else show('intro')})},6000);
const end=async(kind,reason,msg)=>{if(B){await call(kind,{val:reason||null});B=null;stop()}else if(last)await drop(last,kind,reason);$('note').textContent=msg};
sure($('block'),()=>end('block',null,'Blocked. You won’t be matched with them again.'));
$('report').onclick=()=>reasons(()=>end('report','Blind date report','Reported and blocked. Thank you.'));
$('find').addEventListener('click',()=>{
  if($('note').textContent.startsWith('Choose'))return;
  if(load('agreedRules'))search();else show('intro');
});
$('how').onclick=()=>show('intro');
$('go').onclick=()=>{save('agreedRules',1);search()};
$('wipe').onclick=async e=>{const b=e.target;if(b.textContent!='Tap again to delete'){b.textContent='Tap again to delete';return}
  b.disabled=true;const r=await sb.storage.from('photos').remove([uid+'/photo.jpg']);
  const d=r.error?r:await sb.rpc('delete_me');if(d.error){b.disabled=false;alert('Your account was not deleted. Try again.');return}
  uid=null;await sb.auth.signOut({scope:'local'});localStorage.clear();location.reload()};
// swipe matches and saved chats are not anonymous chats
$('card').addEventListener('pointerup',()=>controls(false));
$('like').addEventListener('click',()=>controls(false));
$('likes').addEventListener('click',()=>controls(false));
})();
;
(()=>{
const STEPS=[
['deck','#card','Swipe to choose','Drag a profile right to like it, or left to pass.'],
['deck','#swipes','Or tap','The cross passes, the heart likes and Peek shows more.'],
['deck','#undo','Changed your mind?','Undo brings back your last swipe.'],
['play','nav [data-tab=play]','Blind','Chat with someone online before you know who they are. The blinds open only if you both choose.'],
['discover','nav [data-tab=discover]','Lounge','Join chat rooms, read confessions and answer the Daily Drop.'],
['likes','nav [data-tab=likes]','Chats','Requests, new matches and your conversations.'],
['likes','#avatar','Your profile','See and redo your answers, or delete your data.']];
let box,i,list;
const tab=t=>document.querySelector(`nav [data-tab=${t}]`).click();
function end(){box.remove();box=null;save('toured','mode','modeAt','revealed',1);removeEventListener('resize',place);tab('deck')}
function place(){
  const r=document.querySelector(list[i][1]).getBoundingClientRect(),spot=box.firstChild,tip=box.lastChild;
  Object.assign(spot.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'});
  const h=tip.offsetHeight;
  tip.style.top=(r.height>innerHeight/2?r.top+40:r.top>innerHeight/2?r.top-h-18:r.bottom+18)+'px';
}
function step(){
  const [t,,title,text]=list[i];tab(t);
  const tip=box.lastChild,row=el('div','','row'),skip=el('button','Skip tour'),next=el('button',i==list.length-1?'Done':'Next','cta');
  skip.onclick=end;next.onclick=()=>{if(++i<list.length)step();else end()};
  tip.textContent='';row.append(skip,next);
  tip.append(el('h2',title),el('p',text),el('p',(i+1)+' of '+list.length),row);
  place();next.focus();
}
window.tour=force=>{
  if(box||(!force&&load('toured')))return;
  tab('deck');
  list=STEPS.filter(s=>s[0]!='deck'||(people[at]&&!load('paused')));i=0;
  box=el('div');box.id='tour';box.setAttribute('role','dialog');box.setAttribute('aria-label','Quick tour');
  const spot=el('div'),tip=el('div');spot.id='spot';tip.id='tip';box.append(spot,tip);document.body.append(box);
  addEventListener('resize',place);step();
};
addEventListener('keydown',e=>{if(box&&e.key=='Escape')end()});
$('replay').onclick=()=>tour(true);
if($('onboard').hidden&&A.age)tour();
})();
;
(()=>{
const info=INFO;
const sheet=$('sheet'),panel=$('panel'),body=$('body');
let timer;const close=()=>{sheet.classList.remove('on');panel.style.transform='';clearTimeout(timer);timer=setTimeout(()=>sheet.hidden=true,320)};
function pick(yes,detail){close();fly(yes,0,detail)}
function liker(text){const d=el('div','','line'),b=el('button','♥');b.setAttribute('aria-label','Like '+text);b.onclick=()=>pick(true,text);d.append(el('span',text),b);return d}
function open(){
  const p=people[at];if(!p||busy||load('paused'))return;const d=info[p[0]],hob=p[4].split(' · ');
  $('sname').textContent=p[0]+', '+ageOf(p)+(PRIV.has(p[0])?'':' · '+p[2]);$('sgoal').textContent='Looking for: '+p[3];
  const both=shared(p);
  const views={
    About:()=>{body.append(...(d.quote?[el('h3','In their words'),liker(d.quote)]:[]),...(PRIV.has(p[0])?[]:[el('h3','What they do'),el('p',d.work)]))},
    Vibe:()=>{body.append(el('h3','Personality'),el('p',d.vibe),el('h3','Into'));hob.forEach(h=>body.append(liker(h)))},
    Lifestyle:()=>body.append(el('h3','Lifestyle'))||Object.entries(d.life).forEach(([k,v])=>{const r=el('div','','line');r.append(el('span',k),el('span',v));body.append(r)})};
  body.textContent='';if(both.length)body.append(el('h3','What you share'),el('p',both.join('. ')+'.'));
  Object.values(views).forEach(v=>v());
  clearTimeout(timer);panel.style.transform='';body.scrollTop=0;
  sheet.hidden=false;void panel.offsetWidth;sheet.classList.add('on');$('sclose').focus();
}
{const b=el('button','');b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9l5-5 5 5"/><path d="M5 14h14M8 19h8"/></svg><span>Peek</span>';b.id='info';b.setAttribute('aria-label','Profile details');b.onclick=open;$('swipes').insertBefore(b,$('like'))}
let sx=0,sy=0,down=false;
c.addEventListener('pointerdown',e=>{down=true;sx=e.clientX;sy=e.clientY});
c.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-sx,e.clientY-sy)<8)open();down=false});
$('sclose').onclick=close;$('sno').onclick=()=>pick(false);$('syes').onclick=()=>pick(true);
sheet.onclick=e=>{if(e.target==sheet)close()};
addEventListener('keydown',e=>{if(e.key=='Escape')close()});
let y=null;const g=$('grab');
g.onpointerdown=e=>{y=e.clientY;g.setPointerCapture(e.pointerId)};
g.onpointermove=e=>{if(y!=null)panel.style.transform=`translateY(${Math.max(0,e.clientY-y)}px)`};
g.onpointerup=e=>{if(y!=null&&e.clientY-y>80)close();else panel.style.transform='';y=null};
g.onpointercancel=()=>{y=null;panel.style.transform=''};
})();
;
function legal(id){const o=$('legal');o.querySelector('h1').textContent=id=='terms'?'Terms and Conditions':'Privacy Policy';o.querySelector('p').textContent=$(id).content.textContent;o.hidden=false;o.scrollTop=0}
$('legalx').onclick=()=>$('legal').hidden=true;
$('logout').before(...['terms','privacy'].map(id=>{const b=el('button',id=='terms'?'Terms':'Privacy Policy');b.onclick=()=>legal(id);return b}),el('br'));
;
(()=>{
const status=ACTIVE;
let shown=load('showlive')!==0;
function badge(){const p=people[at];if(!shown){$('live')?.remove();return}if(!p||!status[p[0]]||load('paused')||$('live'))return;
  const s=el('span',status[p[0]],status[p[0]]=='Online now'?'on':'');s.id='live';c.append(s)}
new MutationObserver(badge).observe(c,{childList:true});badge();
const box=el('div');box.id='activity';const stats=el('div','','stats');stats.id='stats';
box.append(el('h2','Your activity'),stats);
const row=el('label','Show my activity status'),tick=el('input');row.id='showlive';tick.type='checkbox';tick.checked=shown;
tick.onchange=()=>{shown=tick.checked;save('showlive',shown?1:0);$('live')?.remove();badge()};row.append(tick);
box.append(row,el('small','Turn this off and you won’t see anyone else’s status either.'));
$('me').querySelector('h1').after(box);
})();
;
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
;
function bump(k,n){const v=load('stats')||{};v[k]=Math.max(0,(v[k]||0)+n);save('stats',v)}
function modal(title,text,acts){const b=$('modal').firstChild;b.textContent='';b.append(el('h1',title),el('p',text));b.querySelector('p').style.cssText='white-space:pre-line;line-height:1.8';
  acts.forEach(([t,f],i)=>{const x=el('button',t,i?'':'cta');x.onclick=f;b.append(x)});show('modal')}
function reasons(done){modal('Why are you reporting?','They will also be blocked.',[...['Fake profile','Harassment','Seems under 18','Something else'].map(t=>[t,done]),['Cancel',()=>show('chat')]])}
function openChat(name){stop();$('who').textContent=name;$('log').textContent='';$('blinds').hidden=$('blindtools').hidden=$('again').hidden=true;$('text').disabled=$('send').disabled=false;
  ((load('history')||{})[name]||[]).forEach(m=>add(m[0],m[1]));chatName=name;$('more').hidden=false;
  save('unread',(load('unread')||[]).filter(n=>n!=name));if(IDS[name])sb.rpc('mark_read',{other:IDS[name]}).then(()=>{});if(!(load('history')||{})[name]?.length)openers(name);revealBar(name);show('chat')}
function openers(name){const q=everyone.find(p=>p[0]==name),h=q?(opened(name)?fits(q):shared(q)):[],box=el('div','','openers'),hob=q&&q[4].split(' · ')[0];
  box.append(el('h2',h.length?'What you have in common':'Start the conversation'),...h.map(t=>el('p',t)));
  [hob?'What got you into '+hob.toLowerCase()+'?':'What made you smile today?','What does your ideal weekend look like?','What’s a song you never skip?'].forEach(t=>{const b=el('button',t);b.onclick=()=>{box.remove();$('text').value=t;send()};box.append(b)});
  $('log').append(box)}
async function drop(name,kind,reason){const {error}=await sb.rpc('end_chat',{other:IDS[name],kind,reason:reason||null});
  if(error){alert('That did not work. Check your connection and try again.');return}
  unlike(name);keepMatches();const h=load('history')||{};delete h[name];save('history',h);stop();loadDeck()}
$('more').onclick=()=>{const n=chatName,back=()=>openChat(n),q=everyone.find(p=>p[0]==n);
  const ask=(title,f)=>modal(title+' '+n+'?','You can’t message each other after this.',[[title,f],['Cancel',back]]);
  modal(n,'',[['View profile',()=>modal(n,q?(opened(n)&&!PRIV.has(n)?q[1]+', '+q[2]:ageOf(q)+(PRIV.has(n)?'':', '+q[2]))+'. Looking for: '+q[3]+'. Into '+q[4]+'.':'No more profile details yet.',[['Back to chat',back]])],
    ['Unmatch',()=>ask('Unmatch',()=>drop(n,'unmatch'))],['Report',()=>modal('Why are you reporting?','They will also be blocked.',[...['Fake profile','Harassment','Seems under 18','Something else'].map(t=>[t,()=>drop(n,'report',t)]),['Cancel',back]])],
    ['Block',()=>ask('Block',()=>drop(n,'block'))],['Back to chat',back]])};
let chatTab='talk';
function renderChats(){const s=$('likes');
  const h=load('history'),unread=load('unread')||[],req=load('requests')||{in:[],out:[]};
  const top=el('div','','top');top.append(el('h1','Chats'),$('mechip'));s.textContent='';s.append(top);
  const names=[...new Set([...liked,...Object.keys(h)])].filter(n=>!gone.has(n)&&!banlist.has(n));
  const row=(name,sub,tag)=>{const d=el(tag||'button','','row2'),m=el('div');m.append(el('b',name),el('small',sub));const i=el('i',name[0]),p=everyone.find(x=>x[0]==name);if(p&&covered(name)&&(load('revealed')||{})[name]!='yes'){i.textContent='';i.style.backgroundImage=avatar(p[6])}if(p&&opened(name)){i.textContent='';i.style.backgroundImage=art(p)}d.append(i,m);return d};
  const fresh=names.filter(n=>!h[n]?.length),talk=names.filter(n=>h[n]?.length).sort((a,b)=>h[b].at(-1)[2]-h[a].at(-1)[2]);
  const open=(n,sub)=>{const d=row(n,sub);d.onclick=()=>openChat(n);return d};
  const bar=el('div','','ctabs');bar.setAttribute('role','tablist');
  [['req','Requests',req.in.length],['new','New matches',fresh.length],['talk','Conversations',talk.filter(n=>unread.includes(n)).length]].forEach(([k,t,c])=>{
    const b=el('button',t);b.setAttribute('role','tab');b.setAttribute('aria-selected',k==chatTab);if(c)b.append(el('i',c));b.onclick=()=>{chatTab=k;renderChats()};bar.append(b)});
  s.append(bar);
  const empty=text=>{const b=el('button','Start browsing','cta');b.onclick=()=>document.querySelector('nav [data-tab=deck]').click();s.append(el('p',text),b)};
  if(chatTab=='req'){
    req.in.forEach(n=>{const d=row(n,'Accept to show each other who you are','div'),answer=async yes=>{const {error}=await sb.rpc('act',{kind:yes?'accept':'decline',val:IDS['req:'+n]});if(error)return alert('That did not work.');if(yes)chatTab='new';await syncChats();loadDeck()};
      [['Accept',true],['Decline',false]].forEach(([t,y])=>{const b=el('button',t);b.onclick=()=>answer(y);d.append(b)});s.append(d)});
    req.out.forEach(n=>s.append(row(n,'Waiting for them to accept','div')));
    if(!req.in.length&&!req.out.length)empty('No requests right now.')}
  else if(chatTab=='new'){fresh.forEach(n=>s.append(open(n,'Say hi')));if(!fresh.length)empty('No new matches yet.')}
  else{talk.forEach(n=>{const m=h[n].at(-1),d=open(n,(m[1]?'You: ':'')+m[0]);d.append(el('small',(unread.includes(n)?'● ':'')+new Date(m[2]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})));s.append(d)});
    if(!talk.length)empty('No conversations yet.')}
  const promo=el('div','','glass promo'),go=el('button','Try it','cta');go.onclick=()=>document.querySelector('nav [data-tab=play]').click();
  promo.append(el('span','Try a blind date'),go);s.append(promo)}
document.querySelector('nav [data-tab=likes]').addEventListener('click',renderChats);
all('[data-close]').forEach(b=>b.addEventListener('click',renderChats));
// whispers and confession requests show up under Requests

$('info')?.addEventListener('click',()=>bump('peeks',1));
function supportCard(){const d=el('div','','glass');d.style.cssText='padding:14px;border-radius:20px';
  const a=(t,h)=>{const x=el('a',t);x.href=h;x.style.cssText='color:var(--lav);display:inline-block;padding:10px 16px 10px 0';return x};
  d.append(el('b','Blinder Support'),el('br'),a('Email','mailto:glimrockcapital@gmail.com?subject=Blinder%20support'));
  [['263716245716','Line 1'],['263712318705','Line 2']].forEach(([n,t])=>{const r=el('div');r.append(el('span',t+': '),a('WhatsApp','https://wa.me/'+n),a('Call','tel:+'+n),a('Text','sms:+'+n));d.append(r)});return d}
function drawMe(){const v=load('stats')||{},box=$('stats');if(box){box.textContent='';
    [[ME.likes,'Liked'],[v.peeks||0,'Peeked'],[liked.length,'Matches']].forEach(([n,t])=>{const d=el('div');d.append(el('b',String(n)),el('span',t));box.append(d)})}
  const list=$('help');list.textContent='';list.append(el('h2','Blocked people'));if(!banlist.size)list.append(el('p','You haven’t blocked anyone.'));
  banlist.forEach(n=>{const d=el('div','','row2'),b=el('button','Unblock');d.append(el('div',n),b);b.onclick=()=>{sb.rpc('unblock_key',{key:IDS['block:'+n]}).then(({error})=>error?alert('That did not work.'):loadMe())};list.append(d)});
  list.append(el('h2','Help'),supportCard())}
$('status').before(Object.assign(el('div'),{id:'help'}));
async function loadMe(){const {data}=await sb.rpc('me_info');if(data){ME=data;banlist.clear();for(const [n,id] of data.blocked){banlist.add(n);IDS['block:'+n]=id}keepMatches()}drawMe()}
all('[data-tab=me]').forEach(b=>b.addEventListener('click',loadMe));
;
function pause(on){save('paused',on?1:0);$('paused').checked=on;$('note').textContent='';$('live')?.remove();card()}
$('paused').checked=!!load('paused');$('paused').onchange=e=>pause(e.target.checked);
function preview(stage){const name=(load('account')||{}).name||'You',box=el('div','','pv');
  const views=[['Blind chat',['Stranger','Only your messages. No name, age or photo.']],
    ['Browse',[name+', '+(mode()=='private'?range(+A.age):A.age),mode()=='private'?'Photo covered':A.town,[A.goal,A.hobbies].filter(Boolean).join(' · ')]],
    ['Blinds open',[name+', '+A.age,A.town,A.vibe,A.extra]]];
  const [h,...rest]=views[stage][1];box.append(el('h2',h),...rest.filter(Boolean).map(t=>el('p',t)));if(stage&&PH&&!(stage==1&&mode()=='private'))box.style.backgroundImage=`linear-gradient(transparent 40%,rgba(9,8,13,.9)),url(${PH})`;
  if(stage==1&&mode()=='private')box.style.backgroundImage=cover(['',0,'','','','',A.gender]);
  modal('Your profile','What others see at each stage.',[['Done',()=>show()],['Edit answers',()=>{show();$('editprofile').open=$('edit').open=true;$('edit').scrollIntoView()}],['Change photo',()=>{show();photoStep()}]]);
  const bar=el('div','','ctabs');views.forEach(([t],i)=>{const b=el('button',t);b.setAttribute('aria-selected',i==stage);b.onclick=()=>preview(i);bar.append(b)});
  $('modal').firstChild.querySelector('p').after(bar,box)}
$('preview-me').onclick=()=>preview(0);
;
(()=>{const me=$('me'),set=$('settings'),div=()=>el('div','','stack');
  const back=el('button','Back');back.onclick=()=>show();
  const live=$('showlive'),note=live.nextElementSibling,privacy=[...me.querySelectorAll('h2')].find(h=>h.textContent=='Privacy'),about=privacy.nextElementSibling;
  const account=div();account.append(...['replay','logout','wipe'].map($));
  const legalBox=div();legalBox.append(...[...me.querySelectorAll('button')].filter(b=>b.textContent=='Terms'||b.textContent=='Privacy Policy'));
  set.append(back,el('h1','Settings'),$('paused').parentElement,live,note,privacy,about,legalBox,$('help'),el('h2','Account'),account,$('status'));
  const actions=div();actions.append(...['redo','rephoto','preview-me'].map($));
  const open=el('button','Settings');open.onclick=()=>{drawMe();show('settings')};const last=div();last.append(open);
  me.querySelectorAll(':scope>br').forEach(e=>e.remove());
  me.append(me.querySelector('h1'),$('myphoto'),$('mename'),$('mine'),(()=>{const d=el('details');d.id='editprofile';d.append(el('summary','Edit profile'),actions,$('edit'));return d})(),$('activity'),last);
  $('replay').addEventListener('click',()=>show(),true);
  document.querySelectorAll('[data-tab=me]').forEach(b=>b.addEventListener('click',()=>$('mename').textContent=(load('account')||{}).name||''));
  setPhoto()})();
;
(()=>{const l=el('label','Blind date invites'),c=el('input');c.type='checkbox';c.checked=load('invites')!==0;c.onchange=()=>{save('invites',c.checked?1:0);$('banner').hidden=true};
  l.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:48px';c.style.cssText='width:22px;height:22px';l.append(c);$('paused').parentElement.after(l)})();
;
(()=>{
const o=$('onboard'),base=ask;
const value=q=>{if(q.dataset.k=='ages'&&!A.ages&&!q.dataset.touched)return false;const chips=q.querySelector('.chips');if(chips)return !!chips.querySelector('[aria-pressed=true]');return [...q.querySelectorAll('input')].every(i=>i.value.trim())};
function update(){
  const cards=[...o.querySelectorAll('.q')],fill=o.querySelector('.track i');if(!fill)return;
  cards.forEach(q=>q.classList.toggle('done',value(q)));
  const here=cards.map(q=>q.dataset.k);
  const n=cards.filter(value).length+Q.filter(q=>!here.includes(q[0])&&A[q[0]]&&A[q[0]].length).length,share=n/Q.length;
  fill.style.width=share*100+'%';
  const words=share==1?'All done, beautifully you ✨':share>=.85?'So close now':share>=.7?'Almost there':share>=.55?'You’re on a roll':share>=.4?'Looking lovely':share>=.25?'Nice, keep going':n?'A lovely start':'Let’s get to know you',label=o.querySelector('.meter span');
  if(label.textContent!=words){label.textContent=words;label.style.animation='none';void label.offsetWidth;label.style.animation='in .5s'}
}
function dress(){
  o.querySelectorAll(':scope>h2').forEach(h=>{
    const q=el('div','','q'),control=h.nextElementSibling,found=Q.find(x=>h.textContent.startsWith(x[1]));
    q.dataset.k=found[0];h.before(q);q.append(h);
    if(found[2]=='many')q.append(el('p','Pick as many as feel like you.','hintline'));
    q.append(control);
  });
  const next=o.querySelector(':scope>.cta'),err=next.previousElementSibling,foot=el('div','','foot'),meter=el('div','','meter'),track=el('div','','track');
  meter.append(el('span'));track.setAttribute('aria-hidden','true');meter.setAttribute('role','status');track.append(el('i'));foot.append(meter,track,err,next);o.append(foot);update();
}
ask=function(){base();dress()};
o.addEventListener('input',e=>{const q=e.target.closest('.q');if(q)q.dataset.touched=1;update()});
o.addEventListener('click',e=>{
  const chip=e.target.closest('.chips button');if(!chip)return;update();
  const q=chip.closest('.q');
  if(Q.find(x=>x[0]==q.dataset.k)[2]!='one'||chip.getAttribute('aria-pressed')!='true')return;
  let nx=q.nextElementSibling;while(nx&&nx.classList.contains('q')&&value(nx))nx=nx.nextElementSibling;
  if(nx&&nx.classList.contains('q')&&nx.getBoundingClientRect().bottom>innerHeight-130)setTimeout(()=>nx.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}),250);
});
if(!o.hidden&&o.querySelector(':scope>h2'))dress();
})();
;
{const b=el('button','');b.id='modebtn';b.onclick=changeMode;$('mename').after(b);modeLabel();card();
if(load('session')&&load('photo')&&!load('mode')&&$('onboard').hidden)modeStep(finish)}
