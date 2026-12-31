// Chats badge: unread messages, requests and unopened matches
function badge(){
  const h=load('history')||{},read=load('openedMatches')||[],req=load('requests')||{in:[]};
  const fresh=liked.filter(n=>!h[n]?.length&&!read.includes(n)&&!gone.has(n)&&!banlist.has(n));
  const count=(load('unread')||[]).length+req.in.length+fresh.length;
  const tab=document.querySelector('nav [data-tab=likes]');let b=tab.querySelector('.navbadge');
  if(!b){b=el('i','','navbadge');b.style.fontStyle='normal';tab.append(b)}
  b.textContent=count>99?'99+':count;b.hidden=!count;
}
const baseRender=renderChats;renderChats=()=>{baseRender();badge()};
const baseOpen=openChat;openChat=name=>{save('openedMatches',[...new Set([...(load('openedMatches')||[]),name])]);baseOpen(name);badge()};

// Support icons
const ICONS={Email:'<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>',WhatsApp:'<path d="M4 20l1.5-4A8 8 0 1 1 8 18.5z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.500-2.500-2.500l1-1-1-2z"/>',Call:'<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',Text:'<path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5"/>'};
const baseSupport=supportCard;supportCard=()=>{const d=baseSupport();d.querySelectorAll('a').forEach(a=>{const i=ICONS[a.textContent];if(!i)return;
  a.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-4px;margin-right:5px">${i}</svg>`)});return d};

// Privacy wording
document.querySelectorAll('#settings p').forEach(p=>{if(p.textContent.startsWith('In this preview'))p.textContent='Your answers, photo and chats are stored securely online. You can delete your account and data here. Safety reports may be kept.'});

// Phone Back button: one step per press, then press again to exit
const shown=e=>e&&!e.hidden;
const press=(root,re)=>{const b=[...root.querySelectorAll('button')].find(x=>!x.hidden&&re.test(x.textContent));if(b)b.click();return !!b};
function stepBack(){
  const v=document.querySelector('.viewer,.agecheck');if(v){v.remove();return true}
  if($('tour'))return press($('tour'),/^Skip/);
  if(shown($('legal'))){$('legal').hidden=true;return true}
  if(shown($('sheet'))){$('sclose').click();return true}
  if(shown($('modal'))){if(!press($('modal'),/^(Stay|Cancel|Back to chat|Done|OK|Keep browsing|Keep chatting)$/))show();return true}
  if(shown($('onboard')))return press($('onboard'),/^(Cancel|Back)$/);
  if(shown($('chat'))){const leave=()=>$('chat').querySelector('[data-close]').click();
    if(B&&B.mode==='date')modal('Leave this chat?','Your blind chat will end.',[['Stay',()=>show('chat')],['Leave',()=>{show('chat');leave()}]]);else leave();return true}
  const full=document.querySelector('.full:not([hidden])');
  if(full){const c=full.querySelector('[data-close]');c?c.click():show();return true}
  if(shown($('discover'))&&press($('discover'),/^Back$/))return true;
  if(!shown($('deck'))){document.querySelector('nav [data-tab=deck]').click();return true}
  return false;
}
let rewinding=false;
const depth=()=>history.state?.i||0;
addEventListener('click',e=>{if(!e.isTrusted)return;for(let i=depth()+1;i<=6;i++)history.pushState({i},'')},true);
function toast(){$('toast')?.remove();const t=el('div','Press back again to exit');t.id='toast';t.setAttribute('role','status');document.body.append(t);setTimeout(()=>t.remove(),2000)}
addEventListener('popstate',()=>{
  if(rewinding){rewinding=false;return}
  if(stepBack())return;
  toast();if(depth()){rewinding=true;history.go(-depth())}
});
badge();

