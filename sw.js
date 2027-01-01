// Network first, so a new upload shows at once. Supabase data is never cached.
const C='blinder-1';
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!='GET'||(u.origin!=location.origin&&u.hostname!='cdn.jsdelivr.net'))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())))});
addEventListener('push',e=>{const d=e.data?e.data.json():{};
  e.waitUntil(registration.showNotification('Blinder',{body:d.body||'Something new on Blinder',icon:'icon-192.png',tag:d.kind,renotify:!!d.kind}))});
addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>w[0]?w[0].focus():clients.openWindow('./')))});
