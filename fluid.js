/* Hoop Builder — fluidity layer.
   1) direction-aware screen transitions on the compositor (transform/opacity only)
   2) numbers that change while a season plays roll to their new value instead of jumping
   3) rows that appear during the season slide in
   4) the 3D player's mesh is fetched while the menu is idle, so the creator opens faster
   All of it is skipped when the "animations" setting is off or the system asks for reduced motion. */
(function(){
 const calm=()=>document.body.classList.contains('noanim')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 /* 1) screen transitions */
 let last=ui.screen;const _r=render;
 render=function(){const from=last,out=_r.apply(this,arguments),to=ui.screen;
  if(to!==from){const a=document.getElementById('app');if(a){a.classList.remove('fwd','back');a.classList.add(to==='home'||(from!=='home'&&to==='season'&&from==='awards')?'back':'fwd')}}
  last=to;fitBar();return out};
 /* keep the page scrollable past the fixed bottom bar, whatever its height */
 let ro=null;function fitBar(){const app=document.getElementById('app'),bar=document.querySelector('.actions');if(!app)return;
  const set=()=>{const h=bar&&bar.isConnected?bar.getBoundingClientRect().height:0;app.style.paddingBottom=h?`${Math.ceil(h)+18}px`:''};set();
  if(ro)ro.disconnect();if(bar&&window.ResizeObserver){ro=new ResizeObserver(set);ro.observe(bar)}}
 setTimeout(fitBar,0);
 /* 2) rolling numbers: patched into the in-place season updater through a MutationObserver on text */
 const NUM=/^\s*(-?\d+(?:\.\d+)?)(\s*[-–]\s*(\d+))?\s*$/;const run=new WeakMap();
 function roll(node,from,to){if(calm())return;const m1=from.match(NUM),m2=to.match(NUM);if(!m1||!m2)return;
  const dec=(m2[1].split('.')[1]||'').length,a0=+m1[1],a1=+m2[1],b0=m1[3]!=null?+m1[3]:null,b1=m2[3]!=null?+m2[3]:null;
  if(a0===a1&&b0===b1)return;if(Math.abs(a1-a0)>500)return;if((b0==null)!==(b1==null))return;
  const sep=m2[2]?m2[2].replace(/\d+/,''):'';const t0=performance.now(),D=420;const id={};run.set(node,id);
  const w=v=>{node.__w=v;node.data=v},fmt=(a,b)=>(dec?a.toFixed(dec):Math.round(a))+(b1!=null?sep+Math.round(b):'');
  const step=now=>{if(run.get(node)!==id)return;const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);
   w(fmt(a0+(a1-a0)*e,b1!=null?b0+(b1-b0)*e:0));if(k<1)requestAnimationFrame(step);else w(to)};
  w(from);requestAnimationFrame(step)}
 const app=document.getElementById('app');
 if(app&&'MutationObserver'in window){new MutationObserver(ms=>{if(ui.screen!=='season'||calm())return;
   for(const m of ms){if(m.type==='characterData'){const n=m.target;if(n.__w!==undefined&&n.__w===n.data)continue;const p=n.parentElement;if(!p||p.closest('.actions,button,input,textarea'))continue;roll(n,m.oldValue||'',n.data)}
    else if(m.type==='childList'&&m.addedNodes.length&&m.target!==app){for(const n of m.addedNodes)if(n.nodeType===1&&!n.classList.contains('mIn')&&n.offsetParent!==null){n.classList.add('mIn');setTimeout(()=>n.classList.remove('mIn'),600)}}}
  }).observe(app,{subtree:true,characterData:true,characterDataOldValue:true,childList:true})}
 /* 4) warm up the 3D player while the menu is idle */
 const warm=()=>{try{if(window.PG_MESH_B64||document.getElementById('pgWarm'))return;const s=document.createElement('script');s.id='pgWarm';s.src='model/pg_mesh.js';s.async=true;document.head.appendChild(s);
   ['model/pg_d.jpg','model/pg_n.jpg','model/pg_mask1.png','model/pg_mask2.png','model/pg_mask3.png'].forEach(u=>{const i=new Image();i.decoding='async';i.src=u})}catch(e){}};
 const idle=window.requestIdleCallback||(f=>setTimeout(f,1200));if(typeof C3!=='undefined')setTimeout(()=>idle(warm,{timeout:4000}),2500);
})();
