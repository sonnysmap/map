// Face ID / fingerprint / Windows Hello lock for MAP. Local only: it gates opening the app on this device.
(()=>{
const KEY='map-lock-id',AWAY=5*60*1000;
const ok=!!(window.PublicKeyCredential&&navigator.credentials);
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rand=n=>crypto.getRandomValues(new Uint8Array(n));
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const NAME=isIOS?'Face ID':'your fingerprint or PIN';

const st=document.createElement('style');
st.textContent=`#maplock{position:fixed;inset:0;z-index:100;background:#fff;display:grid;place-items:center;padding:24px;font-family:Figtree,system-ui,sans-serif}
#maplock[hidden]{display:none}
#maplock .box{width:min(340px,100%);display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
#maplock img{width:180px;height:auto;margin-bottom:10px}
#maplock p{margin:0;color:#43594f}
#maplock .go{background:#15342e;color:#f4eedf;border:0;border-radius:99px;padding:14px 22px;font:700 16px Figtree,system-ui,sans-serif;width:100%;min-height:50px}
#maplock .alt{background:none;border:0;color:#15342e;font:600 14px Figtree,system-ui,sans-serif;text-decoration:underline;padding:8px}
#maplock .err{color:#b71007;min-height:1.4em}`;
document.head.appendChild(st);

const el=document.createElement('div');el.id='maplock';el.hidden=true;
el.innerHTML=`<div class="box"><img src="icon-512-v2.png" alt="SHINE"><p>MAP is locked.</p>
<button class="go" type="button">Unlock with ${NAME}</button>
<p class="err" role="status"></p>
<button class="alt" type="button">Use my password instead</button></div>`;
document.body.appendChild(el);
const err=el.querySelector('.err');

let busy=false;
async function verify(){
  const id=localStorage.getItem(KEY);if(!id)return true;
  return !!(await navigator.credentials.get({publicKey:{challenge:rand(32),allowCredentials:[{type:'public-key',id:unb64(id)}],userVerification:'required',timeout:60000}}));
}
async function unlock(auto){
  if(busy)return;busy=true;err.textContent='';
  try{if(await verify()){stopPw();el.hidden=true;hiddenAt=0}}
  catch(e){if(auto===true)return;err.textContent=e&&e.name==='NotAllowedError'?'Didn\'t work. Tap to try again.':'Couldn\'t unlock: '+(e&&e.name||e)}
  finally{busy=false}
}
function lock(){if(!localStorage.getItem(KEY))return;el.hidden=false;err.textContent=''}
el.querySelector('.go').addEventListener('click',()=>unlock());
// "Use my password instead": sign out, and take the lock off only once the password screen is up behind it.
// PW remembers the request across the reload that signing out does, and while MAP is still loading.
const PW='map-lock-pw';let pwObs=null,pwOut=false,pwTimer=0;
function pwStep(){
  if(document.getElementById('login')){stopPw();localStorage.removeItem(KEY);el.hidden=true;return}
  if(pwOut)return;
  const so=[...document.querySelectorAll('header button')].find(b=>b.textContent.trim()==='Sign out');
  if(so){pwOut=true;so.click()}
}
function stopPw(){sessionStorage.removeItem(PW);pwObs&&pwObs.disconnect();pwObs=null;pwOut=false;clearTimeout(pwTimer)}
function usePassword(){
  stopPw();sessionStorage.setItem(PW,'1');err.textContent='Opening the password screen…';
  pwObs=new MutationObserver(pwStep);pwObs.observe(document.documentElement,{childList:true,subtree:true});
  pwTimer=setTimeout(()=>{stopPw();err.textContent='That didn\'t work. Tap to try again.'},20000);
  pwStep();
}
el.querySelector('.alt').addEventListener('click',usePassword);

let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(el.hidden)hiddenAt=Date.now()}
  else if(hiddenAt&&Date.now()-hiddenAt>AWAY)lock();
});

// header switch
async function addSwitch(){
  if(!ok)return;
  let av=true;try{av=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()}catch(e){}if(!av&&!isIOS)return;
  const h=document.querySelector('header');if(!h||document.getElementById('lockbtn'))return;
  const b=document.createElement('button');b.id='lockbtn';b.className='ghost';b.type='button';
  b.style.cssText='padding:6px 12px;min-height:34px;font-size:13px';
  const label=()=>{b.textContent=localStorage.getItem(KEY)?'🔒 Lock on':'🔓 Add '+(isIOS?'Face ID':'lock')};label();
  b.addEventListener('click',async()=>{
    try{
      if(localStorage.getItem(KEY)){
        if(!confirm('Turn off the '+(isIOS?'Face ID':'')+' lock?'))return;
        if(await verify()){localStorage.removeItem(KEY);label()}
      }else{
        const c=await navigator.credentials.create({publicKey:{challenge:rand(32),rp:{name:'MAP'},
          user:{id:rand(16),name:'MAP on this device',displayName:'MAP'},
          pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],
          authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},
          timeout:60000,attestation:'none'}});
        if(c){localStorage.setItem(KEY,b64(c.rawId));label();alert('Done. MAP will ask for '+NAME+' when you open it.')}
      }
    }catch(e){if(e&&e.name!=='NotAllowedError')alert('Couldn\'t set up the lock: '+(e&&e.name||e))}
  });
  const so=[...h.querySelectorAll('button')].find(x=>x.textContent.trim()==='Sign out');
  so?h.insertBefore(b,so):h.appendChild(b);
}
// show the switch once signed in (the Sign out button appears then)
const mo=new MutationObserver(()=>{const h=document.querySelector('header');if(h&&[...h.querySelectorAll('button')].some(x=>x.textContent.trim()==='Sign out')){mo.disconnect();addSwitch()}});
mo.observe(document.documentElement,{childList:true,subtree:true});

// locked at start
if(localStorage.getItem(KEY)&&ok){lock();sessionStorage.getItem(PW)?usePassword():unlock(true)}
})();
