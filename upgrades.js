/* Hoop Builder — "Miglioramenti" screen (from the PLAYER tab of the season and from the preseason).
   Development points can now also be earned during the season: every game fills a training bar
   (faster with good games and wins); each full bar gives +1 point. Players aged 23 or younger can
   also get a free attribute bump at mid-season. Points can be spent at any time on this screen.
   A history of every improvement is kept in C.upLog. */
(function(){
const it=()=>P.lang==='it';
const L=(a,b)=>it()?a:b;
const MAXLOG=60;
function ulog(e){if(!C)return;C.upLog=C.upLog||[];e.si=C.si;e.ag=C.age;if(C.S)e.g=C.S.g;C.upLog.push(e);if(C.upLog.length>MAXLOG)C.upLog.splice(0,C.upLog.length-MAXLOG)}

/* training bar: one point every ~51 games at an average level (≈1-2 a season, a bit more for young or dominant players) */
const xpNeed=S=>Math.max(11,Math.round((S?S.n:82)/2.05));
const ageF=()=>{const a=C.age;return a<=21?1.25:a<=23?1.12:a<=27?1:a<=30?.85:.7};
function gameXp(ln,win){if(!ln)return 0;const S=C.S,rt=rates(myRole(),effR?effR():C.cur),f=S.min/36*(S.k==='col'?1.05:1);
 const e=Math.max(4,score({ppg:rt.pts*f,rpg:rt.reb*f,apg:rt.ast*f,spg:rt.stl*f,bpg:rt.blk*f},0,0));
 const g=score({ppg:ln.pts,rpg:ln.reb,apg:ln.ast,spg:ln.stl,bpg:ln.blk},0,0);
 return Math.max(.15,(1+clamp((g-e)/e,-.6,1)*.8+(win?.18:0))*ageF())}

const _sim=simGame;
simGame=function(){const S=C&&C.S,g0=S?S.g:0,r=_sim.apply(this,arguments);
 try{if(!S||S.g===g0)return r;const last=S.log[S.log.length-1];
  S.xp=(S.xp||0)+gameXp(last&&last.ln,last&&last.win);const need=xpNeed(S);
  while(S.xp>=need){S.xp-=need;C.dp=(C.dp||0)+1;S.xpGot=(S.xpGot||0)+1;ulog({k:'xp'});ui.upNew=(ui.upNew||0)+1}
  /* mid-season growth for young players */
  if(!S.midG&&S.g>=Math.floor(S.n/2)&&S.stage!=='post'){S.midG=1;
   if(C.age<=23&&R()<(C.age<=20?.65:C.age<=22?.5:.3)){const cand=[...Array(10).keys()].filter(i=>C.cur[i]<C.pot[i]&&C.cur[i]<11);
    if(cand.length){const i=pick(cand),from=C.cur[i];C.cur[i]=from+1;ulog({k:'mid',i,from,to:C.cur[i]});ui.upNew=(ui.upNew||0)+1}}}
 }catch(e){console.error(e)}return r};

const _up=up;
up=function(i){const from=C.cur[i],dp0=C.dp;_up.apply(this,arguments);if(C.cur[i]!==from)ulog({k:'spend',i,from,to:C.cur[i],c:dp0-C.dp})};

const _fs=finishSeason;
finishSeason=function(){const dp0=C.dp||0,o0=oC(),si=C.si;const r=_fs.apply(this,arguments);
 try{const d=(C.dp||0)-dp0;if(d)C.upLog=C.upLog||[],C.upLog.push({k:'end',n:d,si,ag:C.age});const o1=oC();if(o1!==o0)C.upLog.push({k:'grow',from:o0,to:o1,si,ag:C.age});
  if(C.upLog&&C.upLog.length>MAXLOG)C.upLog.splice(0,C.upLog.length-MAXLOG);save()}catch(e){console.error(e)}return r};

function logLine(e){const a=e.i!=null?esc(trn(e.i)):'',gr=v=>GR[v];
 if(e.k==='spend')return['⬆',L(`${a}: ${gr(e.from)} → ${gr(e.to)}`,`${a}: ${gr(e.from)} → ${gr(e.to)}`),L(`spesi ${e.c} ${e.c===1?'punto':'punti'}`,`spent ${e.c} ${e.c===1?'point':'points'}`)];
 if(e.k==='xp')return['🏀',L('+1 punto sviluppo','+1 development point'),L(`dalle partite${e.g?` (fino alla ${e.g}ª)`:''}`,`from games${e.g?` (through game ${e.g})`:''}`)];
 if(e.k==='mid')return['🌱',L(`${a}: ${gr(e.from)} → ${gr(e.to)}`,`${a}: ${gr(e.from)} → ${gr(e.to)}`),L('crescita di metà stagione','mid-season growth')];
 if(e.k==='end')return['🏆',L(`${e.n>0?'+':''}${e.n} punti sviluppo`,`${e.n>0?'+':''}${e.n} development points`),L('fine stagione','end of season')];
 if(e.k==='grow')return[e.to>e.from?'📈':'📉',`OVR ${e.from} → ${e.to}`,L('crescita naturale in estate','natural growth over the summer')];
 return['•','',''];}

function scUpg(){if(!C)return scHome();ui.upNew=0;const S=C.S&&C.phase==='season'?C.S:null,need=xpNeed(S),xp=S?S.xp||0:0,left=S?Math.max(0,S.n-S.g):0;
 const per=S?Math.max(1,Math.round((need-xp)/Math.max(.4,(S.xpGot||0)?(S.g?(((S.xpGot||0)*need+xp)/S.g):.9):.9))):0;
 const back=C.phase==='season'?"ui.stab=1;go('season')":"go('ready')";
 const log=(C.upLog||[]).slice().reverse().slice(0,14);
 const hist=log.length?log.map(e=>{const[ic,a,b]=logLine(e);return`<div class="uplg"><span class="upi">${ic}</span><span class="upt"><b>${a}</b><small>${b} · ${esc(sLabel(e.si||0))}</small></span></div>`}).join(''):`<p class="mute small">${L('Ancora nessun miglioramento: gioca e spendi i punti per vederli qui.','No improvements yet: play and spend points to see them here.')}</p>`;
 return`<div class="top"><button class="back" onclick="${back}">‹ ${L('Indietro','Back')}</button></div>
 <header class="head upgh"><small>${esc(C.name)} · ${roleTag(myRole())}</small><h2>${L('Miglioramenti','Improvements')}</h2></header>
 <section class="card upbal"><div class="row2"><div><div class="upbig">${C.dp||0}</div><small class="mute">${L('punti sviluppo da spendere','development points to spend')}</small></div>${ring(oC(),oP())}</div>
 ${S?`<div class="uptr"><div class="row2 small"><b>🏀 ${L('Allenamento in stagione','In-season training')}</b><span class="mute">${Math.floor(xp/need*100)}%</span></div><div class="upbar"><u style="width:${Math.min(100,xp/need*100)}%"></u></div>
  <p class="small mute">${left?L(`Prossimo punto tra circa ${per} ${per===1?'partita':'partite'}. Più giochi bene, più si riempie.`,`Next point in about ${per} ${per===1?'game':'games'}. The better you play, the faster it fills.`):L('Stagione regolare finita.','Regular season over.')}${S.xpGot?' · '+L(`${S.xpGot} ${S.xpGot===1?'punto guadagnato':'punti guadagnati'} quest'anno`,`${S.xpGot} earned this year`):''}</p></div>`:''}
 <p class="small mute">${t('devD')}</p></section>
 ${card({up:true})}
 <section class="card"><div class="mmk">${L('Storico','History')}</div>${hist}</section>
 <section class="card uphow"><div class="mmk">${L('Come guadagnare punti','How to earn points')}</div><ul class="small">
  <li>${L('Partite: ogni partita riempie la barra di allenamento, di più con le belle prestazioni e le vittorie.','Games: every game fills the training bar, more with big games and wins.')}</li>
  <li>${L('Training camp prima della stagione: +1 punto se superi la prova.','Preseason training camp: +1 point if you pass the drill.')}</li>
  <li>${L('Fine stagione: obiettivi raggiunti e premi (MVP, All-NBA, All-Star…).','End of season: goals met and awards (MVP, All-NBA, All-Star…).')}</li>
  <li>${L('Fino a 23 anni: a metà stagione un attributo può crescere da solo.','Up to age 23: one attribute can grow on its own at mid-season.')}</li></ul></section>
 ${actions(`<button class="btn pri full" onclick="${back}">${L('Fatto','Done')}</button>`)}`}
window.scUpg=scUpg;

/* entry points: PLAYER tab of the season and the preseason screen */
function upBtn(){const n=C.dp||0,nw=ui.upNew||0;return`<button class="upbtn" id="upgBtn" onclick="go('upg')"><span class="ubi">⬆</span><span class="ubt"><b>${L('Miglioramenti','Improvements')}</b><small>${n?L(`${n} ${n===1?'punto':'punti'} da spendere`,`${n} ${n===1?'point':'points'} to spend`):L('Attributi, allenamento e storico','Attributes, training and history')}</small></span>${n?`<span class="ubn">${n}</span>`:''}${nw?`<span class="ubnew">${L('NUOVO','NEW')}</span>`:''}<span class="uba">›</span></button>`}
window.upBtn=upBtn;
if(typeof tabPlayer==='function'){const _tp=tabPlayer;tabPlayer=function(){return upBtn()+_tp.apply(this,arguments)}}
const _sr=scReady;scReady=function(){const h=_sr.apply(this,arguments);return h.replace(/<section class="card devb">[\s\S]*?<\/section>/,'').replace('<section class="pc">',upBtn()+'<section class="pc">')};
const _ss=scSeason;scSeason=function(){const h=_ss.apply(this,arguments);if(!C||!(C.dp>0))return h;return h.replace(/(<button[^>]*id="stab1"[^>]*>)([^<]*)/,'$1$2<span class="tdot"></span>')};
})();
