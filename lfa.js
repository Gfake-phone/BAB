/* Hoop Builder — league free agency (2026-27 lists only).
   Unsigned players live in C.lfa. Every summer contracts run down: expiring players re-sign or hit the market,
   then teams fill to 14-15 standard contracts (+ up to 3 two-way), and full teams may upgrade their 15th man.
   Loaded after roster.js. */
Object.assign(I18N.en,{
 faT:'FREE AGENCY',faAvail:'AVAILABLE FREE AGENTS',faNone:'No free agents left.',faAll:'SHOW ALL',faLess:'SHOW LESS',
 faSig:'SIGNED',faDr:v=>`DRAFTED #${v.p}`,faReb:v=>`reborn as ${v.n}`,faPro:'COLLEGE PROSPECTS',faProL:v=>`${v.a} yrs · ${v.y} yr${v.y>1?'s':''} to the draft`,faUnd:'UNDRAFTED',faRet:'RETIRED',faAge:v=>`${v.a} yrs old`,faRe:'RE-SIGNED',faTw:'TWO-WAY',faRel:'RELEASED',faSum:'SUMMER MOVES',
 rostN:v=>`ROSTER ${v.s}/15 · ${v.w}/3 TWO-WAY · YOU INCLUDED`,faYr:v=>`${v.y} yr${v.y>1?'s':''}`
});
Object.assign(I18N.it,{
 faT:'FREE AGENCY',faAvail:'FREE AGENT DISPONIBILI',faNone:'Nessun free agent rimasto.',faAll:'MOSTRA TUTTI',faLess:'MOSTRA MENO',
 faSig:'FIRMA',faDr:v=>`SCELTO AL DRAFT #${v.p}`,faReb:v=>`rinasce come ${v.n}`,faPro:'PROSPETTI AL COLLEGE',faProL:v=>`${v.a} anni · ${v.y} ${v.y>1?'anni':'anno'} al draft`,faUnd:'NON SCELTO',faRet:'SI RITIRA',faAge:v=>`${v.a} anni`,faRe:'RINNOVA',faTw:'TWO-WAY',faRel:'TAGLIATO',faSum:'MOVIMENTI ESTIVI',
 rostN:v=>`ROSA ${v.s}/15 · ${v.w}/3 TWO-WAY · TE COMPRESO`,faYr:v=>`${v.y} ${v.y>1?'anni':'anno'}`
});
function faParse(str){return str?str.split('|').map(s=>{const[n,o,g,lab,r,sal,y,tw]=s.split('~');return{n,o:+o,r:[...r].map(c=>NBA26_LV[parseInt(c,36)]),ps:g.split(''),pl:lab,s:+sal,y:+y,tw:+tw,g:g[0]}}):[]}
const faOn=()=>typeof NBA26_FA!=='undefined'&&sp()==='C'&&C&&C.rost;
const faNorm=n=>String(n).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\./g,'').replace(/\b(jr|sr|ii|iii|iv)\b/g,'').replace(/[^a-z]/g,'');
/* age in the current season: 2025-26 age + 1 (unknown = young player, 24) */
function faAge(q){if(q.a==null){const a=typeof NBA26_AGE!=='undefined'&&NBA26_AGE[faNorm(q.n)];q.a=(a||23)+1}return q.a}
/* over 30 and 75 or less: the older and weaker, the likelier to retire */
const faRetP=(a,o)=>a>30&&o<=75?clamp(.1+(a-31)*.08+(75-o)*.012,.1,.8):0;
const faO=q=>ovr(q.g||(q.ps&&q.ps[0])||'E',q.r);
/* ---- rebirth: every retiree comes back as a new 18-19 year old in college, then enters the draft ---- */
const FA_FN=['Marcus','Jalen','Darius','Malik','Tyrese','Isaiah','Andre','Caleb','Elijah','Jaylen','Kobe','Trey','Devin','Xavier','Jordan','Cameron','Miles','Julian','Dominic','Terrence','Quinton','Amari','Bryce','Kendrick','Desmond','Rashad','Luka','Mateo','Nikola','Theo','Oscar','Emeka','Chidi','Kofi','Yannick','Pierre','Lorenzo','Diego','Ivan','Aleksa','Tomas','Noah','Ethan','Gavin','Reggie','Cedric','Damon','Lamar','Omari','Zion','Kai','Ezra','Silas','Rocco','Dante','Matteo','Kristian','Bryson','Jace','Tariq','Ousmane','Moussa','Hakeem','Jamal','Corey','Shane','Wes','Brandon','Avery','Rowan'];
const FA_LN=['Whitfield','Okafor','Delaney','Rutherford','Banks','Holloway','Mensah','Castellano','Pryor','Vasquez','Lindqvist','Abernathy','Kovacic','Hargrove','Nwosu','Beaumont','Sterling','Calloway','Mbeki','Ferreira','Ostrowski','Langford','Dukes','Whitaker','Adeyemi','Barrington','Sandoval','Kessler','Hollins','Petrovic','Marchetti','Diallo','Fontaine','Greer','Halvorsen','Iwobi','Jankovic','Kincaid','Lockett','Moreau','Nakamura','Oduya','Pennington','Quarles','Rivers','Strickland','Tolbert','Underwood','Valdez','Winslow','Yeboah','Zeller','Ashby','Brannigan','Crowell','Dumont','Esposito','Farrow','Gaines','Haddad','Ivory','Jovanovic','Kamara','Lattimore','Mayfield','Norwood','Ogundipe','Prescott','Rollins','Sutter','Tchamba','Vance','Wardell','Ayodele','Booker-Hale','Coulter','Draper','Eastman'];
function faTaken(n){if((C.lprosp||[]).some(q=>q.n===n)||(C.lfa||[]).some(q=>q.n===n))return true;return TIDS.some(x=>faAllQ(x).some(q=>q.n===n))}
function faName(){let n,k=0;do{n=pick(FA_FN)+' '+pick(FA_LN);k++}while(faTaken(n)&&k<50);return n}
/* nudge the 10 grades until the position overall hits the target */
function faFit(g,r,o){for(let k=0;k<400;k++){const c=ovr(g,r);if(c===o)break;const i=ri(0,9),d=c<o?.35:-.35;r[i]=clamp(r[i]+d,0,11)}return r.map(v=>Math.round(v*1e4)/1e4)}
const FA_TPL={E:[.4,0,.3,.4,0,.4,0,-.9,0,0],L:[-.4,.2,-.6,-.6,0,-.6,.4,1.4,0,0]};
function faMkR(g,o){const m=(o-35)*11/64;return faFit(g,FA_TPL[g].map(x=>clamp(m+x+gauss()*1.1,0,11)),o)}
function faSetO(q,o){q.r=faFit(q.g||q.ps[0],q.r.slice(),clamp(o,40,99));q.o=faO(q)}
function faProspect(){const g=R()<.55?'E':'L',pot=clamp(Math.round(66+Math.abs(gauss())*7+(R()<.06?6:0)),62,95),cy=pot>=82?ri(1,2):ri(1,4),o=clamp(pot-ri(7,12)-cy,48,80);
 const cols=typeof COL!=='undefined'?Object.keys(COL):[];
 return{n:faName(),a:ri(18,19),g,ps:[g],pl:g==='E'?pick(['PG','SG','SF']):pick(['PF','C']),r:faMkR(g,o),o,pot,cy,col:cols.length?pick(cols):'',s:0,y:0,tw:0}}
