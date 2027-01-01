// Announcements, warnings, maintenance screen and complaints
(()=>{
const card=el('div','','glass');card.style.cssText='padding:14px;border-radius:20px;margin-top:12px';
card.append(el('b','Make a complaint'));
const who=el('input'),what=el('textarea'),send=el('button','Send complaint','cta');who.placeholder='Username (optional)';what.placeholder='What happened?';
send.onclick=async()=>{if(!what.value.trim())return;const{error}=await sb.rpc('complain',{about:who.value,body:what.value});if(error)return alert('Not sent. Try again later.');who.value=what.value='';alert('Complaint sent.')};
card.append(who,what,send);$('settings').append(card);
async function check(){if(!uid)return;const{data}=await sb.rpc('app_state');if(!data)return;
 let c=document.getElementById('closed');
 if(data.closed&&!c){c=el('div','Blinder is down for maintenance. Please come back soon.');c.id='closed';c.style.cssText='position:fixed;inset:0;z-index:9999;background:#09080d;color:#fff;display:grid;place-items:center;padding:24px;text-align:center';document.body.append(c)}
 if(!data.closed)c?.remove();
 const n=data.notices.find(x=>!localStorage['seen'+x[0]]);
 if(n&&!document.getElementById('notice')){const b=el('div','','glass');b.id='notice';b.style.cssText='position:fixed;left:12px;right:12px;top:12px;z-index:999;padding:16px;border-radius:18px';const ok=el('button','OK','cta');ok.onclick=()=>{localStorage['seen'+n[0]]=1;b.remove()};b.append(el('p',n[1]),ok);document.body.append(b)}}
setInterval(check,30000);setTimeout(check,4000);
})();

// No internet screen
(()=>{
const box=el('div','','');box.style.cssText='position:fixed;inset:0;z-index:10000;background:#09080d;color:#fff;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;padding:28px;text-align:center';
const msg=el('p','Check your connection and try again.'),retry=el('button','Retry','cta');retry.style.maxWidth='240px';box.append(el('h1','No internet'),msg,retry);
const online=async()=>{try{await fetch('manifest.json?'+Date.now(),{method:'HEAD',cache:'no-store'});return true}catch{return false}};
retry.onclick=async()=>{retry.disabled=true;if(await online())location.reload();else{msg.textContent='Still offline. Try again in a moment.';retry.disabled=false}};
const check=async()=>{if(!await online()){if(!box.isConnected)document.body.append(box)}else box.remove()};
addEventListener('offline',check);addEventListener('online',check);check();
})();
