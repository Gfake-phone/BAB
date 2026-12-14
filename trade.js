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
  const A=T[me][sp()],B=T[x][sp()],mv=(q,F,G)=>{const p=q.g||q.ps[0],i=F[p].indexOf(q);F[p].splice(i,1);G[p].push(q);return()=>{G[p].splice(G[p].indexOf(q),1);F[p].splice(i,0,q)}};
  const u=[];if(qa)u.push(mv(qa,A,B));if(qb)u.push(mv(qb,B,A));const a1=[gmQ(me),gmQ(x)];u.reverse().forEach(f=>f());C.gm.rot=rot;
  return{me:[b0[0],a1[0]],x:[b0[1],a1[1]]}}
 /* what a package is worth: the best piece counts most, extra pieces less and less */
 /* stars: half-star steps, drawn as a filled overlay */
 window.starsH=(v,cls)=>{const s=Math.max(.5,Math.min(5,Math.round(v*2)/2));return`<span class="stars${cls?' '+cls:''}" style="--v:${s/5*100}%" aria-label="${s} / 5">★★★★★</span>`};
 const valStars=v=>1+(v-62)/(92-62)*4;
 const V=vs=>vs.slice().sort((a,b)=>b-a).reduce((s,v,i)=>s+(i?[0,.5,.3,.2,.15,.1][i]*Math.max(0,v-62):v),0);
 const prOf=(tr,p)=>tr.pp&&tr.pp[p.id]!=null?tr.pp[p.id]:p.p;
 const valsA=(tr,qa)=>(qa?[gmVal(qa)]:[]).concat((tr.pa||[]).map(pkGet).filter(Boolean).map(p=>pkVal(p,prOf(tr,p))));
 const valsB=(qb,pb)=>(qb?[gmVal(qb)]:[]).concat(pb.map(pkGet).filter(Boolean).map(p=>pkVal(p)));
 const accV=(va,vb)=>vb.length&&va.length&&V(va)>=V(vb)-.4;
 /* cap: the usual matching rules, plus minimum-salary players can always be absorbed below the 2nd apron */
 const minOK=(t,inn)=>inn<=SCAP('min')+.6&&payroll(t)+inn<=SCAP('ap2');
 const capS=(me,qa,x,qb)=>{if(!(qa||qb)||!C.gm.rules.cap)return true;const sa=qa?+qa.s||0:0,sb=qb?+qb.s||0:0;if(capTradeOK(me,{s:sa},x,{s:sb}))return true;
  return(!qb||minOK(me,sb)||capTradeOK(me,{s:sa},x,{s:sb}))&&(!qa||minOK(x,sa)||capTradeOK(me,{s:sa},x,{s:sb}))&&(minOK(me,sb)||minOK(x,sa))};
 const rosterOK=(me,x,qa,qb)=>(!qb||qa||faStd(me)<15)&&(!qa||qb||faStd(x)<15);
 window.gtrPk=function(k,id){const tr=ui.gtr,l=tr['p'+k]=tr['p'+k]||[];const i=l.indexOf(id);if(i>=0)l.splice(i,1);else l.push(id);ui.gmsg=null;render()};
 window.gtrProt=function(id,v){ui.gtr.pp=ui.gtr.pp||{};ui.gtr.pp[id]=+v;render()};
 window.gmTrade2=function(){const tr=ui.gtr,me=C.gm.team,x=tr.x,qa=fq(me,tr.a),qb=fq(x,tr.b),pa=(tr.pa||[]).map(pkGet).filter(Boolean),pb=(tr.pb||[]).map(pkGet).filter(Boolean);
  if(!(qa||pa.length)||!(qb||pb.length))return;
  if(!capS(me,qa,x,qb)){ui.gmsg=GL('Scambio non valido: stipendi fuori dalle regole del cap.','Trade not allowed under the cap rules.');render();return}
  if(!rosterOK(me,x,qa,qb)){ui.gmsg=GL('Roster pieno: servono posti liberi (massimo 15 contratti).','Roster full: max 15 standard contracts.');render();return}
  if(!accV(valsA(tr,qa),valsB(qb,tr.pb||[]))){ui.gmsg=GL(`${gmCity(x)} rifiuta.`,`${gmCity(x)} say no.`);render();return}
  const A=T[me][sp()],B=T[x][sp()],mv=(q,F,G)=>{const p=q.g||q.ps[0];F[p].splice(F[p].indexOf(q),1);G[p].push(q);q.g=p};
  if(qa)mv(qa,A,B);if(qb)mv(qb,B,A);pa.forEach(p=>{p.p=prOf(tr,p);p.w=x});pb.forEach(p=>{p.w=me});
  const desc=l=>l.join(' + ');const give=desc((qa?[qa.n]:[]).concat(pa.map(p=>pkName(p)+(p.o!==me?' ('+p.o+')':'')+(p.p?' '+pkProtTxt(p.p):'')))),get=desc((qb?[qb.n]:[]).concat(pb.map(p=>pkName(p)+(p.o!==x?' ('+p.o+')':'')+(p.p?' '+pkProtTxt(p.p):''))));
  C.tlog=C.tlog||[];C.tlog.push({si:C.si,g:C.gs?C.gs.day:-1,a:me,b:x,pa:give,pb:get,me:1});gmNews(GL(`🔁 Scambio con ${gmCity(x)}: dai ${give}, ricevi ${get}`,`🔁 Trade with ${gmCity(x)}: you give ${give}, you get ${get}`));
  if(C.gm.rot){if(qa&&qb)C.gm.rot=C.gm.rot.map(n=>n===qa.n?qb.n:n);else if(qa)C.gm.rot=C.gm.rot.filter(n=>n!==qa.n)}
  ui.gmsg=GL('Scambio fatto!','Trade done!');ui.gtr=null;save();render();window.scrollTo(0,0)};
 window.gtrTeam=function(x){const o=ui.gtr||{};ui.gtr={x,a:o.a||null,b:null,side:o.a||(o.pa||[]).length?'b':'a',pa:o.pa||[],pb:[],pp:o.pp||{}};ui.gmsg=null;render()};
 window.gtrPick=function(k,n){const tr=ui.gtr;tr[k]=tr[k]===n?null:n;if(k==='a'&&tr.a&&!tr.b&&!(tr.pb||[]).length)tr.side='b';ui.gmsg=null;render()};
 window.gtrSide=function(s){ui.gtr.side=s;render()};
 window.gtrClear=function(){ui.gtr={x:ui.gtr.x,a:null,b:null,side:'a',pa:[],pb:[],pp:{}};ui.gmsg=null;render()};
 const chips=(x,l,k,tr)=>l.length?`<div class="tpks">${l.map(p=>`<div class="tpk"><i class="pkb r${p.r}"><b>${String(pkYear(p.y)).slice(2)}</b><small>${p.r===1?'1°':'2°'}</small></i><span>${pkName(p)}${p.o!==x?' · '+p.o:''}${k==='b'&&p.p?' · '+pkProtTxt(p.p):''}</span>${k==='a'&&!p.p?`<select onchange="gtrProt('${p.id}',this.value)">${PK_PROT.map(v=>`<option value="${v}"${prOf(tr,p)===v?' selected':''}>${v?GL('Prot. top '+v,'Top-'+v+' prot.'):GL('Senza protezione','Unprotected')}</option>`).join('')}</select>`:k==='a'&&p.p?`<span class="tpp">${pkProtTxt(p.p)}</span>`:''}<button onclick="gtrPk('${k}','${p.id}')">✕</button></div>`).join('')}</div>`:'';
 const card=(x,q,lab,k,l,tr)=>`<div class="tcol">${q?`<div class="tdc" style="--c1:${T[x].c1}"><small>${lab}</small>${gmJer(x,q.num)}<b>${esc(gmLast(q.n).toUpperCase())}</b><span>${esc(roleTxt(q))} · ${faAge(q)} ${GL('anni','yrs')}</span><span>${money(+q.s||0)} · ${q.y}${GL('a','y')}</span>${starsH(valStars(gmVal(q)),'sm')}<em>${faO(q)}</em><button onclick="gtrPick('${k}',${nm(q.n)})" aria-label="${GL('Togli','Remove')}">✕</button></div>`
  :`<button class="tdc empty${l.length?' slim':''}${(ui.gtr.side||'a')===k?' on':''}" onclick="gtrSide('${k}')"><small>${lab}</small><i>＋</i><span>${k==='a'?GL('Un tuo giocatore e/o pick','Your player and/or picks'):GL('Un loro giocatore e/o pick','Their player and/or picks')}</span></button>`}${chips(x,l,k,tr)}</div>`;
 const delta=(v,lab)=>{const d=Math.round(v[1])-Math.round(v[0]);return`<div class="tdd"><small>${lab}</small><b>${Math.round(v[0])} → ${Math.round(v[1])}</b><em class="${d>0?'up':d<0?'dn':''}">${d>0?'+'+d:d===0?'=':d}</em></div>`};
 scGmTrade=function(){const g=C.gm,me=g.team,gs=C.gs,open=gs.stage!=='reg'||gs.day<gs.dl;try{pkInit()}catch(e){}
  const tr=ui.gtr&&ui.gtr.x&&ui.gtr.x!==me?ui.gtr:(ui.gtr={x:TIDS.find(x=>x!==me),a:null,b:null,side:'a',pa:[],pb:[],pp:{}});if(!tr.side)tr.side=tr.a?'b':'a';tr.pa=(tr.pa||[]).filter(id=>{const p=pkGet(id);return p&&p.w===me});tr.pb=(tr.pb||[]).filter(id=>{const p=pkGet(id);return p&&p.w===tr.x});tr.pp=tr.pp||{};
  const x=tr.x,qa=fq(me,tr.a),qb=fq(x,tr.b);if(tr.a&&!qa)tr.a=null;if(tr.b&&!qb)tr.b=null;const pa=tr.pa.map(pkGet),pb=tr.pb.map(pkGet);
  const dl=gs.stage==='reg'?gs.dl-gs.day:0;
  const head=`<div class="thd"><div><small>${GL('MERCATO','MARKET')}</small><h2>${GL('SCAMBI','TRADES')}</h2></div><span class="${open?'ok':'no'}">${open?(gs.stage!=='reg'?GL('Mercato aperto','Market open'):GL(`Deadline tra ${dl*2} giorni`,`Deadline in ${dl*2} days`)):GL('Deadline passata','Deadline passed')}</span></div>
   <p class="thow">${GL('Scegli la squadra, poi cosa dai e cosa ricevi: un giocatore, delle pick del draft o tutti e due. Alle pick che cedi puoi mettere una protezione. Il riquadro ti dice subito se lo scambio passa.','Pick the team, then what you give and get: a player, draft picks or both. Picks you give can be protected. The box tells you right away if the deal works.')}</p>`;
  const teams=`<div class="tstep"><b>1</b>${GL('Con chi scambi','Who you trade with')}</div><div class="tteams">${TIDS.filter(t=>t!==me).map(t=>`<button class="${t===x?'on':''}" style="--c1:${T[t].c1}" onclick="gtrTeam('${t}')">${gmCrest(t,40)}<small>${t}</small></button>`).join('')}</div>
   <div class="tpart" style="--c1:${T[x].c1}">${gmCrest(x,34)}<span><b>${esc(T[x].name)}</b><small>Team OVR ${gmOvr(x)} · ${gs.rec[x].w}-${gs.rec[x].l} · ${money(payroll(x))} · ${pkOwned(x).filter(p=>p.r===1).length} ${GL('prime scelte','firsts')}</small></span></div>`;
  const hasA=!!(qa||pa.length),hasB=!!(qb||pb.length);let verdict='',cta='';
  if(hasA&&hasB){const cOK=capS(me,qa,x,qb),rOK=rosterOK(me,x,qa,qb),va=valsA(tr,qa),vb=valsB(qb,tr.pb),aOK=accV(va,vb),gap=V(vb)-.4-V(va),ok=cOK&&rOK&&aOK&&open,s=(qa||qb)?sim(me,x,qa,qb):null;
   verdict=`<div class="tchk"><div class="${cOK?'y':'n'}"><i>${cOK?'✓':'✕'}</i><span><b>Salary cap</b><small>${GL('Dai','Out')} ${money(qa?+qa.s||0:0)} · ${GL('ricevi','in')} ${money(qb?+qb.s||0:0)}${cOK?'':' — '+GL('stipendi troppo diversi per le regole del cap','salaries too far apart for the cap rules')}</small></span></div>
    ${rOK?'':`<div class="n"><i>✕</i><span><b>Roster</b><small>${GL('Una delle due squadre ha già 15 contratti','One team already has 15 contracts')}</small></span></div>`}
    <div class="${aOK?'y':'n'}"><i>${aOK?'✓':'✕'}</i><span><b>${GL(`Il GM di ${gmCity(x)}`,`${gmCity(x)}'s GM`)}</b><small>${aOK?GL('Accetterebbe','Would accept'):gap>6?GL('Rifiuta: vuole molto di più','Says no: wants much more'):GL('Rifiuta per poco: aggiungi una pick o togli una protezione','Close: add a pick or drop a protection')}</small></span></div>
    <div class="${open?'y':'n'}"><i>${open?'✓':'✕'}</i><span><b>Deadline</b><small>${open?GL('Si può ancora scambiare','Trading is still open'):GL('Riapre in estate','Reopens in the summer')}</small></span></div></div>
    ${s?`<div class="tdds">${delta(s.me,gmCity(me))}${delta(s.x,gmCity(x))}</div>`:''}`;
   {const dm=s?s.me[1]-s.me[0]:0,dx=s?s.x[1]-s.x[0]:0,mine=3+(V(vb)-V(va))/3+dm*.5,their=3+(V(va)-V(vb))/3+dx*.5,lab=v=>v>=4.5?GL('Colpo!','Steal!'):v>=3.5?GL('Buon affare','Good deal'):v>=2.5?GL('Equo','Fair'):v>=1.5?GL('Ci perdi','You lose out'):GL('Pessimo','Bad');
    verdict=`<div class="trate"><div><small>${GL('PER TE','FOR YOU')}</small>${starsH(mine)}<b>${lab(mine)}</b></div><div><small>${GL('PER','FOR')} ${esc(gmCity(x).toUpperCase())}</small>${starsH(their)}<b>${lab(their)}</b></div></div>`+verdict}
   cta=`<button class="gcta${ok?'':' off'}" ${ok?`onclick="gmTrade2()"`:'disabled'}>${ok?GL('PROPONI SCAMBIO','PROPOSE TRADE')+' ⇄':GL('SCAMBIO NON POSSIBILE','TRADE NOT POSSIBLE')}</button>`}
  else cta=`<p class="thint">${!hasA?GL('Ora tocca un tuo giocatore o una tua pick qui sotto.','Now tap one of your players or picks below.'):GL(`Ora tocca un giocatore o una pick di ${gmCity(x)}. Quelli col segno verde accetterebbero.`,`Now tap a ${gmCity(x)} player or pick. Green-marked ones would say yes.`)}</p>`;
  const deal=`<div class="tstep"><b>2</b>${GL('Lo scambio','The deal')}${hasA||hasB?`<button onclick="gtrClear()">${GL('Azzera','Clear')}</button>`:''}</div>
   <div class="tdeal">${card(me,qa,GL('DAI','YOU GIVE'),'a',pa,tr)}<i class="tsw">⇄</i>${card(x,qb,GL('RICEVI','YOU GET'),'b',pb,tr)}</div>${verdict}${cta}`;
  const side=tr.side,lx=side==='a'?me:x,sel=side==='a'?tr.a:tr.b,va=valsA(tr,qa);
  const mk=(okk)=>`<i class="tmk ${okk?'y':'n'}">${okk?'✓':'✕'}</i>`;
  const list=faAllQ(lx).filter(q=>!q.tw).sort((a,b)=>faO(b)-faO(a)).map(q=>{let mark='';
   if(side==='b'&&va.length){const okk=accV(va,valsB(q,tr.pb))&&capS(me,qa,x,q)&&rosterOK(me,x,qa,q);mark=mk(okk)}
   return`<button class="trow${sel===q.n?' sel':''}${q.inj>0?' inj':''}" onclick="gtrPick('${side}',${nm(q.n)})">${gmJer(lx,q.num)}<span><b>${esc(gmLast(q.n).toUpperCase())}</b><small>${esc(roleTxt(q))} · ${faAge(q)} ${GL('anni','yrs')} · ${money(+q.s||0)} · ${q.y}${GL('a','y')}${q.inj>0?' · '+GL('infortunato','injured'):''}</small></span>${mark}${starsH(valStars(gmVal(q)),'sm')}<em>${faO(q)}</em></button>`}).join('');
  const plist=pkOwned(lx).map(p=>{const on=(side==='a'?tr.pa:tr.pb).includes(p.id);let mark='';
   if(side==='b'&&va.length&&!on)mark=mk(accV(va,valsB(qb,tr.pb.concat([p.id])))&&capS(me,qa,x,qb));
   return pkRow(p,lx,{sel:on,on:`gtrPk('${side}','${p.id}')`,mark,tail:starsH(valStars(pkVal(p,side==='a'?prOf(tr,p):p.p)),'sm')})}).join('');
  const tabs=`<div class="tstep"><b>3</b>${GL('Scegli giocatori e pick','Pick players and picks')}</div><div class="ttabs"><button class="${side==='a'?'on':''}" style="--c1:${T[me].c1}" onclick="gtrSide('a')">${GL('COSA DAI','YOU GIVE')}<small>${esc(gmCity(me))}${hasA?' · ✓':''}</small></button><button class="${side==='b'?'on':''}" style="--c1:${T[x].c1}" onclick="gtrSide('b')">${GL('COSA RICEVI','YOU GET')}<small>${esc(gmCity(x))}${hasB?' · ✓':''}</small></button></div>
   ${side==='b'&&va.length?`<p class="tleg"><i class="tmk y">✓</i> ${GL('accetterebbe','would accept')} <i class="tmk n">✕</i> ${GL('rifiuterebbe o non valido','no, or not valid')}</p>`:''}
   <div class="tsec">${GL('GIOCATORI','PLAYERS')}</div><div class="tlist">${list}</div>
   <div class="tsec">${GL('PICK DEL DRAFT','DRAFT PICKS')}<small>${GL('proiezione = posizione prevista oggi','proj. = expected slot today')}</small></div><div class="tlist">${plist||`<p class="thow">${GL('Nessuna pick disponibile.','No picks available.')}</p>`}</div>`;
  return head+teams+deal+tabs};
})();
