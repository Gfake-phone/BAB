/* Hoop Builder — league free agency (2026-27 lists only).
   Unsigned players live in C.lfa. Every summer contracts run down: expiring players re-sign or hit the market,
   then teams fill to 14-15 standard contracts (+ up to 3 two-way), and full teams may upgrade their 15th man.
   Loaded after roster.js. */
Object.assign(I18N.en,{
 faT:'FREE AGENCY',faAvail:'AVAILABLE FREE AGENTS',faNone:'No free agents left.',faAll:'SHOW ALL',faLess:'SHOW LESS',
 faSig:'SIGNED',faLeft:'TURNS DOWN THE RENEWAL',capT:'SALARY CAP',capPay:'PAYROLL',capLv:['UNDER THE CAP','OVER THE CAP','IN THE TAX','OVER THE 1ST APRON','OVER THE 2ND APRON'],capRows:['Salary cap','Luxury tax','1st apron','2nd apron'],capD:['Can sign free agents with cap space.','Can use the mid-level exception ($15.1M) in free agency.','Pays the luxury tax; can still use the mid-level exception.','Only the taxpayer mid-level ($6.1M) and minimum deals; trades must match salary.','Only minimum deals, no money back in trades: renewals get cheaper and players may leave.'],capNoRoom:'This team has no cap room to offer more.',faDr:v=>`DRAFTED #${v.p}`,faReb:v=>`reborn as ${v.n}`,faPro:'COLLEGE PROSPECTS',faProL:v=>`${v.a} yrs · ${v.y} yr${v.y>1?'s':''} to the draft`,faUnd:'UNDRAFTED',faRet:'RETIRED',faAge:v=>`${v.a} yrs old`,faRe:'RE-SIGNED',faTw:'TWO-WAY',faRel:'RELEASED',faSum:'SUMMER MOVES',
 rostN:v=>`ROSTER ${v.s}/15 · ${v.w}/3 TWO-WAY · YOU INCLUDED`,faYr:v=>`${v.y} yr${v.y>1?'s':''}`
});
Object.assign(I18N.it,{
 faT:'FREE AGENCY',faAvail:'FREE AGENT DISPONIBILI',faNone:'Nessun free agent rimasto.',faAll:'MOSTRA TUTTI',faLess:'MOSTRA MENO',
 faSig:'FIRMA',faLeft:'RIFIUTA IL RINNOVO',capT:'SALARY CAP',capPay:'MONTE INGAGGI',capLv:['SOTTO IL CAP','SOPRA IL CAP','PAGA LA LUXURY TAX','SOPRA IL 1° APRON','SOPRA IL 2° APRON'],capRows:['Salary cap','Luxury tax','1° apron','2° apron'],capD:['Può firmare free agent con lo spazio salariale.','Può usare la mid-level exception ($15,1M) in free agency.','Paga la luxury tax; può ancora usare la mid-level exception.','Solo mid-level ridotta ($6,1M) e contratti al minimo; negli scambi gli stipendi devono pareggiare.','Solo contratti al minimo e niente soldi in più negli scambi: i rinnovi si abbassano e i giocatori possono andarsene.'],capNoRoom:'Questa squadra non ha spazio salariale per offrire di più.',faDr:v=>`SCELTO AL DRAFT #${v.p}`,faReb:v=>`rinasce come ${v.n}`,faPro:'PROSPETTI AL COLLEGE',faProL:v=>`${v.a} anni · ${v.y} ${v.y>1?'anni':'anno'} al draft`,faUnd:'NON SCELTO',faRet:'SI RITIRA',faAge:v=>`${v.a} anni`,faRe:'RINNOVA',faTw:'TWO-WAY',faRel:'TAGLIATO',faSum:'MOVIMENTI ESTIVI',
 rostN:v=>`ROSA ${v.s}/15 · ${v.w}/3 TWO-WAY · TE COMPRESO`,faYr:v=>`${v.y} ${v.y>1?'anni':'anno'}`
});
function faParse(str){return str?str.split('|').map(s=>{const[n,o,g,lab,r,sal,y,tw]=s.split('~');return{n,o:+o,r:[...r].map(c=>NBA26_LV[parseInt(c,36)]),ps:g.split(''),pl:lab,s:+sal,y:+y,tw:+tw,g:g[0]}}):[]}
const faOn=()=>typeof NBA26_FA!=='undefined'&&sp()==='C'&&C&&C.rost;
const faNorm=n=>String(n).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\./g,'').replace(/\b(jr|sr|ii|iii|iv)\b/g,'').replace(/[^a-z]/g,'');
/* age in the current season: 2025-26 age + 1 (unknown = young player, 24) */
function faAge(q){if(q.a==null){const a=typeof NBA26_AGE!=='undefined'&&NBA26_AGE[faNorm(q.n)];q.a=(a||23)+1}return q.a}
/* over 30 and 75 or less: the older and weaker, the likelier to retire */
const faRetP=(a,o)=>a>=36?clamp(.18+(a-36)*.2+(85-o)*.02,.1,.95):a>30&&o<=75?clamp(.1+(a-31)*.08+(75-o)*.012,.1,.8):0;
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
const faRookie=p=>p<=30?{s:Math.round((p<=5?9-(p-1)*1.1:p<=14?3.5-(p-6)*.17:2.4-(p-15)*.04)*capK()*100)/100,y:4,tw:0}:{s:SCAP('min'),y:2,tw:0};
/* ---- salary cap, tax line and the two aprons (2026-27 figures), growing about 6.5% a year ---- */
const CAP0={cap:164.961,floor:148.465,tax:200.428,ap1:209.015,ap2:221.686,mle:15.1,tmle:6.1,min:1.4};
const capK=()=>Math.pow(1.065,(C&&C.capY)||0);
const SCAP=k=>Math.round(CAP0[k]*capK()*(C&&C.gm&&C.gm.rules&&C.gm.rules.cap===0&&k!=='min'?100:1)*100)/100;
function payroll(x){let s=faAllQ(x).filter(q=>!q.tw).reduce((a,q)=>a+(+q.s||0),0);if(x===myTm()&&C.nba&&C.nba.c)s+=+C.nba.c.sal||0;return Math.round(s*100)/100}
const capTier=p=>p<SCAP('cap')?0:p<SCAP('tax')?1:p<SCAP('ap1')?2:p<SCAP('ap2')?3:4;
/* what a team can pay an outside free agent: cap space, else the mid-level exception (non-taxpayer up to the first apron,
   taxpayer up to the second), else only the minimum. One exception per summer. */
