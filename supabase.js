// Connects the app to Supabase. Loads after app.js.
(()=>{
if(!window.supabase){console.warn('Supabase library did not load');return}
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
const creds=(code,pin)=>({email:code.toLowerCase()+'@'+AUTH_DOMAIN,password:code+'-'+pin});
const uid=async()=>(await db.auth.getSession()).data.session?.user.id;
const fail=r=>{if(r.error)throw r.error;return r.data};
let loading=false,timer,photoDirty=false,queue=Promise.resolve();

// Copy this phone's answers, mode and photo to Supabase.
async function push(){
  const id=await uid();if(!id)return;
  fail(await db.from('profiles').update({answers:load('answers')||{},mode:load('mode'),updated_at:new Date().toISOString()}).eq('id',id));
  const photo=load('photo');
  if(photoDirty&&photo){const blob=await (await fetch(photo)).blob();
    fail(await db.storage.from('photos').upload(id+'/photo',blob,{upsert:true,contentType:blob.type}));photoDirty=false}
}
const sync=()=>{queue=queue.then(push).catch(e=>console.warn('Sync failed:',e.message))};
const localSave=save;
save=(k,v)=>{localSave(k,v);if(loading||!['answers','mode','photo'].includes(k))return;
  if(k=='photo')photoDirty=true;clearTimeout(timer);timer=setTimeout(sync,800)};

async function register(a){
  if(!fail(await db.rpc('username_free',{name:a.name})))throw new Error('That username is taken.');
  fail(await db.auth.signUp({...creds(a.code,a.pin),options:{data:{username:a.name,agreed_version:1}}}));
}

// New account: create it in Supabase when the person taps "I have saved them".
const baseKeys=keys;
keys=(code,pin)=>{baseKeys(code,pin);
  const o=$('onboard'),go=o.querySelector('.cta'),next=go.onclick,err=el('p');err.setAttribute('role','alert');go.before(err);
  go.onclick=async()=>{go.disabled=true;err.textContent='Creating your account…';
    try{await register(load('account'));next()}
    catch(e){go.disabled=false;err.textContent=e.message;
      if(e.message.includes('username')){const b=el('button','Choose another username');b.onclick=()=>{localStorage.removeItem('account');auth('signup')};err.append(b)}}};
};

// Log in from any phone with code and PIN.
const baseAuth=auth;
auth=mode=>{baseAuth(mode);if(mode!='login')return;
  const o=$('onboard'),[code,pin]=o.querySelectorAll('input'),go=o.querySelector('.cta'),err=o.querySelector('[role=alert]');
  go.onclick=async()=>{go.disabled=true;err.textContent='Logging in…';
    try{const c=code.value.trim().toUpperCase(),p=pin.value.trim();
      const {user}=fail(await db.auth.signInWithPassword(creds(c,p)));
      const row=fail(await db.from('profiles').select('*').eq('id',user.id).single());
      const file=await db.storage.from('photos').download(user.id+'/photo');
      const photo=file.data&&await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(file.data)});
      loading=true;
      if(load('account')?.code!=c)localStorage.clear();
      save('account',{name:row.username,code:c,pin:p,agreed:{version:row.agreed_version,at:row.agreed_at}});
      save('answers',row.answers);if(row.mode)save('mode',row.mode);if(photo)save('photo',photo);
      save('session',1);location.reload();
    }catch(e){go.disabled=false;err.textContent=e.message=='Invalid login credentials'?'That code and PIN do not match an account.':e.message}};
};

const baseLogout=$('logout').onclick;
$('logout').onclick=async e=>{clearTimeout(timer);sync();await queue;await db.auth.signOut({scope:'local'});baseLogout(e)};

const baseWipe=$('wipe').onclick;
$('wipe').onclick=async e=>{const t=e.target;
  if(t.textContent!='Tap again to delete')return baseWipe(e);
  try{const id=await uid();
    if(id){clearTimeout(timer);await queue;fail(await db.storage.from('photos').remove([id+'/photo']));fail(await db.rpc('delete_me'));await db.auth.signOut({scope:'local'})}
    baseWipe({target:t});
  }catch(err){t.textContent='Could not delete. Check your connection.'}};

// Accounts made before Supabase was added are uploaded once.
(async()=>{
  const a=load('account');
  if(load('session')&&a?.agreed&&!load('under18')){
    if(!await uid()){const r=await db.auth.signInWithPassword(creds(a.code,a.pin));if(r.error)await register(a)}
    photoDirty=true;sync();
  }else if($('onboard').querySelector('h1')?.textContent=='Welcome back')auth('login');
})().catch(e=>console.warn('Supabase:',e.message));
})();