/* the least useful standard player right now: low overall, little upside, old, and in a position the team has plenty of */
function faWorst(x,rk,keep){const R_=T[x][sp()],nE=R_.E.length,nL=R_.L.length,rg=rk.g||rk.ps[0];
 const val=q=>{const g=q.g||q.ps[0],o=faO(q),a=faAge(q);let v=o;if(q.pot&&a<=25)v+=Math.max(0,q.pot-o)*.5;if(a>=32)v-=(a-31)*.8;
  const left=(g==='E'?nE:nL)-1+(g===rg?1:0);if(g==='E'&&left<7)v+=6;if(g==='L'&&left<6)v+=6;v+=Math.min(3,(q.y||0)*.5);return v};
 const L=R_.E.concat(R_.L).filter(q=>!q.tw&&!keep.includes(q));if(!L.length)return null;return L.reduce((a,b)=>val(b)<val(a)?b:a)}
/* rookie deal by draft slot */
const faRookie=p=>p<=30?{s:Math.round((p<=5?9-(p-1)*1.1:p<=14?3.5-(p-6)*.17:2.4-(p-15)*.04)*100)/100,y:4,tw:0}:{s:1.4,y:2,tw:0};
/* contract by overall: salary in $M, years */
function faDeal(o,tw){if(tw)return{s:0,y:1,tw:1};
 const s=o>=88?35+(o-88)*2:o>=84?20+(o-84)*3.5:o>=80?10+(o-80)*2.5:o>=76?4+(o-76)*1.5:o>=72?2.2+(o-72)*.45:1.4;
 return{s:Math.round(s*100)/100,y:o>=80?ri(2,4):o>=75?ri(1,3):ri(1,2),tw:0}}
