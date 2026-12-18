/* GM contracts, 2K style:
   - extensions during the season for players in their last year (up to 3 tries, the player answers right away)
   - a 7-day free agency after the season: offers with salary and years, players weigh money, years, role,
     how good your team is and loyalty (Bird rights for your own players); AI teams sign players every day. */
(function(){if(typeof gmOffseason!=='function')return;
 const L=(a,b)=>GL(a,b),U=s=>String(s),DAYS=7;
 const g_=()=>C.gm,me=()=>C.gm.team,faOnR=()=>C.mode==='gm'&&C.gm&&C.gm.rules&&C.gm.rules.fa!==0;
 const FA=()=>{const f=C.gm&&C.gm.fa;return f&&f.si===C.si&&!f.done?f:null};
 const MAXS=()=>Math.round(SCAP('cap')*.35*100)/100;
 const rankOf=x=>{const s=TIDS.slice().sort((a,b)=>gmOvr(b)-gmOvr(a));return s.indexOf(x)+1};
 const wantY=q=>{const a=faAge(q);return a<=26?4:a<=30?3:a<=33?2:1};
 /* how much the player wants to play for you, 5–95 */
 function interest(q,ext){const x=me(),a=faAge(q),per=typeof persOf==='function'?persOf(q):'calm';let v=50;
  const rk=rankOf(x),cont=(16-rk)*2*(a>=30?1.4:1);v+=cont;
  const tm=faAllQ(x).filter(z=>!z.tw&&z!==q).map(faO).sort((u,w)=>w-u),o=faO(q),pos=tm.filter(z=>z>o).length;
  v+=pos<5?15:pos<8?5:-10*(a<=27?1.3:1);
  if(q.bird===x||ext)v+=15;if(per==='leader'||per==='mentor')v+=(q.bird===x||ext)?6:0;if(per==='ego')v-=5;
  if(ext&&q.extT!=null)v-=(3-q.extT)*6;
  return clamp(Math.round(v),5,95)}
 function askOf(q,ext){return ext?Math.round(faDeal(faO(q)).s*100)/100:faAsk(q)}
 /* chance he says yes to s ($M) for y years */
 function pAcc(q,s,y,ext){const ask=askOf(q,ext),per=typeof persOf==='function'?persOf(q):'calm',ir=interest(q,ext);
  const sc=s/Math.max(.01,ask)+(ir-50)/(per==='ego'?400:200)-Math.abs(y-wantY(q))*.04;
  return sc>=1.05?.95:sc>=1?.8:sc>=.95?.55:sc>=.9?.3:sc>=.85?.12:.03}
 const pTxt=p=>p>=.8?[L('Accetterà','He will accept'),'ok']:p>=.5?[L('Probabile','Likely'),'ok2']:p>=.25?[L('Possibile','Possible'),'mid']:p>=.1?[L('Difficile','Unlikely'),'lo']:[L('Lo offenderà','Insulting'),'no'];
 function capFor(q){const x=me();if(!C.gm.rules.cap)return MAXS();if(q.bird===x)return MAXS();const r=faRoom(x,C.gm.mle);return Math.round(Math.min(MAXS(),r)*100)/100}

 /* ---------- negotiation sheet (extension or free agency) ---------- */
 let NG=null;
 window.ngOpen=function(n,ext){const q=ext?faAllQ(me()).find(z=>z.n===n):(C.lfa||[]).find(z=>z.n===n);if(!q)return;
  const ask=askOf(q,ext);NG={n,ext:!!ext,s:Math.min(ext?MAXS():capFor(q),ask)||SCAP('min'),y:wantY(q),msg:null};ngDraw()};
 window.ngS=d=>{if(!NG)return;const q=ngQ(),mx=NG.ext?MAXS():capFor(q);NG.s=Math.round(clamp(NG.s+d,SCAP('min'),mx)*100)/100;ngDraw()};
 window.ngY=y=>{if(!NG)return;NG.y=y;ngDraw()};
 const ngQ=()=>NG.ext?faAllQ(me()).find(z=>z.n===NG.n):(C.lfa||[]).find(z=>z.n===NG.n);
 window.ngClose=()=>{NG=null;document.querySelectorAll('.ngs').forEach(e=>{e.classList.remove('on');setTimeout(()=>e.remove(),220)})};
 function ngDraw(){const q=ngQ();if(!q){ngClose();return}let el=document.querySelector('.ngs');if(!el){el=document.createElement('div');el.className='pcs ngs';el.onclick=e=>{if(e.target===el)ngClose()};document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'))}
  const ext=NG.ext,ask=askOf(q,ext),ir=interest(q,ext),p=pAcc(q,NG.s,NG.y,ext),[pl,pc]=pTxt(p),mx=ext?MAXS():capFor(q),t=gmTier(faO(q));
  el.innerHTML=`<div class="pcsh ngb"><div class="ngh"><em class="tier" data-tier="${t[1]}">${faO(q)}</em><span><small>${ext?L('RINNOVO DI CONTRATTO','CONTRACT EXTENSION'):q.bird===me()?L('FREE AGENT · BIRD RIGHTS','FREE AGENT · BIRD RIGHTS'):'FREE AGENT'}</small><b>${esc(q.n)}</b><i>${esc(roleTxt(q))} · ${faAge(q)} ${L('anni','yrs')}${ext?` · ${L('ora','now')} ${money(+q.s||0)}`:''}</i></span></div>
   <div class="ngi"><small>${L('INTERESSE PER LA TUA SQUADRA','INTEREST IN YOUR TEAM')}</small><i><u style="width:${ir}%"></u></i><b>${ir}</b></div>
   <div class="nga">${L('Chiede','Asks')} <b>${money(ask)}</b> ${L('per','for')} <b>${wantY(q)} ${wantY(q)===1?L('anno','year'):L('anni','years')}</b>${ext&&q.extT!=null?` · ${L('tentativi rimasti','tries left')}: <b>${q.extT}</b>`:''}</div>
   <div class="ngs1"><small>${L('STIPENDIO ANNUO','SALARY PER YEAR')}</small><div><button onclick="ngS(-1)">−1</button><button onclick="ngS(-.25)">−</button><b>${money(NG.s)}</b><button onclick="ngS(.25)">+</button><button onclick="ngS(1)">+1</button></div><i>${L('massimo che puoi offrire','most you can offer')}: ${money(mx)}${!ext&&q.bird!==me()&&C.gm.rules.cap?' ('+L('spazio salariale','cap room')+')':''}</i></div>
   <div class="ngs1"><small>${L('ANNI','YEARS')}</small><div class="ngyr">${[1,2,3,4,5].map(y=>`<button class="${NG.y===y?'on':''}" onclick="ngY(${y})">${y}</button>`).join('')}</div></div>
   ${mx<ask*.85?`<div class="ngm no">${L(`Con il tuo spazio salariale arrivi al massimo a ${money(mx)}: troppo poco per lui. Libera spazio (scambi o tagli) o punta a giocatori alla portata.`,`Your cap room tops out at ${money(mx)}: not enough for him. Clear space (trades or releases) or target affordable players.`)}</div>`:''}
   <div class="ngp ${pc}"><span>${L('Risposta probabile','Likely answer')}</span><b>${pl}</b></div>
   ${NG.msg?`<div class="ngm ${NG.msg[1]}">${NG.msg[0]}</div>`:''}
   <button class="gcta" onclick="ngSend()">${ext?L('PROPONI IL RINNOVO','OFFER THE EXTENSION'):L('FAI L\'OFFERTA','MAKE THE OFFER')}</button>
   <button class="gcta ghost" onclick="ngClose()">${L('CHIUDI','CLOSE')}</button></div>`}
 window.ngSend=function(){const q=ngQ();if(!q)return;const x=me(),p=pAcc(q,NG.s,NG.y,NG.ext);
  if(NG.ext){if(q.extT==null)q.extT=3;if(q.extT<=0)return;
   if(R()<p){q.y=1+NG.y;q.sN=NG.s;delete q.extT;gmNews(L(`📝 ${q.n} rinnova con ${gmCity(x)}: ${money(NG.s)} x ${NG.y} anni`,`📝 ${q.n} extends with ${gmCity(x)}: ${money(NG.s)} x ${NG.y} yrs`));save();ngClose();if(typeof confetti==='function')confetti([T[x].c1,T[x].c2,'#fff'],50);render();return}
   q.extT--;const need=Math.round(askOf(q,1)*(1.02-(interest(q,1)-50)/200)*4)/4;
   NG.msg=q.extT>0?[L(`❌ Rifiuta. Il suo agente fa capire che servono circa ${money(need)} per ${wantY(q)} anni.`,`❌ Rejected. His agent hints at about ${money(need)} for ${wantY(q)} years.`),'no']:[L('❌ Rifiuta di nuovo: niente rinnovo, andrà in free agency (potrai ancora firmarlo con i Bird rights).','❌ Rejected again: no extension, he will hit free agency (you can still sign him with Bird rights).'),'no'];
   save();ngDraw();return}
  const f=FA();if(!f)return;if(faStd(x)+Object.keys(f.off).length>=15&&!f.off[q.n]){NG.msg=[L('Rosa piena: 15 contratti contando le offerte in sospeso.','Roster full: 15 contracts counting pending offers.'),'no'];ngDraw();return}
  if(NG.s>capFor(q)+.01){NG.msg=[L('Non hai abbastanza spazio salariale.','Not enough cap room.'),'no'];ngDraw();return}
  if(p>=.8&&R()<p){signMe(q,NG.s,NG.y);ngClose();render();return}
  if(p<.1){NG.msg=[L('❌ Offerta rifiutata subito: troppo bassa.','❌ Rejected on the spot: too low.'),'no'];f.cool=f.cool||{};f.cool[q.n]=f.day;save();ngDraw();return}
  f.off[q.n]={s:NG.s,y:NG.y,d:f.day};NG.msg=[L('🕐 Ci pensa: risponderà domani. Intanto altre squadre possono farsi avanti.','🕐 He will think about it and answer tomorrow. Other teams may move in meanwhile.'),'mid'];save();ngDraw();render()};
 function signMe(q,s,y){const x=me(),f=FA();const i=C.lfa.indexOf(q);if(i<0)return;if(C.gm.rules.cap&&q.bird!==x&&payroll(x)>=SCAP('cap')&&s>SCAP('min')+.01)C.gm.mle=1;
  C.lfa.splice(i,1);delete q.fy;delete q.bird;faAdd(x,q,{s,y,tw:0});if(typeof gmNum==='function')gmNum(q);
  if(f){delete f.off[q.n];f.log.unshift({d:f.day,t:x,n:q.n,o:faO(q),s,y,me:1})}
  C.falog=(C.falog||[]).concat([{si:C.si-1,t:x,n:q.n,o:faO(q),k:'sig',y,s}]);
  gmNews(L(`✍️ ${gmCity(x)} firma ${q.n}: ${money(s)} x ${y} anni`,`✍️ ${gmCity(x)} sign ${q.n}: ${money(s)} x ${y} yrs`));
  if(typeof confetti==='function')confetti([T[x].c1,T[x].c2,'#fff'],60);save()}

 /* ---------- free agency days ---------- */
 const mle={};
 function aiDay(f){const x0=me(),order=TIDS.filter(x=>x!==x0).sort(()=>R()-.5),n=f.day>=DAYS-1?3:1;
  order.forEach(x=>{for(let k=0;k<n;k++){if(faStd(x)>=14||R()>(f.day<=2?.55:.4))return;const room=faRoom(x,mle[x]);const q=faPick(x,null,z=>faAsk(z)*.85<=room+1e-6&&!(f.off[z.n]&&R()<pAcc(z,f.off[z.n].s,f.off[z.n].y)));if(!q)return;
   const sal=Math.round(Math.min(faAsk(q),room)*100)/100,d=faDeal(faO(q));d.s=Math.max(SCAP('min'),sal);if(d.s>SCAP('min')+.01&&payroll(x)+d.s>SCAP('cap'))mle[x]=1;
   C.lfa.splice(C.lfa.indexOf(q),1);delete q.fy;const lost=!!f.off[q.n],wasMine=q.bird===x0;delete q.bird;faAdd(x,q,d);delete f.off[q.n];
   f.log.unshift({d:f.day,t:x,n:q.n,o:faO(q),s:d.s,y:d.y,lost,mine0:wasMine});C.falog=(C.falog||[]).concat([{si:C.si-1,t:x,n:q.n,o:faO(q),k:'sig',y:d.y,s:d.s}]);
   if(lost||wasMine)gmNews(L(`💨 ${q.n} sceglie ${gmCity(x)} (${money(d.s)} x ${d.y})`,`💨 ${q.n} picks ${gmCity(x)} (${money(d.s)} x ${d.y})`))}})}
 window.faNext=function(){const f=FA();if(!f)return;
  /* your pending offers get an answer */
  Object.keys(f.off).forEach(n=>{const q=(C.lfa||[]).find(z=>z.n===n),o=f.off[n];if(!q){delete f.off[n];return}
   if(o.s>capFor(q)+.01){delete f.off[n];f.log.unshift({d:f.day,n,no:1,why:'cap'});return}
   if(faStd(me())>=15){delete f.off[n];return}
   const p=pAcc(q,o.s,o.y)+.1;if(R()<p)signMe(q,o.s,o.y);else if(R()<.5){delete f.off[n];f.log.unshift({d:f.day,n,no:1})}});
  aiDay(f);f.day++;if(f.day>DAYS)faEnd();else{save();render();window.scrollTo(0,0)}};
 window.faEnd=function(){const f=C.gm.fa;if(!f||f.done)return;const log=[];lfaFill(C.si-1,log,myTm(),true);(C.lfa||[]).forEach(q=>{delete q.bird});
  C.falog=(C.falog||[]).concat(log);const mine=log.filter(e=>e.t===me()&&e.k==='sig');
  if(mine.length)gmNews(L(`📋 Rosa completata con ${mine.length} contratti al minimo`,`📋 Roster filled with ${mine.length} minimum deals`));
  f.done=1;C.gm.rot=null;gmNews(L('🏁 Free agency chiusa: si parte!','🏁 Free agency closed: here we go!'));save();ui.gtab='season';render();window.scrollTo(0,0)};
 window.faF=k=>{ui.faf=k;render()};

 function faHTML(f){const x=me(),t=T[x],room=C.gm.rules.cap?faRoom(x,C.gm.mle):null,flt=ui.faf||'all';
  let L_=(C.lfa||[]).slice().sort((a,b)=>faO(b)-faO(a));if(flt==='mine')L_=L_.filter(q=>q.bird===x);else if(flt==='off')L_=L_.filter(q=>f.off[q.n]);else if(flt==='aff')L_=L_.filter(q=>capFor(q)>=faAsk(q)*.9);else if(flt!=='all')L_=L_.filter(q=>rolesOf(q).includes(flt));
  const mineN=(C.lfa||[]).filter(q=>q.bird===x).length;
  const rows=L_.slice(0,30).map(q=>{const ir=interest(q),o=f.off[q.n],tr=gmTier(faO(q)),nm=JSON.stringify(q.n).replace(/"/g,'&quot;');
   const aff=capFor(q)>=faAsk(q)*.9;return`<div class="far${q.bird===x?' bird':''}${o?' pend':''}${aff?'':' poor'}"><em class="tier" data-tier="${tr[1]}">${faO(q)}</em><span><b>${esc(q.n)}${q.bird===x?' <u>BIRD</u>':''}</b><small>${esc(roleTxt(q))} · ${faAge(q)} ${L('anni','yrs')}${typeof progTal==='function'?' · '+progStars(progTal(q)):''}</small><i class="fai"><s style="width:${ir}%"></s></i></span>
    <div class="fas"><small>${L('chiede','asks')}</small><b>${money(faAsk(q))}</b><small>${wantY(q)} ${L('a','y')}</small></div>
    <button class="${o?'on':''}" onclick="ngOpen(${nm})">${o?'🕐 '+money(o.s):aff?L('OFFRI','OFFER'):L('NO BUDGET','NO ROOM')}</button></div>`}).join('')||`<p class="thow">${L('Nessun giocatore.','No players.')}</p>`;
  const lg=f.log.slice(0,8).map(e=>e.no?`<div class="fal no">❌ ${esc(e.n)} ${e.why==='cap'?L('— niente più spazio salariale','— no cap room left'):L('ha rifiutato la tua offerta','turned down your offer')}</div>`:`<div class="fal${e.me?' me':''}${e.lost?' lost':''}">${gmCrest(e.t,22)}<b>${esc(e.n)}</b><span>${e.o} · ${money(e.s)} x ${e.y}</span>${e.lost?'<i>'+L('ti ha soffiato','beat you')+'</i>':''}</div>`).join('');
  return`<div class="fah" style="--c1:${t.c1};--c2:${t.c2}"><small>FREE AGENCY ${C.si+2026}</small><h2>${L('GIORNO','DAY')} ${f.day}<span>/${DAYS}</span></h2>
   <div class="fadays">${Array.from({length:DAYS},(_,i)=>`<i class="${i+1<f.day?'done':i+1===f.day?'on':''}"></i>`).join('')}</div>
   <div class="fast"><div><small>${L('SPAZIO','ROOM')}</small><b>${room==null?'∞':money(room)}</b></div><div><small>PAYROLL</small><b>${money(payroll(x))}</b></div><div><small>${L('CONTRATTI','CONTRACTS')}</small><b>${faStd(x)}/15</b></div></div></div>
   <div class="fahelp">${L('Tocca OFFRI, scegli stipendio e anni. Più alto è l\'interesse (barra), meno soldi servono. Le offerte incerte hanno risposta il giorno dopo; intanto le altre squadre firmano.','Tap OFFER, pick salary and years. The higher the interest (bar), the less money it takes. Unsure offers get an answer the next day; meanwhile other teams sign players.')}</div>
   <div class="drchips">${[['all',L('TUTTI','ALL')],['aff',L('ALLA PORTATA','AFFORDABLE')],['mine',L('I TUOI','YOURS')+(mineN?' '+mineN:'')],['off',L('OFFERTE','OFFERS')+' '+Object.keys(f.off).length]].concat(RL.map(r=>[r,r])).map(([k,l])=>`<button class="${flt===k?'on':''}" onclick="faF('${k}')">${l}</button>`).join('')}</div>
   <div class="falist">${rows}</div>
   <button class="gcta" onclick="faNext()">${f.day<DAYS?L('AVANZA AL GIORNO','GO TO DAY')+' '+(f.day+1)+' →':L('CHIUDI LA FREE AGENCY','CLOSE FREE AGENCY')+' →'}</button>
   ${f.day<DAYS?`<button class="gcta ghost" onclick="if(confirm('${L('Chiudere subito la free agency? Le altre squadre completeranno le rose.','Close free agency now? The other teams will fill their rosters.')}'))faEnd()">⏭ ${L('CHIUDI SUBITO','CLOSE NOW')}</button>`:''}
   ${lg?`<div class="ghd">${L('MOVIMENTI','MOVES')}</div><div class="falog">${lg}</div>`:''}`}

 /* ---------- extensions in the team tab ---------- */
 function extHTML(){const x=me(),gs=C.gs;if(!gs||FA())return'';const L_=faAllQ(x).filter(q=>q.y===1&&!q.tw);if(!L_.length)return'';
  return`<div class="ghd">${L('CONTRATTI IN SCADENZA','EXPIRING CONTRACTS')}<small>${L('rinnova prima della free agency','extend before free agency')}</small></div><div class="falist ext">${L_.sort((a,b)=>faO(b)-faO(a)).map(q=>{const tr=gmTier(faO(q)),nm=JSON.stringify(q.n).replace(/"/g,'&quot;'),done=q.sN!=null;
   return`<div class="far"><em class="tier" data-tier="${tr[1]}">${faO(q)}</em><span><b>${esc(q.n)}</b><small>${faAge(q)} ${L('anni','yrs')} · ${money(+q.s||0)}${q.extT!=null?' · '+L('tentativi','tries')+' '+q.extT:''}</small><i class="fai"><s style="width:${interest(q,1)}%"></s></i></span>
    ${q.extT===0?`<button disabled>${L('NO','NO')}</button>`:`<button onclick="ngOpen(${nm},1)">📝 ${L('RINNOVA','EXTEND')}</button>`}</div>`}).join('')}</div>`}
 const _tt=gmTabTeam;gmTabTeam=function(){const h=_tt.apply(this,arguments);try{if(C.mode!=='gm')return h;const e=extHTML();if(!e)return h;const i=h.indexOf('<div class="gbanner sm">');return i>=0?h.slice(0,i)+e+h.slice(i):e+h}catch(err){console.error(err);return h}};

 /* ---------- flow ---------- */
 const _off=gmOffseason;window.gmOffseason=gmOffseason=function(){const si0=C.si,r=_off.apply(this,arguments);
  try{if(faOnR()&&!C.gm.fired&&C.si===si0+1){C.gm.fa={si:C.si,day:1,off:{},log:[]};(C.lfa||[]).forEach(q=>{if(q.bird===C.gm.team)delete q.extT});save();render()}}catch(e){console.error(e)}return r};
 const _ts=gmTabSeason;gmTabSeason=function(){const f=FA(),R_=C.gm&&C.gm.recap;if(f&&!(R_&&!R_.seen))return faHTML(f);return _ts.apply(this,arguments)};
 if(typeof gmSign==='function'){const _sg=gmSign;gmSign=function(n){if(FA()){ngOpen(n);return}return _sg.apply(this,arguments)}}
 /* rules row */
 const _set=gmTabSet;gmTabSet=function(){const h=_set.apply(this,arguments),r=C.gm.rules,b=(v,l)=>`<button class="${(r.fa!==0)===!!v?'on':''}" onclick="C.gm.rules.fa=${v};save();render()">${l}</button>`;
  return h.replace('<button class="gcta ghost" onclick="gmExit()"',`<div class="grow"><b>${L('FREE AGENCY INTERATTIVA','LIVE FREE AGENCY')}</b><div class="gseg s">${b(1,'ON')}${b(0,'OFF')}</div></div><button class="gcta ghost" onclick="gmExit()"`)};
 /* player card: extend button */
 const _co=window.gmCardOpen;if(_co)window.gmCardOpen=function(q,x){_co(q,x);try{if(q&&x===me()&&q.y===1&&!q.tw&&q.extT!==0&&!FA()&&q.sN==null){const b=document.querySelector('.pcs .pcsb .gcta.ghost');if(b){const nb=document.createElement('button');nb.className='gcta';nb.textContent=L('📝 RINNOVA IL CONTRATTO','📝 EXTEND HIS CONTRACT');nb.onclick=()=>{gmCardClose();setTimeout(()=>ngOpen(q.n,1),260)};b.before(nb)}}}catch(e){}};
})();
