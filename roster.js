/* Hoop Builder — dynamic rosters (max 10 incl. you), team chemistry, league trades. Loaded after bab.js. */
const T0={};TIDS.forEach(x=>T0[x]={H:JSON.parse(JSON.stringify(T[x].H)),C:JSON.parse(JSON.stringify(T[x].C))});
const cloneP=o=>JSON.parse(JSON.stringify(o));

Object.assign(I18N.en,{
 chemT:'TEAM CHEMISTRY',chemLv:['TOXIC','FRAGILE','GOOD','GREAT'],
 chemD:'Winning raises it, losing and drama lower it. Under 45 the front office starts shopping players.',
 chemFx:v=>`Team chemistry ${v.d>0?'+':''}${v.d}`,
 mktT:'LEAGUE TRADES',mktNone:'No trades yet this season.',offTr:'SUMMER TRADES',
 rost10:'ROSTER 10/10 · YOU INCLUDED',mktMine:'YOUR TEAM',
 news_chemTr:v=>`The locker room fell apart. The ${v.o} traded you to the ${v.t}.`,
 evx_locker:['LOCKER ROOM','TWO TEAMMATES ARE FIGHTING','It started at practice. Now it is in the papers.',['STEP IN','STAY OUT OF IT']],
 evx_dinner:['OPPORTUNITY','TEAM DINNER ON THE ROAD','The vets want everyone there. You were going to sleep early.',['GO','REST']],
 mod_locker:'LOCKER ROOM',mod_dinner:'TEAM DINNER'
});
Object.assign(I18N.it,{
 chemT:'CHIMICA DI SQUADRA',chemLv:['TOSSICA','FRAGILE','BUONA','OTTIMA'],
 chemD:'Vincere la alza, perdere e i drammi la abbassano. Sotto 45 la dirigenza inizia a scambiare giocatori.',
 chemFx:v=>`Chimica di squadra ${v.d>0?'+':''}${v.d}`,
 mktT:'MERCATO NBA',mktNone:'Ancora nessuno scambio in questa stagione.',offTr:'SCAMBI D\'ESTATE',
 rost10:'ROSA 10/10 · TE COMPRESO',mktMine:'LA TUA SQUADRA',
 news_chemTr:v=>`Lo spogliatoio è andato in pezzi. I ${v.o} ti hanno scambiato ai ${v.t}.`,
 evx_locker:['SPOGLIATOIO','DUE COMPAGNI SI SONO SCONTRATI','È iniziato in allenamento. Ora è sui giornali.',['INTERVIENI','RESTANE FUORI']],
 evx_dinner:['OPPORTUNITÀ','CENA DI SQUADRA IN TRASFERTA','I veterani vogliono tutti presenti. Tu volevi dormire presto.',['VAI','RIPOSA']],
 mod_locker:'SPOGLIATOIO',mod_dinner:'CENA DI SQUADRA'
});
EVD.locker={ok:S=>S.k==='nba',c:[{fx:[{tr:{iq:1},left:8}]},{fx:[{tm:-.02,left:6}]}]};
EVD.dinner={ok:S=>S.k==='nba',c:[{fx:[{tm:.02,left:8}]},{fx:[{dur:1}]}]};
const CHM={twoman:[4,-2],full:[3,-2],media:[2,-4],mentor:[3,-1],rival:[2,0],load:[3,-2],film:[1,0],locker:[6,-6],dinner:[5,-2],sac:[5,-3],hot:[-1,1],trade:[-3,0],dead:[-3,-5]};

/* roster state */
function rostInit(){if(!C||!C.pool)return;
 const mig=C.rost&&sp()==='C'&&C.rostV!==27;
 if(!C.rost||mig){C.rost={};C.chem=C.chem||{};C.tlog=C.tlog||[];TIDS.forEach(x=>{C.rost[x]=cloneP(T0[x][sp()]);if(C.chem[x]==null)C.chem[x]=clamp(Math.round(58+gauss()*8),38,80)})}
 TIDS.forEach(x=>{T[x].H=cloneP(T0[x].H);T[x].C=cloneP(T0[x].C);T[x][sp()]=C.rost[x]});
 if(sp()==='C'&&C.rostV!==27){C.rostV=27;const q={};TIDS.forEach(x=>q[x]=teamQ(x));const m=TIDS.reduce((a,x)=>a+q[x],0)/TIDS.length;
  if(C.str){const b=rosterStr();TIDS.forEach(x=>C.str[x]=clamp(b[x]+gauss()*.02,.22,.8))}try{save()}catch(e){}}}