function faInit(){if(!faOn())return;if(!C.lfa||C.lfaV!==C.rostV){C.lfa=faParse(NBA26_FA);C.lfaV=C.rostV;C.falog=[];C.lprosp=null}
 if(!C.lprosp){C.lprosp=[];for(let i=0;i<24;i++)C.lprosp.push(faProspect())}}
const _riLF=rostInit;rostInit=function(){const r=_riLF.apply(this,arguments);try{faInit()}catch(e){}return r};
const faAllQ=x=>{const R_=T[x][sp()];return R_.E.concat(R_.L)};
const faStd=x=>faAllQ(x).filter(q=>!q.tw).length,faTwN=x=>faAllQ(x).filter(q=>q.tw).length;
function faAdd(x,q,deal){const R_=T[x][sp()],pos=q.g||(q.ps&&q.ps[0])||'E';Object.assign(q,deal);q.g=pos;R_[pos].push(q)}
function faRemove(x,q){const R_=T[x][sp()];['E','L'].forEach(p=>{const i=R_[p].indexOf(q);if(i>=0){R_[p].splice(i,1);q.g=p}})}
/* pick a free agent: fill the thinner side first, best players usually go first */
function faPick(x,maxO){const R_=T[x][sp()],nE=R_.E.length,nL=R_.L.length,need=nL<6?'L':nE<7?'E':null;
 let pool=C.lfa.filter(q=>maxO==null||faO(q)<=maxO);if(need){const pp=pool.filter(q=>(q.g||q.ps[0])===need);if(pp.length)pool=pp}
 if(!pool.length)return null;pool.sort((a,b)=>faO(b)-faO(a));return pool[R()<.55?0:ri(0,Math.min(4,pool.length-1))]}