function faRoom(x,used){const p=payroll(x),mn=SCAP('min');if(p<SCAP('cap'))return Math.max(SCAP('cap')-p,!used?Math.min(SCAP('mle'),SCAP('ap1')-p):0,mn);
 if(used)return mn;if(p+mn<=SCAP('ap1'))return Math.max(mn,Math.min(SCAP('mle'),SCAP('ap1')-p));if(p+mn<=SCAP('ap2'))return Math.max(mn,Math.min(SCAP('tmle'),SCAP('ap2')-p));return mn}
/* market value; players who sat unsigned ask for less */
function faAsk(q){return Math.max(SCAP('min'),Math.round(faDeal(faO(q)).s*Math.pow(.82,q.fy||0)*100)/100)}
/* trades: under the cap anything goes; over it incoming salary is matched (125% + $250K), over the first apron 100%, over the second only less money back */
function capTradeOK(a,qa,b,qb){const sa=+qa.s||0,sb=+qb.s||0,ok=(x,out,inn)=>{const p=payroll(x)-out+inn;if(p<=SCAP('cap'))return true;if(p>SCAP('ap2'))return inn<=out;if(p>SCAP('ap1'))return inn<=out+.1;return inn<=out*1.25+.25};
 return ok(a,sa,sb)&&ok(b,sb,sa)}
/* contract by overall: salary in $M, years */
function faDeal(o,tw){if(tw)return{s:0,y:1,tw:1};
 /* calibrated on the real 2026-27 payrolls; max contract = 35% of the cap */
 const s=Math.min(.35*164.961,o>=88?38+(o-88)*2.5:o>=84?24+(o-84)*3.5:o>=80?12+(o-80)*3:o>=76?5+(o-76)*2.4:o>=72?2.8+(o-72)*.6:o>=68?1.6+(o-68)*.25:1.4)*capK();
 return{s:Math.round(s*100)/100,y:o>=80?ri(2,4):o>=75?ri(1,3):ri(1,2),tw:0}}
