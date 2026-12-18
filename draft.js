/* GM draft night: lottery reveal, then a live draft where the user picks with every pick they own.
   The class and the order are fixed before the offseason runs; lfa.js then follows this plan
   (draftOrd returns the stored order, draftReorder the stored choices). */
(function(){if(typeof gmOffseason!=='function')return;
 const L=(a,b)=>GL(a,b),H=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)%10000/10000};
 const prV=q=>faO(q)+(q.pot||0)*.5,knows=n=>!!(C.gm.sc&&C.gm.sc.s&&C.gm.sc.s[n]),scOff=n=>Math.round((H('sc:'+n)-.5)*16);
 const on=()=>C.mode==='gm'&&C.gm&&C.gm.rules&&C.gm.rules.dr!==0&&typeof faOn==='function'&&faOn();
 const P=()=>{const p=C.gm&&C.gm.drPlan;return p&&p.si===C.si?p:null};
 const byN=n=>(C.lprosp||[]).find(q=>q.n===n);

 /* would the owner fire the GM at the end of this season? then there is no draft night */
 function firedSoon(){const g=C.gm,r=C.gs.rec[g.team];if(g.rules.job!==0||g.hist.length+1<=(g.rules.safe||0))return false;
  const L2=g.hist.slice(-1).concat([{res:gmMyResult(),w:r.w}]);return r.w<28||(L2.length===2&&L2.every(h=>h.res==='miss'&&h.w<38))}

 function start(){const g=C.gm,si=C.si,ord=draftOrd();
  /* pick owners, as pkSlots will see them (a protected pick stays with its team) */
  const slots=[];[1,2].forEach(r=>ord.forEach((x,i)=>{const n=(r-1)*30+i+1,pk=(C.picks||[]).find(p=>p.y===si&&p.r===r&&p.o===x);let w=pk?pk.w:x;if(pk&&pk.w!==x&&pk.p&&i+1<=pk.p)w=x;slots.push({w,o:x,n})}));
  /* the class: seniors plus the best underclassmen, up to 60 */
  const all=(C.lprosp||[]).filter(q=>!q.nw),cls=all.filter(q=>q.cy<=1);all.filter(q=>q.cy>1).sort((a,b)=>prV(b)-prV(a)).slice(0,Math.max(0,60-cls.length)).forEach(q=>cls.push(q));
  cls.forEach(q=>q.cy=1);
  const proj=projOrd().slice(0,14);
  g.drPlan={si,ord,slots,cls:cls.map(q=>q.n),picks:[],ph:'lot',lot:0,proj};save();ui.gtab='season';render();window.scrollTo(0,0)}

 const _off=gmOffseason;window.gmOffseason=gmOffseason=function(){const p=P();
  if(p&&p.ph==='done')return _off.apply(this,arguments);
  if(!p&&on()&&!firedSoon()){start();return}
  if(p)return;return _off.apply(this,arguments)};
 const _do=draftOrd;draftOrd=function(){const p=P();return p?p.ord.slice():_do()};
 const _dr=window.draftReorder;window.draftReorder=function(grads,slots){const p=P();if(!p)return _dr?_dr(grads,slots):grads;
  const pool=grads.slice(),out=[];p.picks.forEach(n=>{const i=pool.findIndex(q=>q.n===n);if(i>=0)out.push(pool.splice(i,1)[0])});
  return out.concat(_dr?_dr(pool,slots.slice(out.length)):pool)};

 /* ---------- the draft itself ---------- */
 const avail=p=>p.cls.filter(n=>!p.picks.includes(n)).map(byN).filter(Boolean);
 function aiPick(p,sl){let best=null,bv=-1e9;avail(p).forEach(q=>{const v=prV(q)+(H(sl.w+q.n)-.5)*3;if(v>bv){bv=v;best=q}});return best}
 function myView(q){const k=knows(q.n),e=faO(q)+scOff(q.n);return{k,o:k?faO(q):e,lo:clamp(e-6,40,99),hi:clamp(e+6,40,99),v:k?prV(q):e+(q.pot||0)*.5}}
 function needs(){const c={};RL.forEach(r=>c[r]=0);faAllQ(C.gm.team).forEach(q=>rolesOf(q).forEach(r=>c[r]++));const m=Math.min(...RL.map(r=>c[r]));return RL.filter(r=>c[r]<=Math.max(m,2))}
 const scI=()=>{const g=C.gm;if(!g.sc||g.sc.si!==C.si){const keep=g.sc?g.sc.s:{};g.sc={si:C.si,pts:6+Math.max(0,(g.coach?g.coach.r[0]:5)-5),s:keep||{}}}return g.sc};
 const board=p=>avail(p).sort((a,b)=>prV(b)-prV(a)).map(q=>q.n);
 const grade=d=>d>=8?'A+':d>=3?'A':d>=-2?'B':d>=-7?'C':'D';
 function myBest(p){return avail(p).sort((a,b)=>myView(b).v-myView(a).v)[0]}
 const cur=p=>p.slots[p.picks.length],mine=sl=>sl&&sl.w===C.gm.team,over=p=>p.picks.length>=p.slots.length||!avail(p).length;
 let timer=null;const stop=()=>{clearTimeout(timer);timer=null};
 function step(fast){const p=P();if(!p||p.ph!=='draft'||(!fast&&!document.getElementById('drroom')))return stop();if(over(p)){finish();return}const sl=cur(p);if(mine(sl)){stop();paint(true);return}
  const q=aiPick(p,sl);p.picks.push(q.n);p.last={n:q.n,t:sl.w,k:sl.n};
  if(fast){step(true);return}save();paint();timer=setTimeout(()=>step(),sl.n<=30?650:260)}
 function finish(){const p=P();stop();p.ph='end';save();paint(true)}
 window.drLotNext=function(){const p=P();if(!p)return;p.lot++;if(p.lot>=4){p.lot=4}save();paint(true);if(p.lot<4)timer=setTimeout(drLotNext,900)};
 window.drGo=function(){const p=P();stop();p.ph='draft';save();paint(true);timer=setTimeout(()=>step(),500)};
 window.drFast=function(){stop();step(true);save();paint(true)};
 window.drPick=function(n){const p=P();if(!p||!mine(cur(p))||p.picks.includes(n))return;const sl=cur(p);p.gr=p.gr||{};p.gr[n]=sl.n-(p.cls.map(byN).filter(Boolean).sort((a,b)=>prV(b)-prV(a)).findIndex(q=>q.n===n)+1);p.picks.push(n);p.last={n,t:sl.w,k:sl.n,me:1};save();paint(true);
  if(typeof confetti==='function')confetti([T[C.gm.team].c1,T[C.gm.team].c2,'#ffffff'],60);timer=setTimeout(()=>step(),1300)};
 window.drF=function(f){ui.drf=f;paint(true)};
 window.drScout=function(n){gmScout(n)};
 window.drAuto=function(){const p=P(),q=myBest(p);if(q)drPick(q.n)};
 window.drEnd=function(){const p=P();stop();p.ph='done';save();gmOffseason()};

 function lotH(p){const me=C.gm.team,top=p.ord.slice(0,4);
  return`<div class="drlot"><div class="ghd">🎱 ${L('LOTTERY DEL DRAFT','DRAFT LOTTERY')}<small>${L('le prime 4 scelte','the top 4 picks')}</small></div>
  <div class="drlotg">${[3,2,1,0].map(i=>{const x=top[i],shown=p.lot>3-i,from=p.proj.indexOf(x)+1;return`<div class="drball${shown?' on':''}${shown&&x===me?' drbme':''}"><em>#${i+1}</em>${shown?`${gmCrest(x,40)}<b>${esc(gmCity(x))}</b><small>${from>i+1?`▲ ${L('da','from')} #${from}`:from<i+1?`▼ ${L('da','from')} #${from}`:L('confermata','holds')}</small>`:'<b>?</b>'}</div>`}).join('')}</div>
  ${p.lot<4?`<button class="gcta" onclick="drLotNext()">${p.lot?L('…','…'):L('ESTRAI LE PALLINE','DRAW THE BALLS')}</button>`:`<button class="gcta" onclick="drGo()">${L('INIZIA IL DRAFT','START THE DRAFT')} →</button>`}</div>`}

 function boardH(p){const me=C.gm.team,sl=cur(p),my=p.slots.filter(s=>s.w===me);
  const myLeft=my.filter(s=>s.n>p.picks.length).map(s=>'#'+s.n);
  const head=`<div class="drtop"><div><small>${L('ORA SCEGLIE','ON THE CLOCK')}</small>${sl?`<b>${gmCrest(sl.w,30)} #${sl.n} ${esc(gmCity(sl.w))}</b>${sl.o!==sl.w?`<i>via ${sl.o}</i>`:''}`:'<b>—</b>'}</div>
   <div><small>${L('LE TUE PICK','YOUR PICKS')}</small><b>${myLeft.length?myLeft.join(' · '):L('finite','none left')}</b></div></div>`;
  const last=p.last?`<div class="drlast${p.last.me?' drme':''}" key="${p.picks.length}">${gmCrest(p.last.t,34)}<span><small>${L('Con la pick','With pick')} #${p.last.k}, ${esc(gmCity(p.last.t))} ${L('sceglie','selects')}</small><b>${esc(p.last.n)}</b></span></div>`:'';
  let body;
  if(p.ph==='end'||over(p))body=`<div class="ghd">${L('IL TUO DRAFT','YOUR DRAFT')}</div><div class="drgr">${p.slots.filter(s=>s.w===me&&p.picks[s.n-1]).map(s=>{const n=p.picks[s.n-1],q=byN(n),d=p.gr&&p.gr[n]!=null?p.gr[n]:0,g=grade(d);return`<div><em>#${s.n}</em><span><b>${esc(n)}</b><small>${q?esc(roleTxt(q))+' · POT '+(knows(n)?q.pot:'?'):''} · ${d>2?L('affare','steal')+' (+'+d+')':d<-4?L('azzardo','reach')+' ('+d+')':L('scelta giusta','fair value')}</small></span><i class="g${g[0]}">${g}</i></div>`}).join('')||`<p class="thow">${L('Non avevi scelte quest\'anno.','You had no picks this year.')}</p>`}</div><button class="gcta" onclick="drEnd()">${L('VAI ALL\'OFFSEASON','GO TO THE OFFSEASON')} →</button>`;
  else if(mine(sl))body=`<div class="drturn">⏱ ${L('TOCCA A TE','YOU ARE ON THE CLOCK')} · #${sl.n}</div>
   ${(()=>{const sc=scI(),nd=needs(),f=ui.drf||'all';return`<div class="drneed">🎯 ${L('Ti servono','You need')}: <b>${nd.join(' · ')}</b>${sc?` · 🔭 ${sc.pts} ${L('punti scouting','scouting pts')}`:''}</div>
   <div class="drchips">${['all','need'].concat(RL).map(k=>`<button class="${f===k?'on':''}" onclick="drF('${k}')">${k==='all'?L('TUTTI','ALL'):k==='need'?L('BISOGNI','NEEDS'):k}</button>`).join('')}</div>`})()}
   <div class="drlist">${(()=>{const nd=needs(),f=ui.drf||'all',bb=board(p),sc=scI();return avail(p).filter(q=>f==='all'||(f==='need'?rolesOf(q).some(r=>nd.includes(r)):rolesOf(q).includes(f))).sort((a,b)=>myView(b).v-myView(a).v).slice(0,20).map(q=>{const v=myView(q),need=rolesOf(q).some(r=>nd.includes(r));return`<div class="drrow"><button class="drp${v.k?' k':''}" onclick='drPick(${JSON.stringify(q.n)})'><span><b>${esc(q.n)}${need?' <u>🎯</u>':''}</b><small>${typeof progTal==='function'?`<u class="drtal">${v.k?progStars(progTal(q)):'☆☆☆☆☆ ?'}</u> `:''}${esc(roleTxt(q))} · ${q.a||19} ${L('anni','yrs')}${q.col&&typeof COL!=='undefined'&&COL[q.col]?' · '+esc(COL[q.col].n||q.col):''}</small></span><em>${v.k?v.o:v.lo+'–'+v.hi}</em><i>POT ${v.k?q.pot:'?'}<br><small>BB #${bb.indexOf(q.n)+1}</small></i></button>${!v.k&&sc&&sc.pts>0?`<button class="drsc" onclick='drScout(${JSON.stringify(q.n)})'>🔭</button>`:''}</div>`}).join('')||`<p class="thow">${L('Nessun prospetto per questo filtro.','No prospects for this filter.')}</p>`})()}</div>
   <button class="gcta ghost" onclick="drAuto()">🤖 ${L('SCEGLI TU PER ME','PICK FOR ME')}</button>`;
  else body=`${(()=>{const nx=my.find(s=>s.n>p.picks.length);return nx?`<div class="drwait">${L('Il tuo turno tra','Your pick in')} <b>${nx.n-p.picks.length-1}</b> ${L('scelte','picks')}</div>`:''})()}<button class="gcta ghost" onclick="drFast()">⏩ ${my.some(s=>s.n>p.picks.length)?L('VAI ALLA MIA PICK','SKIP TO MY PICK'):L('SIMULA IL RESTO','SIM THE REST')}</button>`;
  const recent=p.picks.map((n,i)=>({n,sl:p.slots[i]})).slice(-8).reverse();
  return head+last+body+`<div class="ghd">${L('ULTIME SCELTE','LATEST PICKS')}</div><div class="drlog">${recent.map(r=>`<div class="${r.sl.w===me?'drme':''}"><em>#${r.sl.n}</em>${gmCrest(r.sl.w,22)}<b>${esc(r.n)}</b></div>`).join('')}</div>`}

 function roomH(){const p=P(),me=C.gm.team,t=T[me];
  return`<div class="drroom" id="drroom"><div class="drhero" style="--c1:${t.c1};--c2:${t.c2}"><small>NBA DRAFT ${p.si+1}</small><h2>${L('NOTTE DEL DRAFT','DRAFT NIGHT')}</h2><span>${p.cls.length} ${L('prospetti','prospects')} · 2 ${L('giri','rounds')}</span></div>
   <div id="drbody">${p.ph==='lot'?lotH(p):boardH(p)}</div></div>`}
 function paint(full){const el=document.getElementById('drbody'),p=P();if(!el||!p){if(full)render();return}el.innerHTML=p.ph==='lot'?lotH(p):boardH(p)}

 const _ts=gmTabSeason;gmTabSeason=function(){const p=P();if(p&&p.ph!=='done'){if(p.ph==='draft'&&!timer&&!mine(cur(p))&&!over(p))timer=setTimeout(()=>step(),700);return roomH()}return _ts.apply(this,arguments)};
 const _set=gmTabSet;gmTabSet=function(){const h=_set.apply(this,arguments),r=C.gm.rules,b=(v,l)=>`<button class="${(r.dr!==0)===!!v?'on':''}" onclick="C.gm.rules.dr=${v};save();render()">${l}</button>`;
  return h.replace('<button class="gcta ghost" onclick="gmExit()"',`<div class="grow"><b>${L('DRAFT INTERATTIVO','LIVE DRAFT')}</b><div class="gseg s">${b(1,'ON')}${b(0,'OFF')}</div></div><button class="gcta ghost" onclick="gmExit()"`)};
})();