/* team strength from the roster: stars weigh more than depth. Teams without a 2026-27 list (Boston) sit at the league average. */
const RW=[1.7,1.45,1.25,1.05,.9,.75,.6,.5];
function teamQW(x){const l=plist(x).slice(0,8);let s=0,w=0;l.forEach((p,i)=>{s+=p.o*RW[i];w+=RW[i]});return w?s/w:70}
function rosterStr(){const q={},has=x=>typeof NBA26!=='undefined'&&NBA26[x];TIDS.forEach(x=>q[x]=teamQW(x));const ids=TIDS.filter(has),m=ids.reduce((a,x)=>a+q[x],0)/(ids.length||1),o={};
 TIDS.forEach(x=>o[x]=has(x)?clamp(.5+(q[x]-m)*.055,.24,.8):.5);return o}
/* each new season teams drift around their roster level instead of toward the middle */
const _drR=driftTeams;driftTeams=function(){if(sp()!=='C'||!C.rost)return _drR.apply(this,arguments);const b=rosterStr();
 TIDS.forEach(x=>C.str[x]=clamp(b[x]+(C.str[x]-b[x])*.6+gauss()*.04,.22,.8))};
const _rdR=render;render=function(){if(C&&C.pool&&(!C.rost||T[TIDS[0]][sp()]!==C.rost[TIDS[0]]))rostInit();return _rdR.apply(this,arguments)};
const myTm=()=>C&&C.lvl==='nba'&&C.nba?C.nba.t:null;
const plist=x=>{const p=T[x][sp()];return p.E.map(q=>({q,pos:'E',o:ovr('E',q.r)})).concat(p.L.map(q=>({q,pos:'L',o:ovr('L',q.r)}))).sort((a,b)=>b.o-a.o)};
const teamQ=x=>{const l=plist(x).slice(0,8);return l.length?l.reduce((a,p)=>a+p.o,0)/l.length:60};
const chemOf=x=>C.chem&&C.chem[x]!=null?C.chem[x]:60;
const chemLvI=c=>c>=75?3:c>=58?2:c>=45?1:0;
function chemAdd(x,d){if(!C.chem||!d)return;C.chem[x]=clamp(Math.round(chemOf(x)+d),0,100);const ds=d*.0012;C.str[x]=clamp(C.str[x]+ds,.18,.82);if(C.S&&C.S.k==='nba'&&C.S.team===x)C.S.ts=clamp(C.S.ts+ds,.1,.9)}
function strAdd(x,ds){C.str[x]=clamp(C.str[x]+ds,.18,.82);if(C.S&&C.S.k==='nba'&&C.S.team===x)C.S.ts=clamp(C.S.ts+ds,.1,.9)}
function swapP(a,pa,b,pb,kind){const qa=teamQ(a),qb=teamQ(b),A=T[a][sp()],B=T[b][sp()];
 A[pa.pos].splice(A[pa.pos].indexOf(pa.q),1);B[pb.pos].splice(B[pb.pos].indexOf(pb.q),1);A[pb.pos].push(pb.q);B[pa.pos].push(pa.q);
 strAdd(a,(teamQ(a)-qa)*.02);strAdd(b,(teamQ(b)-qb)*.02);
 const me=myTm();C.tlog.push({si:C.si,g:C.S?C.S.g:-1,off:kind==='off'?1:0,a,b,pa:pa.q.n,pb:pb.q.n,me:a===me||b===me?1:0});if(C.tlog.length>40)C.tlog=C.tlog.slice(-40)}
