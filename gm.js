/* Hoop Builder — GM MODE: you don't create a player, you take over an NBA team.
   Setup in 5 steps (mode, team, players, coach, hire), then the season hub with SEASON / TEAM / LEAGUE / HISTORY / SETTINGS.
   Uses the same 2026-27 rosters, contracts, salary cap, injuries, free agency, draft and minigames as the career.
   The GM save lives in its own slot: your player career is never touched. Colours follow the team you manage. Loaded last. */
const LSG='leggenda_gm_v1';
const GL=(it,en)=>P.lang==='it'?it:en;
/* head coaches 2026-27 (ESPN list) — ratings are game estimates */
const GM_HC={ATL:'Quin Snyder',BOS:'Joe Mazzulla',BKN:'Jordi Fernández',CHA:'Charles Lee',CHI:'Tiago Splitter',CLE:'Kenny Atkinson',DAL:'Dusty May',DEN:'David Adelman',DET:'J.B. Bickerstaff',GSW:'Steve Kerr',HOU:'Ime Udoka',IND:'Rick Carlisle',LAC:'Tyronn Lue',LAL:'JJ Redick',MEM:'Tuomas Iisalo',MIA:'Erik Spoelstra',MIL:'Taylor Jenkins',MIN:'Chris Finch',NOP:'Jamahl Mosley',NYK:'Mike Brown',OKC:'Mark Daigneault',ORL:'Sean Sweeney',PHI:'Nick Nurse',PHX:'Jordan Ott',POR:'Micah Nori',SAC:'Mike Woodson',SAS:'Mitch Johnson',TOR:'Darko Rajaković',UTA:'Will Hardy',WAS:'Adam Caporn'};
const GM_ELITE={'Erik Spoelstra':2,'Rick Carlisle':2,'Steve Kerr':2,'Tyronn Lue':2,'Mark Daigneault':2,'Joe Mazzulla':1.5,'Ime Udoka':1.2,'Chris Finch':1.2,'J.B. Bickerstaff':1,'Kenny Atkinson':1.2,'Nick Nurse':1.3,'Mike Brown':1,'Quin Snyder':.8,'Jamahl Mosley':.6,'Taylor Jenkins':.6,'JJ Redick':.4};
const GM_CK=['dev','off','def','cul','gm'];
const gmCkL=()=>GL(['SVILUPPO','ATTACCO','DIFESA','CULTURA','GESTIONE GARA'],['DEVELOPMENT','OFFENSE','DEFENSE','CULTURE','GAME MGMT']);
const gmCkLong=()=>GL(['SVILUPPO GIOCATORI','SCHEMA OFFENSIVO','SCHEMA DIFENSIVO','CULTURA DI SQUADRA','GESTIONE DELLA GARA'],['PLAYER DEVELOPMENT','OFFENSIVE SCHEME','DEFENSIVE SCHEME','CULTURE BUILDING','GAME MANAGEMENT']);
function gmCoachOf(x){const n=GM_HC[x]||'Coach',h=hsh(n),b=(GM_ELITE[n]||0);const v=GM_CK.map((k,i)=>clamp(Math.round(4.2+b*1.6+((h>>(i*4))&15)/15*3.2),2,11));return{n,t:x,r:v}}
const gmCAvg=c=>c.r.reduce((a,b)=>a+b,0)/c.r.length;
const GM_DIV={E:{Atlantic:['BOS','BKN','NYK','PHI','TOR'],Central:['CHI','CLE','DET','IND','MIL'],Southeast:['ATL','CHA','MIA','ORL','WAS']},W:{Northwest:['DEN','MIN','OKC','POR','UTA'],Pacific:['GSW','LAC','LAL','PHX','SAC'],Southwest:['DAL','HOU','MEM','NOP','SAS']}};
const gmDivOf=x=>{for(const c of['E','W'])for(const d in GM_DIV[c])if(GM_DIV[c][d].includes(x))return d;return''};
const gmCity=x=>({LAL:'LA Lakers',LAC:'LA Clippers'}[x]||T[x].name.replace(/\s+(Trail Blazers|\S+)$/,''));
const gmNick=x=>(T[x].name.match(/(Trail Blazers|\S+)$/)||[''])[0];

/* ---------- save slot ---------- */
const gmIsOn=()=>C&&C.mode==='gm';
save=function(){store.set(gmIsOn()?LSG:LS,C)};
const _jcG=jc;jc=function(){if(gmIsOn()&&C.gm&&T[C.gm.team])return[T[C.gm.team].c1,T[C.gm.team].c2];return _jcG.apply(this,arguments)};
function gmEnter(){const g=store.get(LSG);ui.gmOld=1;C=g&&g.mode==='gm'?g:null;if(C){gmBoot();ui.gtab=ui.gtab||'season';go(C.gm.stage==='setup'?'gmsetup':'gm')}else gmNew()}
function gmExit(){try{if(gmIsOn())save()}catch(e){}C=store.get(LS);try{if(C&&typeof migTier==='function')migTier(C)}catch(e){}ui.screen='home';render();window.scrollTo(0,0)}
function gmNew(){C={mode:'gm',pool:'C',sp:'C',lvl:'gm',pos:'E',si:0,id:Date.now(),name:'GM',gm:{stage:'setup',step:0,mode:'std',team:null,ti:0,builds:{},coach:null,cspin:null,rules:{cap:1,job:0,inj:1,km:'adv'},hist:[],news:[],rot:null,seasons:0}};
 rostInit();C.str=rosterStr();save();ui.gtab='season';go('gmsetup')}
function gmBoot(){if(!C.rost||T[TIDS[0]][sp()]!==C.rost[TIDS[0]])rostInit();if(typeof faInit==='function')faInit();if(!C.str)C.str=rosterStr();TIDS.forEach(x=>faAllQ(x).forEach(gmNum))}
const gmNum=q=>{if(q.num==null)q.num=hsh(q.n)%56;return q};