function faInit(){if(!faOn())return;if(!C.lfa||C.lfaV!==C.rostV){C.lfa=faParse(NBA26_FA);C.lfaV=C.rostV;C.falog=[];C.lprosp=null}
 if(!C.lprosp){C.lprosp=[];for(let i=0;i<LP_N;i++)C.lprosp.push(faProspect())}
 /* older saves had a small college pool: grow it to full draft classes */
 while(C.lprosp.length<LP_N)C.lprosp.push(faProspect())}
/* college pool sized so that each summer about 58-60 players enter the draft (two full rounds) */
const LP_N=150,LP_CLASS=()=>ri(56,60);
const _riLF=rostInit;rostInit=function(){const r=_riLF.apply(this,arguments);try{faInit()}catch(e){}return r};
const faAllQ=x=>{const R_=T[x][sp()];return R_.E.concat(R_.L)};
const faStd=x=>faAllQ(x).filter(q=>!q.tw).length,faTwN=x=>faAllQ(x).filter(q=>q.tw).length;
function faAdd(x,q,deal){const R_=T[x][sp()],pos=q.g||(q.ps&&q.ps[0])||'E';Object.assign(q,deal);q.g=pos;R_[pos].push(q)}
function faRemove(x,q){const R_=T[x][sp()];['E','L'].forEach(p=>{const i=R_[p].indexOf(q);if(i>=0){R_[p].splice(i,1);q.g=p}})}
/* pick a free agent: fill the thinner side first, best players usually go first */
function faPick(x,maxO,fit){const R_=T[x][sp()],nE=R_.E.length,nL=R_.L.length,need=nL<6?'L':nE<7?'E':null;
 let pool=C.lfa.filter(q=>(maxO==null||faO(q)<=maxO)&&(!fit||fit(q)));if(need){const pp=pool.filter(q=>(q.g||q.ps[0])===need);if(pp.length)pool=pp}
 if(!pool.length)return null;pool.sort((a,b)=>faO(b)-faO(a));return pool[R()<.55?0:ri(0,Math.min(4,pool.length-1))]}
