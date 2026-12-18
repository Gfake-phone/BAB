/* Five systems borrowed from other sports sims, wired into both modes:
   1 PERSONALITY & CHEMISTRY  every player has a character; the locker room has a chemistry score that moves team strength
   2 OWNER                    (GM) season goals and meetings; trust decides your job when "job security" is off
   3 TRAINING & SCOUTING      (GM) weekly focus (strength now vs injuries vs development) and draft scouting that changes who you pick
   4 PRESS, FAME & SOCIAL     press conferences with three kinds of answer; fame helps All-Star votes; a social feed of your season
   5 RIVALRIES                repeated and playoff meetings build a rival; rival games come with an objective and a reward */
(function(){
 const L=(a,b)=>typeof GL==='function'?GL(a,b):(P.lang==='it'?a:b);
 const hsh=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)%10000/10000};
 const isGM=()=>C&&C.mode==='gm'&&C.gm&&C.gm.team&&C.gm.stage!=='setup'&&C.gs;

 /* ================= 1 · PERSONALITY & CHEMISTRY ================= */
 /* character traits: each one has a real effect */
 const PERS={leader:['👑',L('Leader','Leader'),L('+6 chimica in rotazione (max 2)','+6 chemistry in the rotation (max 2)')],
  mentor:['🧠',L('Mentore','Mentor'),L('+2 chimica, i giovani crescono di più in estate','+2 chemistry, young players grow more in summer')],
  pro:['🎯',L('Professionista','Professional'),L('Affidabile: nessun problema di spogliatoio','Reliable: no locker-room issues')],
  clutch:['❄️',L('Clutch','Clutch'),L('Più forte ai playoff (+0,4 squadra ciascuno)','Better in the playoffs (+0.4 team each)')],
  calm:['😌',L('Tranquillo','Easygoing'),L('Accetta qualsiasi ruolo','Accepts any role')],
  ego:['💰',L('Egocentrico','Diva'),L('In panchina perde chimica e chiede la cessione','On the bench he costs chemistry and asks out')],
  hot:['🔥',L('Testa calda','Hothead'),L('−3 chimica, ma si carica nelle serie vincenti','−3 chemistry, but fired up on winning streaks')]};
 window.persOf=q=>{const n=q&&(q.n||q.name)||'',v=hsh('p:'+n);return v<.12?'leader':v<.2?'mentor':v<.45?'pro':v<.55?'clutch':v<.7?'calm':v<.85?'ego':'hot'};
 window.PERS=PERS;
 const persTag=q=>{const k=persOf(q),p=PERS[k];return`<i class="pers ${k}" title="${p[1]}: ${p[2]}"><u>${p[0]}</u><s>${p[1]}</s></i>`};
 window.persTag=persTag;
 window.persLegend=()=>`<div class="s5c plg"><div class="s5h"><b>${L('TRATTI DI CARATTERE','CHARACTER TRAITS')}</b></div>${Object.keys(PERS).map(k=>`<div class="plr"><i class="pers ${k}"><u>${PERS[k][0]}</u><s>${PERS[k][1]}</s></i><small>${PERS[k][2]}</small></div>`).join('')}</div>`;
 /* chemistry 0-100 for a rotation (array of players, best first), plus the reasons behind it */
 function chemOf(rot,ctx){let v=55;const why=[],top=rot.slice(0,8);
  const ld=top.filter(q=>persOf(q)==='leader').length;if(ld){v+=Math.min(2,ld)*6;why.push([+Math.min(2,ld)*6,L(`${ld} leader in rotazione`,`${ld} leader(s) in the rotation`)])}
  const mt=top.filter(q=>persOf(q)==='mentor').length;if(mt){v+=Math.min(2,mt)*2;why.push([Math.min(2,mt)*2,L(`${mt} mentore`,`${mt} mentor(s)`)])}
  rot.slice(5).forEach(q=>{if(persOf(q)==='ego'&&(ovrQ(q)>=77)){v-=7;why.push([-7,L(`${lastN(q.n)} vuole più minuti`,`${lastN(q.n)} wants more minutes`)])}});
  const hot=top.filter(q=>persOf(q)==='hot').length;if(hot){const d=ctx.streak>=3?2:-3*Math.min(2,hot);v+=d;why.push([d,d>0?L('Le teste calde sono cariche','Hotheads are fired up'):L(`${hot} teste calde`,`${hot} hothead(s)`)])}
  if(ctx.wp!=null){const d=Math.round((ctx.wp-.5)*30);if(d){v+=d;why.push([d,d>0?L('Si vince: morale alto','Winning: morale up'):L('Si perde: morale basso','Losing: morale down')])}}
  if(typeof rotPen==='function'&&rot.length>=8){const rp=rotPen(rot);if(rp>=10){v-=5;why.push([-5,L('Ruoli sbilanciati','Roles out of balance')])}}
  if(ctx.trades){const d=-Math.min(3,ctx.trades)*3;v+=d;why.push([d,L('Facce nuove da integrare','New faces to fit in')])}
  if(ctx.adj){v+=ctx.adj;why.push([Math.round(ctx.adj),L('Conferenze stampa e riunioni','Press and meetings')])}
  return{v:clamp(Math.round(v),0,100),why}}
 const ovrQ=q=>typeof faO==='function'&&q.r?faO(q):(q.o||70);
 const lastN=n=>String(n||'').split(' ').slice(-1)[0];
 function gmChem(){const g=C.gm,me=g.team,r=C.gs.rec[me],gp=r.w+r.l,res=C.gs.res||[];let st=0;for(let i=res.length-1;i>=0&&res[i].w;i--)st++;
  return chemOf(gmRot(me),{wp:gp>=5?r.w/gp:null,streak:st,trades:(C.tlog||[]).filter(e=>e.me&&e.si===C.si).length,adj:g.chemAdj||0})}
 function carChemUnused(){const S=C.S;if(!S||S.k!=='nba'||!T[S.team])return null;const all=nbaAll(S.team,1).filter(q=>!q.tw).map(q=>({n:q.n,pl:q.pl,g:q.g,o:ovr(q.g||'E',q.r),r:q.r})).sort((a,b)=>b.o-a.o),gp=S.w+S.l;
  let st=0;for(let i=S.log.length-1;i>=0&&S.log[i].win;i--)st++;return chemOf(all,{wp:gp>=5?S.w/gp:null,streak:st,adj:(C.chemAdj||0)+((C.rel||50)-50)*.15})}
 /* strength effects */
 if(typeof gmQ==='function'){const _q=gmQ;gmQ=function(x){let v=_q.apply(this,arguments);try{if(isGM()&&x===C.gm.team){v+=(gmChemC()-55)*.035+trnQ();if(C.gs.stage==='post')v+=Math.min(3,gmRot(x).slice(0,8).filter(q=>persOf(q)==='clutch').length)*.4}}catch(e){}return v}}
 let _gc={k:'',v:55};const gmChemC=()=>{const k=C.si+':'+C.gs.day+':'+(C.tlog||[]).length+':'+(C.gm.rot||[]).join(',')+':'+(C.gm.chemAdj||0);if(_gc.k!==k){_gc={k,v:55};_gc.v=gmChem().v}return _gc.v};
 /* career: chemistry is the game's existing team chemistry (roster.js); personalities, press and rivalries feed it through chemAdd */
 const chemNudge=d=>{try{const S=C.S;if(S&&S.k==='nba'&&typeof chemAdd==='function')chemAdd(S.team,d)}catch(e){}};
 function chemCard(c,title,eff){const col=c.v>=70?'#3ddc97':c.v>=45?'#ffd23f':'#ff5d73';
  return`<div class="s5c chem"><div class="s5h"><b>${title}</b><span class="s5v" style="color:${col}">${c.v}</span></div><div class="s5bar"><i style="width:${c.v}%;background:${col}"></i></div>
   <div class="s5why">${c.why.length?c.why.map(w=>`<span class="${w[0]>0?'up':'dn'}">${w[0]>0?'+':''}${w[0]} · ${esc(w[1])}</span>`).join(''):`<span>${L('Spogliatoio tranquillo','Quiet locker room')}</span>`}</div>
   <small class="s5n">${L('Effetto in partita','Game effect')}: ${eff||((c.v>=55?'+':'')+((c.v-55)*.035).toFixed(1)+' OVR')}</small></div>`}

 /* ================= 2 · OWNER (GM) ================= */
 function ownInit(){const g=C.gm;if(g.own&&g.own.si===C.si)return g.own;const me=g.team,rk=TIDS.slice().sort((a,b)=>gmQ(b)-gmQ(a)).indexOf(me)+1,trust=g.own?g.own.trust:60;
  const goal=rk<=5?'cf':rk<=12?'r2':rk<=20?'po':'dev',fin=payroll(me)>SCAP('tax')?'tax':'none';
  g.own={si:C.si,trust,goal,fin,met:{},meets:[]};return g.own}
 const goalTxt=k=>({cf:L('Arrivare alle finali di conference','Reach the conference finals'),r2:L('Passare il primo turno dei playoff','Win a playoff round'),po:L('Andare ai playoff','Make the playoffs'),dev:L('Far crescere i giovani (+3 OVR in totale)','Develop the young core (+3 OVR total)'),tax:L('Scendere sotto la luxury tax','Get under the luxury tax'),none:L('Nessun vincolo di bilancio','No budget limits')})[k];
 function goalMet(k){const res=gmMyResult(),ord=['miss','r1','r2','cf','finals','champ'],i=ord.indexOf(res);
  if(k==='cf')return i>=3;if(k==='r2')return i>=2;if(k==='po')return i>=1;if(k==='dev')return(C.gm.devG||0)>=3;if(k==='tax')return payroll(C.gm.team)<=SCAP('tax');return true}
 function ownCard(){const o=ownInit(),col=o.trust>=60?'#3ddc97':o.trust>=30?'#ffd23f':'#ff5d73',job=C.gm.rules.job===0;
  return`<div class="s5c own"><div class="s5h"><b>🏢 ${L('PROPRIETARIO','OWNER')}</b><span class="s5v" style="color:${col}">${o.trust}</span></div><div class="s5bar"><i style="width:${o.trust}%;background:${col}"></i></div>
   <div class="s5goal"><span>🎯 ${goalTxt(o.goal)}</span>${o.fin!=='none'?`<span>💵 ${goalTxt(o.fin)} <em class="${payroll(C.gm.team)<=SCAP('tax')?'ok':'no'}">${payroll(C.gm.team)<=SCAP('tax')?'✓':'✕'}</em></span>`:''}</div>
   <small class="s5n">${job?((C.gm.rules.safe||0)>C.gm.hist.length?L(`🛡️ Al sicuro ancora per ${(C.gm.rules.safe||0)-C.gm.hist.length} stagion${(C.gm.rules.safe||0)-C.gm.hist.length>1?'i':'e'}.`,`🛡️ Safe for ${(C.gm.rules.safe||0)-C.gm.hist.length} more season(s).`):L('Fiducia sotto 15 a fine stagione = licenziato.','Trust under 15 at season end = fired.')):L('Posto di lavoro protetto (opzioni).','Job protected (options).')}</small></div>`}
 const OWNQ=[
  [L('Il proprietario vuole vendere più biglietti. Come rispondi?','The owner wants to sell more tickets. Your answer?'),[[L('Giocheremo più veloci e spettacolari','We\'ll play faster and flashier'),8,-2],[L('Vincere è l\'unico spettacolo','Winning is the only show'),3,2],[L('Non è il mio lavoro','Not my job'),-12,0]]],
  [L('"Perché il monte ingaggi è così alto?"','"Why is payroll so high?"'),[[L('Taglierò dove serve','I\'ll cut where needed'),6,-3],[L('Per vincere bisogna spendere','You have to spend to win'),1,2],[L('Fidati di me','Trust me'),-4,1]]],
  [L('"I tifosi chiedono un colpo di mercato."','"The fans want a big move."'),[[L('Ci sto lavorando','I\'m working on it'),5,0],[L('La squadra va bene così','The team is fine as is'),-3,4],[L('I tifosi non decidono','Fans don\'t decide'),-9,2]]],
  [L('"Il coach ti piace?"','"Do you like the coach?"'),[[L('Ha la mia piena fiducia','He has my full trust'),2,5],[L('Lo valuteremo a fine anno','We\'ll judge at season end'),3,-3],[L('No, ma per ora resta','No, but he stays for now'),-2,-6]]]];
 const PRESSG=[
  [L('"Siete davvero da playoff?"','"Are you really a playoff team?"'),[[L('Pensiamo a una partita alla volta','One game at a time'),3,2,1],[L('Assolutamente sì','Absolutely'),4,0,3],[L('Chi dubita guardi la classifica','Doubters can check the standings'),-2,-2,6]]],
  [L('"Un tuo giocatore si è lamentato dei minuti."','"One of your players complained about minutes."'),[[L('Ne parleremo in privato','We\'ll talk privately'),2,4,0],[L('I minuti si guadagnano','Minutes are earned'),2,-2,2],[L('Chi non è contento può andare','Anyone unhappy can leave'),-3,-6,5]]]];

 /* ================= 3 · TRAINING & SCOUTING (GM) ================= */
 const TRN={bal:['⚖️',L('Equilibrato','Balanced'),0,1,0],sho:['🎯',L('Tiro','Shooting'),.6,1.5,.5],def:['🛡️',L('Difesa','Defense'),.6,1.5,.5],phy:['💪',L('Fisico','Conditioning'),.3,1.25,1],rest:['🛌',L('Riposo','Rest'),-.4,.35,0]};
 const trnQ=()=>{const k=C.gm&&C.gm.trn||'bal';return(TRN[k]||TRN.bal)[2]};
 window.gmTrn=function(k){C.gm.trn=k;save();render()};
 function trnCard(){const k=C.gm.trn||'bal',t=TRN[k];
  return`<div class="s5c trn"><div class="s5h"><b>🏋️ ${L('ALLENAMENTO DELLA SETTIMANA','THIS WEEK\'S TRAINING')}</b></div>
   <div class="s5chips">${Object.keys(TRN).map(x=>`<button class="${x===k?'on':''}" onclick="gmTrn('${x}')"><i>${TRN[x][0]}</i>${TRN[x][1]}</button>`).join('')}</div>
   <small class="s5n">${L('Forza in partita','Game strength')} ${t[2]>=0?'+':''}${t[2]} · ${L('rischio infortuni','injury risk')} ×${t[3]} · ${L('crescita giovani','youth growth')} ${t[4]?'+'+Math.round(t[4]*100)+'%':'—'}</small></div>`}
 /* extra injuries from hard training, fewer when resting */
 if(typeof gmInjDay==='function'){const _i=gmInjDay;window.gmInjDay=gmInjDay=function(){const r=_i.apply(this,arguments);try{const m=TRN[C.gm.trn||'bal'][3],me=C.gm.team;C.gm.trnD=C.gm.trnD||{};C.gm.trnD[C.gm.trn||'bal']=(C.gm.trnD[C.gm.trn||'bal']||0)+1;
   if(m>1&&R()<(m-1)*.05){const L_=gmRot(me).slice(0,10).filter(q=>!(q.inj>0)),q=L_.length?pick(L_):null;if(q){const ty=injPick(),g=ri(ty[3],Math.max(ty[3],Math.round(ty[4]*.6)));q.inj=g;q.injT=ty[0];C.linj.push({n:q.n,t:me,ty:ty[0],g,tot:g,imp:.01,o:faO(q)});gmNews(L(`🩹 ${q.n} si fa male in allenamento: ${injName(ty[0])}, fuori ${g} partite`,`🩹 ${q.n} hurt in practice: ${injName(ty[0])}, out ${g} games`))}}
   if(m<1&&R()<.04){const inj=(C.linj||[]).find(e=>e.t===me&&e.g>1);if(inj)inj.g--}}catch(e){}return r}}
 /* scouting: points to spend on prospects; scouted players are seen exactly, the rest with an error */
 const scOff=q=>Math.round((hsh('sc:'+q.n)-.5)*16);
 const prV=q=>faO(q)+(q.pot||0)*.5;
 const knows=q=>!!(C.gm&&C.gm.sc&&C.gm.sc.s&&C.gm.sc.s[q.n]);
 function scInit(){const g=C.gm;if(!g.sc||g.sc.si!==C.si){const keep=g.sc?g.sc.s:{};g.sc={si:C.si,pts:6+Math.max(0,(g.coach?g.coach.r[0]:5)-5),s:keep||{}}}return g.sc}
 window.gmScout=function(n){const sc=scInit();if(sc.pts<=0||sc.s[n])return;sc.pts--;sc.s[n]=1;save();render()};
 window.draftReorder=function(grads,slots){if(!isGM())return grads;const me=C.gm.team,pool=grads.slice(),out=[];
  slots.forEach(sl=>{if(!pool.length)return;let best=0,bv=-1e9;pool.forEach((q,i)=>{const v=sl.w===me?(knows(q)?prV(q):prV(q)+scOff(q)):prV(q)+(hsh(sl.w+q.n)-.5)*3;if(v>bv){bv=v;best=i}});out.push(pool.splice(best,1)[0])});
  return out.concat(pool)};
 function scCard(){const sc=scInit(),L_=(C.lprosp||[]).filter(q=>!q.nw).sort((a,b)=>prV(b)-prV(a)).slice(0,24);
  return`<div class="s5c scout"><div class="s5h"><b>🔭 ${L('SCOUTING DEL DRAFT','DRAFT SCOUTING')}</b><span class="s5pts">${sc.pts} ${L('punti','pts')}</span></div>
   <small class="s5n">${L('Senza scouting vedi una stima che può sbagliare di ±8. Al draft sceglierai in base a quello che sai.','Without scouting you see an estimate that can be off by ±8. At the draft you pick by what you know.')}</small>
   <div class="s5list">${L_.map(q=>{const k=knows(q),o=faO(q),e=o+scOff(q);return`<div class="s5pr${k?' k':''}"><span><b>${esc(q.n)}</b><small>${esc(roleTxt(q))} · ${q.a||19} ${L('anni','yrs')} · ${k?'POT '+q.pot:'POT ?'}${typeof progTal==='function'?' · <u class="drtal">'+(k?progStars(progTal(q)):'?')+'</u>':''}</small></span>
    <em>${k?o:`${clamp(e-6,40,99)}–${clamp(e+6,40,99)}`}</em>${k?'<i class="s5ok">✓</i>':`<button onclick="gmScout(${JSON.stringify(q.n).replace(/"/g,'&quot;')})" ${sc.pts?'':'disabled'}>${L('Scouta','Scout')}</button>`}</div>`}).join('')}</div></div>`}

 /* ================= 4 · PRESS, FAME & SOCIAL ================= */
 const feed=(who,txt,lk)=>{const f=C.feed=C.feed||[];f.unshift({w:who,t:txt,l:lk||ri(40,900),si:C.si});if(f.length>40)f.length=40};
 window.s5Feed=feed;
 function feedCard(){const f=(C.feed||[]).slice(0,6);if(!f.length)return'';
  return`<div class="s5c feed"><div class="s5h"><b>📱 ${L('SOCIAL','SOCIAL')}</b></div>${f.map(p=>`<div class="s5post"><b>${esc(p.w)}</b><span>${esc(p.t)}</span><small>♥ ${p.l>=1000?(p.l/1000).toFixed(1)+'k':p.l}</small></div>`).join('')}</div>`}
 /* modal used by press conferences and owner meetings */
 function s5Modal(kick,q,opts,cb){if(document.getElementById('s5m'))return;const d=document.createElement('div');d.id='s5m';d.className='s5m';
  d.innerHTML=`<div class="s5mi"><small>${kick}</small><h3>${esc(q)}</h3>${opts.map((o,i)=>`<button data-i="${i}"><b>${esc(o[0])}</b>${o.sub?`<small>${esc(o.sub)}</small>`:''}</button>`).join('')}</div>`;
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;d.remove();cb(i)});document.body.appendChild(d)}
 /* career press: after some games, three kinds of answer */
 function carPress(){const S=C.S,last=S.log.slice(-5),w=last.filter(x=>x.win).length,my=S.L.slice(-5),ppg=my.length?my.reduce((a,x)=>a+x.pts,0)/my.length:0,nm=C.name.split(' ').slice(-1)[0];
  const q=w>=4?L(`"Cinque partite, ${w} vittorie. Siete la squadra da battere?"`,`"${w} wins in five. Are you the team to beat?"`):w<=1?L('"Momento difficile: cosa non funziona?"','"Tough stretch: what\'s wrong?"'):ppg>=25?L(`"${Math.round(ppg)} punti di media nelle ultime 5. Sei inarrestabile?"`,`"${Math.round(ppg)} a game over the last five. Are you unstoppable?"`):L('"Come giudichi il tuo inizio di stagione?"','"How would you rate your season so far?"');
  s5Modal(L('CONFERENZA STAMPA','PRESS CONFERENCE'),q,[[L('Umile: "Merito della squadra"','Humble: "It\'s the team"'),],[L('Sicuro: "Sappiamo quanto valiamo"','Confident: "We know what we\'re worth"')],[L('Provocatorio: "Nessuno può fermarci"','Bold: "Nobody can stop us"')]].map((o,i)=>Object.assign(o,{sub:[L('Chimica di squadra +3','Team chemistry +3'),L('Un po\' di fama e fiducia per le prossime partite','Some fame and confidence for the next games'),L('Tanta fama, ma chimica −4 e partite a rischio','Lots of fame, but chemistry −4 and risky games')][i]})),i=>{
   C.fame=C.fame||0;
   if(i===0){chemNudge(3);C.fame+=1;feed('@'+nm,L('Tutto merito dei miei compagni. Avanti così 🙏','All credit to my teammates. Keep going 🙏'))}
   if(i===1){C.fame+=3;S.mods.push({k:'press',tr:{},tm:.02,left:5});feed('@'+nm,L('Sappiamo chi siamo 💪','We know who we are 💪'))}
   if(i===2){C.fame+=6;chemNudge(-4);S.mods.push({k:'press',tr:{},tm:R()<.5?.04:-.03,left:5});feed('@'+nm,L('Nessuno ci ferma. Nessuno. 🔥','Nobody stops us. Nobody. 🔥'),ri(2000,9000))}
   C.fame=clamp(C.fame,0,100);save();render()})}
 function gmPress(){const p=pick(PRESSG);s5Modal(L('CONFERENZA STAMPA','PRESS CONFERENCE'),p[0],p[1].map(o=>[o[0]]),i=>{const o=p[1][i],g=C.gm;ownInit().trust=clamp(ownInit().trust+o[1],0,100);g.chemAdj=clamp((g.chemAdj||0)+o[2],-12,12);
  feed('@'+gmCity(g.team).replace(/ /g,''),o[0],ri(100,800)*(o[3]+1));gmNews(L(`🎙️ In conferenza: "${o[0]}"`,`🎙️ At the presser: "${o[0]}"`));save();render()})}
 function gmMeet(){const o=ownInit(),q=OWNQ[(o.meets.length+C.si)%OWNQ.length];s5Modal(L('RIUNIONE COL PROPRIETARIO','OWNER MEETING'),q[0],q[1].map(a=>[a[0]]),i=>{const a=q[1][i];o.trust=clamp(o.trust+a[1],0,100);C.gm.chemAdj=clamp((C.gm.chemAdj||0)+a[2],-12,12);o.meets.push(i);
  gmNews(L(`🏢 Riunione col proprietario: fiducia ${a[1]>=0?'+':''}${a[1]}`,`🏢 Owner meeting: trust ${a[1]>=0?'+':''}${a[1]}`));save();render()})}

 /* ================= 5 · RIVALRIES ================= */
 const rivBump=(x,heat,win)=>{if(!x)return;const r=C.riv=C.riv||{};const e=r[x]=r[x]||{h:0,w:0,l:0};e.h+=heat;win?e.w++:e.l++};
 const rivOf=()=>{const r=C.riv||{};let b=null,bh=5.9;for(const x in r)if(r[x].h>bh){bh=r[x].h;b=x}return b};
 window.rivOf=rivOf;
 const tName=x=>T[x]?T[x].name:x;
 function rivCard(next){const x=rivOf();if(!x)return`<div class="s5c riv dim"><div class="s5h"><b>⚔️ ${L('RIVALITÀ','RIVALRY')}</b></div><small class="s5n">${L('Nessun rivale per ora: nasce da sfide ripetute, partite punto a punto e playoff.','No rival yet: it grows from repeated games, close finishes and playoffs.')}</small></div>`;
  const e=C.riv[x];return`<div class="s5c riv" style="--c1:${T[x]?T[x].c1:'#ff5d73'}"><div class="s5h"><b>⚔️ ${L('RIVALE','RIVAL')}: ${esc(tName(x))}</b><span class="s5v">${e.w}-${e.l}</span></div><div class="s5bar"><i style="width:${Math.min(100,e.h*4)}%;background:#ff5d73"></i></div>
   <small class="s5n">${next!=null?(next===0?L('🔥 La prossima partita è contro di loro!','🔥 Your next game is against them!'):L(`Prossima sfida tra ${next} partite.`,`Next meeting in ${next} games.`)):''} ${L('Obiettivo','Goal')}: ${C.mode==='gm'?L('vincere (+fiducia, +chimica)','win it (+trust, +chemistry)'):L('vincere segnando 20+ (+fama, +legacy)','win it with 20+ points (+fame, +legacy)')}</small></div>`}
 /* career: every regular-season game feeds the rivalry; rival games carry an objective */
 if(typeof simGame==='function'){const _s=simGame;window.simGame=simGame=function(){const S=C.S,o=S&&S.opp&&S.opp[S.g],rv=rivOf();const r=_s.apply(this,arguments);try{const g=S.log[S.log.length-1];if(!g)return r;const m=Math.abs(g.us-g.th);
   rivBump(o,1+(m<=5?1.5:0)+(S.k==='nba'&&T[o]&&T[S.team]&&gmDivOf(o)===gmDivOf(S.team)?.6:0),g.win);
   if(o&&o===rv){if(g.win&&g.ln&&g.ln.pts>=20){C.fame=clamp((C.fame||0)+4,0,100);C.dp=(C.dp||0)+.5;chemNudge(2);feed('@'+(C.name.split(' ').slice(-1)[0]),L(`Rivalità chiusa per stasera: ${g.us}-${g.th} contro ${tName(o)} ⚔️`,`Rivalry settled for tonight: ${g.us}-${g.th} vs ${tName(o)} ⚔️`),ri(3000,12000))}
    else if(!g.win)feed('@TrashTalk',L(`${tName(o)} vince ancora la rivalità…`,`${tName(o)} win the rivalry again…`))}
   if(g.ln&&g.ln.pts>=35)feed('@HoopsDaily',L(`${C.name}: ${g.ln.pts} punti contro ${tName(o)}! 🔥`,`${C.name}: ${g.ln.pts} points vs ${tName(o)}! 🔥`),ri(5000,40000));
   if(g.ln&&g.ln.pts>=25)C.fame=clamp((C.fame||0)+.4,0,100)}catch(e){}return r}}
 /* playoffs heat up a rivalry a lot */
 if(typeof postGame==='function'){const _p=postGame;window.postGame=postGame=function(){const S=C.S,r0=S&&S.post&&S.post.rounds[S.post.idx];const r=_p.apply(this,arguments);try{if(r0&&r0.gl){const g=r0.gl[r0.gl.length-1];rivBump(r0.o,2.5,!!g.win)}}catch(e){}return r}}
 /* career: press after blocks of games */
 if(typeof runBlock==='function'){const _rb=runBlock;window.runBlock=runBlock=function(){const r=_rb.apply(this,arguments);try{const S=C.S;if(S&&!S.pend&&S.g>=8){S.np=S.np||12;if(S.g>=S.np&&S.g<S.n){S.np=S.g+ri(10,14);setTimeout(carPress,350)}}}catch(e){}return r}}
 /* career: at tip-off the characters in your NBA locker room move team chemistry once */
 if(typeof startSeason==='function'){const _st=startSeason;window.startSeason=startSeason=function(){const r=_st.apply(this,arguments);try{const S=C.S;if(S&&S.k==='nba'&&T[S.team]){const all=nbaAll(S.team,1).filter(q=>!q.tw).sort((a,b)=>ovr(b.g||'E',b.r)-ovr(a.g||'E',a.r)),top=all.slice(0,8);
   const d=Math.min(2,top.filter(q=>persOf(q)==='leader').length)*3-Math.min(2,top.filter(q=>persOf(q)==='hot').length)*2-all.slice(5).filter(q=>persOf(q)==='ego'&&ovr(q.g||'E',q.r)>=77).length*2;if(d)chemNudge(d)}}catch(e){}return r}}
 /* career: end of season fame */
 if(typeof finishSeason==='function'){const _f=finishSeason;window.finishSeason=finishSeason=function(){const S=C.S;let pts=0;try{pts=S.L.length?S.L.reduce((a,x)=>a+x.pts,0)/S.L.length:0}catch(e){}const r=_f.apply(this,arguments);try{const aw=(C.last&&C.last.aw)||[];C.fame=clamp((C.fame||0)+pts*.25+aw.length*2+(aw.includes('mvp')?8:0)+(aw.includes('allStar')?3:0)-2,0,100);
   if(aw.length)feed('@NBA',L(`Premi della stagione per ${C.name}: ${aw.length} 🏆`,`Season awards for ${C.name}: ${aw.length} 🏆`),ri(8000,60000))}catch(e){}return r}}

 /* GM: each day — rivalry, owner meetings, press, unhappy players */
 if(typeof gmPlayDay==='function'){const _d=gmPlayDay;window.gmPlayDay=gmPlayDay=function(interactive,done){return _d.call(this,interactive,function(){try{const gs=C.gs,g=C.gm,l=gs.last,rv=rivOf();
   if(l&&l.d===gs.day-1){const m=Math.abs(l.us-l.th);rivBump(l.o,1+(m<=5?1.5:0)+(gmDivOf(l.o)===gmDivOf(g.team)?.6:0),l.w);
    if(l.o===rv){const o=ownInit();if(l.w){o.trust=clamp(o.trust+2,0,100);g.chemAdj=clamp((g.chemAdj||0)+1.5,-12,12);gmNews(L(`⚔️ Battuti i rivali di ${gmCity(l.o)} (${l.us}-${l.th})`,`⚔️ Beat rivals ${gmCity(l.o)} (${l.us}-${l.th})`))}else g.chemAdj=clamp((g.chemAdj||0)-1,-12,12)}
    if(l.w&&m>=25)feed('@'+gmCity(g.team).replace(/ /g,'')+'Fans',L(`+${m} stasera. Che squadra! 🔥`,`+${m} tonight. What a team! 🔥`))}
   g.chemAdj=(g.chemAdj||0)*.985;
   /* unhappy stars ask out */
   g.unh=g.unh||{};gmRot(g.team).slice(5).forEach(q=>{if(persOf(q)==='ego'&&faO(q)>=77){g.unh[q.n]=(g.unh[q.n]||0)+1;if(g.unh[q.n]===12){gmNews(L(`💰 ${q.n} è scontento dei minuti e chiede la cessione`,`💰 ${q.n} is unhappy with his minutes and asks for a trade`));feed('@Insider',L(`Fonti: ${q.n} vuole lasciare ${gmCity(g.team)}`,`Sources: ${q.n} wants out of ${gmCity(g.team)}`))}}});
   if(interactive&&gs.stage==='reg'){if([20,40,60].includes(gs.day))setTimeout(gmMeet,400);else if([12,32,52,72].includes(gs.day))setTimeout(gmPress,400)}}catch(e){console.error(e)}done&&done()})}}
 /* GM playoffs: series meetings make rivals */
 if(typeof gmPostPlay==='function'){const _pp=gmPostPlay;window.gmPostPlay=gmPostPlay=function(){const P_=C.gs.post,me=C.gm.team,before=P_&&P_.series?JSON.stringify(P_.series.map(s=>[s.a,s.b,s.wa,s.wb])):'';const r=_pp.apply(this,arguments);
  try{const s=(C.gs.post.series||[]).concat(...(C.gs.post.hist||[])).find(s=>s.a===me||s.b===me);if(s&&before!==JSON.stringify((C.gs.post.series||[]).map(s=>[s.a,s.b,s.wa,s.wb])))rivBump(s.a===me?s.b:s.a,1.2,true)}catch(e){}return r}}
 /* GM offseason: owner verdict, youth growth from training + leaders, scouting refresh */
 if(typeof gmOffseason==='function'){const _o=gmOffseason;window.gmOffseason=gmOffseason=function(){const g=C.gm,me=g.team;let verdict=null;
  try{const o=ownInit(),ok=goalMet(o.goal),fin=o.fin==='none'||goalMet('tax');o.trust=clamp(o.trust+(ok?18:-18)+(fin?4:-8),0,100);verdict={ok,fin,t:o.trust};
   gmNews(L(`🏢 Il proprietario: obiettivo ${ok?'raggiunto':'mancato'} (${goalTxt(o.goal)}). Fiducia ${o.trust}`,`🏢 Owner: goal ${ok?'met':'missed'} (${goalTxt(o.goal)}). Trust ${o.trust}`));
   if(g.rules.job===0&&o.trust<15&&g.hist.length+1>(g.rules.safe||0)){g.fired=1;gmNews(L('🏢 Il proprietario ha perso la fiducia: sei licenziato.','🏢 The owner has lost faith: you are fired.'));save();render();return}}catch(e){console.error(e)}
  /* young players grow with development training and leaders around them */
  let grow=0;try{const days=g.trnD||{},tot=Object.values(days).reduce((a,b)=>a+b,0)||1,dev=Object.keys(days).reduce((a,k)=>a+days[k]/tot*(TRN[k]?TRN[k][4]:0),0),ld=gmRot(me).slice(0,8).filter(q=>persOf(q)==='leader').length+gmRot(me).slice(0,8).filter(q=>persOf(q)==='mentor').length*1.5;
   window._progCtx={dev,ld};if(typeof faDev!=='function')faAllQ(me).forEach(q=>{if(faAge(q)<=24&&R()<dev*.35+Math.min(2,ld)*.1){faSetO(q,faO(q)+1);grow++}});if(grow)gmNews(L(`🏋️ Allenamento e leader: ${grow} giovani migliorano di +1`,`🏋️ Training and leaders: ${grow} young players +1`))}catch(e){}
  g.devG=0;g.trnD={};g.chemAdj=(g.chemAdj||0)*.4;g.unh={};
  const r=_o.apply(this,arguments);try{g.devG=grow}catch(e){}return r}}

 /* ================= cards on screen ================= */
 if(typeof gmTabSeason==='function'){const _ts=gmTabSeason;gmTabSeason=function(){const h=_ts.apply(this,arguments);try{if(!isGM())return h;const gs=C.gs,rv=rivOf();let nx=null;if(rv&&gs.stage==='reg')for(let d=gs.day;d<gs.days.length;d++){if(gs.days[d].some(([a,b])=>(a===C.gm.team&&b===rv)||(b===C.gm.team&&a===rv))){nx=d-gs.day;break}}
   const grid=`<div class="s5grid">${ownCard()}${trnCard()}${rivCard(nx)}${feedCard()}</div>`,i=h.indexOf('<div class="ghd"');return i>0?h.slice(0,i)+grid+h.slice(i):h+grid}catch(e){console.error(e);return h}}}
 if(typeof gmTabTeam==='function'){const _tt=gmTabTeam;gmTabTeam=function(){const h=_tt.apply(this,arguments);try{if(!isGM())return h;const c=gmChem();
   const map={};faAllQ(C.gm.team).forEach(q=>{map[esc(gmLast(q.n).toUpperCase())]=q});
   const hh=h.replace(/(<div class="gpr[^"]*"[^>]*>[\s\S]*?<b>)([^<]+)(<\/b>)/g,(m0,a,nmx,b)=>map[nmx]?a+nmx+' '+persTag(map[nmx])+b:m0);
   return hh+`<div class="ghd">${L('SPOGLIATOIO','LOCKER ROOM')}</div>${chemCard(c,'🧪 '+L('CHIMICA','CHEMISTRY'))}${persLegend()}<div class="ghd">${L('SCOUTING','SCOUTING')}</div>${scCard()}`}catch(e){console.error(e);return h}}}
 if(typeof scSeason==='function'){const _ss=scSeason;scSeason=function(){let h=_ss.apply(this,arguments);try{const S=C.S;if(!S||(ui.stab||0)!==0||S.post)return h;const rv=rivOf();let nx=null;if(rv)for(let i=S.g;i<S.n;i++)if(S.opp[i]===rv){nx=i-S.g;break}
   const extra=`<div class="s5grid car">${rivCard(nx)}<div class="s5c fame"><div class="s5h"><b>⭐ ${L('FAMA','FAME')}</b><span class="s5v">${Math.round(C.fame||0)}</span></div><div class="s5bar"><i style="width:${C.fame||0}%;background:#ffd23f"></i></div><small class="s5n">${L('Cresce con punti, premi, rivalità vinte e conferenze stampa. Più fama = più voti per l\'All-Star.','Grows with points, awards, rivalry wins and pressers. More fame = more All-Star votes.')}</small></div>${feedCard()}</div>`;
   const i=h.lastIndexOf('<div class="actions');return i>0?h.slice(0,i)+extra+h.slice(i):h+extra}catch(e){console.error(e);return h}}}
 if(typeof tabTeam==='function'){const _tb=tabTeam;tabTeam=function(){const h=_tb.apply(this,arguments);try{const S=C.S;if(!S||S.k!=='nba')return h;const map={};nbaAll(S.team,1).forEach(q=>{map[esc(q.n)]=q});
   const hh=h.replace(/(<div class="kv[^"]*"><span>(?:<b>)?)([^<]+?)((?:<\/b>)? <small)/g,(m0,a,nmx,b)=>map[nmx]?a+nmx+' '+persTag(map[nmx])+b:m0).replace(/(<div class="cp[^"]*"[^>]*>[\s\S]*?<small>)([^<]+)(<\/small>)/g,(m0,a,ln,b)=>{const q=Object.values(map).find(z=>lastN(z.n)===ln);return q?a+ln+' '+persTag(q).replace('<s>','<s hidden>')+b:m0});
   return hh+persLegend()}catch(e){return h}}}
})();
