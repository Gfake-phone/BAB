/* Hoop Builder — college season hub (Build-A-Player style).
   Team crest + conference + AP rank + OFF/DEF grades, career-year stepper, big record with a win-pace chart,
   news wire, game-by-game grid, milestones, schedule cards with your stat line, AP Top 25 chart, season stats,
   national scoring leaders and full conference standings. Gameplay (blocks, events, key moments, goals) is unchanged.
   Real conference schedule: 13 non-conference games, then 18 conference games. Loaded after league.js. */
const CSL=(it,en)=>P.lang==='it'?it:en;

/* ---------- full conferences (display + schedule); the game's colleges keep their own strength ---------- */
const CONF_EXTRA={
 SEC:['Tennessee','Texas','Alabama','Auburn','Florida','Vanderbilt','Arkansas','Texas A&M','Missouri','Kentucky','Ole Miss','Georgia','LSU','Mississippi St','South Carolina','Oklahoma'],
 ACC:['Duke','North Carolina','Virginia','Louisville','NC State','Miami (FL)','Clemson','Wake Forest','Syracuse','Pittsburgh','Florida St','Notre Dame','Virginia Tech','Georgia Tech','Boston College','SMU','Stanford','California'],
 'Big 12':['Kansas','Houston','Iowa St','Baylor','Texas Tech','Arizona','BYU','Cincinnati','TCU','Kansas St','West Virginia','Oklahoma St','UCF','Colorado','Utah','Arizona St'],
 'Big East':['UConn','Villanova','Marquette','Creighton',"St. John's",'Xavier','Providence','Seton Hall','Butler','Georgetown','DePaul'],
 'Big Ten':['Purdue','Michigan State','UCLA','Illinois','Wisconsin','Michigan','Indiana','Ohio State','Maryland','Iowa','Oregon','USC','Rutgers','Nebraska','Northwestern','Minnesota','Penn State','Washington'],
 WCC:['Gonzaga',"Saint Mary's",'San Francisco','Santa Clara','Loyola Marymount','Pepperdine','Portland','San Diego','Pacific'],
 AAC:['Memphis','Florida Atlantic','North Texas','UAB','Tulane','Wichita State','Temple','South Florida','Charlotte','East Carolina','Rice','Tulsa','UTSA'],
 'A-10':['Dayton','VCU','Saint Louis','Loyola Chicago','George Mason','Richmond','Davidson','St. Bonaventure','Rhode Island','Massachusetts','Fordham','Duquesne']};