/* find a partner player of the same position near target ovr */
function partner(a,pos,tgt,tol,excl){for(const b of shuffle(TIDS.filter(x=>x!==a&&!excl.includes(x)))){const c=plist(b).filter(p=>p.pos===pos&&Math.abs(p.o-tgt)<=tol);if(c.length)return[b,c.sort((x,y)=>Math.abs(x.o-tgt)-Math.abs(y.o-tgt))[0]]}return null}
/* low-chemistry teams shop players */
function aiTrades(kind){if(!C.rost)return 0;const me=myTm(),n=kind==='off'?ri(3,6):ri(1,3),busy=[];let done=0;
 const sellers=TIDS.filter(x=>chemOf(x)<48).sort((a,b)=>chemOf(a)-chemOf(b));
 for(const a of sellers){if(done>=n)break;if(busy.includes(a)||R()>.35+(48-chemOf(a))/40)continue;
  const la=plist(a);if(la.length<5)continue;const pa=la[Math.min(la.length-1,R()<.1?0:ri(1,6))];
  const pr=partner(a,pa.pos,pa.o+ri(-2,1),3,busy.concat(R()<.7&&me?[me]:[]));if(!pr)continue;
  swapP(a,pa,pr[0],pr[1],kind);chemAdd(a,ri(5,9));chemAdd(pr[0],-ri(2,4));busy.push(a,pr[0]);done++}
 /* a couple of healthy teams make small moves too */
 if(kind==='off'&&R()<.6){const a=pick(TIDS.filter(x=>!busy.includes(x)&&x!==me)),la=plist(a),pa=la[ri(3,Math.min(7,la.length-1))],pr=pa&&partner(a,pa.pos,pa.o,2,busy.concat(me?[me]:[]));if(pr){swapP(a,pa,pr[0],pr[1],kind);chemAdd(a,-2);chemAdd(pr[0],-2)}}
 return done}

/* season end: results move chemistry, then the summer market */
const _fsR=finishSeason;finishSeason=function(){const S=C.S;
 if(S&&S.k==='nba'&&C.chem){const me=S.team,P_=S.post||{},wins=(P_.rounds||[]).filter(r=>r.win).length;
  TIDS.forEach(x=>{let d=x===me?(S.w/S.n-.5)*30+wins*2+(P_.champ?8:0)+(P_.out&&P_.out.k==='missed'?-5:0)+gauss()*3:(C.str[x]-.5)*30+gauss()*6;d+=(60-chemOf(x))*.15;chemAdd(x,Math.round(d))});
  aiTrades('off');if(chemOf(me)<35&&C.nba.c.y>1&&!C.nba.c.nt&&R()<.45)C.chemTr=1}
 return _fsR.apply(this,arguments)};
const _anR=afterNBA;afterNBA=function(){if(C.chemTr){C.chemTr=0;const old=C.nba.t,o=oC();
 if(C.nba.c.y>0&&!mustRet(o)){const to=pick(TIDS.filter(x=>x!==old&&chemOf(x)>=50).concat(TIDS.filter(x=>x!==old)).slice(0,12)),cand=plist(to).filter(p=>p.pos===C.pos);
  if(cand.length){const p=cand.sort((a,b)=>Math.abs(a.o-o)-Math.abs(b.o-o))[0],B=T[to][sp()];B[p.pos].splice(B[p.pos].indexOf(p.q),1);const O=T[old][sp()];O[p.pos].push(p.q);const w=plist(old).pop();if(w&&w.q!==p.q){O[w.pos].splice(O[w.pos].indexOf(w.q),1);B[w.pos].push(w.q)}
   C.tlog.push({si:C.si-1,g:-1,off:1,a:old,b:to,pa:C.name,pb:p.q.n,me:1})}
  C.nba.t=to;chemAdd(old,8);chemAdd(to,-3);_anR.apply(this,arguments);C.news={k:'news_chemTr',v:{o:T[old].name,t:T[to].name}};save();render();return}}
 return _anR.apply(this,arguments)};

/* deadline market + real trade events */
const _meR=makeEvent;makeEvent=function(dead){const S=C.S;if(dead&&S.k==='nba')aiTrades('dead');const ev=_meR.apply(this,arguments);
 if(ev&&ev.e==='trade'&&S.k==='nba'&&C.rost){const me=S.team,a=pick(TIDS.filter(x=>x!==me)),l=plist(a).slice(0,6),pa=l.length?pick(l):null;if(pa){ev.tid=a;ev.p=pa.q.n;ev.tn=T[a].name;ev.pp=pa.pos}}
 return ev};
