/* Always-on back button: remembers the screens (and tabs) you visited and steps back through them.
   Screens tied to a past phase of the career are skipped, so going back never reopens a finished draft or season. */
(function(){
 const FREE=['home','slots','albo','goat','fb','fbin','look','upg','awards'];
 let stack=[],silent=false,lastPh=null;
 const snap=()=>({s:ui.screen,g:ui.gtab,st:ui.stab||0,lt:ui.lt});
 const key=o=>o.s+'|'+(o.s==='gm'?o.g:'')+'|'+(o.s==='season'?o.st:'')+'|'+(o.s==='look'?o.lt||'look':'');
 function ok(o){if(!o||!o.s)return false;if(o.s==='home')return true;
  if(o.s.startsWith('gm'))return typeof gmIsOn==='function'&&gmIsOn()&&(o.s==='gm'?C.gm.stage!=='setup':C.gm.stage==='setup');
  if(typeof gmIsOn==='function'&&gmIsOn())return false;
  if(!C)return['albo','goat','fb','fbin','setup','slots'].includes(o.s);
  if(FREE.includes(o.s))return o.s!=='awards'||!!C.last;
  return o.s===C.phase||(o.s==='ready'&&C.phase==='season'&&!C.S)}
 function btn(){let b=document.getElementById('backFab');
  if(!b){b=document.createElement('button');b.id='backFab';b.className='backfab';b.setAttribute('aria-label','Indietro');
   b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg><span></span>';
   b.onclick=goBack;document.body.appendChild(b)}
  b.querySelector('span').textContent=(typeof GL==='function'?GL('Indietro','Back'):'Indietro');
  return b}
 function track(){if(silent)return;const o=snap();
  if(o.s==='home'){stack=[o];lastPh=null;return}
  /* a new step of the career (or of GM) starts a fresh trail: back never walks into finished steps */
  const ph=C?(C.mode==='gm'&&C.gm?'gm:'+C.gm.stage:C.phase):null;if(ph!==lastPh){lastPh=ph;stack=[{s:'home'}]}
  const top=stack[stack.length-1];if(top&&key(top)===key(o))return;
  const pv=stack[stack.length-2];if(pv&&key(pv)===key(o))stack.pop();else stack.push(o);
  if(stack.length>40)stack=stack.slice(-40)}
 function show(){const b=btn();const on=(ui.screen!=='home'&&ui.screen!=='gmsetup')||!!ui.dlg||!!ui.xfer;b.classList.toggle('on',on);document.body.classList.toggle('bk-on',on&&!(ui.screen&&ui.screen.startsWith('gm')));
  b.classList.toggle('gmb',ui.screen==='gm');document.body.classList.toggle('bk-gm',on&&ui.screen==='gm')}
 window.goBack=function(){
  /* first close whatever is open on top */
  if(ui.dlg||ui.xfer){ui.dlg=null;ui.xfer=null;render();return}
  if(ui.sets){ui.sets=0;render();return}
  if(ui.screen==='gmsetup'&&typeof gmBackStep==='function'){gmBackStep();return}
  if(ui.screen==='gm'&&ui.gtab==='trade'&&ui.gtr){ui.gtr=null}
  stack.pop();let p;while(stack.length&&!ok(stack[stack.length-1]))stack.pop();p=stack[stack.length-1];
  if(!p){/* nothing valid behind: leave the mode for the home page */
   if(ui.screen&&ui.screen.startsWith('gm')&&typeof gmExit==='function'){gmExit();return}
   p={s:'home'}}
  if(p.s==='home'&&typeof gmIsOn==='function'&&gmIsOn()){stack=[{s:'home'}];gmExit();return}
  silent=true;try{ui.screen=p.s;if(p.g)ui.gtab=p.g;if(p.s==='season')ui.stab=p.st;if(p.lt)ui.lt=p.lt;ui.gmsg=null;render()}finally{silent=false}
  if(p.s==='home')stack=[{s:'home'}];window.scrollTo(0,0)};
 const _rdB=render;render=function(){const r=_rdB.apply(this,arguments);try{track();show()}catch(e){}return r};
 try{track();show()}catch(e){}
})();

/* in-page confirm: native confirm()/alert() can't be shown inside the Claude viewer */
window.askOK=function(msg,yes){document.querySelectorAll('.askok').forEach(e=>e.remove());const el=document.createElement('div');el.className='pcs askok';
 const L=(a,b)=>typeof GL==='function'?GL(a,b):a;
 el.innerHTML=`<div class="pcsh askb"><p>${String(msg).replace(/</g,'&lt;')}</p><button class="gcta" data-y>${L('SÌ, CONFERMA','YES, CONFIRM')}</button><button class="gcta ghost" data-n>${L('ANNULLA','CANCEL')}</button></div>`;
 const close=()=>{el.classList.remove('on');setTimeout(()=>el.remove(),220)};
 el.onclick=e=>{if(e.target===el||e.target.closest('[data-n]'))close();else if(e.target.closest('[data-y]')){close();try{yes&&yes()}catch(err){console.error(err)}}};
 document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'))};