function confTeams(cf){const own=COLLEGES.filter(c=>c[1]===cf).map(c=>c[0]),ex=(CONF_EXTRA[cf]||[]).filter(n=>!own.includes(n)&&!COL[n]);return own.concat(ex)}
const ALLCOL=(()=>{const s=new Set(COLLEGES.map(c=>c[0]));Object.values(CONF_EXTRA).forEach(l=>l.forEach(n=>s.add(n)));return[...s]})();
const confOf=n=>COL[n]?COL[n].cf:(Object.keys(CONF_EXTRA).find(k=>CONF_EXTRA[k].includes(n))||'');
function hsh(s){let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const csRand=(seed)=>{let s=(seed%2147483646)+1;return()=>{s=s*16807%2147483647;return(s-1)/2147483646}};
const PAL=['#0021A5','#BF5700','#9E1B32','#0C2340','#FF8200','#866D4B','#9D2235','#500000','#F1B82D','#0033A0','#CE1126','#BA0C2F','#461D7C','#5D1725','#73000A','#841617','#00843D','#4B2E83','#CC0033','#003366'];
const colColor=n=>COL[n]?COL[n].c:PAL[hsh(n)%PAL.length];
const colStr=n=>COL[n]?COL[n].p:(()=>{const h=hsh(n+'p')%100;return h<12?4:h<55?3:h<85?2:1})();
const ABR={'Texas A&M':'TAMU','Ole Miss':'MISS','North Carolina':'UNC','Michigan State':'MSU','Michigan St':'MSU','Mississippi St':'MSST','South Carolina':'SCAR','Florida':'FLA','Kentucky':'UK','Missouri':'MIZ','Arkansas':'ARK','Georgia':'UGA','Alabama':'ALA','Auburn':'AUB','Tennessee':'TENN','Vanderbilt':'VAN','Oklahoma':'OU','Texas':'TEX','Louisville':'LOU','Virginia':'UVA','Kansas':'KU','Gonzaga':'GONZ','Villanova':'NOVA','UConn':'UCONN','Duke':'DUKE','Purdue':'PUR','Houston':'HOU','Baylor':'BAY','Arizona':'ARIZ','Creighton':'CREI','Marquette':'MARQ',"Saint Mary's":'SMC',"St. John's":'SJU','Indiana':'IND','Illinois':'ILL','Wisconsin':'WIS','Ohio State':'OSU','Iowa St':'ISU','Texas Tech':'TTU','Memphis':'MEM','Dayton':'DAY','UCLA':'UCLA','USC':'USC','BYU':'BYU','SMU':'SMU','LSU':'LSU','TCU':'TCU','UCF':'UCF','VCU':'VCU','UAB':'UAB','UTSA':'UTSA'};
const colAbr=n=>ABR[n]||(n.split(/\s+/).length>1?n.split(/\s+/).map(w=>w[0]).join('').replace(/[^A-Z]/gi,'').toUpperCase().slice(0,4):n.slice(0,4).toUpperCase());
function crest(n,sz=44){const c=colColor(n),a=colAbr(n),fs=a.length>=4?12:a.length===3?15:17,id='cr'+hsh(n);
 return`<svg class="crest" viewBox="0 0 48 54" width="${sz}" height="${sz*54/48}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${shadeHex(c,-.35)}"/></linearGradient></defs>
 <path d="M24 2 L45 9 V27 C45 41 35 49 24 52 C13 49 3 41 3 27 V9 Z" fill="url(#${id})" stroke="#f1e3c8" stroke-width="2.4"/><path d="M24 7 L40 12.5 V27 C40 38 32 44.5 24 47 C16 44.5 8 38 8 27 V12.5 Z" fill="none" stroke="#ffffff44" stroke-width="1"/>
 <text x="24" y="31" text-anchor="middle" font-family="'Futura-CondensedExtraBold','Avenir Next Condensed','DIN Condensed',Impact,'Arial Narrow',sans-serif" font-weight="800" font-size="${fs}" fill="#fff" stroke="#0006" stroke-width=".6"${a.length>=3?` textLength="${a.length>=4?32:28}" lengthAdjust="spacingAndGlyphs"`:''}>${esc(a)}</text></svg>`}
function shadeHex(h,k){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=x=>Math.round(Math.max(0,Math.min(255,k<0?x*(1+k):x+(255-x)*k)));return'#'+((1<<24)|(f(r)<<16)|(f(g)<<8)|f(b)).toString(16).slice(1)}

/* ---------- season data (added to new college seasons, rebuilt lazily for older saves) ---------- */
function csInit(S){if(S.cs)return S.cs;const me=S.team,cf=confOf(me),seed=hsh(me+C.si+(C.id||'')),rnd=csRand(seed),others=ALLCOL.filter(x=>x!==me);
 const pw=n=>colStr(n)+rnd()*1.6;const ranked=others.slice().sort((a,b)=>pw(b)-pw(a)).slice(0,25),rk={};ranked.forEach((n,i)=>rk[n]=i+1);
 const ct=confTeams(cf).filter(x=>x!==me),tr={};confTeams(cf).concat(others.slice(0,0)).forEach(n=>{tr[n]=Math.min(.9,Math.max(.12,.5+(colStr(n)-3)*.11+(rnd()-.5)*.2))});
 const off=Math.min(.95,Math.max(.25,S.ts+(rnd()-.5)*.14)),def=Math.min(.95,Math.max(.25,S.ts+(rnd()-.5)*.14));
 S.cs={cf,rk,tr,ct,off,def,ap:[csAP(S,rnd)],seed};return S.cs}
function csAP(S,rnd){const r=rnd||Math.random,g=S.g,pw=S.ts+(S.w-S.l)/(g+4)*.28;let k=Math.round((.86-pw)*70+(r()-.5)*3)+1;return k<1?1:k>25?0:k}
/* college schedule: 13 non-conference games, then a full conference slate */
const _nsCS=newSeason;newSeason=function(k){_nsCS.apply(this,arguments);const S=C.S;if(!S||S.k!=='col')return;
 const cf=confOf(S.team),ct=shuffle(confTeams(cf).filter(x=>x!==S.team)),non=shuffle(ALLCOL.filter(x=>x!==S.team&&confOf(x)!==cf));
 const conf=[];for(let i=0;conf.length<S.n-13;i++)conf.push(ct[i%ct.length]);S.opp=non.slice(0,13).concat(conf).slice(0,S.n);S.cs=null;csInit(S)};
/* weekly AP poll: a new ranking every 2 games */
const _sgCS=simGame;simGame=function(){const r=_sgCS.apply(this,arguments);const S=C.S;if(S&&S.k==='col'&&S.stage==='reg'){const cs=csInit(S);if(S.g%2===0||S.g===S.n)cs.ap.push(csAP(S))}return r};

/* ---------- derived bits ---------- */
const MON=()=>CSL(['GEN','FEB','MAR','APR','MAG','GIU','LUG','AGO','SET','OTT','NOV','DIC'],['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']);
function gDate(i){const d=new Date(2025,10,4+Math.round(i*4.03));return`${MON()[d.getMonth()]} ${d.getDate()}`}
const isConfG=(S,i)=>i>=13&&confOf(S.opp[i])===csInit(S).cf;
const homeG=(S,i)=>(hsh(S.team+i+C.si)%2)===0;
function streak(S){let k=0,w=null;for(let i=S.log.length-1;i>=0;i--){const x=S.log[i];if(w==null)w=x.win;if(x.win!==w)break;k++}return{k,w}}
function maxStreak(S){let b=0,c=0;S.log.forEach(x=>{c=x.win?c+1:0;b=Math.max(b,c)});return b}
const NUMW=['','','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'],NUMI=['','','Due','Tre','Quattro','Cinque','Sei','Sette','Otto','Nove','Dieci','Undici','Dodici'];
function milestones(S){const cs=csInit(S),L=S.log,out=[],ms=maxStreak(S),best=Math.max(0,...L.map(x=>x.ln?x.ln.pts:0));
 const add=(k,it,en)=>out.push({k,txt:CSL(it,en)});
 if(ms>=5)add('st',`${ms} vittorie di fila`,`${ms<13?NUMW[ms]:ms} straight wins`);
 if(cs.ap.some(x=>x===1))add('ap1','N. 1 nel ranking AP','No. 1 in the AP Poll');else if(cs.ap.some(x=>x&&x<=5))add('ap5','Top 5 nel ranking AP','Top 5 in the AP Poll');
 if(S.w>=20)add('w20','20 vittorie','20 wins');else if(S.w>=10)add('w10','10 vittorie','10 wins');
 if(best>=40)add('p40','Partita da 40 punti','40-point game');else if(best>=30)add('p30','Partita da 30 punti','30-point game');
 const dd=L.filter(x=>x.ln&&[x.ln.pts,x.ln.reb,x.ln.ast].filter(v=>v>=10).length>=2).length,td=L.filter(x=>x.ln&&[x.ln.pts,x.ln.reb,x.ln.ast].filter(v=>v>=10).length>=3).length;
 if(td)add('td','Tripla doppia','Triple-double');if(dd>=5)add('dd5',`${dd} doppie doppie`,`${dd} double-doubles`);else if(dd)add('dd','Doppia doppia','Double-double');
 const cg=L.map((x,i)=>[x,i]).filter(([x,i])=>isConfG(S,i));if(cg.length>=6&&cg.every(([x])=>x.win))add('cu','Imbattuti in conference','Unbeaten in conference');
 return out}
function wire(S){const cs=csInit(S),L=S.log,me=C.name.split(' ')[0]||C.name;if(!L.length)return CSL(`${S.team}: si parte, ${cs.cf} nel mirino`,`${S.team} opens the season with ${cs.cf} hopes`);
 const i=L.length-1,x=L[i],o=S.opp[i],at=homeG(S,i)?CSL('contro','vs'):CSL('a','at'),st=streak(S),ap=cs.ap,last=ap[ap.length-1],prev=ap[ap.length-2];
 if(x.ln&&x.ln.pts>=28)return CSL(`${esc(me)} ne mette ${x.ln.pts} ${at} ${esc(o)}`,`${esc(me)} goes for ${x.ln.pts} ${at} ${esc(o)}`);
 if(st.w&&st.k>=4)return CSL(`${st.k} vittorie di fila per ${esc(S.team)}`,`${st.k<13?NUMW[st.k]:st.k} straight for ${esc(S.team)}`);
 if(last&&prev!=null&&(!prev||last<prev)&&last<=10)return CSL(`${esc(S.team)} sale al numero ${last} del ranking`,`${esc(S.team)} climbs to No. ${last}`);
 if(!st.w&&st.k>=2)return CSL(`${esc(S.team)} perde ${st.k} gare di fila`,`${esc(S.team)} drops ${st.k} straight`);
 if(x.ln&&[x.ln.pts,x.ln.reb,x.ln.ast].filter(v=>v>=10).length>=2)return CSL(`Doppia doppia per ${esc(me)} ${at} ${esc(o)}`,`Double-double for ${esc(me)} ${at} ${esc(o)}`);
 return x.win?CSL(`${esc(S.team)} batte ${esc(o)} ${x.us}-${x.th}`,`${esc(S.team)} beats ${esc(o)} ${x.us}-${x.th}`):CSL(`${esc(S.team)} cade contro ${esc(o)}`,`${esc(S.team)} falls to ${esc(o)}`)}
function gradeOf(v){return GR[Math.max(0,Math.min(11,(v-.28)/.52*11))]}

/* ---------- pieces ---------- */
function paceChart(S){const W=320,H=78,n=S.n,pts=[];let w=0;S.log.forEach((x,i)=>{if(x.win)w++;pts.push([(i+1)/n*W,H-6-(w/(i+1))*(H-14)])});
 const y5=H-6-.5*(H-14),last=pts[pts.length-1];
 return`<svg class="csPace" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><line x1="0" y1="${y5}" x2="${W}" y2="${y5}" class="pd"/><line x1="0" y1="${H-1}" x2="${W}" y2="${H-1}" class="ax"/>
 ${pts.length>1?`<polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" class="ln"/>`:''}${last?`<circle cx="${last[0]}" cy="${last[1]}" r="4.5" class="dot"/>`:''}</svg>`}
function apChart(cs){const a=cs.ap,W=320,H=150,n=Math.max(a.length,2),x=i=>18+i/(n-1)*(W-30),y=k=>k?14+(k-1)/24*(H-48):H-26;
 const pts=a.map((k,i)=>[x(i),y(k)]),lab=[[1,'1'],[10,'10'],[25,'25']];
 return`<svg class="csAP" viewBox="0 0 ${W} ${H}">${lab.map(([k,t])=>`<line x1="18" y1="${y(k)}" x2="${W-10}" y2="${y(k)}" class="g"/><text x="2" y="${y(k)+4}">${t}</text>`).join('')}
 <line x1="18" y1="${H-26}" x2="${W-10}" y2="${H-26}" class="g d"/><text x="0" y="${H-22}">NR</text>
 <polyline points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" class="ln"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i===pts.length-1?5:3}" class="${i===pts.length-1?'last':''}"/>`).join('')}
 ${a.length?`<text x="${pts[pts.length-1][0]}" y="${pts[pts.length-1][1]-9}" text-anchor="middle" class="big">${a[a.length-1]||'NR'}</text>`:''}
 <text x="18" y="${H-6}" class="ax">PRE</text><text x="${W-10}" y="${H-6}" text-anchor="end" class="ax">${CSL('S','W')}${a.length-1}</text></svg>`}
function gameCard(S,i){const x=S.log[i],o=S.opp[i],cs=csInit(S),rk=cs.rk[o],h=homeG(S,i),cf=isConfG(S,i);
 const ln=x&&x.ln?`${x.ln.pts} PTS, ${x.ln.reb} ${CSL('RIM','REB')}, ${x.ln.ast} AST`:x?CSL('Non ha giocato','Did not play'):'';
 return`<div class="csG ${x?(x.win?'w':'l'):'up'}"><div class="csGd"><b>GM ${i+1}</b><span>${gDate(i)}</span></div><div class="csGc">${crest(o,30)}</div>
 <div class="csGo"><div><i>${h?'vs':'@'}</i>${rk?`<em>${rk}</em>`:''}<b>${esc(o)}</b>${cf?'<s>CONF</s>':''}</div><small>${ln}</small></div>
 <div class="csGr">${x?`<u>${x.win?'W':'L'}</u><b>${x.us}-${x.th}</b>`:''}</div></div>`}
function leaders(S){const cs=csInit(S),rnd=csRand(cs.seed+7),L=S.L,g=L.length||1,my=L.reduce((a,x)=>a+x.pts,0)/g,u=new Set([C.name]);
 const nm=()=>{for(let k=0;k<20;k++){const n=FN[Math.floor(rnd()*FN.length)]+' '+LNM[Math.floor(rnd()*LNM.length)];if(!u.has(n)){u.add(n);return n}}return'Jordan Smith'};
 const prog=Math.min(1,S.g/S.n),list=[];for(let k=0;k<14;k++){const base=23.4-k*.42+(rnd()-.5)*.6,v=base+(rnd()-.5)*3*(1-prog);list.push({n:nm(),t:colAbr(ALLCOL[Math.floor(rnd()*ALLCOL.length)]),v})}
 if(S.L.length)list.push({n:C.name,t:colAbr(S.team),v:my,me:1});list.sort((a,b)=>b.v-a.v);return list}
function standings(S){const cs=csInit(S),me=S.team,cg=S.log.filter((x,i)=>isConfG(S,i)),cgN=cg.length,gN=S.g,rnd=csRand(cs.seed+3);
 const rows=confTeams(cs.cf).map(n=>{if(n===me)return{n,cw:cg.filter(x=>x.win).length,cl:cgN-cg.filter(x=>x.win).length,w:S.w,l:S.l,me:1};
  const r=cs.tr[n]||.5,j=(hsh(n+cs.seed)%3)-1,cw=Math.max(0,Math.min(cgN,Math.round(cgN*r+j*(cgN>3?1:0)))),w=Math.max(cw,Math.min(gN,Math.round(gN*Math.min(.95,r+.07))+j));
  return{n,cw,cl:cgN-cw,w,l:gN-w}});
 rows.sort((a,b)=>(b.cw-b.cl)-(a.cw-a.cl)||(b.w-b.l)-(a.w-a.l)||(a.me?-1:1));return rows}

/* ---------- screen ---------- */
function scColSeason(){const S=C.S,cs=csInit(S),me=S.team,ap=cs.ap[cs.ap.length-1],cy=C.cyear||1;
 const yrs=CSL(['Matricola','Secondo anno','Terzo anno','Ultimo anno'],['Freshman','Sophomore','Junior','Senior']);
 const L=S.L,st=agg(L,{fg:0,tp:0}),rt=rates(myRole(),effR()),ft=Math.min(.92,.6+(C.cur[0]||0)/11*.3),done=S.g>=S.n;
 const ms=milestones(S),msAll=ui.csMs,schAll=ui.csSch;
 const grid=Array.from({length:S.n},(_,i)=>{const x=S.log[i];return`<i class="${x?(x.win?'w':'l'):i===S.g?'nx':''}"></i>`}).join('');
 const sched=(schAll?[...Array(S.n).keys()]:[...Array(Math.min(S.n,Math.max(4,S.g+1))).keys()].slice(-4)).map(i=>gameCard(S,i)).join('');
 const ld=leaders(S),myI=ld.findIndex(x=>x.me),top=ld.slice(0,5);
 const sd=standings(S);
 const step=[1,2,3,4].map(k=>`<div class="csStep ${k<cy?'ok':k===cy?'on':''}"><span>${k<cy?'✓':k}</span>${k===cy?`<em>${CSL('STAGIONE','SEASON')}</em>`:''}</div>`).join('<b></b>');
 const sec=(t2,right='')=>`<div class="csSec"><h3>${t2}</h3><hr>${right}</div>`;
 let pend='',act='';
 if(S.pend)pend=pendCard(S.pend);else pend=cupLine(S);
 if(!S.pend){if(S.g<S.n)act=S.auto?`<button class="btn full csBtn csPause" id="playBtn" onclick="csPause()">⏸ ${CSL('PAUSA','PAUSE')}</button>`
   :`<button class="btn pri full csBtn" id="playBtn" onclick="csPlay()">▶ ${S.g?CSL('RIPRENDI','RESUME'):CSL('GIOCA LA STAGIONE','PLAY SEASON')}</button>`;
  else act=`<button class="btn pri full csBtn" id="playBtn" onclick="startPost()">${CSL('Torneo '+esc(cs.cf),esc(cs.cf)+' Tournament')}</button>`}
 return`<div class="top"><button class="back" onclick="go('home')">‹ ${t('menu')}</button></div>
 <div class="csHub" style="--tc:${colColor(me)}">
  <header class="csHead">${crest(me,64)}<div><div class="csKick">${esc(cs.cf)}${ap?` · AP NO. ${ap}`:''}</div><h1>${esc(me)}</h1>
   <div class="csGr"><span>OFF</span><b>${gradeOf(cs.off)}</b><span>DEF</span><b>${gradeOf(cs.def)}</b></div></div></header>
  <div class="csWho">${esc(C.name)} · ${roleTag(myRole())} · ${yrs[Math.min(3,cy-1)]} · ${esc(arch())}</div>
  <div class="csSteps">${step}</div>
  ${sec(CSL('STAGIONE REGOLARE','REGULAR SEASON'))}
  <div class="csGame">${done?CSL('STAGIONE FINITA','SEASON COMPLETE'):CSL(`PARTITA ${S.g+1} DI ${S.n}`,`GAME ${S.g+1} OF ${S.n}`)}</div>
  <div class="csRec"><b>${S.w}</b><i>-</i><span>${S.l}</span></div>
  ${paceChart(S)}<div class="csPaceL"><span>- - - ${CSL('RITMO PLAYOFF','PLAYOFF PACE')}</span><span>— .500</span></div>
  <div class="csWire"><b>WIRE</b><span>${wire(S)}</span></div>
  ${pend}
  <div class="csGrid">${grid}</div>
  ${modsBox(S)}
  ${ms.length?sec(CSL('TRAGUARDI','MILESTONES'),`<span class="csN">${ms.length}</span>${ms.length>3?`<a onclick="ui.csMs=!ui.csMs;render()">${msAll?CSL('MENO','LESS'):CSL('TUTTI','ALL')}</a>`:''}`)+`<ul class="csMs">${(msAll?ms:ms.slice(-3)).map((m,i)=>`<li class="k${i%2}">${m.txt}</li>`).join('')}</ul>`:''}
  ${goalsBox(S)}
  ${sec(CSL('CALENDARIO','SCHEDULE'),`<span class="csN">${S.g}/${S.n}</span><a onclick="ui.csSch=!ui.csSch;render()">${schAll?CSL('MENO','LESS'):CSL('TUTTE '+S.n,'ALL '+S.n)}</a>`)}
  <div class="csSched">${sched}</div>
  ${sec('AP TOP 25',`<span class="csN">${ap?'NO. '+ap:'NR'}</span>`)}<div class="csCard">${apChart(cs)}</div>
  ${L.length?`<div class="csStats"><div class="csStH"><b>${CSL('STATISTICHE','SEASON STATS')}</b><span>${esc(C.name.split(' ').slice(-1)[0])} · ${CSL('STAGIONE REGOLARE','REGULAR SEASON')}</span></div>
   <table><tr><th>GP</th><th class="on">PTS</th><th>${CSL('RIM','REB')}</th><th>AST</th><th>STL</th><th>BLK</th></tr><tr><td>${st.gp}</td><td>${st.ppg.toFixed(1)}</td><td>${st.rpg.toFixed(1)}</td><td>${st.apg.toFixed(1)}</td><td>${st.spg.toFixed(1)}</td><td>${st.bpg.toFixed(1)}</td></tr>
   <tr><th>FG%</th><th>3P%</th><th>FT%</th><th>HIGH</th><th></th><th></th></tr><tr><td>${(rt.fg*100).toFixed(1)}</td><td>${(rt.tp*100).toFixed(1)}</td><td>${(ft*100).toFixed(1)}</td><td>${st.hi}</td><td></td><td></td></tr></table></div>`:''}
  ${L.length?sec(CSL('LEADER · PUNTI','LEADERS · PPG'),`<span class="csN">${esc(C.name.split(' ').slice(-1)[0]).toUpperCase()} #${myI+1}</span>`)+`<div class="csList">${top.map((x,i)=>`<div class="${x.me?'csme':''}"><b>${i+1}</b><span><strong>${esc(x.n)}</strong><small>${esc(x.t)}</small></span><em>${x.v.toFixed(1)}</em></div>`).join('')}${myI>=5?`<div class="csme"><b>${myI+1}</b><span><strong>${esc(C.name)}</strong><small>${esc(colAbr(me))}</small></span><em>${ld[myI].v.toFixed(1)}</em></div>`:''}</div>`:''}
  ${sec(CSL('CLASSIFICA '+esc(cs.cf),esc(cs.cf)+' STANDINGS'),`<span class="csN">${done?CSL('FINALE','FINAL'):CSL('STAGIONE REGOLARE','REGULAR SEASON')}</span>`)}
  <div class="csStand"><div class="h"><span>#</span><span>${CSL('SQUADRA','TEAM')}</span><span>CONF</span><span>${CSL('TOT','ALL')}</span></div>
   ${sd.map((r,i)=>`<div class="${r.me?'csme':''}"><span>${i+1}</span><span class="tm">${crest(r.n,26)}${cs.rk[r.n]&&!r.me?`<em>${cs.rk[r.n]}</em>`:r.me&&ap?`<em>${ap}</em>`:''}<b>${esc(r.n)}</b>${done&&i===0?'<s>CHAMP</s>':''}</span><span>${r.cw}-${r.cl}</span><span>${r.w}-${r.l}</span></div>`).join('')}</div>
 </div>${act?actions(act):''}`}

const _scSeasonCS=scSeason;
scSeason=function(){const S=C&&C.S;if(S&&S.k==='col'&&S.stage==='reg'){try{return scColSeason()}catch(e){console.error(e)}}return _scSeasonCS.apply(this,arguments)};

/* dark navy look for the college season hub */
const _themeCS=theme;theme=function(){try{if(C&&C.S&&C.S.k==='col'&&C.S.stage==='reg'&&ui.screen==='season')return'colhub'}catch(e){}return _themeCS.apply(this,arguments)};

/* ---------- continuous simulation: games roll one after another; events and key moments pause it, then it carries on ---------- */
let csTo=0;const CS_MS=420;
function csPlay(){const S=C.S;if(!S||S.k!=='col'||S.stage!=='reg')return;S.auto=true;csTick()}
function csPause(){const S=C.S;if(S)S.auto=false;clearTimeout(csTo);save();render()}
function csTick(){clearTimeout(csTo);const S=C.S;if(!S||!S.auto||S.k!=='col'||S.stage!=='reg'||ui.screen!=='season')return;
 if(S.pend)return;if(S.g>=S.n){S.auto=false;save();render();return}
 S.bs=S.g;S.be=S.g+1;runBlock()}
const _rbCS=runBlock;
runBlock=function(){const S=C.S,col=S&&S.k==='col'&&S.stage==='reg';if(col){if(!S.auto&&S.g<S.n)S.auto=true;S.be=Math.min(S.n,S.g+1)}_rbCS.apply(this,arguments);
 if(col&&S.auto&&!S.pend){if(S.g<S.n){clearTimeout(csTo);csTo=setTimeout(csTick,window.FAST?5:CS_MS)}else{S.auto=false;save();render()}}};
const _goCS=go;go=function(x){if(x!=='season'){clearTimeout(csTo);if(C&&C.S&&C.S.auto){C.S.auto=false;save()}}return _goCS.apply(this,arguments)};