const _ecR=evChoose;evChoose=function(i){const S=C.S,ev=S&&S.pend;if(!ev||ev.t!=='ev')return _ecR.apply(this,arguments);
 let d=0;if(S.k==='nba'&&C.chem){const m=CHM[ev.e];d=m?m[i]||0:0;const me=S.team;
  if(ev.e==='trade'&&i===0&&ev.tid){const A=T[ev.tid][sp()],pa=plist(ev.tid).find(p=>p.q.n===ev.p),mine=plist(me).filter(p=>p.pos===(ev.pp||'E'));
   if(pa&&mine.length){const pb=mine.sort((x,y)=>Math.abs(x.o-(pa.o-3))-Math.abs(y.o-(pa.o-3)))[0];swapP(me,pb,ev.tid,pa,'ev')}}
  if(ev.e==='dead'){const l=plist(me);if(i===0){const pb=l[Math.min(l.length-1,ri(5,8))],pr=pb&&partner(me,pb.pos,pb.o+5,3,[]);if(pr)swapP(me,pb,pr[0],pr[1],'dead')}
   else{const pb=l[0],pr=pb&&partner(me,pb.pos,pb.o-6,3,[]);if(pr)swapP(me,pb,pr[0],pr[1],'dead')}}
  chemAdd(me,d)}
 _ecR.apply(this,arguments);if(d&&S.evRes){S.evRes.cx=d;save();render()}};
const _erR=evResCard;evResCard=function(S){const h=_erR(S),r=S.evRes;if(!h||!r||!r.cx)return h;return h.replace(/<\/section>$/,`<span class="chx ${r.cx>0?'up':'dn'}">${esc(t('chemFx',{d:r.cx}))}</span></section>`)};

/* UI */
function tradeRows(L){return L.map(x=>`<div class="trd${x.me?' trm':''}"><span><b>${x.a}</b> ${esc(lastN(x.pa))}</span><i>⇄</i><span><b>${x.b}</b> ${esc(lastN(x.pb))}</span></div>`).join('')}
function chemCard(x){const c=chemOf(x),lv=chemLvI(c);return`<section class="card"><div class="mmk">${t('chemT')} — <span class="chl l${lv}">${t('chemLv')[lv]}</span></div><div class="chb"><i class="l${lv}" style="width:${c}%"></i><em style="left:45%"></em></div><div class="chn"><b>${c}</b>/100</div><p class="small mute">${t('chemD')}</p></section>`}
function mktCard(L,title){return`<section class="card"><div class="mmk">${title||t('mktT')}</div>${L.length?tradeRows(L):`<p class="small mute">${t('mktNone')}</p>`}</section>`}
const _ttR=tabTeam;tabTeam=function(){const S=C.S;if(!S||S.k!=='nba'||!C.rost)return _ttR.apply(this,arguments);
 const id=S.team,full=T[id][sp()],keep=plist(id).slice(0,9),cap={E:full.E.filter(q=>keep.some(p=>p.q===q)),L:full.L.filter(q=>keep.some(p=>p.q===q))};
 T[id][sp()]=cap;let h;try{h=_ttR.apply(this,arguments)}finally{T[id][sp()]=full}
 h=h.replace(`${t('tmBench')}</div>`,`${t('tmBench')} <small class="mute">· ${t('rost10')}</small></div>`);
 const L=C.tlog.filter(x=>x.si===C.si||(x.off&&x.si===C.si-1)).slice(-8).reverse();
 return chemCard(id)+h+mktCard(L)};
const _mbR=modsBox;modsBox=function(S){const h=_mbR.apply(this,arguments);if(!S||S.k!=='nba'||!C.tlog||S.stage!=='reg')return h;
 const L=C.tlog.filter(x=>x.si===C.si&&!x.off&&x.g>=S.bs&&x.g<=S.g);return(L.length?mktCard(L):'')+h};
const _srR=scReady;scReady=function(){const h=_srR.apply(this,arguments);if(C.lvl!=='nba'||!C.tlog)return h;
 const A=C.tlog.filter(x=>x.off&&x.si===C.si-1).reverse(),L=A.filter(x=>x.me).concat(A.filter(x=>!x.me)).slice(0,5);if(!L.length)return h;
 const n=h.indexOf('<div class="note">'),j=n>=0?h.indexOf('</div>',n)+6:h.indexOf('</header>')+9;
 return j<9?h+mktCard(L,t('offTr')):h.slice(0,j)+mktCard(L,t('offTr'))+h.slice(j)};
render();
