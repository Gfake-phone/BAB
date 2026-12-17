/* Trade block: put one or more of your players (and picks) on the market and the league answers with offers.
   How many offers arrive, and how good they are, depends on your GM's TRADE skill (C.gm.tr, grade 2-11):
   rolled when you take the job, it grows when you get deals done. */
/* remaining contract, written out: "contratto 3 anni (fino al 2029)" / "in scadenza" */
window.ctrTxt=q=>{const y=+q.y||0;if(y<=0)return GL('in scadenza','expiring');const end=2027+(C?C.si:0)+y-1;return GL(`📄 ${y} ${y===1?'anno':'anni'} → ${end}`,`📄 ${y} yr${y>1?'s':''} → ${end}`)};
(function(){if(typeof scGmTrade!=='function')return;
 const TRN=()=>C.gm.tr||0;
 window.gmTrRoll=function(){if(C.gm.tr)return;ui.gtroll=1;render();let k=0;const it=setInterval(()=>{ui.gtrv=ri(2,11);k++;render();if(k>=14){clearInterval(it);
   let v=3+ri(0,5)+(R()<.18?2:0)+(R()<.08?1:0);C.gm.tr=clamp(v,2,11);ui.gtroll=0;ui.gtrv=null;
   gmNews(GL(`🤝 Abilità scambi del tuo GM: ${GR[C.gm.tr]}`,`🤝 Your GM's trade skill: ${GR[C.gm.tr]}`));save();render()}},70)};
 const nOff=v=>clamp(1+Math.floor(v/2),1,6);
 const trCard=()=>{const v=TRN(),rolling=ui.gtroll,sh=rolling?ui.gtrv||6:v;
  return`<div class="trk${v?'':' new'}"><div class="trk-g"><small>${GL('ABILITÀ SCAMBI','TRADE SKILL')}</small><em class="g ${sh?gcls(sh):''}">${sh?GR[sh]:'?'}</em></div>
   <div class="trk-t">${v?`<b>${GL(`Fino a ${nOff(v)} offerte`,`Up to ${nOff(v)} offers`)}</b><small>${GL('Più è alta, più squadre chiamano e più alzano il prezzo. Cresce quando chiudi scambi.','The higher it is, the more teams call and the more they pay. It grows when you close deals.')}</small><span class="trk-bar"><i style="width:${(v-1)/10*100}%"></i></span>`
    :`<b>${GL('Il tuo GM non ha ancora un\'abilità scambi','Your GM has no trade skill yet')}</b><small>${GL('Tirala una volta: decide quante offerte ricevi e quanto sono buone.','Roll it once: it sets how many offers you get and how good they are.')}</small><button class="trk-roll" onclick="gmTrRoll()" ${rolling?'disabled':''}>${rolling?GL('...','...'):'🎲 '+GL('TIRA','ROLL')}</button>`}</div></div>`};
 window.gmTrCard=trCard;

 /* ---- shared trade engine for packages ---- */
 const V=vs=>vs.slice().sort((a,b)=>b-a).reduce((s,v,i)=>s+(i?[0,.5,.3,.2,.15,.1][i]*Math.max(0,v-62):v),0);
 const fq=(x,n)=>faAllQ(x).find(q=>q.n===n);
 const sumS=l=>l.reduce((s,q)=>s+(+q.s||0),0);
 const minOK=(t,inn)=>inn<=SCAP('min')+.6&&payroll(t)+inn<=SCAP('ap2');
 function capPk(me,out,x,inn){if(!C.gm.rules.cap)return true;const so=sumS(out),si=sumS(inn);if(!out.length&&!inn.length)return true;
  if(capTradeOK(me,{s:so},x,{s:si}))return true;return(!inn.length||minOK(me,si))&&(!out.length||minOK(x,so))}
 const rosterPk=(me,out,x,inn)=>faStd(me)-out.length+inn.length<=15&&faStd(x)-inn.length+out.length<=15;
 function execPk(me,x,outP,outK,inP,inK){const A=T[me][sp()],B=T[x][sp()],mv=(q,F,G)=>{const p=q.g||q.ps[0];F[p].splice(F[p].indexOf(q),1);G[p].push(q);q.g=p};
  outP.forEach(q=>mv(q,A,B));inP.forEach(q=>mv(q,B,A));outK.forEach(p=>p.w=x);inK.forEach(p=>p.w=me);
  const d=(P,K,o)=>P.map(q=>q.n).concat(K.map(p=>pkName(p)+(p.o!==o?' ('+p.o+')':'')+(p.p?' '+pkProtTxt(p.p):''))).join(' + ');
  const give=d(outP,outK,me),get=d(inP,inK,x);C.tlog=C.tlog||[];C.tlog.push({si:C.si,g:C.gs?C.gs.day:-1,a:me,b:x,pa:give,pb:get,me:1});
  gmNews(GL(`🔁 Scambio con ${gmCity(x)}: dai ${give}, ricevi ${get}`,`🔁 Trade with ${gmCity(x)}: you give ${give}, you get ${get}`));
  if(C.gm.rot)C.gm.rot=C.gm.rot.filter(n=>!outP.some(q=>q.n===n));C.gm.trN=(C.gm.trN||0)+1}

 /* ---- offers ---- */
 function makeOffers(){const me=C.gm.team,bl=ui.gblk,outP=bl.p.map(n=>fq(me,n)).filter(Boolean),outK=bl.k.map(pkGet).filter(p=>p&&p.w===me);
  const vOut=V(outP.map(gmVal).concat(outK.map(p=>pkVal(p)))),tr=TRN(),n=nOff(tr);
  const lo=vOut-5+tr*.25,hi=vOut-2.6+tr*.55;const res=[];const teams=shuffle(TIDS.filter(x=>x!==me));
  /* teams that need the roles you are shopping call first */
  const need=x=>outP.reduce((s,q)=>s+(rolesOf(q).some(r=>faAllQ(x).filter(z=>!z.tw&&rolesOf(z).includes(r)).length<3)?1:0),0);
  teams.sort((a,b)=>need(b)-need(a)+(R()-.5)*1.5);
  for(const x of teams){if(res.length>=n)break;
   const ps=faAllQ(x).filter(q=>!q.tw&&!(q.inj>0)).sort((a,b)=>gmVal(b)-gmVal(a)),ks=pkOwned(x).filter(p=>p.y>C.si||C.gs.stage==='reg').slice(0,6);
   let best=null;const tryPk=(P,K)=>{const v=V(P.map(gmVal).concat(K.map(p=>pkVal(p))));if(v>hi||v<lo)return;if(!capPk(me,outP,x,P)||!rosterPk(me,outP,x,P))return;
    const sc=v+(R()*1.2);if(!best||sc>best.sc)best={x,P,K,v,sc}};
   for(let i=0;i<ps.length;i++){const a=ps[i];tryPk([a],[]);ks.forEach(k=>tryPk([a],[k]));for(let j=i+1;j<Math.min(ps.length,i+7);j++)tryPk([a,ps[j]],[])}
   ks.forEach((k,i)=>{tryPk([],[k]);ks.slice(i+1,i+3).forEach(k2=>tryPk([],[k,k2]))});
   if(best)res.push({x:best.x,p:best.P.map(q=>q.n),k:best.K.map(p=>p.id),v:best.v})}
  return{vOut,list:res}}
 window.gblkTog=function(k,id){const b=ui.gblk=ui.gblk||{p:[],k:[]},l=b[k],i=l.indexOf(id);if(i>=0)l.splice(i,1);else l.push(id);ui.goff=null;render()};
 window.gblkAsk=function(){const b=ui.gblk;if(!b||!(b.p.length||b.k.length))return;if(!TRN()){ui.gmsg=GL('Prima tira l\'abilità scambi del tuo GM.','Roll your GM\'s trade skill first.');render();return}
  const key=C.si+':'+C.gs.day+':'+b.p.slice().sort().join(',')+'|'+b.k.slice().sort().join(',');C.gm.offK=C.gm.offK||{};
  if(C.gm.offK.key!==key){C.gm.offK={key,res:makeOffers()};save()}ui.goff=C.gm.offK.res;render()};
 window.gblkAccept=function(i){const me=C.gm.team,o=ui.goff&&ui.goff.list[i];if(!o)return;const b=ui.gblk,outP=b.p.map(n=>fq(me,n)).filter(Boolean),outK=b.k.map(pkGet).filter(Boolean),inP=o.p.map(n=>fq(o.x,n)).filter(Boolean),inK=o.k.map(pkGet).filter(Boolean);
  if(outP.length!==b.p.length||inP.length!==o.p.length){ui.gmsg=GL('Offerta non più valida.','Offer no longer valid.');ui.goff=null;render();return}
  execPk(me,o.x,outP,outK,inP,inK);C.gm.offK=null;ui.goff=null;ui.gblk={p:[],k:[]};
  if(C.gm.tr<11&&C.gm.trN%3===0){C.gm.tr++;gmNews(GL(`🤝 Abilità scambi salita a ${GR[C.gm.tr]}`,`🤝 Trade skill up to ${GR[C.gm.tr]}`))}
  ui.gmsg=GL('Scambio fatto!','Trade done!');save();render();window.scrollTo(0,0)};
 window.gblkNo=function(i){ui.goff.list.splice(i,1);render()};
 /* ---- edit an offer: change what you give and what you get, see live if they would still say yes ---- */
 const okTheir=(myV,thV)=>thV<=myV-2.6+TRN()*.55;
 window.gedOpen=function(i){const o=ui.goff&&ui.goff.list[i],b=ui.gblk;if(!o)return;ui.gedit={i,x:o.x,p:o.p.slice(),k:o.k.slice(),mp:b.p.slice(),mk:b.k.slice(),side:'b'};render();window.scrollTo(0,0)};
 window.gedTog=function(k,id){const e=ui.gedit,l=e[k],j=l.indexOf(id);if(j>=0)l.splice(j,1);else l.push(id);render()};
 window.gedSide=function(s){ui.gedit.side=s;render()};
 window.gedClose=function(){ui.gedit=null;render()};
 window.gedSend=function(){const e=ui.gedit,me=C.gm.team,v=gedEval();if(!v.ok){ui.gmsg=v.why;render();return}
  execPk(me,e.x,v.outP,v.outK,v.inP,v.inK);C.gm.offK=null;ui.goff=null;ui.gedit=null;ui.gblk={p:[],k:[]};
  if(C.gm.tr<11&&C.gm.trN%3===0){C.gm.tr++;gmNews(GL(`🤝 Abilità scambi salita a ${GR[C.gm.tr]}`,`🤝 Trade skill up to ${GR[C.gm.tr]}`))}
  ui.gmsg=GL('Controfferta accettata: scambio fatto!','Counter-offer accepted: trade done!');save();render();window.scrollTo(0,0)};
 function gedEval(){const e=ui.gedit,me=C.gm.team,x=e.x,outP=e.mp.map(n=>fq(me,n)).filter(Boolean),outK=e.mk.map(pkGet).filter(p=>p&&p.w===me),inP=e.p.map(n=>fq(x,n)).filter(Boolean),inK=e.k.map(pkGet).filter(p=>p&&p.w===x);
  const myV=V(outP.map(gmVal).concat(outK.map(p=>pkVal(p)))),thV=V(inP.map(gmVal).concat(inK.map(p=>pkVal(p))));
  const has=(outP.length||outK.length)&&(inP.length||inK.length),cap=capPk(me,outP,x,inP),ros=rosterPk(me,outP,x,inP),acc=okTheir(myV,thV);
  return{outP,outK,inP,inK,myV,thV,has,cap,ros,acc,ok:has&&cap&&ros&&acc,why:!has?GL('Serve almeno un pezzo per parte.','Each side needs at least one piece.'):!cap?GL('Stipendi fuori dalle regole del cap.','Salaries break the cap rules.'):!ros?GL('Una squadra supererebbe 15 contratti.','A team would go over 15 contracts.'):GL(`${gmCity(x)} rifiuta: chiedi meno o offri di più.`,`${gmCity(x)} say no: ask for less or offer more.`)}}
 function scEdit(){const e=ui.gedit,me=C.gm.team,x=e.x,t=T[x],v=gedEval(),mine=3+(v.thV-v.myV)/3;
  const pRow=(tm,q,k,on)=>`<button class="trow chk${on?' sel':''}" onclick="gedTog('${k}',${JSON.stringify(q.n).replace(/"/g,'&quot;')})"><i class="tck">${on?'✓':''}</i>${gmJer(tm,q.num)}<span><b>${esc(gmLast(q.n).toUpperCase())} ${typeof persTag==='function'?persTag(q):''}</b><small>${esc(roleTxt(q))} · ${faAge(q)} ${GL('anni','yrs')} · ${money(+q.s||0)} · ${ctrTxt(q)}</small></span><em>${faO(q)}</em></button>`;
  const kRow=(tm,p,k,on)=>pkRow(p,tm,{sel:on,on:`gedTog('${k}','${p.id}')`,mark:`<i class="tck">${on?'✓':''}</i>`});
  const side=e.side,lx=side==='a'?me:x,pk=side==='a'?'mp':'p',kk=side==='a'?'mk':'k',sp_=side==='a'?e.mp:e.p,sk_=side==='a'?e.mk:e.k;
  const chips=(tm,P,K)=>P.map(q=>`<span class="gedc">${esc(gmLast(q.n))} <b>${faO(q)}</b></span>`).concat(K.map(p=>`<span class="gedc">${pkName(p)}${p.o!==tm?' ('+p.o+')':''}</span>`)).join('')||`<span class="gedc empty">${GL('niente','nothing')}</span>`;
  return`<div class="ofc ged thsc-on" style="--c1:${t.c1};--c2:${t.c2}">${typeof thScene==='function'?thScene(x,'slot'):''}<i class="thscrim"></i>
   <div class="ofh">${gmCrest(x,40)}<span><b>${GL('MODIFICA OFFERTA','EDIT OFFER')}</b><small>${esc(t.name)}</small></span>${starsH(mine)}</div>
   <div class="gedrow"><small>${GL('DAI','YOU GIVE')}</small><div>${chips(me,v.outP,v.outK)}</div></div>
   <div class="gedrow"><small>${GL('RICEVI','YOU GET')}</small><div>${chips(x,v.inP,v.inK)}</div></div>
   <div class="gedv ${v.ok?'y':'n'}"><i>${v.ok?'✓':'✕'}</i><span>${v.ok?GL(`${gmCity(x)} accetterebbe questa versione`,`${gmCity(x)} would accept this version`):esc(v.why)}</span></div>
   <div class="ofb"><button class="ofno" onclick="gedClose()">${GL('Annulla','Cancel')}</button><button class="ofok${v.ok?'':' off'}" ${v.ok?'onclick="gedSend()"':'disabled'}>${GL('PROPONI','PROPOSE')} ⇄</button></div></div>
   <div class="ttabs"><button class="${side==='a'?'on':''}" style="--c1:${T[me].c1}" onclick="gedSide('a')">${GL('COSA DAI','YOU GIVE')}<small>${esc(gmCity(me))}</small></button><button class="${side==='b'?'on':''}" style="--c1:${t.c1}" onclick="gedSide('b')">${GL('COSA RICEVI','YOU GET')}<small>${esc(gmCity(x))}</small></button></div>
   <div class="tsec">${GL('GIOCATORI','PLAYERS')}</div><div class="tlist">${faAllQ(lx).filter(q=>!q.tw).sort((a,b)=>faO(b)-faO(a)).map(q=>pRow(lx,q,pk,sp_.includes(q.n))).join('')}</div>
   <div class="tsec">${GL('PICK DEL DRAFT','DRAFT PICKS')}</div><div class="tlist">${pkOwned(lx).map(p=>kRow(lx,p,kk,sk_.includes(p.id))).join('')}</div>`}
 window.gtrMode=function(m){ui.gedit=null;ui.gtm=m;ui.gmsg=null;render();window.scrollTo(0,0)};

 function scBlock(){if(ui.gedit)return`<div class="thd"><div><small>${GL('MERCATO','MARKET')}</small><h2>${GL('CONTROFFERTA','COUNTER-OFFER')}</h2></div></div>`+scEdit();const me=C.gm.team,gs=C.gs,open=gs.stage!=='reg'||gs.day<gs.dl,b=ui.gblk=ui.gblk||{p:[],k:[]};
  b.p=b.p.filter(n=>fq(me,n));b.k=b.k.filter(id=>{const p=pkGet(id);return p&&p.w===me});
  const rows=faAllQ(me).filter(q=>!q.tw).sort((a,b)=>faO(b)-faO(a)).map(q=>{const on=b.p.includes(q.n);return`<button class="trow chk${on?' sel':''}" onclick="gblkTog('p',${JSON.stringify(q.n).replace(/"/g,'&quot;')})"><i class="tck">${on?'✓':''}</i>${gmJer(me,q.num)}<span><b>${esc(gmLast(q.n).toUpperCase())} ${typeof persTag==='function'?persTag(q):''}</b><small>${esc(roleTxt(q))} · ${faAge(q)} ${GL('anni','yrs')} · ${money(+q.s||0)} · ${ctrTxt(q)}</small></span>${starsH(1+(gmVal(q)-62)/30*4,'sm')}<em>${faO(q)}</em></button>`}).join('');
  const pks=pkOwned(me).map(p=>pkRow(p,me,{sel:b.k.includes(p.id),on:`gblkTog('k','${p.id}')`,mark:`<i class="tck">${b.k.includes(p.id)?'✓':''}</i>`})).join('');
  const nSel=b.p.length+b.k.length,o=ui.goff;
  let offers='';
  if(o){offers=`<div class="tstep"><b>3</b>${GL('Le offerte','The offers')}<small class="tcnt">${o.list.length}</small></div>`+(o.list.length?o.list.map((f,i)=>{const P=f.p.map(n=>fq(f.x,n)).filter(Boolean),K=f.k.map(pkGet).filter(Boolean),t=T[f.x];
    const mine=3+(f.v-o.vOut)/3;return`<div class="ofc thsc-on" style="--c1:${t.c1};--c2:${t.c2}">${typeof thScene==='function'?thScene(f.x,'slot'):''}<i class="thscrim"></i>
     <div class="ofh">${gmCrest(f.x,40)}<span><b>${esc(t.name)}</b><small>${GL('offre','offers')}</small></span>${starsH(mine)}</div>
     <div class="ofa">${P.map(q=>`<div class="ofp">${gmJer(f.x,q.num)}<span><b>${esc(gmLast(q.n).toUpperCase())} ${typeof persTag==='function'?persTag(q):''}</b><small>${esc(roleTxt(q))} · ${faAge(q)} ${GL('anni','yrs')} · ${money(+q.s||0)} · ${ctrTxt(q)}</small></span><em>${faO(q)}</em></div>`).join('')}${K.map(p=>`<div class="ofp"><i class="pkb r${p.r}"><b>${String(pkYear(p.y)).slice(2)}</b><small>${p.r===1?'1°':'2°'}</small></i><span><b>${pkName(p)}</b><small>${p.o!==f.x?'via '+p.o+' · ':''}${p.p?pkProtTxt(p.p)+' · ':''}${GL('proiezione','proj.')} #${pkProjN(p)}</small></span></div>`).join('')}</div>
     <div class="ofb three"><button class="ofno" onclick="gblkNo(${i})">${GL('Rifiuta','Decline')}</button><button class="ofed" onclick="gedOpen(${i})">✏️ ${GL('Modifica','Edit')}</button><button class="ofok" onclick="gblkAccept(${i})">${GL('ACCETTA','ACCEPT')} ⇄</button></div></div>`}).join('')
    :`<p class="thint">${GL('Nessuna squadra ha fatto un\'offerta per questo pacchetto. Prova con altri giocatori o aggiungi una pick.','No team made an offer for this package. Try other players or add a pick.')}</p>`)}
  return`<div class="thd"><div><small>${GL('MERCATO','MARKET')}</small><h2>${GL('OFFERTE','OFFERS')}</h2></div><span class="${open?'ok':'no'}">${open?GL('Mercato aperto','Market open'):GL('Deadline passata','Deadline passed')}</span></div>
   ${trCard()}
   <div class="tstep"><b>1</b>${GL('Chi metti sul mercato','Who you put on the block')}${nSel?`<button onclick="ui.gblk={p:[],k:[]};ui.goff=null;render()">${GL('Azzera','Clear')}</button>`:''}</div>
   <p class="thow">${GL('Seleziona uno o più giocatori (e se vuoi delle pick). Le squadre interessate ti mandano un\'offerta ciascuna.','Select one or more players (and picks if you like). Interested teams each send you an offer.')}</p>
   <div class="tsec">${GL('GIOCATORI','PLAYERS')}</div><div class="tlist">${rows}</div><div class="tsec">${GL('PICK DEL DRAFT','DRAFT PICKS')}</div><div class="tlist">${pks}</div>
   <div class="tstep"><b>2</b>${GL('Chiedi le offerte','Ask for offers')}</div>
   <button class="gcta${nSel&&open&&TRN()?'':' off'}" ${nSel&&open&&TRN()?'onclick="gblkAsk()"':'disabled'}>${!open?GL('MERCATO CHIUSO','MARKET CLOSED'):!nSel?GL('SELEZIONA ALMENO UNO','SELECT AT LEAST ONE'):!TRN()?GL('TIRA PRIMA L\'ABILITÀ','ROLL THE SKILL FIRST'):GL(`CHIEDI OFFERTE (${nSel})`,`ASK FOR OFFERS (${nSel})`)}</button>
   <p class="thow">${GL('Le offerte per lo stesso pacchetto restano uguali fino alla prossima partita.','Offers for the same package stay the same until the next game.')}</p>${offers}`}
 const _t=scGmTrade;scGmTrade=function(){const m=ui.gtm||'block';
  const seg=`<div class="tmode"><button class="${m==='block'?'on':''}" onclick="gtrMode('block')">📣 ${GL('RICEVI OFFERTE','GET OFFERS')}</button><button class="${m==='direct'?'on':''}" onclick="gtrMode('direct')">⇄ ${GL('PROPOSTA DIRETTA','DIRECT OFFER')}</button></div>`;
  return seg+(m==='block'?scBlock():_t.apply(this,arguments))};

 /* setup: roll the trade skill on the hire step; seasons with trades can raise it */
 if(typeof scGmSetup==='function'){const _s=scGmSetup;scGmSetup=function(){let h=_s.apply(this,arguments);if(C.gm.step===4)h=h.replace('<div class="gfoot">',`<div class="gbody trk-wrap"><div class="ghd">${GL('IL TUO GM','YOUR GM')}</div>${trCard()}</div><div class="gfoot">`);return h}}
 if(typeof gmTipOff==='function'){const _ti=gmTipOff;gmTipOff=function(){if(!C.gm.tr)C.gm.tr=clamp(3+ri(0,5),2,11);return _ti.apply(this,arguments)}}
 if(typeof gmOffseason==='function'){const _o=gmOffseason;gmOffseason=function(){const r=_o.apply(this,arguments);try{if(C.gm.tr&&C.gm.tr<11&&(C.tlog||[]).some(e=>e.me&&e.si===C.si-1)&&R()<.5){C.gm.tr++;gmNews(GL(`🤝 Abilità scambi salita a ${GR[C.gm.tr]}`,`🤝 Trade skill up to ${GR[C.gm.tr]}`));save()}}catch(e){}return r}}
 /* team tab: the GM's trade skill next to the staff */
 if(typeof gmTabTeam==='function'){const _tt=gmTabTeam;gmTabTeam=function(){const h=_tt.apply(this,arguments);return h.replace(`<div class="ghd">${GL('STAFF TECNICO','COACHING STAFF')}</div>`,`<div class="ghd">${GL('IL TUO GM','YOUR GM')}</div>${trCard()}<div class="ghd">${GL('STAFF TECNICO','COACHING STAFF')}</div>`)}}
})();