function lgFreeAgency(si){if(!faOn())return;faInit();const me=myTm(),log=[];
 /* 0) everyone ages a year; veterans over 30 rated 75 or less may retire */
 TIDS.forEach(x=>faAllQ(x).forEach(q=>{q.a=faAge(q)+1;const o=faO(q);if(R()<faRetP(q.a,o)){faRemove(x,q);const nb=faProspect();nb.nw=1;C.lprosp.push(nb);log.push({si,t:x,n:q.n,o,k:'ret',a:q.a,nn:nb.n})}}));
 C.lfa=C.lfa.filter(q=>{q.a=faAge(q)+1;const o=faO(q);if(R()<faRetP(q.a,o)){const nb=faProspect();nb.nw=1;C.lprosp.push(nb);log.push({si,t:'FA',n:q.n,o,k:'ret',a:q.a,nn:nb.n});return false}return true});
 /* 0b) young players with potential grow, veterans fade */
 const dev=q=>{const o=faO(q);let d=0;if(q.pot&&q.a<=27&&o<q.pot)d=Math.min(q.pot-o,ri(0,3));else if(q.a>=36)d=-ri(1,3);else if(q.a>=33)d=-ri(0,2);if(d)faSetO(q,o+d)};
 TIDS.forEach(x=>faAllQ(x).forEach(dev));C.lfa.forEach(dev);
 /* 0c) college: a year older and better; the finished class enters the draft */
 const grads=[];C.lprosp=C.lprosp.filter(q=>{if(q.nw){delete q.nw;return true}q.a++;q.cy--;const o=faO(q);if(o<q.pot)faSetO(q,Math.min(q.pot,o+ri(1,4)));if(q.cy<=0){grads.push(q);return false}return true});
 while(C.lprosp.length<18)C.lprosp.push(faProspect());
 if(grads.length){grads.sort((a,b)=>(faO(b)+b.pot*.5)-(faO(a)+a.pot*.5));const ord=TIDS.slice().sort((a,b)=>(C.str[a]||.5)-(C.str[b]||.5));let pk=0,num=0;const drafted=[];
  grads.forEach(q=>{delete q.cy;let done=false;for(let k=0;k<ord.length&&!done;k++){const x=ord[pk%ord.length];pk++;const p=num+1,cap=x===me?14:15;
    /* every team uses its pick: if the roster is full, the least useful standard contract is cut */
    if(faStd(x)>=cap){const w=faWorst(x,q,drafted);if(w){faRemove(x,w);w.tw=0;C.lfa.push(w);log.push({si,t:x,n:w.n,o:faO(w),k:'rel',a:w.a})}}
    if(faStd(x)<cap){faAdd(x,q,faRookie(p));drafted.push(q);done=true;num++;log.push({si,t:x,n:q.n,o:faO(q),k:'dr',p,a:q.a,y:q.y,s:q.s})}}
   if(!done){C.lfa.push(q);log.push({si,t:'FA',n:q.n,o:faO(q),k:'und',a:q.a})}})}
 /* 1) contracts run down */
 TIDS.forEach(x=>{const rank=new Map(plist(x).map((p,i)=>[p.q,i]));
  faAllQ(x).forEach(q=>{if(q.y==null)return;q.y--;if(q.y>0)return;const o=faO(q),rk=rank.get(q);
   if(R()<(rk<3?.88:rk<8?.75:q.tw?.5:.45)){Object.assign(q,faDeal(o,q.tw&&(o<74||faStd(x)>=(x===me?14:15))));log.push({si,t:x,n:q.n,o,k:q.tw?'tw':'re',y:q.y,s:q.s})}
   else{faRemove(x,q);q.tw=0;C.lfa.push(q);log.push({si,t:x,n:q.n,o,k:'rel'})}})});
 /* 2) everyone fills to 14 (often 15) standard + up to 3 two-way; your team keeps one standard spot for you */
 const order=shuffle(TIDS.slice());
 const sign=x=>{const q=faPick(x);if(!q)return false;C.lfa.splice(C.lfa.indexOf(q),1);const d=faDeal(faO(q));faAdd(x,q,d);log.push({si,t:x,n:q.n,o:faO(q),k:'sig',y:d.y,s:d.s});return true};
 for(let round=0;round<8;round++)order.forEach(x=>{const min=x===me?13:14;if(faStd(x)<min)sign(x)});
 order.forEach(x=>{const cap=x===me?14:15;if(faStd(x)<cap&&R()<.5)sign(x)});
 order.forEach(x=>{while(faTwN(x)<3&&R()<.75){const q=faPick(x,73);if(!q)break;C.lfa.splice(C.lfa.indexOf(q),1);faAdd(x,q,faDeal(faO(q),1));log.push({si,t:x,n:q.n,o:faO(q),k:'tw'})}});
 /* 3) full teams may swap their worst standard contract for a better free agent */
 order.forEach(x=>{if(R()>.35||!C.lfa.length)return;const std=faAllQ(x).filter(q=>!q.tw).sort((a,b)=>faO(a)-faO(b)),w=std[0],best=C.lfa.slice().sort((a,b)=>faO(b)-faO(a))[0];
  if(w&&best&&faO(best)>=faO(w)+3){faRemove(x,w);w.tw=0;C.lfa.push(w);log.push({si,t:x,n:w.n,o:faO(w),k:'rel'});C.lfa.splice(C.lfa.indexOf(best),1);const d=faDeal(faO(best));faAdd(x,best,d);log.push({si,t:x,n:best.n,o:faO(best),k:'sig',y:d.y,s:d.s})}});
 /* 4) the market keeps its best 160; the rest leave the league */
 C.lfa.sort((a,b)=>faO(b)-faO(a));if(C.lfa.length>160)C.lfa.length=160;
 TIDS.forEach(x=>{const R_=T[x][sp()],by=(a,b)=>faO(b)-faO(a);R_.E.sort(by);R_.L.sort(by)});
 C.falog=(C.falog||[]).filter(e=>e.si>=si-1).concat(log)}
