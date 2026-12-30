// Phone layout: tab bar at the bottom, Log and a settings menu at the top.
(()=>{
const MQ='(max-width:760px)';
const I=p=>`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={
 home:I('<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>'),
 tasks:I('<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.8 2.8 5.4-5.7"/>'),
 journal:I('<path d="M6.5 3H18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 18.5v-13A2.5 2.5 0 0 1 6.5 3z"/><path d="M8.5 3v18M12 8h4M12 11.5h4"/>'),
 today:I('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.3" fill="currentColor" stroke="none"/>'),
 workouts:I('<path d="M3 9.5v5M6.5 6.5v11M17.5 6.5v11M21 9.5v5M6.5 12h11"/>'),
 log:I('<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4v4.2h4.2"/><path d="M12 7.5V12l3 2"/>'),
 menu:I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>')
};
const st=document.createElement('style');
st.textContent=`#tabbar,#mtop,#msheet,#mscrim{display:none}
@media ${MQ}{
 #nav,header #inst,header #lockbtn,header .m-so{display:none!important}
 header{padding:max(8px,env(safe-area-inset-top)) 12px 8px!important;flex-wrap:nowrap!important}
 header #sync{margin-left:auto;font-size:12px}
 #mtop{display:flex;gap:4px}
 #mtop button,#tabbar a{background:none;border:0;color:var(--ink);display:grid;place-items:center;width:44px;height:44px;border-radius:12px;padding:0;-webkit-tap-highlight-color:transparent}
 #mtop button[aria-current]{color:#d19e2c}
 main{margin:0!important;border-radius:0!important;padding-bottom:0!important}
 #tabbar{color:#15342e;display:flex;justify-content:space-around;align-items:center;background:var(--top);border-top:1px solid #15342e1f;padding:6px 6px max(6px,env(safe-area-inset-bottom));flex:none}
 #tabbar a{color:inherit;width:56px;opacity:.45;text-decoration:none}
 #tabbar a[aria-current]{opacity:1}
 #tabbar .shine{width:50px;height:12px;background:currentColor;-webkit-mask:url(shine-mask.png) center/contain no-repeat;mask:url(shine-mask.png) center/contain no-repeat}
 #toast{bottom:calc(76px + env(safe-area-inset-bottom))!important}#toast:not(.on){visibility:hidden}
 #mscrim{position:fixed;inset:0;background:#0006;z-index:35}
 #msheet{position:fixed;left:0;right:0;bottom:0;z-index:36;background:#fff;color:#15342e;border-radius:18px 18px 0 0;padding:10px 16px max(16px,env(safe-area-inset-bottom));flex-direction:column;gap:2px;font-family:Figtree,system-ui,sans-serif}
 body.m-open #mscrim{display:block}body.m-open #msheet{display:flex}
 #msheet .grab{width:40px;height:5px;border-radius:9px;background:#15342e33;margin:2px auto 8px}
 #msheet h3{margin:0 4px 6px;font-size:18px}
 #msheet button{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:0;border-radius:12px;padding:14px 8px;font:600 16px Figtree,system-ui,sans-serif;color:#15342e}
 #msheet button:active{background:#15342e0f}
 #msheet .danger{color:#b71007}
 #msheet small{display:block;color:#5f716a;font-weight:500;font-size:13px;margin:4px 8px 0}
}`;
document.head.appendChild(st);

function build(){
 const h=document.querySelector('header'),m=document.getElementById('main');if(!h||!m)return;
 const top=document.createElement('div');top.id='mtop';
 top.innerHTML=`<button type="button" data-go="log" aria-label="Log">${IC.log}</button><button type="button" id="mmenu" aria-label="Settings">${IC.menu}</button>`;
 h.appendChild(top);
 const bar=document.createElement('nav');bar.id='tabbar';bar.setAttribute('aria-label','Sections');
 bar.innerHTML=`<a href="#home" aria-label="Home">${IC.home}</a><a href="#tasks" aria-label="Tasks">${IC.tasks}</a><a href="#sonny" aria-label="SONNY"><span class="shine"></span></a><a href="#journal" aria-label="Journal">${IC.journal}</a><a href="#today" aria-label="Today">${IC.today}</a><a href="#workouts" aria-label="Workouts">${IC.workouts}</a>`;
 m.after(bar);
 const scrim=document.createElement('div');scrim.id='mscrim';
 const sh=document.createElement('div');sh.id='msheet';sh.setAttribute('role','dialog');sh.setAttribute('aria-label','Settings');
 sh.innerHTML=`<div class="grab"></div><h3>Settings</h3>
 <button type="button" data-act="lock" hidden></button>
 <button type="button" data-act="imp">⤓ Restore from file</button>
 <button type="button" data-act="more">Backup and more</button>
 <button type="button" data-act="so" class="danger" hidden>Sign out</button>
 <small class="msync"></small>`;
 document.body.append(scrim,sh);
 const close=()=>document.body.classList.remove('m-open');
 scrim.addEventListener('click',close);
 top.querySelector('[data-go]').addEventListener('click',()=>{location.hash='log'});
 top.querySelector('#mmenu').addEventListener('click',()=>{refresh();document.body.classList.add('m-open')});
 const so=()=>[...h.querySelectorAll('button')].find(b=>b.textContent.trim()==='Sign out');
 function refresh(){
  const lb=document.getElementById('lockbtn'),L=sh.querySelector('[data-act=lock]');
  L.hidden=!lb;if(lb)L.textContent=lb.textContent.includes('on')?'🔒 Face ID lock is on (tap to turn off)':'🔓 Turn on Face ID lock';
  const s=so();sh.querySelector('[data-act=so]').hidden=!s;if(s)s.classList.add('m-so');
  const sy=document.getElementById('sync');sh.querySelector('.msync').textContent=sy?'Sync: '+sy.textContent:'';
 }
 sh.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;close();
  if(b.dataset.act==='lock')document.getElementById('lockbtn')?.click();
  if(b.dataset.act==='imp'){const f=[...document.querySelectorAll('input[type=file]')].find(x=>/json/.test(x.accept));f&&f.click()}
  if(b.dataset.act==='more')location.hash='settings';
  if(b.dataset.act==='so')so()?.click();
 });
 const mark=()=>{const v=location.hash.slice(1)||'home';const cur=v.startsWith('space-')?'tasks':v==='notes'?'journal':v;
  bar.querySelectorAll('a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+cur));
  top.querySelector('[data-go]').toggleAttribute('aria-current',cur==='log')};
 addEventListener('hashchange',mark);mark();
 // hide header Sign out on phones as soon as it appears
 new MutationObserver(()=>{const s=so();if(s&&!s.classList.contains('m-so'))s.classList.add('m-so')}).observe(h,{childList:true});
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',build):build();
})();
