/* GM trades, redesigned around one question at a time:
   1) who do you trade with  2) who do you give  3) who do you get — and a deal box that always says
   whether it would go through (salary cap, what the other GM thinks) and what it does to both teams. */
(function(){if(typeof scGmTrade!=='function')return;
 const nm=s=>`'${esc(s).replace(/'/g,"\\'")}'`;
 const fq=(x,n)=>n?faAllQ(x).find(q=>q.n===n):null;
 const capOK=(me,qa,x,qb)=>!C.gm.rules.cap||capTradeOK(me,qa,x,qb);
 const accOK=(qa,qb)=>gmVal(qa)>=gmVal(qb)-.4;
 /* team strength before/after, with the automatic role lineup on both sides */
 function sim(me,x,qa,qb){const rot=C.gm.rot;C.gm.rot=null;const b0=[gmQ(me),gmQ(x)];
  const A=T[me][sp()],B=T[x][sp()],pa=qa.g||qa.ps[0],pb=qb.g||qb.ps[0],ia=A[pa].indexOf(qa),ib=B[pb].indexOf(qb);
  A[pa].splice(ia,1);B[pb].splice(ib,1);A[pb].push(qb);B[pa].push(qa);const a1=[gmQ(me),gmQ(x)];
  A[pb].splice(A[pb].indexOf(qb),1);B[pa].splice(B[pa].indexOf(qa),1);A[pa].splice(ia,0,qa);B[pb].splice(ib,0,qb);C.gm.rot=rot;
  return{me:[b0[0],a1[0]],x:[b0[1],a1[1]]}}
 window.gtrTeam=function(x){ui.gtr={x,a:ui.gtr&&ui.gtr.a||null,b:null,side:ui.gtr&&ui.gtr.a?'b':'a'};ui.gmsg=null;render()};
 window.gtrPick=function(k,n){const tr=ui.gtr;tr[k]=tr[k]===n?null:n;if(k==='a'&&tr.a&&!tr.b)tr.side='b';ui.gmsg=null;render()};
 window.gtrSide=function(s){ui.gtr.side=s;render()};
 window.gtrClear=function(){ui.gtr={x:ui.gtr.x,a:null,b:null,side:'a'};ui.gmsg=null;render()};
 const card=(x,q,lab,k)=>q?`<div class="tdc" style="--c1:${T[x].c1}"><small>${lab}</small>${gmJer(x,q.num)}<b>${esc(gmLast(q.n).toUpperCase())}</b><span>${esc(roleTxt(q))} · ${faAge(q)} ${GL('anni','yrs')}</span><span>${money(+q.s||0)} · ${q.y}${GL('a','y')}</span><em>${faO(q)}</em><button onclick="gtrPick('${k}',${nm(q.n)})" aria-label="${GL('Togli','Remove')}">✕</button></div>`
  :`<button class="tdc empty${(ui.gtr.side||'a')===k?' on':''}" onclick="gtrSide('${k}')"><small>${lab}</small><i>＋</i><span>${k==='a'?GL('Scegli un tuo giocatore','Pick one of your players'):GL('Scegli un loro giocatore','Pick one of their players')}</span></button>`;
 const delta=(v,lab)=>{const d=Math.round(v[1])-Math.round(v[0]);return`<div class="tdd"><small>${lab}</small><b>${Math.round(v[0])} → ${Math.round(v[1])}</b><em class="${d>0?'up':d<0?'dn':''}">${d>0?'+'+d:d===0?'=':d}</em></div>`};
 scGmTrade=function(){const g=C.gm,me=g.team,gs=C.gs,open=gs.stage!=='reg'||gs.day<gs.dl;
  const tr=ui.gtr&&ui.gtr.x&&ui.gtr.x!==me?ui.gtr:(ui.gtr={x:TIDS.find(x=>x!==me),a:null,b:null,side:'a'});if(!tr.side)tr.side=tr.a?'b':'a';
  const x=tr.x,qa=fq(me,tr.a),qb=fq(x,tr.b);if(tr.a&&!qa)tr.a=null;if(tr.b&&!qb)tr.b=null;
  const dl=gs.stage==='reg'?gs.dl-gs.day:0;
  const head=`<div class="thd"><div><small>${GL('MERCATO','MARKET')}</small><h2>${GL('SCAMBI','TRADES')}</h2></div><span class="${open?'ok':'no'}">${open?(gs.stage!=='reg'?GL('Mercato aperto','Market open'):GL(`Deadline tra ${dl*2} giorni`,`Deadline in ${dl*2} days`)):GL('Deadline passata','Deadline passed')}</span></div>
   <p class="thow">${GL('Uno contro uno: scegli la squadra, chi dai e chi ricevi. Il riquadro ti dice subito se lo scambio passa.','One for one: pick the team, who you give and who you get. The box tells you right away if the deal works.')}</p>`;
  const teams=`<div class="tstep"><b>1</b>${GL('Con chi scambi','Who you trade with')}</div><div class="tteams">${TIDS.filter(t=>t!==me).map(t=>`<button class="${t===x?'on':''}" style="--c1:${T[t].c1}" onclick="gtrTeam('${t}')">${gmCrest(t,40)}<small>${t}</small></button>`).join('')}</div>
   <div class="tpart" style="--c1:${T[x].c1}">${gmCrest(x,34)}<span><b>${esc(T[x].name)}</b><small>Team OVR ${gmOvr(x)} · ${gs.rec[x].w}-${gs.rec[x].l} · ${money(payroll(x))}</small></span></div>`;
  let verdict='',cta='';
  if(qa&&qb){const cOK=capOK(me,qa,x,qb),aOK=accOK(qa,qb),s=sim(me,x,qa,qb),ok=cOK&&aOK&&open,gap=gmVal(qb)-.4-gmVal(qa);
   verdict=`<div class="tchk"><div class="${cOK?'y':'n'}"><i>${cOK?'✓':'✕'}</i><span><b>${GL('Salary cap','Salary cap')}</b><small>${GL('Dai','Out')} ${money(+qa.s||0)} · ${GL('ricevi','in')} ${money(+qb.s||0)}${cOK?'':' — '+GL('stipendi troppo diversi per le regole del cap','salaries too far apart for the cap rules')}</small></span></div>
    <div class="${aOK?'y':'n'}"><i>${aOK?'✓':'✕'}</i><span><b>${GL(`Il GM di ${gmCity(x)}`,`${gmCity(x)}'s GM`)}</b><small>${aOK?GL('Accetterebbe','Would accept'):GL(gap>6?'Rifiuta: vuole molto di più':'Rifiuta per poco: offri un giocatore migliore o più giovane',gap>6?'Says no: wants much more':'Close: offer a better or younger player')}</small></span></div>
    <div class="${open?'y':'n'}"><i>${open?'✓':'✕'}</i><span><b>Deadline</b><small>${open?GL('Si può ancora scambiare','Trading is still open'):GL('Riapre in estate','Reopens in the summer')}</small></span></div></div>
    <div class="tdds">${delta(s.me,gmCity(me))}${delta(s.x,gmCity(x))}</div>`;
   cta=`<button class="gcta${ok?'':' off'}" ${ok?`onclick="gmTrade(ui.gtr.a,ui.gtr.b,ui.gtr.x)"`:'disabled'}>${ok?GL('PROPONI SCAMBIO','PROPOSE TRADE')+' ⇄':GL('SCAMBIO NON POSSIBILE','TRADE NOT POSSIBLE')}</button>`}
  else cta=`<p class="thint">${!qa?GL('Ora tocca uno dei tuoi giocatori qui sotto.','Now tap one of your players below.'):GL(`Ora tocca un giocatore di ${gmCity(x)}. Quelli col segno verde accetterebbero.`,`Now tap a ${gmCity(x)} player. Green-marked ones would say yes.`)}</p>`;
  const deal=`<div class="tstep"><b>2</b>${GL('Lo scambio','The deal')}${qa||qb?`<button onclick="gtrClear()">${GL('Azzera','Clear')}</button>`:''}</div>
   <div class="tdeal">${card(me,qa,GL('DAI','YOU GIVE'),'a')}<i class="tsw">⇄</i>${card(x,qb,GL('RICEVI','YOU GET'),'b')}</div>${verdict}${cta}`;
  const side=tr.side,lx=side==='a'?me:x,sel=side==='a'?tr.a:tr.b;
  const list=faAllQ(lx).filter(q=>!q.tw).sort((a,b)=>faO(b)-faO(a)).map(q=>{let mark='';
   if(side==='b'&&qa){const ok=accOK(qa,q)&&capOK(me,qa,x,q);mark=`<i class="tmk ${ok?'y':'n'}" title="">${ok?'✓':'✕'}</i>`}
   return`<button class="trow${sel===q.n?' sel':''}${q.inj>0?' inj':''}" onclick="gtrPick('${side}',${nm(q.n)})">${gmJer(lx,q.num)}<span><b>${esc(gmLast(q.n).toUpperCase())}</b><small>${esc(roleTxt(q))} · ${faAge(q)} ${GL('anni','yrs')} · ${money(+q.s||0)} · ${q.y}${GL('a','y')}${q.inj>0?' · '+GL('infortunato','injured'):''}</small></span>${mark}<em>${faO(q)}</em></button>`}).join('');
  const tabs=`<div class="tstep"><b>3</b>${GL('Scegli i giocatori','Pick the players')}</div><div class="ttabs"><button class="${side==='a'?'on':''}" style="--c1:${T[me].c1}" onclick="gtrSide('a')">${GL('CHI DAI','YOU GIVE')}<small>${esc(gmCity(me))}${qa?' · ✓':''}</small></button><button class="${side==='b'?'on':''}" style="--c1:${T[x].c1}" onclick="gtrSide('b')">${GL('CHI RICEVI','YOU GET')}<small>${esc(gmCity(x))}${qb?' · ✓':''}</small></button></div>
   ${side==='b'&&qa?`<p class="tleg"><i class="tmk y">✓</i> ${GL('accetterebbe','would accept')} <i class="tmk n">✕</i> ${GL('rifiuterebbe o cap non valido','no, or cap not valid')}</p>`:''}<div class="tlist">${list}</div>`;
  return head+teams+deal+tabs};
})();