function lgFreeAgency(si){if(!faOn())return;faInit();const me=myTm(),log=[],gmFA=C.mode==='gm'&&C.gm&&C.gm.rules&&C.gm.rules.fa!==0;
 C.lfa&&C.lfa.forEach(q=>{delete q.bird});
 C.capY=(C.capY||0)+1;
 /* 0) everyone ages a year; veterans over 30 rated 75 or less may retire */
 TIDS.forEach(x=>faAllQ(x).forEach(q=>{q.a=faAge(q)+1;const o=faO(q);if(R()<faRetP(q.a,o)){faRemove(x,q);const nb=faProspect();nb.nw=1;C.lprosp.push(nb);log.push({si,t:x,n:q.n,o,k:'ret',a:q.a,nn:nb.n})}}));
 C.lfa=C.lfa.filter(q=>{q.a=faAge(q)+1;const o=faO(q);if(R()<faRetP(q.a,o)){const nb=faProspect();nb.nw=1;C.lprosp.push(nb);log.push({si,t:'FA',n:q.n,o,k:'ret',a:q.a,nn:nb.n});return false}return true});
 /* 0b) young players with potential grow, veterans fade */
 const dev=(q,x)=>{if(typeof faDev==='function'&&!q.me){faDev(q,x);return}const o=faO(q);let d=0;if(q.pot&&q.a<=27&&o<q.pot)d=Math.min(q.pot-o,ri(0,3));else if(q.a>=36)d=-ri(1,3);else if(q.a>=33)d=-ri(0,2);if(d)faSetO(q,o+d)};
 TIDS.forEach(x=>faAllQ(x).forEach(q=>dev(q,x)));C.lfa.forEach(q=>dev(q,null));
 /* 0c) college: a year older and better; the finished class enters the draft */
 const grads=[];C.lprosp=C.lprosp.filter(q=>{if(q.nw){delete q.nw;return true}q.a++;q.cy--;const o=faO(q);if(o<q.pot)faSetO(q,Math.min(q.pot,o+ri(1,4)));if(q.cy<=0){grads.push(q);return false}return true});
 /* early entrants fill the class up to two full rounds: the best underclassmen declare */
 const want=LP_CLASS();if(grads.length<want){const early=C.lprosp.filter(q=>!q.nw).sort((a,b)=>(faO(b)+b.pot*.5)-(faO(a)+a.pot*.5)).slice(0,want-grads.length);early.forEach(q=>{C.lprosp.splice(C.lprosp.indexOf(q),1);grads.push(q)})}
 while(C.lprosp.length<LP_N)C.lprosp.push(faProspect());
 /* draft order and pick owners (traded picks, protections) come from picks.js when it is loaded */
 const ord0=typeof draftOrd==='function'?draftOrd():TIDS.slice().sort((a,b)=>(C.str[a]||.5)-(C.str[b]||.5)),slots=typeof pkSlots==='function'?pkSlots(ord0,si,log):ord0.map((x,i)=>({w:x,o:x,n:i+1}));
 if(grads.length){grads.sort((a,b)=>(faO(b)+b.pot*.5)-(faO(a)+a.pot*.5));if(typeof draftReorder==='function'){const ng=draftReorder(grads,slots);grads.length=0;ng.forEach(q=>grads.push(q))}const ord=slots;let pk=0,num=0;const drafted=[];
  grads.forEach(q=>{delete q.cy;let done=false;for(let k=0;k<ord.length&&!done&&pk<ord.length;k++){const sl=ord[pk%ord.length],x=sl.w;pk++;const p=sl.n,cap=x===me?14:15;
    /* every team uses its pick: if the roster is full, the least useful standard contract is cut */
    if(faStd(x)>=cap){const w=faWorst(x,q,drafted);
     /* 2nd round: the least useful player is cut, and that can be the rookie himself (his rights go to free agency) */
     const rv=faO(q)+Math.max(0,(q.pot||0)-faO(q))*.5,wv=w?faO(w)+(faAge(w)<=25&&w.pot?Math.max(0,w.pot-faO(w))*.5:0)-(faAge(w)>=32?(faAge(w)-31)*.8:0):-1;
     if(p>30&&w&&rv<wv&&!(C.mode==='gm'&&C.gm&&x===C.gm.team)){Object.assign(q,faRookie(p));C.lfa.push(q);done=true;num++;log.push({si,t:x,n:q.n,o:faO(q),k:'dr',p,a:q.a,via:sl.o!==x?sl.o:undefined});log.push({si,t:x,n:q.n,o:faO(q),k:'rel',a:q.a});continue}
     if(w){faRemove(x,w);w.tw=0;C.lfa.push(w);log.push({si,t:x,n:w.n,o:faO(w),k:'rel',a:w.a})}}
    if(faStd(x)<cap){faAdd(x,q,faRookie(p));drafted.push(q);done=true;num++;log.push({si,t:x,n:q.n,o:faO(q),k:'dr',p,a:q.a,y:q.y,s:q.s,via:sl.o!==x?sl.o:undefined})}}
   if(!done){C.lfa.push(q);log.push({si,t:'FA',n:q.n,o:faO(q),k:'und',a:q.a})}})}
 if(typeof pkAfterDraft==='function')pkAfterDraft(si,log);
 /* 1) contracts run down */
 TIDS.forEach(x=>{const rank=new Map(plist(x).map((p,i)=>[p.q,i]));
  faAllQ(x).forEach(q=>{if(q.y==null)return;q.y--;if(q.y>0){if(q.sN){q.s=q.sN;delete q.sN}else if(!q.tw&&q.s)q.s=Math.round(q.s*1.065*100)/100;return}const o=faO(q),rk=rank.get(q);
   if(gmFA&&x===C.gm.team){faRemove(x,q);q.bird=x;q.birdSi=si;q.tw=0;q.fy=0;C.lfa.push(q);log.push({si,t:x,n:q.n,o,k:'left'});return}
   if(R()<(rk<3?.92:rk<8?.82:q.tw?.5:.55)){const tw=q.tw&&(o<74||faStd(x)>=(x===me?14:15));
    if(tw){Object.assign(q,faDeal(o,1));log.push({si,t:x,n:q.n,o,k:'tw',y:1});return}
    /* Bird rights: the team can go over the cap to keep him, but the deeper into the tax/aprons, the lower the offer */
    const d=faDeal(o),ask=d.s,after=payroll(x)-(+q.s||0)+ask,f=after<SCAP('tax')?1:after<SCAP('ap1')?.9:after<SCAP('ap2')?.8:.66,offer=Math.round(Math.max(SCAP('min'),ask*f*(.94+R()*.08))*100)/100,ratio=offer/ask;
    const acc=ratio>=1?1:ratio>=.97?.95:ratio>=.88?.72:ratio>=.78?.4:.15;
    if(R()<acc){Object.assign(q,{s:offer,y:d.y,tw:0});log.push({si,t:x,n:q.n,o,k:'re',y:q.y,s:q.s})}
    /* young players are restricted free agents: their team usually matches the offer sheet */
    else if(faAge(q)<=25&&after<SCAP('ap2')&&R()<.75){Object.assign(q,{s:ask,y:d.y,tw:0});log.push({si,t:x,n:q.n,o,k:'re',y:q.y,s:q.s})}
    else{faRemove(x,q);q.tw=0;q.fy=0;C.lfa.push(q);log.push({si,t:x,n:q.n,o,k:'left',ofr:offer,ask})}}
   else{faRemove(x,q);q.tw=0;q.fy=0;C.lfa.push(q);log.push({si,t:x,n:q.n,o,k:'rel'})}})});
 if(!gmFA)lfaFill(si,log,me);
 C.falog=(C.falog||[]).filter(e=>e.si>=si-1).concat(log)}
