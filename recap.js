/* GM end of season: a recap of how the team changed and the league awards.
   Built in two halves around the offseason: the awards and the "before" picture are taken when the season ends,
   the "after" (who grew, who arrived, who left, new team OVR) once the summer is done. */
(function(){if(typeof gmOffseason!=='function')return;
 const L=(a,b)=>GL(a,b),lastN=n=>String(n||'').split(' ').slice(-1)[0];
 function seasonAwards(si){const me=C.gm.team,pool=awPool('nba',si).filter(p=>p.min>=21),top=(f,n)=>pool.slice().sort((a,b)=>f(b)-f(a)).slice(0,n);
  const rk=new Set((C.falog||[]).filter(e=>e.k==='dr'&&e.si===si-1).map(e=>e.n));
  const mvp=top(p=>p.sc+p.tm*12,1)[0],dpoy=top(p=>p.ds,1)[0],sc=top(p=>p.ppg,1)[0],roy=pool.filter(p=>rk.has(p.n)).sort((a,b)=>b.sc-a.sc)[0],
   six=awPool('nba',si).filter(p=>p.min>=13&&p.min<=22).sort((a,b)=>b.sc-a.sc)[0],an=top(p=>p.sc,15);
  const exp=x=>clamp(41+(gmQ(x)-gmQ(TIDS.slice().sort((a,b)=>gmQ(b)-gmQ(a))[15]))*3.2,10,70),coy=TIDS.slice().sort((a,b)=>(C.gs.rec[b].w-exp(b))-(C.gs.rec[a].w-exp(a)))[0];
  const P=p=>p?{n:p.n,t:p.t,line:`${p.ppg.toFixed(1)} pt · ${p.rpg.toFixed(1)} rb · ${p.apg.toFixed(1)} as`,ds:`${p.spg.toFixed(1)} rub · ${p.bpg.toFixed(1)} stp`}:null;
  return{mvp:P(mvp),dpoy:P(dpoy),sc:P(sc),roy:P(roy),six:P(six),coy:{t:coy,n:coy===me?C.gm.coach.n:gmCoachOf(coy).n,w:C.gs.rec[coy].w},all:[an.slice(0,5),an.slice(5,10),an.slice(10,15)].map(t=>t.map(P))}}
 const _o=gmOffseason;window.gmOffseason=gmOffseason=function(){const g=C.gm,me=g.team,si=C.si,r=C.gs.rec[me];let before=null,aw=null;
  try{before={ovr:gmOvr(me),w:r.w,l:r.l,res:gmMyResult(),champ:C.gs.post&&C.gs.post.champ,trust:g.own?g.own.trust:null,roster:faAllQ(me).map(q=>({n:q.n,o:faO(q),a:faAge(q),num:q.num})),prevW:g.hist.length?g.hist[g.hist.length-1].w:null};aw=seasonAwards(si)}catch(e){console.error(e)}
  const out=_o.apply(this,arguments);
  try{if(g.fired||!before)return out;const now=faAllQ(me),bm={};before.roster.forEach(p=>bm[p.n]=p);
   const grow=now.filter(q=>bm[q.n]).map(q=>({n:q.n,num:q.num,a:bm[q.n].o,b:faO(q),age:faAge(q),why:q.pg&&q.pg.si===si?q.pg.why:''})).filter(x=>x.a!==x.b||x.why==='boom').sort((x,y)=>(y.b-y.a)-(x.b-x.a));
   const inn=now.filter(q=>!bm[q.n]).map(q=>{const d=(C.falog||[]).find(e=>e.si===si&&e.n===q.n&&e.t===me);return{n:q.n,num:q.num,o:faO(q),how:d&&d.k==='dr'?L(`draft #${d.p}`,`draft #${d.p}`):L('mercato','market')}});
   const outP=before.roster.filter(p=>!now.some(q=>q.n===p.n));
   g.recap={si,s:g.hist[g.hist.length-1].s,before,after:{ovr:gmOvr(me),trust:g.own?g.own.trust:null},grow,inn,out:outP,aw,seen:false};
   g.recaps=g.recaps||{};g.recaps[si]=g.recap;
   (['mvp','dpoy','sc','roy','six']).forEach(k=>{const p=aw[k];if(p&&p.t===me)gmNews(L(`🏆 ${p.n} vince il premio ${awName(k)}!`,`🏆 ${p.n} wins ${awName(k)}!`))});
   save();ui.gtab='season';render();window.scrollTo(0,0)}catch(e){console.error(e)}return out};
 const awName=k=>({mvp:'MVP',dpoy:L('Difensore dell\'anno','Defensive POY'),sc:L('Miglior marcatore','Scoring title'),roy:L('Rookie dell\'anno','Rookie of the Year'),six:L('Sesto uomo','Sixth Man'),coy:L('Coach dell\'anno','Coach of the Year')})[k];
 window.gmRecapClose=function(){if(C.gm.recap)C.gm.recap.seen=true;save();render();window.scrollTo(0,0)};
 window.gmRecapOpen=function(si){const r=C.gm.recaps&&C.gm.recaps[si];if(!r)return;C.gm.recap=Object.assign(r,{seen:false});ui.gtab='season';render();window.scrollTo(0,0)};
 function recapHTML(R){const me=C.gm.team,t=T[me],b=R.before,a=R.after,d=a.ovr-b.ovr,dw=b.prevW!=null?b.w-b.prevW:null,mine=x=>x&&x.t===me;
  const awc=(k,p,extra)=>p?`<div class="rcaw${mine(p)?' rcme':''}"><i class="rctr">🏆</i>${gmCrest(p.t,34)}<span><small>${awName(k)}</small><b>${esc(p.n||'')}</b><i>${extra||p.line}</i></span>${mine(p)?'<em>⭐</em>':''}</div>`:'';
  return`<div class="rcp">
  <div class="rch thsc-on" style="--c1:${t.c1};--c2:${t.c2}">${typeof thScene==='function'?thScene(me,'slot'):''}<i class="thscrim"></i>
   <small>${L('RIEPILOGO STAGIONE','SEASON RECAP')} · ${esc(R.s)}</small><h2>${esc(gmCity(me).toUpperCase())}</h2><b>${b.w}-${b.l} · ${esc(gmResL(b.res))}</b>${b.champ?`<span class="rcch">🏆 ${L('Campioni','Champions')}: ${esc(gmCity(b.champ))}</span>`:''}</div>
  <div class="rcst"><div><small>TEAM OVR</small><b>${b.ovr} → ${a.ovr}</b><em class="${d>0?'up':d<0?'dn':''}">${d>0?'+'+d:d}</em></div>
   <div><small>${L('VITTORIE','WINS')}</small><b>${b.w}</b><em class="${dw>0?'up':dw<0?'dn':''}">${dw==null?'—':(dw>0?'+':'')+dw}</em></div>
   ${a.trust!=null?`<div><small>${L('PROPRIETARIO','OWNER')}</small><b>${a.trust}</b><em class="${a.trust>=b.trust?'up':'dn'}">${b.trust!=null?(a.trust-b.trust>=0?'+':'')+(a.trust-b.trust):''}</em></div>`:''}</div>
  ${(()=>{let ps=[];try{ps=awPool('nba',R.si).filter(p=>p.t===me)}catch(e){}if(!ps.length)return'';const ld=[['ppg','PUNTI','POINTS'],['rpg','RIMBALZI','REBOUNDS'],['apg','ASSIST','ASSISTS']].map(([k,a,b2])=>{const x=ps.slice().sort((u,v)=>v[k]-u[k])[0];return`<div><small>${L(a,b2)}</small><b>${x[k].toFixed(1)}</b><span>${esc(lastN(x.n))}</span></div>`}).join('');return`<div class="ghd">${L('LEADER DELLA SQUADRA','TEAM LEADERS')}</div><div class="rcld">${ld}</div>`})()}
  <div class="ghd">${L('MIGLIORAMENTI','IMPROVEMENTS')}<small>${R.grow.filter(x=>x.b>x.a).length} ${L('giocatori','players')}</small></div>
  <div class="rclist">${R.grow.length?R.grow.slice(0,10).map(x=>`<div class="rcp1">${gmJer(me,x.num)}<span><b>${esc(lastN(x.n).toUpperCase())}</b><small>${x.age} ${L('anni','yrs')}${x.why&&typeof progWhy==='function'?' · '+progWhy(x.why):''}</small></span><i>${x.a}</i><u>→</u><em class="${x.b>x.a?'up':'dn'}">${x.b}</em></div>`).join(''):`<p class="thow">${L('Nessun cambiamento di overall quest\'estate.','No overall changes this summer.')}</p>`}</div>
  ${R.inn.length||R.out.length?`<div class="ghd">${L('ARRIVI E PARTENZE','IN AND OUT')}</div><div class="rcio">${R.inn.map(x=>`<span class="in">＋ ${esc(lastN(x.n))} <b>${x.o}</b> <small>${esc(x.how)}</small></span>`).join('')}${R.out.map(x=>`<span class="out">－ ${esc(lastN(x.n))} <b>${x.o}</b></span>`).join('')}</div>`:''}
  <div class="ghd">${L('PREMI DELLA LEGA','LEAGUE AWARDS')}</div>
  <div class="rcaws">${awc('mvp',R.aw.mvp)}${awc('dpoy',R.aw.dpoy,R.aw.dpoy&&R.aw.dpoy.ds)}${awc('roy',R.aw.roy)}${awc('six',R.aw.six)}${awc('sc',R.aw.sc)}${R.aw.coy?`<div class="rcaw${R.aw.coy.t===me?' rcme':''}"><i class="rctr">🏆</i>${gmCrest(R.aw.coy.t,34)}<span><small>${awName('coy')}</small><b>${esc(R.aw.coy.n)}</b><i>${esc(gmCity(R.aw.coy.t))} · ${R.aw.coy.w} ${L('vittorie','wins')}</i></span>${R.aw.coy.t===me?'<em>⭐</em>':''}</div>`:''}</div>
  <div class="ghd">ALL-NBA</div>${R.aw.all.map((tm,i)=>`<div class="rcall"><small>${i+1}° ${L('QUINTETTO','TEAM')}</small><div>${tm.map(p=>`<span class="${mine(p)?'rcme':''}">${esc(lastN(p.n))} <i>${p.t}</i></span>`).join('')}</div></div>`).join('')}
  <button class="gcta" onclick="gmRecapClose()">${C.gm.fa&&!C.gm.fa.done&&C.gm.fa.si===C.si?L('VAI ALLA FREE AGENCY','GO TO FREE AGENCY'):L('INIZIA LA NUOVA STAGIONE','START THE NEW SEASON')} →</button></div>`}
 const _ts=gmTabSeason;gmTabSeason=function(){const R=C.gm.recap;if(R&&!R.seen){const me=C.gm.team,won=['mvp','dpoy','sc','roy','six'].some(k=>R.aw[k]&&R.aw[k].t===me)||(R.aw.coy&&R.aw.coy.t===me);if(won&&!R.cf){R.cf=1;save();setTimeout(()=>typeof confetti==='function'&&confetti(['#ffd23f',T[me].c1,'#ffffff'],90),1300)}return recapHTML(R)}return _ts.apply(this,arguments)};
 const _th=gmTabHist;gmTabHist=function(){let h=_th.apply(this,arguments);const rs=C.gm.recaps||{},ks=Object.keys(rs).map(Number).sort((a,b)=>b-a);
  if(ks.length)h+=`<div class="ghd">${L('RIEPILOGHI','RECAPS')}</div><div class="rcbtns">${ks.map(k=>`<button onclick="gmRecapOpen(${k})">${esc(rs[k].s)} · ${rs[k].before.w}-${rs[k].before.l}</button>`).join('')}</div>`;return h};
})();
