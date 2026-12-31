// Phone notifications
(()=>{
if(!('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window))return;
const KEY='BG08sRnop2osJYyXdjWF_IpQonqqS-VTkmHQhiTTKkDwm9zts_oaV4mYqWnixMrlwtuC-dyoiqInPfbt0PopfdA';
const get=(k)=>{try{return localStorage[k]}catch{}},set=(k,v)=>{try{localStorage[k]=v}catch{}};
const current=async()=>(await navigator.serviceWorker.ready).pushManager.getSubscription();
const sync=sub=>sb.rpc('save_push',{sub:sub.toJSON(),hide:get('hideNames')==='1'});
async function on(){
  if(await Notification.requestPermission()!=='granted')return alert('Notifications are blocked. Allow them in your phone or browser settings.');
  const key=Uint8Array.from(atob(KEY.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  try{const reg=await navigator.serviceWorker.ready;const sub=await current()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
    const {error}=await sync(sub);if(error)throw error;draw()}catch{alert('Notifications could not be turned on. Try again.')}
}
async function off(){const s=await current();if(s){await sb.rpc('drop_push',{ep:s.endpoint});await s.unsubscribe()}set('askPush','no');draw()}
const card=el('div','','glass');card.style.cssText='padding:14px;border-radius:20px;margin-top:12px';$('settings').append(card);
async function draw(){
  const s=Notification.permission==='granted'&&await current();card.textContent='';
  const b=el('button',s?'Turn off notifications':'Turn on notifications',s?'':'cta');b.onclick=s?off:on;
  const l=el('label'),c=el('input');c.type='checkbox';c.checked=get('hideNames')==='1';l.style.cssText='display:flex;gap:10px;margin-top:10px';
  c.onchange=async()=>{set('hideNames',c.checked?'1':'0');const x=await current();if(x)sync(x)};l.append(c,el('span','Hide names in notifications'));card.append(b,l);
}
let was=null;
setInterval(async()=>{
  if(uid===was)return;
  if(!uid){was=null;const s=await current();if(s)await s.unsubscribe();return}
  was=uid;const s=await current();if(s&&Notification.permission==='granted')await sync(s);draw();
},3000);
setInterval(()=>{
  if(!uid||Notification.permission!=='default'||get('askPush')==='no'||$('installbar')||$('pushbar')||!$('onboard').hidden||document.querySelector('.full:not([hidden]),#tour'))return;
  const bar=el('div','','glass');bar.id='pushbar';const y=el('button','Turn on','cta'),n=el('button','Not now');
  y.onclick=()=>{bar.remove();set('askPush','no');on()};n.onclick=()=>{bar.remove();set('askPush','no')};
  bar.append(el('b','Get notified about messages and matches'),y,n);document.body.append(bar);
},5000);
draw();
})();