const _fsLF=finishSeason;finishSeason=function(){const si=C.si;const r=_fsLF.apply(this,arguments);try{lgFreeAgency(si);save()}catch(e){console.error(e)}return r};

/* UI */
const faTag=e=>e.k==='dr'?t('faDr',{p:e.p}):e.k==='und'?t('faUnd'):t(e.k==='sig'?'faSig':e.k==='re'?'faRe':e.k==='tw'?'faTw':e.k==='ret'?'faRet':e.k==='left'?'faLeft':'faRel');
function faRows(L){return L.map(e=>`<div class="kv${e.me?' bme':''}"><span><b>${e.t}</b> ${esc(e.n)} <small class="mute">${faTag(e)}${e.a?' · '+t('faAge',{a:e.a}):''}${e.nn?' · '+esc(t('faReb',{n:e.nn})):''}${e.y?' · '+t('faYr',{y:e.y}):''}${e.s?' · $'+e.s+'M':''}${e.k==='left'?' · $'+e.ofr+'M / $'+e.ask+'M':''}</small></span><b>${e.o}</b></div>`).join('')}
function faAvailCard(){const L=(C.lfa||[]).slice().sort((a,b)=>faO(b)-faO(a)),all=ui.faAll,sh=all?L:L.slice(0,8);
 return`<section class="card"><div class="mmk">${t('faAvail')} <small class="mute">· ${L.length}</small></div>${sh.length?sh.map(q=>`<div class="kv"><span>${esc(q.n)} <small class="mute">${esc(q.pl||t('posSh')[q.g])} · ${t('faAge',{a:faAge(q)})}</small></span><b>${faO(q)}</b></div>`).join(''):`<p class="small mute">${t('faNone')}</p>`}
 ${L.length>8?`<button class="btn ghost full" onclick="ui.faAll=!ui.faAll;render()">${t(all?'faLess':'faAll')}</button>`:''}</section>`}
function faProCard(){const L=(C.lprosp||[]).slice().sort((a,b)=>(faO(b)+b.pot*.5)-(faO(a)+a.pot*.5)).slice(0,6);if(!L.length)return'';
 return`<section class="card"><div class="mmk">${t('faPro')}</div>${L.map(q=>`<div class="kv"><span>${esc(q.n)} <small class="mute">${esc(q.pl)}${q.col?' · '+esc(q.col):''} · ${t('faProL',{a:q.a,y:q.cy})}</small></span><b>${faO(q)}</b></div>`).join('')}</section>`}
