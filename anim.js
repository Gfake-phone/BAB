/* Motion layer for the whole app.
   - entrance: when you open a new screen or tab, cards and rows rise in one after another (never on simple re-renders)
   - count-up: big numbers (records, OVR, payroll…) roll up to their value when they change
   - ripple on the main buttons, slow drift on the team pictures, filling bars and stars, confetti on big moments
   Everything is off when "animations" are turned off (body.noanim) or the phone asks for reduced motion. */
(function(){
 const RM=()=>document.body.classList.contains('noanim')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
 const app=()=>document.getElementById('app');
 /* which "page" is on screen: only a change of page plays the entrance */
 const pageKey=()=>[ui.screen,ui.gtab,ui.stab,ui.lt,ui.gtm,ui.slm,C&&C.gm&&C.gm.step,C&&C.phase].join('|');
 let lastKey='',entT=0;
 const STAG='.card,.gcard,.gpr,.trow,.pkr,.sl-card,.ofc,.kv,.tchk>div,.tdd,.trate>div,.rwarn,.trk,.gvb,.gopt,.ocard,.hm-mode,.hm-act>button,.tpart,.tdc,.gthero,.empty-st,.glist>*';
 function entrance(){const a=app();if(!a)return;a.classList.remove('ent');void a.offsetWidth;
  let i=0;a.querySelectorAll(STAG).forEach(el=>{const r=el.getBoundingClientRect();if(r.top>innerHeight+40||i>26){el.style.removeProperty('--ai');return}el.style.setProperty('--ai',i++)});
  a.classList.add('ent');clearTimeout(entT);entT=setTimeout(()=>a.classList.remove('ent'),1500)}
 /* count-up for big numbers */
 const seen=new Map();
 function countUp(){const a=app();if(!a)return;let n=0;
  a.querySelectorAll('.big,.gstat b,.gstats b,.tdd b,.lvtm b,.gvb strong,.gbig,.gnum').forEach(el=>{if(n>14||el.children.length)return;
   const tx=el.textContent.trim(),m=tx.match(/^(\$?)(\d{1,3}(?:\.\d)?)(M|°|th)?$/);if(!m)return;const v=parseFloat(m[2]),key=(el.className||el.tagName)+'#'+n;n++;
   const prev=seen.get(key);seen.set(key,v);if(prev===v)return;const from=prev!=null?prev:Math.max(0,v*.55),dec=m[2].includes('.')?1:0,t0=performance.now(),dur=prev!=null?450:750;
   const step=now=>{const k=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=m[1]+(from+(v-from)*e).toFixed(dec)+(m[3]||'');if(k<1)requestAnimationFrame(step);else{el.textContent=tx;el.classList.add('cpop');setTimeout(()=>el.classList.remove('cpop'),400)}};
   requestAnimationFrame(step)})}
 /* ripple */
 const RIP='.btn,.gcta,.hm-mode,.tmode button,.ofok,.ofno,.sl-main,.trk-roll,.glinks button,.ttabs button,.gtabs button,.tteams button,.lvctl button,.trow,.pkr[onclick]';
 document.addEventListener('pointerdown',e=>{if(RM())return;const b=e.target.closest&&e.target.closest(RIP);if(!b||b.disabled)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*1.6,i=document.createElement('i');
  i.className='rip';i.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.classList.add('riph');b.appendChild(i);setTimeout(()=>i.remove(),650)},{passive:true});
 /* confetti in the team's colours (or gold) */
 window.confetti=function(cols,n){if(RM())return;cols=cols&&cols.length?cols:['#ffd23f','#ff8a3d','#ffffff','#3ddc97'];const w=document.createElement('div');w.className='cfw';
  for(let k=0;k<(n||70);k++){const p=document.createElement('i');const x=Math.random()*100,d=Math.random()*.5,du=1.6+Math.random()*1.4,rot=Math.random()*720-360,dx=(Math.random()-.5)*160;
   p.style.cssText=`left:${x}%;background:${cols[k%cols.length]};animation-delay:${d}s;animation-duration:${du}s;--dx:${dx}px;--rot:${rot}deg;${Math.random()<.4?'border-radius:50%;':''}width:${6+Math.random()*6}px;height:${8+Math.random()*8}px`;w.appendChild(p)}
  document.body.appendChild(w);setTimeout(()=>w.remove(),3600)};
 const teamCols=x=>T[x]?[T[x].c1,T[x].c2,typeof gmC3==='function'?gmC3(x):'#fff','#ffffff']:null;
 /* hooks for big moments */
 const wrap=(name,after)=>{if(typeof window[name]!=='function')return;const f=window[name];window[name]=function(){const r=f.apply(this,arguments);try{after.apply(this,arguments)}catch(e){}return r}};
 const myT=()=>C&&C.gm&&C.gm.team;
 wrap('gmTrade2',()=>{if(/fatto|done/i.test(ui.gmsg||''))confetti(teamCols(myT()),60)});
 wrap('gblkAccept',()=>{if(/fatto|done/i.test(ui.gmsg||''))confetti(teamCols(myT()),60)});
 /* college live game: a win at the final whistle */
 if(typeof lvFinish==='function'){const f=lvFinish;window.lvFinish=lvFinish=function(){const was=LV.done;f.apply(this,arguments);if(!was&&LV.done&&LV.r&&LV.r.win)setTimeout(()=>confetti(C&&C.col&&COL[C.col]?[COL[C.col].c,'#ffffff','#ffd23f']:null,60),120)}}
 /* GM: championship */
 if(typeof gmPostPlay==='function'){const f=gmPostPlay;window.gmPostPlay=gmPostPlay=function(){const champ0=C.gs&&C.gs.post&&C.gs.post.champ;const r=f.apply(this,arguments);try{if(!champ0&&C.gs&&C.gs.post&&C.gs.post.champ===myT())confetti(teamCols(myT()),120)}catch(e){}return r}}
 /* after every render */
 const _r=render;render=function(){const out=_r.apply(this,arguments);try{document.documentElement.style.setProperty('--kt',(-performance.now()/1000).toFixed(2)+'s');if(!RM()){const k=pageKey();if(k!==lastKey){lastKey=k;entrance()}countUp()}else lastKey=pageKey()}catch(e){}return out};
 try{lastKey='';render()}catch(e){}
 /* the trade-skill roll and toasts get a little pop when they appear */
 new MutationObserver(ms=>{if(RM())return;ms.forEach(m=>m.addedNodes.forEach(nd=>{if(nd.nodeType===1&&nd.classList&&nd.classList.contains('gmsg'))nd.classList.add('toastIn')}))}).observe(document.body,{childList:true,subtree:false});
})();