const _fsLF=finishSeason;finishSeason=function(){const si=C.si;const r=_fsLF.apply(this,arguments);try{lgFreeAgency(si);save()}catch(e){console.error(e)}return r};

/* UI */
const faTag=e=>e.k==='dr'?t('faDr',{p:e.p}):e.k==='und'?t('faUnd'):t(e.k==='sig'?'faSig':e.k==='re'?'faRe':e.k==='tw'?'faTw':e.k==='ret'?'faRet':'faRel');
function faRows(L){return L.map(e=>`<div class="kv${e.me?' bme':''}"><span><b>${e.t}</b> ${esc(e.n)} <small class="mute">${faTag(e)}${e.a?' · '+t('faAge',{a:e.a}):''}${e.nn?' · '+esc(t('faReb',{n:e.nn})):''}${e.y?' · '+t('faYr',{y:e.y}):''}${e.s?' · $'+e.s+'M':''}</small></span><b>${e.o}</b></div>`).join('')}
function faAvailCard(){const L=(C.lfa||[]).slice().sort((a,b)=>faO(b)-faO(a)),all=ui.faAll,sh=all?L:L.slice(0,8);
 return`<section class="card"><div class="mmk">${t('faAvail')} <small class="mute">· ${L.length}</small></div>${sh.length?sh.map(q=>`<div class="kv"><span>${esc(q.n)} <small class="mute">${esc(q.pl||t('posSh')[q.g])} · ${t('faAge',{a:faAge(q)})}</small></span><b>${faO(q)}</b></div>`).join(''):`<p class="small mute">${t('faNone')}</p>`}
 ${L.length>8?`<button class="btn ghost full" onclick="ui.faAll=!ui.faAll;render()">${t(all?'faLess':'faAll')}</button>`:''}</section>`}
function faProCard(){const L=(C.lprosp||[]).slice().sort((a,b)=>(faO(b)+b.pot*.5)-(faO(a)+a.pot*.5)).slice(0,6);if(!L.length)return'';
 return`<section class="card"><div class="mmk">${t('faPro')}</div>${L.map(q=>`<div class="kv"><span>${esc(q.n)} <small class="mute">${esc(q.pl)}${q.col?' · '+esc(q.col):''} · ${t('faProL',{a:q.a,y:q.cy})}</small></span><b>${faO(q)}</b></div>`).join('')}</section>`}
function faSummerCard(si){const me=myTm(),A=(C.falog||[]).filter(e=>e.si===si&&(e.k!=='rel'||e.t===me)&&e.k!=='und'&&!(e.k==='ret'&&e.t==='FA')),mine=A.filter(e=>e.t===me),oth=A.filter(e=>e.t!==me).sort((a,b)=>b.o-a.o);
 const M=mine.sort((a,b)=>b.o-a.o).slice(0,4).map(e=>Object.assign({me:1},e)),L=M.concat(oth.slice(0,8-M.length));if(!L.length)return'';
 return`<section class="card"><div class="mmk">${t('faT')} — ${t('faSum')}</div>${faRows(L)}</section>`}
const _ttLF=tabTeam;tabTeam=function(){let h=_ttLF.apply(this,arguments);const S=C.S;if(!S||S.k!=='nba'||!faOn())return h;
 const id=S.team,all=typeof nbaAll==='function'?nbaAll(id,1):faAllQ(id);
 h=h.replace(t('rost10'),t('rostN',{s:all.filter(q=>!q.tw).length+1,w:all.filter(q=>q.tw).length}));
 return h+faSummerCard(C.si-1)+faAvailCard()+faProCard()};
const _srLF=scReady;scReady=function(){const h=_srLF.apply(this,arguments);if(C.lvl!=='nba'||!faOn())return h;const c=faSummerCard(C.si-1);if(!c)return h;
 const n=h.lastIndexOf('</section>');return n<0?h+c:h.slice(0,n+10)+c+h.slice(n+10)};
try{if(C&&C.pool){faInit()}}catch(e){}