const capM=v=>'$'+(Math.round(v*10)/10).toFixed(1).replace('.',P.lang==='it'?',':'.')+'M';
function capCard(x){const p=payroll(x),tr=capTier(p),mx=SCAP('ap2')*1.08,pc=v=>Math.min(100,v/mx*100).toFixed(1);
 const marks=['cap','tax','ap1','ap2'].map((k,i)=>`<em style="left:${pc(SCAP(k))}%" title="${t('capRows')[i]}"></em>`).join('');
 return`<section class="card"><div class="mmk">${t('capT')} — <span class="chl l${tr<=1?3:tr===2?2:tr===3?1:0}">${t('capLv')[tr]}</span></div>
 <div class="chb"><i class="l${tr<=1?3:tr===2?2:tr===3?1:0}" style="width:${pc(p)}%"></i>${marks}</div><div class="chn"><b>${capM(p)}</b> ${t('capPay').toLowerCase()}</div>
 ${['cap','tax','ap1','ap2'].map((k,i)=>`<div class="kv"><span>${t('capRows')[i]}</span><b>${capM(SCAP(k))}</b></div>`).join('')}<p class="small mute">${t('capD')[tr].replace(/\$15[.,]1M/,capM(SCAP('mle'))).replace(/\$6[.,]1M/,capM(SCAP('tmle')))}</p></section>`}
function faSummerCard(si){const me=myTm(),A=(C.falog||[]).filter(e=>e.si===si&&((e.k!=='rel'&&e.k!=='left')||e.t===me)&&e.k!=='und'&&!(e.k==='ret'&&e.t==='FA')),mine=A.filter(e=>e.t===me),oth=A.filter(e=>e.t!==me).sort((a,b)=>b.o-a.o);
 const M=mine.sort((a,b)=>b.o-a.o).slice(0,4).map(e=>Object.assign({me:1},e)),L=M.concat(oth.slice(0,8-M.length));if(!L.length)return'';
 return`<section class="card"><div class="mmk">${t('faT')} — ${t('faSum')}</div>${faRows(L)}</section>`}
const _ttLF=tabTeam;tabTeam=function(){let h=_ttLF.apply(this,arguments);const S=C.S;if(!S||S.k!=='nba'||!faOn())return h;
 const id=S.team,all=faAllQ(id);
 h=h.replace(t('rost10'),t('rostN',{s:Math.min(15,all.filter(q=>!q.tw).length+1),w:all.filter(q=>q.tw).length}));
 return h+capCard(id)+faSummerCard(C.si-1)+faAvailCard()+faProCard()};
const _srLF=scReady;scReady=function(){const h=_srLF.apply(this,arguments);if(C.lvl!=='nba'||!faOn())return h;const c=faSummerCard(C.si-1);if(!c)return h;
 const n=h.lastIndexOf('</section>');return n<0?h+c:h.slice(0,n+10)+c+h.slice(n+10)};
try{if(C&&C.pool){faInit()}}catch(e){}

/* your own free agency: other teams can only offer what their cap situation allows; your team (Bird rights) offers less when deep in the aprons */
const _gfaC=genFA;genFA=function(){const L=_gfaC.apply(this,arguments);try{if(!faOn()||!L||!L.length)return L;const me=C.nba&&C.nba.t,mine=+(C.nba&&C.nba.c&&C.nba.c.sal)||0;
 L.forEach(f=>{if(f.k==='own'){const p=payroll(f.t)-mine+f.sal,fc=p<SCAP('tax')?1:p<SCAP('ap1')?.92:p<SCAP('ap2')?.82:.7;f.sal=f.base=Math.round(f.sal*fc*10)/10;return}
  const roomOf=x=>{const p=payroll(x)-(x===me?mine:0);return p<SCAP('cap')?Math.max(SCAP('cap')-p,Math.min(SCAP('mle'),SCAP('ap1')-p)):p+SCAP('min')<=SCAP('ap1')?Math.min(SCAP('mle'),SCAP('ap1')-p):p+SCAP('min')<=SCAP('ap2')?Math.min(SCAP('tmle'),SCAP('ap2')-p):SCAP('min')};
  let room=Math.max(SCAP('min'),roomOf(f.t));if(f.sal>room){const alt=TIDS.filter(x=>x!==me&&!L.some(o=>o!==f&&o.t===x)).map(x=>[x,roomOf(x)]).sort((a,b)=>b[1]-a[1])[0];
   if(alt&&alt[1]>room){f.t=alt[0];room=alt[1]}f.sal=f.base=Math.round(Math.min(f.sal,room)*10)/10}f.cap=Math.round(room*10)/10});}catch(e){console.error(e)}return L};
const _fmC=faMod;faMod=function(i,k,d){const f=C.fa&&C.fa[i];if(f&&k==='sal'&&d>0&&f.cap!=null&&f.sal>=f.cap-.05){ui.faMsg=t('capNoRoom');render();return}return _fmC.apply(this,arguments)};
/* steps 2–4 of the summer: AI teams fill their rosters, two-way deals, swaps, market trim.
   gm=true when the GM ran his own free agency: his team only gets minimum deals to reach 13. */
