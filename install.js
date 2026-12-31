// Install the app: banner after sign-up, plus a button in Settings
(()=>{
let prompt_=null;
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const inApp=/FBAN|FBAV|Instagram|; wv\)/.test(ua);
const later=()=>{try{return Date.now()-(+localStorage.installLater||0)<3*864e5}catch{return false}};
const close=()=>$('installbar')?.remove();

function steps(){
  const text=inApp?'You opened Blinder inside another app. Open this page in Chrome or Safari first, then install it.'
   :ios?'1. Tap the Share button.\n2. Choose "Add to Home Screen".\n3. Leave "Open as Web App" on if you see it, then tap Add.\n4. Open Blinder from your home screen and sign in.'
   :'1. Open your browser menu (the three dots).\n2. Choose "Install app" or "Add to Home screen".\n3. Open Blinder from your home screen.';
  modal('Install Blinder',text,[['OK',()=>show()]]);
  [...$('modal').querySelectorAll('p')].forEach(p=>p.style.whiteSpace='pre-line');
}
async function install(){
  close();
  if(!prompt_)return steps();
  const p=prompt_;prompt_=null;p.prompt();await p.userChoice;
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e});
addEventListener('appinstalled',()=>{close();prompt_=null;$('installset')?.remove()});

if(installed())return;
const card=el('div','','glass');card.id='installset';card.style.cssText='padding:14px;border-radius:20px;margin-top:12px';
const b=el('button','Install Blinder on this phone','cta');b.onclick=install;card.append(b);$('settings').append(card);

setInterval(()=>{
  const busy=!uid||!$('onboard').hidden||document.querySelector('.full:not([hidden]),#tour,.viewer,.agecheck')||$('sheet')?.hidden===false;
  if(busy||installed()||later()){close();return}
  if($('installbar'))return;
  const bar=el('div','','glass');bar.id='installbar';
  const yes=el('button','Install','cta'),no=el('button','Not now');
  yes.onclick=install;no.onclick=()=>{try{localStorage.installLater=Date.now()}catch{}close()};
  bar.append(el('b','Add Blinder to your home screen'),yes,no);document.body.append(bar);
},3000);
})();