/* ---------- team numbers ---------- */
const gmAvail=x=>faAllQ(x).filter(q=>!(q.inj>0));
function gmRot(x){const L=gmAvail(x).filter(q=>!q.tw);if(x===C.gm.team&&C.gm.rot){const o=C.gm.rot;L.sort((a,b)=>{const ia=o.indexOf(a.n),ib=o.indexOf(b.n);return(ia<0?99:ia)-(ib<0?99:ib)||faO(b)-faO(a)})}else L.sort((a,b)=>faO(b)-faO(a));return L}
const GMW=[1.6,1.45,1.3,1.2,1.1,.85,.7,.55];
function gmQ(x){const L=gmRot(x).slice(0,8);let s=0,w=0;L.forEach((q,i)=>{s+=faO(q)*GMW[i];w+=GMW[i]});let v=w?s/w:70;if(x===C.gm.team&&C.gm.coach){const c=C.gm.coach.r;v+=(c[1]+c[2]-12)*.18+(c[3]-6)*.08}else{const c=gmCoachOf(x).r;v+=(c[1]+c[2]-12)*.12}return v}
const gmOvr=x=>Math.round(gmQ(x));
const gmRank=x=>TIDS.slice().sort((a,b)=>gmQ(b)-gmQ(a)).indexOf(x)+1;
const ord=n=>P.lang==='it'?n+'°':n+(n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th');
const money=v=>'$'+(Math.round(v*10)/10).toFixed(1)+'M';
function gmCrest(x,sz){const t=T[x];return`<i class="gcr" style="--c1:${t.c1};--c2:${t.c2};width:${sz||40}px;height:${sz||40}px;font-size:${Math.round((sz||40)*.3)}px"><s class="gcrt">${x}</s></i>`}
function gmJer(x,num){const t=T[x];return`<svg class="gjer" viewBox="0 0 60 64"><path d="M16 4 L24 4 Q30 12 36 4 L44 4 L46 14 Q50 16 54 14 L56 60 L4 60 L6 14 Q10 16 14 14 Z" fill="${t.c1}" stroke="${t.c2}" stroke-width="2.5"/><text x="30" y="27" text-anchor="middle" font-size="6.5" font-weight="800" fill="${t.c2}" font-family="system-ui">${esc(gmNick(x).toUpperCase().slice(0,10))}</text><text x="30" y="49" text-anchor="middle" font-size="19" font-weight="900" fill="${t.c2}" font-family="Impact,system-ui">${num}</text></svg>`}
const gmPos=q=>q.pl&&q.pl!=='?'?q.pl.split('/')[0]:(q.g||q.ps[0])==='L'?'C':'G';
const gmLast=n=>{const p=String(n).split(' ');let l=p[p.length-1];if(/^(Jr\.?|Sr\.?|II|III|IV)$/.test(l)&&p.length>2)l=p[p.length-2]+' '+l;return l};

/* ---------- setup wizard ---------- */
const GSTEPS=()=>GL(['REGOLE','SQUADRA','GIOCATORI','COACH','INGAGGIO'],['RULES','TEAM','PLAYERS','COACH','HIRE']);
function gmSteps(){const g=C.gm;return`<div class="gsteps"><button class="gback" onclick="gmBackStep()">◀</button>${GSTEPS().map((s,i)=>`<button class="gst${i===g.step?' on':''}${i<g.step?' done':''}" onclick="gmGoStep(${i})"><b>${i+1}</b><span>${s}</span></button>`).join('')}</div>`}
function gmBackStep(){const g=C.gm;if(g.step===0)gmExit();else{g.step--;save();render()}}
function gmGoStep(i){const g=C.gm;if(i<=g.step||(i===2&&g.team)){g.step=i;save();render()}}
function scGmSetup(){const g=C.gm;let body='',cta='';
 if(g.step===0){body=`<div class="gbanner">${GL('NUOVA MODALITÀ GM','NEW GM MODE')}</div><p class="gsub">${GL('Niente giocatore da creare: prendi in mano una squadra NBA 2026-27 e gestiscila stagione dopo stagione.','No player to build: take over a 2026-27 NBA team and run it season after season.')}</p>
  <div class="gopts">${(()=>{const r=g.rules,rule=(k,on,a,b,flip)=>`<button class="gopt grt${on?' on':''}" onclick="gmRuleT('${k}')"><span><b>${a}</b><small>${b}</small></span><em>${on?'ON':'OFF'}</em></button>`;
   return`<div class="gopt on gmain"><b>${GL('GENERAL MANAGER','GENERAL MANAGER')}</b><small>${GL('Parti con le regole NBA. Se vuoi giocare più libero, spegni qui sotto le regole che non ti piacciono (si possono cambiare anche dopo, nelle opzioni).','You start with NBA rules. Want more freedom? Turn off below the rules you don\'t like (you can change them later in the options too).')}</small></div>
   <div class="gsub gsmall">${GL('REGOLE','RULES')}</div>`
   +rule('cap',r.cap!==0,GL('SALARY CAP E APRON','SALARY CAP & APRONS'),GL('Monte ingaggi, luxury tax e apron limitano rinnovi, mercato e scambi.','Payroll, luxury tax and aprons limit renewals, free agency and trades.'))
   +rule('inj',r.inj!==0,GL('INFORTUNI','INJURIES'),GL('I giocatori si fanno male e saltano partite.','Players get hurt and miss games.'))
   +rule('job',r.job===0,GL('POSTO DI LAVORO A RISCHIO','JOB ON THE LINE'),GL('Il proprietario può licenziarti se manchi gli obiettivi.','The owner can fire you if you miss the goals.'))
   +(r.job===0?`<div class="gsafe"><b>${GL('ANNI AL SICURO','SAFE YEARS')}</b><small>${GL('Stagioni iniziali in cui non puoi essere licenziato.','First seasons in which you cannot be fired.')}</small><div class="gsafeb">${[0,1,2,3].map(v=>`<button class="${(r.safe||0)===v?'on':''}" onclick="C.gm.rules.safe=${v};save();render()">${v?v+' '+GL(v>1?'anni':'anno',v>1?'yrs':'yr'):GL('Nessuno','None')}</button>`).join('')}</div></div>`:'')})()}</div>`;
  cta=`<button class="gcta" onclick="C.gm.step=1;save();render()">${GL('SCEGLI LA SQUADRA','PICK THE TEAM')} →</button>`}
 else if(g.step===1){const x=TIDS[((g.ti%30)+30)%30],t=T[x],best=gmRot(x).slice().sort((a,b)=>faO(b)-faO(a)).slice(0,3).map(gmNum),c=gmCoachOf(x),pay=payroll(x);
  body=`<div class="gtsel"><button onclick="C.gm.ti--;render()">‹</button><span>${(g.ti%30+30)%30+1} / 30</span><button onclick="C.gm.ti++;render()">›</button></div>
  <div class="gthero" style="--c1:${t.c1};--c2:${t.c2};--c3:${gmC3(x)};--ink:${gmInk(t.c1)}"><i class="gth-st"></i><div class="gth-tx">${gmCrest(x,52)}<span><h2 style="--fs:${(l=>l>11?21:l>9?24:l>7?28:34)(gmCity(x).length)}px">${esc(gmCity(x).toUpperCase())}</h2><b>${esc(gmNick(x).toUpperCase())}</b></span></div><small>${t.conf==='E'?GL('Eastern Conference','Eastern Conference'):GL('Western Conference','Western Conference')} · ${esc(gmDivOf(x))}</small><div class="gth-sw">${[t.c1,t.c2,gmC3(x)].map(c=>`<i style="background:${c}"></i>`).join('')}</div></div>
  <div class="gbig3"><div><b>${gmOvr(x)}</b><small>TEAM OVR</small></div><div><b>${ord(gmRank(x))}</b><small>${GL('NELLA NBA','IN THE NBA')}</small></div><div><b>${money(pay)}</b><small>${GL('MONTE INGAGGI','PAYROLL')}</small></div></div>
  <div class="ghd">HEAD COACH</div>${gmCoachRow(c,x)}
  <div class="ghd">${GL('MIGLIORI GIOCATORI','BEST PLAYERS')}</div><div class="glist">${best.map(q=>gmPRow(q,x,`${gmPos(q)} · #${q.num} · ${GL('ETÀ','AGE')} ${faAge(q)}`)).join('')}</div>`;
  cta=`<button class="gcta" onclick="gmPickTeam('${x}')">${GL('PRENDI IL CONTROLLO DI','TAKE OVER')} ${esc(gmCity(x).toUpperCase())} →</button>`}
 else if(g.step===2){const x=g.team,st=gmStarters(x);
  body=`<div class="gbanner">${GL('CREA I TUOI GIOCATORI','BUILD YOUR PLAYERS')}</div><p class="gsub">${GL('ROOKIE · OGNUNO PRENDE IL POSTO DEL TITOLARE DI QUEL RUOLO','ROOKIES · EACH ONE REPLACES THE STARTER AT HIS POSITION')}</p>
  ${(()=>{let dOvr=0;const rows=['PG','SG','SF','PF','C'].map((p,i)=>{const q=st[i],n=g.builds[p]||0,o=q?faO(q):0,ro=clamp(o-7,62,85),rp=clamp(o+5,70,97);if(n&&q)dOvr+=(ro-o)*(i<5?1.3:1)/9.3;
    return`<div class="gbld${n?' on':''}"><b>${p}</b><span><small>${n?GL('NUOVO ROOKIE','NEW ROOKIE'):GL('SOSTITUISCE','REPLACES')}</small>${q?(n?`<s>${esc(gmLast(q.n).toUpperCase())} ${o}</s><u>→ ROOKIE ~${ro} <i>POT ~${rp}</i></u>`:esc(gmLast(q.n).toUpperCase())+' '+o):'—'}</span><div class="gstep"><button onclick="gmBuild('${p}',-1)"${n?'':' disabled'}>−</button><em>${n}</em><button onclick="gmBuild('${p}',1)"${n?' disabled':''}>+</button></div></div>`}).join('');
    const o0=gmOvr(x),o1=Math.round(o0+dOvr),nb=['PG','SG','SF','PF','C'].filter(p=>g.builds[p]).length;
    return`<div class="gbsum${nb?' on':''}"><div><small>${GL('TEAM OVR','TEAM OVR')}</small><b>${o0}${nb?` <i>→</i> ${o1}`:''}</b></div><div><small>${GL('ROOKIE','ROOKIES')}</small><b>${nb}/5</b></div><div><small>${GL('FUTURO','FUTURE')}</small><b>${nb?'▲ '+GL('più potenziale','more upside'):'—'}</b></div></div>`+rows})()}
  <p class="gsub small">${GL('Il rookie arriva con un contratto da prima scelta e tanto margine di crescita; il titolare che sostituisce finisce tra i free agent.','The rookie arrives on a lottery-pick deal with lots of upside; the starter he replaces goes to free agency.')}</p>`;
  const nb=Object.values(g.builds).filter(Boolean).length;cta=`<button class="gcta" onclick="gmBuildsDone()">${nb?GL(`${nb} ROOKIE · AL TUO COACH`,`${nb} ROOKIE${nb>1?'S':''} · TO YOUR COACH`):GL('NESSUN ROOKIE · AL TUO COACH','NO BUILDS · TO YOUR COACH')} →</button>`}
 else if(g.step===3){const cs=g.cspin||{k:0,parts:{},reel:null,used:[]},cur=gmCoachOf(g.team);g.cspin=cs;
  const reel=cs.reel?cs.reel:TIDS.slice(0,5).map(x=>gmCoachOf(x));
  body=`<div class="gbanner"><i>${Math.min(5,cs.k+1)}/5</i>${GL('CREA IL TUO COACH','BUILD YOUR COACH')}</div><p class="gsub">${GL('PRENDI UN VOTO DA OGNI COACH','TAKE ONE RATING FROM EACH COACH')}</p>
  <div class="greel"><div class="grh">HEAD COACHES</div><div class="grl" id="grl">${reel.map((c,i)=>`<div class="gri${i===2?' on':''}"><b>${esc(c.n.toUpperCase())}</b><small>${esc(gmCity(c.t).toUpperCase())}</small></div>`).join('')}</div></div>
  ${GM_CK.map((k,i)=>{const p=cs.parts[k],can=cs.landed&&!p;return`<button class="gcat${p?' set':''}${can?' can':''}" ${can?`onclick="gmTake('${k}')"`:''}><span><b>${gmCkLong()[i]}</b><small>${p?esc(p.n)+' · '+GR[p.v]:can?GL('TOCCA PER PRENDERE','TAP TO TAKE')+' '+GR[cs.landed.r[i]]:GL('LIBERO','OPEN')}</small></span><em>${p?GR[p.v]:'–'}</em></button>`}).join('')}`;
  cta=cs.k>=5?`<button class="gcta" onclick="gmCoachDone(0)">${GL('INGAGGIA IL TUO COACH','HIRE YOUR COACH')} →</button>`:`<button class="gcta" onclick="gmSpin()"${cs.landed||ui.gspin?' disabled':''}>SPIN →</button><button class="gcta ghost" onclick="gmCoachDone(1)">${GL('TIENI','KEEP')} ${esc(gmLast(cur.n).toUpperCase())}</button>`}
 else{const c=g.coach,x=g.team,r=g.rules,sb=true,tg=(k,a,b,da,db,lock)=>`<div class="grule"><div class="grh2"><b>${a}</b></div><small>${b}</small><div class="gseg">${da.map(([v,l,d])=>`<button class="${r[k]===v?'on':''}${lock&&!sb?' lock':''}" ${lock&&!sb?'disabled':`onclick="C.gm.rules['${k}']=${typeof v==='string'?`'${v}'`:v};save();render()"`}><b>${l}</b><small>${d}</small></button>`).join('')}</div></div>`;
  body=`<div class="gbanner">${esc(gmCity(x).toUpperCase())} ${GL('INGAGGIA','HIRES')} ${esc(gmLast(c.n).toUpperCase())}</div><p class="gsub">HEAD COACH · ${GL('PRIMA STAGIONE','FIRST SEASON')}</p>${gmCoachCard(c,x)}
  <div class="ghd">${GL('REGOLE DELLA LEGA','LEAGUE RULES')}</div>
  ${tg('cap','SALARY CAP',GL('in tutta la lega','across the league'),[[1,'ON',GL('Cap e tax NBA','The NBA cap and tax')],[0,'OFF',GL('Niente cap né tax','No cap, no tax')]],0,1)}
  ${tg('job',GL('POSTO DI LAVORO','JOB SECURITY'),GL('il posto del GM','the GM\'s job'),[[1,'ON',GL('Non vieni mai licenziato','Never fired')],[0,'OFF',GL('Puoi essere licenziato','You can be fired')]],0,1)}
  ${tg('inj',GL('INFORTUNI','INJURIES'),GL('in tutta la lega','across the league'),[[1,'ON',GL('I giocatori si fanno male','Players get hurt')],[0,'OFF',GL('Nessuno si fa male','Nobody gets hurt')]],0,1)}
  ${tg('km',GL('MOMENTI CHIAVE','KEY MOMENTS'),GL('l\'ultimo possesso di una partita punto a punto','the last possession of a close game'),[['adv',GL('AVANZATO','ADVANCED'),GL('Gioca il minigioco','Play the full minigame')],['simple',GL('SEMPLICE','SIMPLE'),GL('Un tocco a tempo','One tap to time it')],['off',GL('NESSUNO','NONE'),GL('Simula l\'azione','Sim the play')]],0,0)}`;
  cta=`<button class="gcta" onclick="gmTipOff()">TIP OFF →</button>`}
 return`<div class="gmw" style="${gmVars(g.step===1?TIDS[((g.ti%30)+30)%30]:g.team)}">${gmSteps()}<div class="gbody">${body}</div><div class="gfoot">${cta}</div></div>`}
function gmRuleT(k){const r=C.gm.rules;if(k==='job')r.job=r.job===0?1:0;else r[k]=r[k]===0?1:0;C.gm.mode=(r.cap&&r.inj&&r.job===0)?'std':'sb';save();render()}
function gmMode(k){const g=C.gm;g.mode=k;g.rules=k==='std'?{cap:1,job:0,inj:1,km:g.rules.km||'adv'}:{cap:1,job:1,inj:1,km:g.rules.km||'adv'};save();render()}
/* third team colour (primary and secondary are in T) */
const GM_C3={ATL:'#C1D32F',BOS:'#BA9653',BKN:'#777D84',CHA:'#A1A1A4',CHI:'#FFFFFF',CLE:'#FDBB30',DAL:'#B8C4CA',DEN:'#8B2131',DET:'#BEC0C2',GSW:'#26282A',HOU:'#C4CED4',IND:'#BEC0C2',LAC:'#BEC0C2',LAL:'#000000',MEM:'#F5B112',MIA:'#000000',MIL:'#0077C0',MIN:'#78BE20',NOP:'#85714D',NYK:'#BEC0C2',OKC:'#FDBB30',ORL:'#000000',PHI:'#002B5C',PHX:'#F9AD1B',POR:'#FFFFFF',SAC:'#000000',SAS:'#FFFFFF',TOR:'#A1A1A4',UTA:'#F9A01B',WAS:'#C4CED4'};
const gmC3=x=>{const t=T[x]||{},c=GM_C3[x]||'#ffffff';return c.toLowerCase()===String(t.c1).toLowerCase()||c.toLowerCase()===String(t.c2).toLowerCase()?'#ffffff':c};
/* readable text on a colour: white on dark, near-black on light */
const gmLum=h=>{h=String(h||'#000').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const gmInk=h=>{const L=gmLum(h);return 1.05/(L+.05)>=3.2?'#ffffff':'#0b0d14'};
function gmVars(x){const t=T[x]||{c1:'#d04848',c2:'#ffffff'};return`--tc1:${t.c1};--tc2:${t.c2};--tc3:${gmC3(x)};--tink:${gmInk(t.c1)}`}
function gmCoachRow(c,x){const g=GR[gmCAvg(c)];return`<div class="gcoach">${gmCrest(x,46)}<span><small>${esc(c.n.split(' ')[0].toUpperCase())}</small><b>${esc(c.n.split(' ').slice(1).join(' ').toUpperCase())}</b><i>HC · ${GL('PRIMA STAGIONE','FIRST SEASON')}</i></span><em><b>${g}</b><small>${GL('VOTO','GRADE')}</small></em></div>`}
function gmCoachCard(c,x){return`<div class="gccard">${gmCrest(x,90)}<span><small>HEAD COACH</small><b>${esc(c.n.split(' ')[0].toUpperCase())}</b><strong style="font-size:${(l=>l>12?16:l>9?20:l>6?25:32)(c.n.split(' ').slice(1).join(' ').length)}px">${esc(c.n.split(' ').slice(1).join(' ').toUpperCase())}</strong></span><em><b>${GR[gmCAvg(c)]}</b><small>${GL('VOTO','GRADE')}</small></em></div>
 <div class="gcbars">${GM_CK.map((k,i)=>`<div><span><b>${gmCkL()[i]}</b><em class="g ${gcls(c.r[i])}">${GR[c.r[i]]}</em></span><i>${[...Array(12).keys()].map(j=>`<u class="${j<=c.r[i]?'on':''}"></u>`).join('')}</i></div>`).join('')}</div>`}
function gmPRow(q,x,sub,right){return`<div class="gpr">${gmJer(x,q.num)}<span><b>${esc(gmLast(q.n).toUpperCase())}</b><small>${sub}</small></span><em>${right!=null?right:faO(q)}</em></div>`}
function gmPickTeam(x){const g=C.gm;g.team=x;g.step=2;g.builds={};g.cspin=null;g.coach=null;C.nba={t:x,c:{sal:0,y:9}};save();render();window.scrollTo(0,0)}
function gmStarters(x){const L=faAllQ(x).filter(q=>!q.tw).sort((a,b)=>faO(b)-faO(a)),out=[],used=new Set(),want=['PG','SG','SF','PF','C'],grp=p=>p==='PG'||p==='SG'||p==='SF'?'E':'L';
 want.forEach(p=>{let q=L.find(q=>!used.has(q)&&(q.pl||'').split('/').includes(p))||L.find(q=>!used.has(q)&&(q.g||q.ps[0])===grp(p));if(q)used.add(q);out.push(q||null)});return out}
function gmBuild(p,d){const g=C.gm;g.builds[p]=clamp((g.builds[p]||0)+d,0,1);save();render()}
function gmBuildsDone(){const g=C.gm,x=g.team,st=gmStarters(x),R_=T[x][sp()];
 ['PG','SG','SF','PF','C'].forEach((p,i)=>{if(!g.builds[p]||!st[i])return;const old=st[i],o=faO(old),gp=['PG','SG','SF'].includes(p)?'E':'L';faRemove(x,old);old.tw=0;old.fy=0;C.lfa.push(old);
  const nb=faProspect();nb.g=gp;nb.ps=[gp];nb.pl=p;nb.a=19+ri(0,1);delete nb.cy;delete nb.nw;nb.pot=clamp(o+ri(2,8),70,97);faSetO(nb,clamp(o-ri(5,9),62,85));Object.assign(nb,faRookie(ri(1,5)));nb.num=ri(0,55);R_[gp].push(nb);
  gmNews(GL(`${gmCity(x)} lancia il rookie ${nb.n} (${p}) al posto di ${old.n}`,`${gmCity(x)} hand ${p} to rookie ${nb.n}, ${old.n} released`))});
 g.builds={};g.step=3;save();render();window.scrollTo(0,0)}
function gmSpin(){const g=C.gm,cs=g.cspin;if(cs.landed||ui.gspin)return;ui.gspin=1;const pool=TIDS.filter(x=>!cs.used.includes(x));let k=0;const n=14+ri(0,6);
 const tick=()=>{const ids=[...Array(5)].map(()=>pick(pool));cs.reel=ids.map(gmCoachOf);const el=document.getElementById('grl');if(el)el.innerHTML=cs.reel.map((c,i)=>`<div class="gri${i===2?' on':''}"><b>${esc(c.n.toUpperCase())}</b><small>${esc(gmCity(c.t).toUpperCase())}</small></div>`).join('');
  try{snd&&snd('bounce',.3)}catch(e){}k++;if(k<n)setTimeout(tick,45+k*8);else{const c=cs.reel[2];cs.landed=c;cs.used.push(c.t);ui.gspin=0;save();render()}};tick()}
function gmTake(k){const g=C.gm,cs=g.cspin,i=GM_CK.indexOf(k);if(!cs.landed||cs.parts[k])return;cs.parts[k]={n:cs.landed.n,v:cs.landed.r[i]};cs.landed=null;cs.k++;save();render()}
function gmCoachDone(keep){const g=C.gm,cs=g.cspin;if(keep)g.coach=gmCoachOf(g.team);else{const names=GM_CK.map(k=>cs.parts[k].n);g.coach={n:names[0].split(' ')[0]+' '+names[4].split(' ').slice(1).join(' '),t:g.team,r:GM_CK.map(k=>cs.parts[k].v),built:1}}
 g.step=4;save();render();window.scrollTo(0,0)}
function gmTipOff(){const g=C.gm;g.stage='season';g.rot=null;gmNewSeason();gmNews(GL(`${gmCity(g.team)}: il nuovo GM si presenta. Coach ${g.coach.n}.`,`${gmCity(g.team)}: the new GM is in. Coach ${g.coach.n}.`));save();ui.gtab='season';go('gm')}

/* ---------- season ---------- */
function gmNewSeason(){const days=[];for(let d=0;d<82;d++){const ids=shuffle(TIDS.slice()),pr=[];for(let i=0;i<ids.length;i+=2)pr.push(R()<.5?[ids[i],ids[i+1]]:[ids[i+1],ids[i]]);days.push(pr)}
 const rec={};TIDS.forEach(x=>rec[x]={w:0,l:0,L:[]});if(C.gm)C.gm.mle=0;C.gs={day:0,days,rec,res:[],stage:'reg',post:null,last:null,dl:50};C.kmRot=C.kmRot||[]}
const gmDate=d=>{const dt=new Date(2026+(C.si||0),9,21+Math.round(d*2.03));return dt.toLocaleDateString(P.lang==='it'?'it-IT':'en-US',{month:'short',day:'numeric'}).toUpperCase()};
const gmSeasonL=()=>{const y=2026+(C.si||0);return`${y}-${String(y+1).slice(2)}`};
function gmGame(h,a){const qh=gmQ(h)+1.1,qa=gmQ(a),p=1/(1+Math.exp(-(qh-qa)/3.1)),hw=R()<p,base=ri(100,118),m=Math.max(1,Math.round(Math.abs(gauss())*9+1));return{h,a,hw,hs:hw?base+m:base,as:hw?base:base+m,m}}
function gmRec(x,win){const r=C.gs.rec[x];win?r.w++:r.l++;r.L.push(win?1:0);if(r.L.length>10)r.L.shift()}
function gmMyGameToday(){const gs=C.gs,me=C.gm.team;const pr=gs.days[gs.day];return pr?pr.find(p=>p.includes(me)):null}
/* play one day; for your game a close finish can become a key moment */
function gmPlayDay(interactive,done){const gs=C.gs,me=C.gm.team,pr=gs.days[gs.day];if(!pr){done&&done();return}
 let mine=null;pr.forEach(([h,a])=>{const g=gmGame(h,a);if(h===me||a===me)mine=g;else{gmRec(h,g.hw);gmRec(a,!g.hw)}});
 const finish=g=>{gmRec(g.h,g.hw);gmRec(g.a,!g.hw);const won=(g.h===me)===g.hw;gs.res.push({d:gs.day,o:g.h===me?g.a:g.h,home:g.h===me,w:won,us:g.h===me?g.hs:g.as,th:g.h===me?g.as:g.hs,km:g.km||0});gs.last=gs.res[gs.res.length-1];
  if(C.gm.rules.inj)gmInjDay(1);gs.day++;save();done&&done()};
 if(interactive&&mine&&mine.m<=4&&C.gm.rules.km!=='off'){gmKM(mine,ok=>{const won=ok,usH=mine.h===me;mine.hw=usH?won:!won;const hi=Math.max(mine.hs,mine.as),lo=Math.min(mine.hs,mine.as);
   if(mine.hw){mine.hs=hi;mine.as=lo}else{mine.hs=lo;mine.as=hi}mine.km=1;finish(mine)});return}
 finish(mine)}
/* key moment: the next minigame in the rotation, its difficulty from your best player for those ratings */
function gmKM(g,cb){const all=[...new Set(KMT.E.concat(KMT.L))];C.kmRot=(C.kmRot||[]).filter(k=>all.includes(k));let pool=all.filter(k=>!C.kmRot.includes(k));if(!pool.length){C.kmRot=[];pool=all.slice()}
 const ty=pick(pool);C.kmRot.push(ty);const sp_=KMS[ty],me=C.gm.team,L=gmRot(me).slice(0,5),best=L.map(q=>sp_.tr.reduce((a,i)=>a+(q.r[i]||0),0)/sp_.tr.length/11).sort((a,b)=>b-a)[0]||.5;
 const opp=g.h===me?g.a:g.h,old=P.mg;P.mg=C.gm.rules.km;try{mgOpen(Object.assign({},sp_,{q:clamp(best+(C.gm.coach.r[4]-6)*.02,0,1),title:t('km_'+ty),desc:t('km_'+ty+'D'),opp,shots:1,kicker:GL('MOMENTO CHIAVE · ','KEY MOMENT · ')+gmCity(opp).toUpperCase()}),res=>{P.mg=old;cb(!!(res&&res.ok))})}catch(e){P.mg=old;cb(R()<.5)}}
function gmInjDay(rate){const before=new Set((C.linj||[]).map(e=>e.n));lgInjTick(rate);(C.linj||[]).forEach(e=>{if(!before.has(e.n)&&(e.t===C.gm.team||e.o>=84))gmNews(GL(`🩹 ${e.n} (${e.t}): ${injName(e.ty)}, fuori ${e.g} partite`,`🩹 ${e.n} (${e.t}): ${injName(e.ty)}, out ${e.g} games`))})}
function gmNews(s){const g=C.gm;g.news.unshift({s,si:C.si,d:C.gs?C.gs.day:0});if(g.news.length>60)g.news.length=60}
function gmPlay(){if(ui.gbusy)return;const gs=C.gs;if(gs.stage!=='reg'){gmPostPlay();return}ui.gbusy=1;gmPlayDay(true,()=>{ui.gbusy=0;if(gs.day>=82)gmToPost();save();render()})}
function gmSim(n){const gs=C.gs;if(gs.stage!=='reg')return;const to=n==='dl'?Math.max(gs.day+1,gs.dl):n==='end'?82:Math.min(82,gs.day+n);while(gs.day<to)gmPlayDay(false);if(gs.day>=82)gmToPost();save();render()}

/* ---------- playoffs: play-in 7-10, then four best-of-seven rounds ---------- */
function gmStand(conf){return TIDS.filter(x=>T[x].conf===conf).sort((a,b)=>{const ra=C.gs.rec[a],rb=C.gs.rec[b];return(rb.w-ra.w)||(gmQ(b)-gmQ(a))})}
function gmToPost(){const gs=C.gs;gs.stage='post';const P_={conf:{},round:0,series:[],done:false,champ:null,log:[]};
 ['E','W'].forEach(c=>{const s=gmStand(c),g1=gmGame(s[6],s[7]),w78=g1.hw?s[6]:s[7],l78=g1.hw?s[7]:s[6],g2=gmGame(s[8],s[9]),w910=g2.hw?s[8]:s[9],g3=gmGame(l78,w910),s8=g3.hw?l78:w910;
  const seeds=s.slice(0,6).concat([w78,s8]);P_.conf[c]=seeds;P_.log.push({c,txt:`Play-in: ${w78} (7) · ${s8} (8)`})});
 P_.series=['E','W'].flatMap(c=>{const s=P_.conf[c];return[[0,7],[3,4],[2,5],[1,6]].map(([a,b])=>({c,a:s[a],b:s[b],sa:a+1,sb:b+1,wa:0,wb:0}))});gs.post=P_;
 const me=C.gm.team,inn=P_.series.some(s=>s.a===me||s.b===me);gmNews(inn?GL(`${gmCity(me)} ai playoff!`,`${gmCity(me)} make the playoffs!`):GL(`${gmCity(me)} fuori dai playoff`,`${gmCity(me)} miss the playoffs`));save()}
function gmSeriesGame(s,interactive,cb){const n=s.wa+s.wb,homeA=[0,1,4,6].includes(n),h=homeA?s.a:s.b,a=homeA?s.b:s.a,g=gmGame(h,a),me=C.gm.team;
 const fin=()=>{const aw=(g.h===s.a)===g.hw;aw?s.wa++:s.wb++;if(C.gm.rules.inj)gmInjDay(.7);cb&&cb()};
 if(interactive&&(s.a===me||s.b===me)&&g.m<=4&&C.gm.rules.km!=='off'){gmKM(g,ok=>{g.hw=(g.h===me)?ok:!ok;fin()});return}fin()}
const sDone=s=>s.wa>=4||s.wb>=4,sWin=s=>s.wa>=4?s.a:s.b;
function gmPostStep(interactive,cb){const P_=C.gs.post,me=C.gm.team,act=P_.series.filter(s=>!sDone(s));if(!act.length){gmNextRound();cb&&cb();return}
 const mine=act.find(s=>s.a===me||s.b===me);act.forEach(s=>{if(s!==mine)gmSeriesGame(s,false)});
 const after=()=>{if(P_.series.every(sDone))gmNextRound();cb&&cb()};if(mine)gmSeriesGame(mine,interactive,after);else after()}
function gmPostPlay(all){if(ui.gbusy)return;const P_=C.gs&&C.gs.post;if(!P_||P_.done)return;
 if(all){let k=0;while(!P_.done&&k++<300)gmPostStep(false);save();render();return}
 ui.gbusy=1;gmPostStep(true,()=>{ui.gbusy=0;save();render()})}
function gmNextRound(){const P_=C.gs.post;P_.round++;const prev=P_.series;P_.hist=(P_.hist||[]).concat([prev.map(s=>Object.assign({},s))]);
 if(P_.round>=4){const f=prev[0];P_.champ=sWin(f);P_.done=true;gmNews(GL(`🏆 ${gmCity(P_.champ)} campioni NBA ${gmSeasonL()}`,`🏆 ${gmCity(P_.champ)} win the ${gmSeasonL()} NBA title`));return}
 if(P_.round===3){const e=prev.find(s=>s.c==='E'),w=prev.find(s=>s.c==='W'),A=sWin(e),B=sWin(w),ra=C.gs.rec[A],rb=C.gs.rec[B],aFirst=ra.w>=rb.w;P_.series=[{c:'F',a:aFirst?A:B,b:aFirst?B:A,sa:0,sb:0,wa:0,wb:0}];return}
 P_.series=['E','W'].flatMap(c=>{const L=prev.filter(s=>s.c===c),out=[];for(let i=0;i<L.length;i+=2){const A=sWin(L[i]),B=sWin(L[i+1]),sa=A===L[i].a?L[i].sa:L[i].sb,sb=B===L[i+1].a?L[i+1].sa:L[i+1].sb;out.push(sa<=sb?{c,a:A,b:B,sa,sb,wa:0,wb:0}:{c,a:B,b:A,sa:sb,sb:sa,wa:0,wb:0})}return out})}
function gmMyResult(){const P_=C.gs.post,me=C.gm.team;if(!P_)return'miss';if(P_.champ===me)return'champ';const all=(P_.hist||[]).concat(P_.done?[]:[P_.series]);let last=-1;all.forEach((r,i)=>{if(r.some(s=>s.a===me||s.b===me))last=i});
 return last<0?'miss':['r1','r2','cf','finals'][last]}
const gmResL=r=>({champ:GL('CAMPIONI NBA','NBA CHAMPIONS'),finals:GL('PERSE LE FINALI','LOST IN THE FINALS'),cf:GL('PERSE LE FINALI DI CONFERENCE','LOST CONF. FINALS'),r2:GL('PERSO AL SECONDO TURNO','LOST SECOND ROUND'),r1:GL('PERSO AL PRIMO TURNO','LOST FIRST ROUND'),miss:GL('FUORI DAI PLAYOFF','MISSED PLAYOFFS')}[r]);
/* offseason: contracts, draft, free agency, aging; your coach's development grade helps your young players */
function gmOffseason(){const g=C.gm,gs=C.gs,me=g.team,r=gs.rec[me],res=gmMyResult();g.hist.push({si:C.si,s:gmSeasonL(),w:r.w,l:r.l,res,champ:gs.post&&gs.post.champ,coach:g.coach.n});
 if(g.rules.job===0&&g.hist.length>(g.rules.safe||0)){const L=g.hist.slice(-2),bad=r.w<28||(L.length===2&&L.every(h=>h.res==='miss'&&h.w<38));if(bad){g.fired=1;save();render();return}}
 lgFreeAgency(C.si);lgInjSummer();const dv=g.coach.r[0];faAllQ(me).forEach(q=>{if(faAge(q)<=25&&R()<(dv-4)/10)faSetO(q,faO(q)+1)});
 g.rot=null;C.si++;g.seasons++;gmNewSeason();gmNews(GL(`Inizia la stagione ${gmSeasonL()}`,`The ${gmSeasonL()} season begins`));save();ui.gtab='season';render();window.scrollTo(0,0)}

/* ---------- trades and free agents ---------- */
function gmVal(q){const o=faO(q),a=faAge(q);return o+(a<25?(25-a)*.7:0)-(a>30?(a-30)*1.3:0)+(q.pot?Math.max(0,q.pot-o)*.35:0)-(+q.s||0)*.06}
function gmTrade(mine,theirs,x){const me=C.gm.team,qa=faAllQ(me).find(q=>q.n===mine),qb=faAllQ(x).find(q=>q.n===theirs);if(!qa||!qb)return;
 if(C.gm.rules.cap&&!capTradeOK(me,qa,x,qb)){ui.gmsg=GL('Scambio non valido: gli stipendi non rispettano le regole del salary cap.','Trade not allowed: salaries do not match under the cap rules.');render();return}
 if(gmVal(qa)<gmVal(qb)-.4){ui.gmsg=GL(`${gmCity(x)} rifiuta: vogliono di più per ${qb.n}.`,`${gmCity(x)} say no: they want more for ${qb.n}.`);render();return}
 const A=T[me][sp()],B=T[x][sp()],pa=qa.g||qa.ps[0],pb=qb.g||qb.ps[0];A[pa].splice(A[pa].indexOf(qa),1);B[pb].splice(B[pb].indexOf(qb),1);A[pb].push(qb);B[pa].push(qa);qa.g=pa;qb.g=pb;
 C.tlog=C.tlog||[];C.tlog.push({si:C.si,g:C.gs?C.gs.day:-1,a:me,b:x,pa:qa.n,pb:qb.n,me:1});gmNews(GL(`🔁 Scambio: ${qa.n} a ${gmCity(x)}, ${qb.n} a ${gmCity(me)}`,`🔁 Trade: ${qa.n} to ${gmCity(x)}, ${qb.n} to ${gmCity(me)}`));
 if(C.gm.rot)C.gm.rot=C.gm.rot.map(n=>n===qa.n?qb.n:n);ui.gmsg=GL('Scambio fatto!','Trade done!');ui.gtr=null;save();render()}
function gmSign(n){const me=C.gm.team,q=(C.lfa||[]).find(z=>z.n===n);if(!q)return;if(faStd(me)>=15){ui.gmsg=GL('Rosa piena: taglia prima qualcuno.','Roster full: release someone first.');render();return}
 const ask=faAsk(q),room=C.gm.rules.cap?faRoom(me,C.gm.mle):999;if(ask>room+.01&&ask>SCAP('min')+.01){ui.gmsg=GL(`Non hai spazio salariale per ${q.n} (chiede ${money(ask)}, puoi offrire ${money(room)}).`,`No cap room for ${q.n} (asks ${money(ask)}, you can offer ${money(room)}).`);render();return}
 C.lfa.splice(C.lfa.indexOf(q),1);const d=faDeal(faO(q));d.s=ask;if(C.gm.rules.cap&&payroll(me)>=SCAP('cap')&&ask>SCAP('min')+.01)C.gm.mle=1;delete q.fy;faAdd(me,q,d);gmNum(q);gmNews(GL(`✍️ ${gmCity(me)} firma ${q.n} (${money(d.s)} x ${d.y})`,`✍️ ${gmCity(me)} sign ${q.n} (${money(d.s)} x ${d.y})`));ui.gmsg=null;save();render()}
function gmCut(n){const me=C.gm.team,q=faAllQ(me).find(z=>z.n===n);if(!q)return;if(!q.tw&&faStd(me)<=13){ui.gmsg=GL('Servono almeno 13 contratti normali.','You need at least 13 standard contracts.');render();return}faRemove(me,q);q.tw=0;q.fy=0;C.lfa.push(q);gmNews(GL(`✂️ ${gmCity(me)} taglia ${q.n}`,`✂️ ${gmCity(me)} release ${q.n}`));save();render()}

/* ---------- hub ---------- */
function scGm(){const g=C.gm;if(g.fired)return gmFired();const x=g.team,t=T[x],tabs=[['season',GL('STAGIONE','SEASON')],['team',GL('SQUADRA','TEAM')],['league',GL('LEGA','LEAGUE')],['history',GL('STORIA','HISTORY')],['settings',GL('OPZIONI','OPTIONS')]],tb=ui.gtab||'season';
 const gs=C.gs,mg=gs.stage==='reg'?gmMyGameToday():null;
 const head=`<div class="ghead">${gmCrest(x,50)}<span><b>${esc(gmCity(x).toUpperCase())}</b><small>${gmSeasonL()} · ${gs.stage==='reg'?gmDate(gs.day):gs.stage==='post'?'PLAYOFF':''}</small></span><button onclick="gmExit()">✕ ${GL('Esci','Exit')}</button></div>
 <div class="gtabs">${tabs.map(([k,l])=>`<button class="${tb===k?'on':''}" onclick="ui.gtab='${k}';ui.gmsg=null;render();window.scrollTo(0,0)">${l}</button>`).join('')}</div>${ui.gmsg?`<div class="gmsg">${esc(ui.gmsg)}</div>`:''}`;
 const body=tb==='trade'?scGmTrade():tb==='season'?gmTabSeason():tb==='team'?gmTabTeam():tb==='league'?gmTabLeague():tb==='history'?gmTabHist():gmTabSet();
 return`<div class="gmw gmh" style="${gmVars(x)}"><div class="gtop">${head}</div><div class="gbody">${body}</div></div>`}
function gmFired(){const g=C.gm,h=g.hist[g.hist.length-1];return`<div class="gmw" style="${gmVars(g.team)}"><div class="gbody"><div class="gbanner">${GL('SEI STATO LICENZIATO','YOU HAVE BEEN FIRED')}</div><p class="gsub">${esc(gmCity(g.team))} · ${h?h.w+'-'+h.l:''} · ${h?esc(gmResL(h.res)):''}</p>
 <p class="gsub">${GL('La proprietà ha deciso di cambiare. Puoi ripartire con una nuova squadra.','Ownership wants a change. You can start over with a new team.')}</p></div><div class="gfoot"><button class="gcta" onclick="gmNew()">${GL('NUOVA SQUADRA','NEW TEAM')} →</button><button class="gcta ghost" onclick="gmExit()">${GL('ESCI','EXIT')}</button></div></div>`}
function gmVs(a,b,tag,dl){const ta=T[a],tb=T[b],ra=C.gs.rec[a],rb=C.gs.rec[b];const box=(x,t_,r)=>`<div class="gvb thsc-on" style="--c1:${t_.c1};--c2:${t_.c2};--c3:${gmC3(x)}">${typeof thScene==='function'?thScene(x,'vb')+'<i class="thscrim"></i>':''}${gmCrest(x,62)}<b>${esc(gmCity(x).toUpperCase())}</b><strong>${r.w}-${r.l}</strong><small>${t_.conf==='E'?'Eastern':'Western'}</small></div>`;
 return`<div class="gvs">${box(a,ta,ra)}<i>${tag||'@'}</i>${box(b,tb,rb)}</div>${dl?`<p class="gdiv">${esc(dl)}</p>`:''}`}
function gmTabSeason(){const g=C.gm,gs=C.gs,me=g.team,r=gs.rec[me];let card='';
 if(gs.stage==='reg'){const m=gmMyGameToday();const home=m&&m[0]===me,o=m?(home?m[1]:m[0]):null;const same=o&&gmDivOf(o)===gmDivOf(me)?gmDivOf(me)+' Division':'';
  card=`<section class="gcard"><div class="gch"><b>${gmDate(gs.day)}</b><small>${GL('Partita','Game')} ${gs.day+1} · ${home?GL('Casa','Home'):GL('Trasferta','Away')}</small></div>${o?gmVs(home?o:me,home?me:o,'@',same):''}
  <button class="gcta" onclick="gmPlay()">${GL('GIOCA PARTITA','PLAY GAME')} ${gs.day+1} →</button><div class="glinks"><button onclick="gmSim(4)">${GL('Settimana »','Week »')}</button>${gs.day<gs.dl?`<button onclick="gmSim('dl')">${GL('Deadline »','Deadline »')}</button>`:''}<button onclick="gmSim('end')">${GL('Fine stagione »','Season end »')}</button></div></section>`}
 else if(gs.stage==='post'){const P_=gs.post,inn=!P_.done&&P_.series.find(s=>s.a===me||s.b===me),rn=['PRIMO TURNO','SECONDO TURNO','FINALI DI CONFERENCE','FINALI NBA'],rnE=['FIRST ROUND','SECOND ROUND','CONFERENCE FINALS','NBA FINALS'];
  card=`<section class="gcard"><div class="gch"><b>PLAYOFF</b><small>${P_.done?GL('Stagione finita','Season over'):GL(rn[P_.round],rnE[P_.round])}</small></div>
  ${P_.done?`<div class="gchamp">${gmCrest(P_.champ,70)}<b>${esc(gmCity(P_.champ).toUpperCase())}</b><small>${GL('CAMPIONI NBA','NBA CHAMPIONS')}</small></div><p class="gres">${esc(gmCity(me))}: ${esc(gmResL(gmMyResult()))}</p><button class="gcta" onclick="gmOffseason()">${GL('VAI ALL\'OFFSEASON','GO TO THE OFFSEASON')} →</button>`:
  `${inn?gmVs(inn.a,inn.b,`${inn.wa}-${inn.wb}`):`<p class="gres">${esc(gmResL(gmMyResult()))}</p>`}<button class="gcta" onclick="gmPostPlay()">${inn?GL('GIOCA PARTITA','PLAY GAME'):GL('SIMULA PARTITA','SIM GAME')} →</button><div class="glinks"><button onclick="gmPostPlay(1)">${GL('Simula i playoff','Sim the playoffs')}</button></div>`}
  <div class="gbr">${P_.done?'':P_.series.map(s=>`<div class="gser${s.a===me||s.b===me?' gme':''}"><span>${s.sa?'('+s.sa+') ':''}${s.a}</span><b>${s.wa}-${s.wb}</b><span>${s.b}${s.sb?' ('+s.sb+')':''}</span></div>`).join('')}</div></section>`}
 const last=gs.last?`<section class="gcard glast"><small>${GL('ULTIMA PARTITA','LAST GAME')}${gs.last.km?' · ★ '+GL('MOMENTO CHIAVE','KEY MOMENT'):''}</small><b class="${gs.last.w?'w':'l'}">${gs.last.w?GL('VITTORIA','WIN'):GL('SCONFITTA','LOSS')} ${gs.last.us}-${gs.last.th}</b><span>${gs.last.home?'vs':'@'} ${esc(gmCity(gs.last.o))}</span></section>`:'';
 const pay=payroll(me),cs=g.rules.cap?(pay<SCAP('cap')?GL('sotto il cap','under the cap'):pay<SCAP('tax')?GL('sopra il cap','over the cap'):pay<SCAP('ap1')?GL('paga la tax','in the tax'):GL('oltre l\'apron','over the apron')):GL('senza cap','no cap');
 const tiles=`<div class="gtiles"><div><small>Record</small><b>${r.w}-${r.l}</b><i>${T[me].conf==='E'?'Eastern':'Western'}</i></div><div><small>Team OVR</small><b>${gmOvr(me)}</b><i>${ord(gmRank(me))} ${GL('nella NBA','in the NBA')}</i></div><div><small>${GL('Monte ingaggi','Payroll')}</small><b>${money(pay)}</b><i>${cs}</i></div></div>`;
 const conf=T[me].conf,st=gmStand(conf),top=st.map((x,i)=>{const rr=gs.rec[x],lead=gs.rec[st[0]],gb=((lead.w-rr.w)+(rr.l-lead.l))/2;return`<div class="gsr${x===me?' gme':''}${i===5||i===9?' cut':''}"><em>${i+1}</em>${gmCrest(x,30)}<b>${esc(gmCity(x).toUpperCase())}</b><span>${rr.w}-${rr.l}</span><i>${gb>0?gb:'-'}</i></div>`}).join('');
 const sched=gs.stage==='reg'?gs.days.slice(gs.day,gs.day+8).map((pr,i)=>{const m=pr.find(p=>p.includes(me));const home=m[0]===me,o=home?m[1]:m[0];return`<div class="gsch${i===0?' on':''}"><b>${gmDate(gs.day+i)}</b>${home?'':'<small>@</small>'}${gmCrest(o,34)}</div>`}).join(''):'';
 return card+last+tiles+`<div class="ghd">${conf==='E'?'EASTERN CONFERENCE':'WESTERN CONFERENCE'}<small>GB</small></div><div class="gstand glist">${top}</div>`+(sched?`<div class="ghd">${GL('CALENDARIO','SCHEDULE')}<small>${gs.day} / 82</small></div><div class="gschs">${sched}</div>`:'')}
function gmTabTeam(){const g=C.gm,me=g.team,pay=payroll(me),mx=Math.max(SCAP('ap2')*1.06,pay*1.04),pc=v=>Math.min(100,v/mx*100).toFixed(1),gs=C.gs;
 const capC=g.rules.cap?`<section class="gcard"><div class="gpay"><b>${money(pay)}</b><small>${pay<SCAP('cap')?GL('Sotto il cap','Under the cap'):pay<SCAP('tax')?GL('Sopra il cap','Over the cap'):pay<SCAP('ap1')?GL('Paga la tax','In the tax'):pay<SCAP('ap2')?GL('Sopra il 1° apron','Over the 1st apron'):GL('Sopra il 2° apron','Over the 2nd apron')}</small></div>
  <div class="gpbar"><i style="width:${pc(pay)}%"></i>${['cap','tax','ap1','ap2'].map(k=>`<u style="left:${pc(SCAP(k))}%"></u>`).join('')}</div><div class="gpl"><span>CAP</span><span>TAX</span></div>
  <div class="gpk"><span>Cap ${money(SCAP('cap'))}</span><span>Tax ${money(SCAP('tax'))}</span></div><div class="gpk"><span>Apron ${money(SCAP('ap1'))} / ${money(SCAP('ap2'))}</span></div></section>`:'';
 const dl=gs.stage==='reg'?gs.dl-gs.day:0,trd=`<button class="gnav" onclick="ui.gtab='trade';render();window.scrollTo(0,0)"><small>${GL('Scambi','Trades')}</small><b>${gs.stage!=='reg'?GL('MERCATO APERTO','MARKET OPEN'):dl>0?GL(`DEADLINE TRA ${dl*2} GIORNI`,`DEADLINE IN ${dl*2} DAYS`):GL('DEADLINE PASSATA','DEADLINE PASSED')}</b><i>›</i></button>`;
 const c=g.coach,staff=`<div class="ghd">${GL('STAFF TECNICO','COACHING STAFF')}</div><div class="gstaff"><div>${gmCrest(me,40)}<span><small>HC <em class="g ${gcls(gmCAvg(c))}">${GR[gmCAvg(c)]}</em></small><b>${esc(gmLast(c.n).toUpperCase())}</b></span></div>${GM_CK.slice(0,3).map((k,i)=>`<div><span><small>${['DEV','OFF','DEF'][i]} <em class="g ${gcls(c.r[i])}">${GR[c.r[i]]}</em></small><b>${gmCkL()[i]}</b></span></div>`).join('')}</div>`;
 const rot=gmRot(me),mins=[34,34,33,32,31,26,22,18,14,8],ed=ui.gred,ov=gmOvr(me);
 const nmj=n=>esc(n).replace(/'/g,"\\'"),sel=ed&&ui.gsel;
 const row=(q,i,lab)=>`<div class="gpr${ed?' ed':''}${ed&&ui.gsel===q.n?' sel':''}${sel&&ui.gsel!==q.n?' tgt':''}" ${ed?`onclick="gmPickRot('${nmj(q.n)}')"`:''}><div class="gmin">${lab}</div>${gmJer(me,q.num)}<span><b>${esc(gmLast(q.n).toUpperCase())}</b><small>${gmPos(q)} · ${GL('ETÀ','AGE')} ${faAge(q)}${ed?'':` · ${money(+q.s||0)} · ${q.y} ${GL('ANNI','YRS')}`}</small></span><em>${faO(q)}</em>${ed&&!q.tw?`<div class="gmv"><button onclick="event.stopPropagation();gmRotMove('${nmj(q.n)}',-1)" ${i===0?'disabled':''} aria-label="su">▲</button><button onclick="event.stopPropagation();gmRotMove('${nmj(q.n)}',1)" aria-label="giù">▼</button></div>`:''}${ed?`<button class="gcut" onclick="event.stopPropagation();gmCut('${nmj(q.n)}')" aria-label="${GL('Taglia','Release')}">✂</button>`:''}</div>`;
 const inj=faAllQ(me).filter(q=>q.inj>0),tw=faAllQ(me).filter(q=>q.tw&&!(q.inj>0));
 const selQ=sel?faAllQ(me).find(q=>q.n===ui.gsel):null;
 const help=ed?`<div class="grhelp${selQ?' on':''}">${selQ?`<b>① ${esc(gmLast(selQ.n).toUpperCase())} ${GL('selezionato','selected')}</b><span>${GL('② Ora tocca il giocatore con cui scambiarlo (titolare o panchina). Tocca di nuovo lui per annullare.','② Now tap the player to swap him with (starter or bench). Tap him again to cancel.')}</span>`
  :`<b>${GL('Come si modifica la rotazione','How to edit the rotation')}</b><span>① ${GL('Tocca un giocatore per selezionarlo','Tap a player to select him')}</span><span>② ${GL('Tocca un altro giocatore: si scambiano di posto','Tap another player: they swap places')}</span><span>▲▼ ${GL('spostano di un posto','move one spot')} · ✂ ${GL('taglia','releases')}</span><span>${GL('I primi 5 sono i titolari: PG · SG · SF · PF · C. Più in alto = più minuti.','The first 5 are starters: PG · SG · SF · PF · C. Higher = more minutes.')}</span>`}</div>`:'';
 const rotC=`<div class="gbanner sm"><span>${GL('ROTAZIONE','ROTATION')}</span>${ed?'':`<button onclick="ui.gred=true;ui.gsel=null;render()">✎ ${GL('MODIFICA','EDIT')}</button>`}</div>${ed?`<div class="grbtns"><button class="gauto" onclick="gmAutoRot()">⚖️ ${GL('AUTO (ruoli giusti)','AUTO (right roles)')}</button><button class="gdone" onclick="ui.gred=false;ui.gsel=null;render()">✓ ${GL('FATTO','DONE')}</button></div>`:''}<p class="gsub">TEAM OVR ${ov} · ${faStd(me)} ${GL('DI 15 CONTRATTI','OF 15 STANDARD')}</p>${help}
 <div class="ghd2">${GL('TITOLARI','STARTERS')}</div><div class="glist">${rot.slice(0,5).map((q,i)=>row(q,i,`<b>${mins[i]}</b><small>MIN</small>`)).join('')}</div>
 <div class="ghd2">${GL('PANCHINA','BENCH')}</div><div class="glist">${rot.slice(5).map((q,i)=>row(q,i+5,i+5<10?`<b>${mins[i+5]}</b><small>MIN</small>`:'<small>DNP</small>')).join('')}</div>
 ${inj.length?`<div class="ghd2">${GL('INFORTUNATI','INJURED')}</div><div class="glist">${inj.map(q=>`<div class="gpr inj"><div class="gmin"><i>OUT</i></div>${gmJer(me,q.num)}<span><b>${esc(gmLast(q.n).toUpperCase())}</b><small>${gmPos(q)} · ${esc(injName(q.injT||'ankle').toUpperCase())} · ${q.inj} G</small></span><em>${faO(q)}</em></div>`).join('')}</div>`:''}
 <div class="ghd">TWO-WAY<small>${tw.length} / 3</small></div><div class="glist">${tw.map(q=>row(q,0,'<small>2W</small>')).join('')}</div>`;
 const fa=(C.lfa||[]).slice().sort((a,b)=>faO(b)-faO(a)).slice(0,ui.gfaAll?40:8),room=g.rules.cap?faRoom(me,g.mle):999;
 const faC=`<div class="ghd">FREE AGENT<small>${g.rules.cap?GL('puoi offrire fino a ','you can offer up to ')+money(room):''}</small></div><div class="glist">${fa.map(q=>{const ask=faAsk(q),ok=ask<=room+.01||ask<=SCAP('min')+.01;return`<div class="gpr"><div class="gmin"><small>${faAge(q)}</small></div>${gmJer(me,'FA')}<span><b>${esc(gmLast(q.n).toUpperCase())}</b><small>${gmPos(q)} · ${GL('chiede','asks')} ${money(ask)}</small></span><em>${faO(q)}</em><button class="gsign${ok?'':' no'}" onclick="gmSign('${esc(q.n).replace(/'/g,"\\'")}')">${GL('FIRMA','SIGN')}</button></div>`}).join('')}</div>
 <button class="gcta ghost" onclick="ui.gfaAll=!ui.gfaAll;render()">${ui.gfaAll?GL('MOSTRA MENO','SHOW LESS'):GL('TUTTI I FREE AGENT','ALL FREE AGENTS')}</button>`;
 return capC+trd+staff+rotC+faC}
function gmRotMove(n,d){const g=C.gm,me=g.team,o=gmRot(me).map(q=>q.n),a=o.indexOf(n),b=a+d;if(a<0||b<0||b>=o.length)return;[o[a],o[b]]=[o[b],o[a]];g.rot=o;ui.gsel=null;save();render()}
function gmPickRot(n){const g=C.gm,me=g.team;if(!g.rot)g.rot=gmRot(me).map(q=>q.n);if(!ui.gsel){ui.gsel=n;render();return}if(ui.gsel!==n){const o=gmRot(me).map(q=>q.n);const a=o.indexOf(ui.gsel),b=o.indexOf(n);if(a>=0&&b>=0){[o[a],o[b]]=[o[b],o[a]];g.rot=o}}ui.gsel=null;save();render()}
function scGmTrade(){const g=C.gm,me=g.team,tr=ui.gtr||(ui.gtr={x:TIDS.find(x=>x!==me),a:null,b:null}),gs=C.gs,open=gs.stage!=='reg'||gs.day<gs.dl;
 const list=(x,k)=>faAllQ(x).filter(q=>!q.tw).sort((a,b)=>faO(b)-faO(a)).map(q=>gmNum(q)&&`<div class="gpr${tr[k]===q.n?' sel':''}" onclick="ui.gtr.${k}=${tr[k]===q.n?'null':`'${esc(q.n).replace(/'/g,"\\'")}'`};render()">${gmJer(x,q.num)}<span><b>${esc(gmLast(q.n).toUpperCase())}</b><small>${gmPos(q)} · ${faAge(q)} · ${money(+q.s||0)} · ${q.y}${GL('a','y')}</small></span><em>${faO(q)}</em></div>`).join('');
 return`<button class="gnav" onclick="ui.gtab='team';render()"><b>‹ ${GL('TORNA ALLA SQUADRA','BACK TO TEAM')}</b></button>${open?'':`<div class="gmsg">${GL('La deadline è passata: gli scambi riaprono in estate.','The deadline has passed: trades reopen in the summer.')}</div>`}
 <div class="ghd">${GL('SCAMBIA CON','TRADE WITH')}</div><select class="injsel" onchange="ui.gtr={x:this.value,a:ui.gtr.a,b:null};render()">${TIDS.filter(x=>x!==me).map(x=>`<option value="${x}"${x===tr.x?' selected':''}>${esc(T[x].name)}</option>`).join('')}</select>
 ${open&&tr.a&&tr.b?`<button class="gcta" onclick="gmTrade(ui.gtr.a,ui.gtr.b,ui.gtr.x)">${GL('PROPONI','PROPOSE')}: ${esc(gmLast(tr.a))} ⇄ ${esc(gmLast(tr.b))}</button>`:`<p class="gsub">${GL('Scegli un tuo giocatore e uno loro.','Pick one of your players and one of theirs.')}</p>`}
 <div class="g2col"><div><div class="ghd2">${esc(gmCity(me).toUpperCase())}</div>${list(me,'a')}</div><div><div class="ghd2">${esc(gmCity(tr.x).toUpperCase())}</div>${list(tr.x,'b')}</div></div>`}
function gmTabLeague(){const sub=ui.gls||'st',gs=C.gs,me=C.gm.team;const subs=[['st',GL('CLASSIFICHE','STANDINGS')],['ld',GL('MIGLIORI','LEADERS')],['tm',GL('SQUADRE','TEAMS')],['wr','WIRE']];
 let h=`<div class="gsub2">${subs.map(([k,l])=>`<button class="${sub===k?'on':''}" onclick="ui.gls='${k}';render()">${l}</button>`).join('')}</div>`;
 if(sub==='st'){const dv=ui.gdv;h+=`<div class="gsub3"><button class="${dv?'':'on'}" onclick="ui.gdv=0;render()">Conference</button><button class="${dv?'on':''}" onclick="ui.gdv=1;render()">Division</button></div>`;
  const tbl=(title,L)=>`<div class="ghd">${title}</div><div class="gth"><span></span><span>W-L</span><span>GB</span><span>L10</span><span>STRK</span></div><div class="glist">`+L.map((x,i)=>{const r=gs.rec[x],lead=gs.rec[L[0]],gb=((lead.w-r.w)+(r.l-lead.l))/2,l10=r.L.reduce((a,b)=>a+b,0),st=(()=>{let k=0;const v=r.L[r.L.length-1];for(let j=r.L.length-1;j>=0&&r.L[j]===v;j--)k++;return r.L.length?(v?'W':'L')+k:'-'})();
   return`<div class="gtr${x===me?' gme':''}${!dv&&(i===5||i===9)?' cut':''}"><span><em>${i+1}</em>${gmCrest(x,28)}<b>${esc(gmCity(x).toUpperCase())}</b></span><span>${r.w}-${r.l}</span><span>${gb>0?gb:'-'}</span><span>${r.L.length?l10+'-'+(r.L.length-l10):'-'}</span><span>${st}</span></div>`}).join('')+'</div>';
  if(!dv)h+=tbl('EASTERN CONFERENCE',gmStand('E'))+tbl('WESTERN CONFERENCE',gmStand('W'));else['E','W'].forEach(c=>Object.keys(GM_DIV[c]).forEach(d=>{h+=tbl(d.toUpperCase(),GM_DIV[c][d].slice().sort((a,b)=>gs.rec[b].w-gs.rec[a].w||gs.rec[a].l-gs.rec[b].l))}))}
 else if(sub==='ld'){const all=TIDS.flatMap(x=>faAllQ(x).map(q=>({q,x}))).sort((a,b)=>faO(b.q)-faO(a.q)).slice(0,25);h+=`<div class="ghd">${GL('MIGLIORI GIOCATORI','TOP PLAYERS')}</div>`+all.map(({q,x},i)=>gmPRow(gmNum(q),x,`${x} · ${gmPos(q)} · ${GL('ETÀ','AGE')} ${faAge(q)}${q.inj>0?' · 🩹':''}`)).join('')}
 else if(sub==='tm'){const L=TIDS.slice().sort((a,b)=>gmQ(b)-gmQ(a));h+=`<div class="ghd">${GL('SQUADRE PER OVR','TEAMS BY OVR')}</div>`+L.map((x,i)=>{const r=gs.rec[x],open=ui.gtv===x;return`<div class="gtr tm${x===me?' gme':''}" onclick="ui.gtv=${open?'null':`'${x}'`};render()"><span><em>${i+1}</em>${gmCrest(x,28)}<b>${esc(gmCity(x).toUpperCase())}</b></span><span>${gmOvr(x)}</span><span>${r.w}-${r.l}</span><span>${money(payroll(x))}</span></div>${open?`<div class="gtv">${gmCoachRow(gmCoachOf(x),x)}${gmRot(x).slice(0,10).map(q=>gmPRow(gmNum(q),x,`${gmPos(q)} · ${faAge(q)} · ${money(+q.s||0)}`)).join('')}</div>`:''}`}).join('')}
 else{h+=`<div class="ghd">WIRE</div>`+(C.gm.news.length?C.gm.news.map(n=>`<div class="gwire"><small>${C.gs&&n.si===C.si?gmDate(n.d):''}</small><span>${esc(n.s)}</span></div>`).join(''):`<p class="gsub">${GL('Ancora nessuna notizia.','No news yet.')}</p>`)}
 return h}
function gmTabHist(){const g=C.gm;return`<div class="ghd">${GL('LE TUE STAGIONI','YOUR SEASONS')}</div>`+(g.hist.length?g.hist.slice().reverse().map(h=>`<div class="gtr"><span><b>${h.s}</b></span><span>${h.w}-${h.l}</span><span class="${h.res==='champ'?'gold':''}">${esc(gmResL(h.res))}</span></div>`).join(''):`<p class="gsub">${GL('La storia inizia dopo la prima stagione.','History starts after your first season.')}</p>`)+
 (g.hist.length?`<div class="ghd">${GL('CAMPIONI','CHAMPIONS')}</div>`+g.hist.slice().reverse().map(h=>h.champ?`<div class="gtr"><span><b>${h.s}</b></span><span>${gmCrest(h.champ,26)} ${esc(gmCity(h.champ))}</span></div>`:'').join(''):'')}
function gmTabSet(){const g=C.gm,r=g.rules,sb=true,b=(k,v,l)=>`<button class="${r[k]===v?'on':''}" ${sb||k==='km'?`onclick="C.gm.rules['${k}']=${typeof v==='string'?`'${v}'`:v};save();render()"`:'disabled'}>${l}</button>`;
 return`<div class="ghd">${GL('REGOLE','RULES')}${sb?'':`<small>${GL('modificabili solo in Sandbox','editable in Sandbox only')}</small>`}</div>
 <div class="grow"><b>SALARY CAP</b><div class="gseg s">${b('cap',1,'ON')}${b('cap',0,'OFF')}</div></div><div class="grow"><b>${GL('POSTO DI LAVORO','JOB SECURITY')}</b><div class="gseg s">${b('job',1,'ON')}${b('job',0,'OFF')}</div></div>${r.job===0?`<div class="grow"><b>${GL('ANNI AL SICURO','SAFE YEARS')}</b><div class="gseg s">${[0,1,2,3].map(v=>`<button class="${(r.safe||0)===v?'on':''}" onclick="C.gm.rules.safe=${v};save();render()">${v}</button>`).join('')}</div></div>`:''}
 <div class="grow"><b>${GL('INFORTUNI','INJURIES')}</b><div class="gseg s">${b('inj',1,'ON')}${b('inj',0,'OFF')}</div></div><div class="grow"><b>${GL('MOMENTI CHIAVE','KEY MOMENTS')}</b><div class="gseg s">${b('km','adv',GL('AVANZATO','ADVANCED'))}${b('km','simple',GL('SEMPLICE','SIMPLE'))}${b('km','off',GL('NESSUNO','NONE'))}</div></div>
 <button class="gcta ghost" onclick="gmExit()">✕ ${GL('ESCI DALLA MODALITÀ GM','EXIT GM MODE')}</button><button class="gcta ghost danger" onclick="if(confirm('${GL('Cancellare questa partita GM?','Delete this GM save?')}')){store.set(LSG,null);gmNew()}">${GL('RICOMINCIA CON UNA NUOVA SQUADRA','START OVER WITH A NEW TEAM')}</button>`}

/* ---------- wiring: home button, rules hooks, render ---------- */
const _homeG=scHome;scHome=function(){let h=_homeG.apply(this,arguments);const g=store.get(LSG),live=g&&g.mode==='gm'&&g.gm&&g.gm.team,car=C&&!gmIsOn()&&C.phase!=='retired';
 const gmSub=live?GL('Continua con ','Continue with ')+esc(T[g.gm.team].name)+' · Slot '+(slotAct('gm')+1)+(g.gs?' · '+g.gs.rec[g.gm.team].w+'-'+g.gs.rec[g.gm.team].l:''):GL('3 slot · prendi in mano una squadra NBA','3 slots · take over an NBA team');
 const hbSub=car?GL('Continua con ','Continue with ')+esc(C.name)+' · Slot '+(slotAct('hb')+1):GL('3 slot · crea il tuo giocatore','3 slots · build your player');
 const btns=`<div class="hm-modes"><button class="hm-mode hb" onclick="openSlots('hb')"><i>🏀</i><span><b>HOOP BUILDER</b><small>${hbSub}</small></span><em>›</em></button>
 <button class="hm-mode gmm" onclick="openSlots('gm')"><i>📋</i><span><b>GM MODE</b><small>${gmSub}</small></span><em>›</em></button></div>`;
 /* the big Hoop Builder button starts a new career when there is none: the old one goes */
 h=h.replace(/<button class="btn (?:ghost|pri) full hm-cta" onclick="newCareer\(\)">[^<]*<\/button>/,'');
 const i=h.indexOf('<div class="hm-act">');return i>=0?h.slice(0,i+'<div class="hm-act">'.length)+btns+h.slice(i+'<div class="hm-act">'.length):h+btns};
const _rdG=render;render=function(){if(ui.screen&&ui.screen.startsWith('gm')&&gmIsOn()){try{gmBoot();const app=document.getElementById('app');document.body.dataset.theme='gm';
  app.innerHTML=ui.screen==='gmsetup'?scGmSetup():scGm()}catch(e){console.error(e);document.getElementById('app').innerHTML=`<pre style="color:#fff;white-space:pre-wrap">${esc(e.stack||e.message)}</pre><button class="btn" onclick="gmExit()">Exit</button>`}return}
 if(ui.screen&&ui.screen.startsWith('gm')&&!gmIsOn())ui.screen='home';return _rdG.apply(this,arguments)};
try{render()}catch(e){}