function lfaFill(si,log,me,gm){const skip=x=>gm&&x===C.gm.team;
 /* 2) everyone fills to 14 (often 15) standard + up to 3 two-way; your team keeps one standard spot for you */
 const order=shuffle(TIDS.slice());
 const mle={};
 /* a free agent signs if the team can pay at least 85% of his ask; late in the summer short-handed teams fill with players on (near) minimum deals */
 const sign=(x,late)=>{const room=faRoom(x,mle[x]),fit=q=>late||faAsk(q)*.85<=room+1e-6;const q=faPick(x,null,fit);if(!q)return false;
  const ask=faAsk(q),p0=payroll(x);let sal=Math.round(Math.min(ask,room)*100)/100;if(late)sal=Math.max(SCAP('min'),Math.min(sal,SCAP('min')*1.5));
  C.lfa.splice(C.lfa.indexOf(q),1);const d=faDeal(faO(q));d.s=sal;if(sal>SCAP('min')+.01&&p0+sal>SCAP('cap'))mle[x]=1;delete q.fy;faAdd(x,q,d);log.push({si,t:x,n:q.n,o:faO(q),k:'sig',y:d.y,s:d.s});return true};
 for(let round=0;round<8;round++)order.forEach(x=>{if(skip(x))return;const min=x===me?13:14;if(faStd(x)<min)sign(x)});
 order.forEach(x=>{const min=x===me?13:14;let g=0;while(faStd(x)<min&&g++<6&&sign(x,1));});
 order.forEach(x=>{if(skip(x))return;const cap=x===me?14:15;if(faStd(x)<cap&&R()<.5)sign(x)});
 order.forEach(x=>{if(skip(x))return;while(faTwN(x)<3&&R()<.75){const q=faPick(x,73);if(!q)break;C.lfa.splice(C.lfa.indexOf(q),1);faAdd(x,q,faDeal(faO(q),1));log.push({si,t:x,n:q.n,o:faO(q),k:'tw'})}});
 /* 3) full teams may swap their worst standard contract for a better free agent */
 order.forEach(x=>{if(skip(x)||R()>.35||!C.lfa.length)return;const std=faAllQ(x).filter(q=>!q.tw&&!(C.mode==='gm'&&C.gm&&x===C.gm.team&&log.some(e=>e.k==='dr'&&e.n===q.n))).sort((a,b)=>faO(a)-faO(b)),w=std[0],room=w?faRoom(x,mle[x]):0,best=C.lfa.filter(q=>faAsk(q)*.85<=room).sort((a,b)=>faO(b)-faO(a))[0];
  if(w&&best&&faO(best)>=faO(w)+3){faRemove(x,w);w.tw=0;C.lfa.push(w);log.push({si,t:x,n:w.n,o:faO(w),k:'rel'});C.lfa.splice(C.lfa.indexOf(best),1);const d=faDeal(faO(best));d.s=Math.round(Math.min(faAsk(best),room)*100)/100;if(d.s>SCAP('min')+.01)mle[x]=1;delete best.fy;faAdd(x,best,d);log.push({si,t:x,n:best.n,o:faO(best),k:'sig',y:d.y,s:d.s})}});
 C.lfa.forEach(q=>q.fy=(q.fy||0)+1);
 /* 4) the market keeps its best 160; the rest leave the league */
 C.lfa.sort((a,b)=>faO(b)-faO(a));if(C.lfa.length>160)C.lfa.length=160;
 TIDS.forEach(x=>{const R_=T[x][sp()],by=(a,b)=>faO(b)-faO(a);R_.E.sort(by);R_.L.sort(by)});
 if(gm){const x=C.gm.team;let g=0;while(faStd(x)<13&&g++<8){const q=C.lfa.filter(q=>faAsk(q)<=SCAP('min')*1.6).sort((a,b)=>faO(b)-faO(a))[0];if(!q)break;C.lfa.splice(C.lfa.indexOf(q),1);const d=faDeal(faO(q));d.s=SCAP('min');d.y=1;delete q.fy;faAdd(x,q,d);log.push({si,t:x,n:q.n,o:faO(q),k:'sig',y:1,s:d.s})}}
}
