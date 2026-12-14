/* Hoop Builder — GOAT ranking.
   All-time greats scored with the same formula as the in-game legacy (MVP, titles, Finals MVP, All-NBA,
   All-Star, DPOY, All-Defense, ROY, scoring titles, All-Star MVP, contests, career points, seasons), so the
   player's own career earns points on exactly the same scale and can climb the list.
   Real careers: accolades through the 2025-26 season (NBA + ABA for the ABA stars), career points rounded. */
const GW={mvp:14,ring:9,fmvp:6,n1:6,n2:4,n3:3,as:2,dpoy:4,clutch:2,d1:1.5,d2:1,roy:3,sc:3,cup:2,cupMvp:1,tpc:.5,dk:.5,asg:1};
const GOAT=[
 ['Michael Jordan','E','1984-2003',{mvp:5,ring:6,fmvp:6,n1:10,n2:1,as:14,dpoy:1,d1:9,roy:1,sc:10,asg:3,dk:2},32292,15],
 ['Kareem Abdul-Jabbar','L','1969-1989',{mvp:6,ring:6,fmvp:2,n1:10,n2:5,as:19,d1:5,d2:6,roy:1,sc:2},38387,20],
 ['LeBron James','E','2003-',{mvp:4,ring:4,fmvp:4,n1:13,n2:4,n3:4,as:22,d1:5,d2:1,roy:1,sc:1,asg:3,cup:1,cupMvp:1},43000,23],
 ['Bill Russell','L','1956-1969',{mvp:5,ring:11,n1:3,n2:8,as:12,d1:1,asg:1},14522,13],
 ['Wilt Chamberlain','L','1959-1973',{mvp:4,ring:2,fmvp:1,n1:7,n2:3,as:13,d1:2,roy:1,sc:7,asg:1},31419,14],
 ['Tim Duncan','L','1997-2016',{mvp:2,ring:5,fmvp:3,n1:10,n2:3,n3:2,as:15,d1:8,d2:7,roy:1,asg:1},26496,19],
 ['Kobe Bryant','E','1996-2016',{mvp:1,ring:5,fmvp:2,n1:11,n2:2,n3:2,as:18,d1:9,d2:3,sc:2,asg:4,dk:1},33643,20],
 ['Magic Johnson','E','1979-1996',{mvp:3,ring:5,fmvp:3,n1:9,n2:1,as:12,asg:2},17707,13],
 ['Larry Bird','E','1979-1992',{mvp:3,ring:3,fmvp:2,n1:9,n2:1,as:12,d2:3,roy:1,asg:1,tpc:3},21791,13],
 ['Shaquille O\'Neal','L','1992-2011',{mvp:1,ring:4,fmvp:3,n1:8,n2:2,n3:4,as:15,d2:3,roy:1,sc:2,asg:3},28596,19],
 ['Hakeem Olajuwon','L','1984-2002',{mvp:1,ring:2,fmvp:2,n1:6,n2:3,n3:3,as:12,dpoy:2,d1:5,d2:4},26946,18],
 ['Stephen Curry','E','2009-',{mvp:2,ring:4,fmvp:1,n1:4,n2:4,n3:3,as:11,sc:2,clutch:1,asg:2,tpc:2},26000,17],
 ['Kevin Durant','E','2007-',{mvp:1,ring:2,fmvp:2,n1:6,n2:5,as:15,roy:1,sc:4,asg:2},31500,18],
 ['Karl Malone','L','1985-2004',{mvp:2,n1:11,n2:2,n3:1,as:14,d1:3,d2:1,asg:2},36928,19],
 ['Nikola Jokić','L','2015-',{mvp:3,ring:1,fmvp:1,n1:6,n2:2,as:7},18000,11],
 ['Oscar Robertson','E','1960-1974',{mvp:1,ring:1,n1:9,n2:2,as:12,roy:1,asg:3},26710,14],
 ['Jerry West','E','1960-1974',{ring:1,fmvp:1,n1:10,n2:2,as:14,d1:4,d2:1,sc:1,asg:1},25192,14],
 ['Giannis Antetokounmpo','L','2013-',{mvp:2,ring:1,fmvp:1,n1:7,n2:2,as:10,dpoy:1,d1:4,d2:1,asg:1,cup:1},23000,13],
 ['Julius Erving','E','1971-1987',{mvp:2,ring:2,fmvp:1,n1:7,n2:3,as:16,sc:3,asg:2,dk:2},30026,16],
 ['Moses Malone','L','1974-1995',{mvp:3,ring:1,fmvp:1,n1:4,n2:4,as:13,d1:1,d2:1},29580,21],
 ['Dirk Nowitzki','L','1998-2019',{mvp:1,ring:1,fmvp:1,n1:4,n2:5,n3:3,as:14,tpc:1},31560,21],
 ['Kevin Garnett','L','1995-2016',{mvp:1,ring:1,n1:4,n2:3,n3:2,as:15,dpoy:1,d1:9,d2:3,asg:1},26071,21],
 ['Bob Cousy','E','1950-1970',{mvp:1,ring:6,n1:10,n2:2,as:13,asg:2},16960,14],
 ['Bob Pettit','L','1954-1965',{mvp:2,ring:1,n1:10,n2:1,as:11,roy:1,sc:2,asg:4},20880,11],
 ['David Robinson','L','1989-2003',{mvp:1,ring:2,n1:4,n2:2,n3:4,as:10,dpoy:1,d1:4,d2:4,roy:1,sc:1},20790,14],
 ['John Havlicek','E','1962-1978',{ring:8,fmvp:1,n1:4,n2:7,as:13,d1:5,d2:3},26395,16],
 ['Shai Gilgeous-Alexander','E','2018-',{mvp:2,ring:1,fmvp:1,n1:4,as:4,sc:1},13500,8],
 ['Charles Barkley','L','1984-2000',{mvp:1,n1:5,n2:5,n3:1,as:11,asg:1},23757,16],
 ['Elgin Baylor','E','1958-1972',{n1:10,as:11,roy:1,asg:1},23149,14],
 ['George Mikan','L','1948-1956',{ring:5,n1:6,as:4,sc:3},11764,9],
 ['James Harden','E','2009-',{mvp:1,n1:6,n2:1,n3:1,as:11,sc:3},28500,17],
 ['Kawhi Leonard','E','2011-',{ring:2,fmvp:2,n1:3,n2:3,as:6,dpoy:2,d1:3,d2:4,asg:1},15500,14],
 ['Allen Iverson','E','1996-2010',{mvp:1,n1:3,n2:3,n3:1,as:11,roy:1,sc:4,asg:2},24368,14],
 ['Dwyane Wade','E','2003-2019',{ring:3,fmvp:1,n1:2,n2:3,n3:3,as:13,d2:3,sc:1,asg:1},23165,16],
 ['Scottie Pippen','E','1987-2004',{ring:6,n1:3,n2:2,n3:2,as:7,d1:8,d2:2,asg:1},18940,17],
 ['Steve Nash','E','1996-2014',{mvp:2,n1:3,n2:2,n3:2,as:8},17387,18],
 ['Chris Paul','E','2005-2026',{n1:4,n2:5,n3:2,as:12,d1:7,d2:2,roy:1,asg:1},22500,21],
 ['Isiah Thomas','E','1981-1994',{ring:2,fmvp:1,n1:3,n2:2,as:12,asg:2},18822,13],
 ['John Stockton','E','1984-2003',{n1:2,n2:6,n3:3,as:10,d2:5,asg:1},19711,19],
 ['Russell Westbrook','E','2008-',{mvp:1,n1:2,n2:5,n3:2,as:9,sc:2,asg:2},26300,18],
 ['Rick Barry','E','1965-1980',{ring:1,fmvp:1,n1:7,n2:1,as:12,roy:1,sc:2,asg:1},25279,14],
 ['Luka Dončić','E','2018-',{n1:6,as:6,roy:1,sc:2},16000,8],
 ['Joel Embiid','L','2016-',{mvp:1,n2:4,n3:1,as:7,d2:3,sc:2},13000,10],
 ['Patrick Ewing','L','1985-2002',{n1:1,n2:6,as:11,roy:1,d2:3},24815,17],
 ['Jason Kidd','E','1994-2013',{ring:1,n1:5,n2:1,as:10,d1:4,d2:5,roy:1},17529,19],
 ['Walt Frazier','E','1967-1980',{ring:2,n1:4,n2:2,as:7,d1:7,asg:1},15581,13],
 ['Jalen Brunson','E','2018-',{ring:1,fmvp:1,n2:1,n3:3,as:3,cupMvp:1},11000,8]];
function goatScore(a,pts,seas){let s=0;for(const k in GW)s+=(a[k]||0)*GW[k];return s+pts/1500+seas*.5}
/* scores of the real legends; Jordan and LeBron share the top spot on the same score (co-GOATs) */
const GTIE={'LeBron James':'Michael Jordan'};
function goatS(){if(goatS.c)return goatS.c;const m={};GOAT.forEach(x=>m[x[0]]=goatScore(x[3],x[4],x[5]));for(const k in GTIE)m[k]=m[GTIE[k]];return goatS.c=m}
function goatList(){const L=GOAT.map(([n,pos,y,a,pts,seas])=>({n,pos,y,a,pts,seas,s:goatS()[n]}));
 for(const x of(store.get(ALBO)||[]))L.push({n:x.name,pos:x.pos,y:DSL2('tua carriera','your career'),a:{ring:x.rings||0,mvp:x.mvp||0},s:x.legacy,past:1});
 if(C&&C.hist&&C.phase!=='retired'&&C.hist.some(h=>h.k==='nba'))L.push(goatMe());
 return L.sort((a,b)=>b.s-a.s)}
const DSL2=(it,en)=>P.lang==='it'?it:en;
function goatMe(){const a=k=>C.aw[k]||0;return{n:C.name,pos:C.pos,y:DSL2('in corso','active'),a:{mvp:a('mvp'),ring:a('nbaChamp'),fmvp:a('fmvp'),as:a('allStar')},s:legacy(),me:1}}
function goatRank(s){return GOAT.filter(x=>goatS()[x[0]]>s).length+1}

/* ---------- screen ---------- */
function goatRow(x,i){const a=x.a||{},chips=[a.ring?`🏆${a.ring}`:'',a.mvp?`MVP ${a.mvp}`:'',a.fmvp?`FMVP ${a.fmvp}`:'',a.as?`AS ${a.as}`:''].filter(Boolean).join(' · ');
 return`<div class="gr${x.me?' me':''}${x.past?' past':''}${i<3?' gpod':''}${i===0?' g1':''}" ${x.me?'id="goatMe"':''}><b class="grk">${i+1}</b><div class="gri"><span>${esc(x.n)}${x.past?' <em>★</em>':''}</span><small>${esc(x.y)}${chips?' · '+chips:''}</small></div><b class="grs">${Math.round(x.s)}</b></div>`}
function scGoat(){const L=goatList(),climb=ui.goatClimb&&C&&C.ret;let mine='';
 if(climb){/* the retired player is added during the climb animation */}
 else if(C&&C.hist&&C.phase!=='retired'&&C.hist.some(h=>h.k==='nba')){const s=legacy(),r=goatRank(s),nx=GOAT.map(x=>({n:x[0],s:goatS()[x[0]]})).filter(x=>x.s>s).sort((a,b)=>a.s-b.s)[0];
  mine=`<section class="card gmine"><div class="kick">${DSL2('LA TUA CARRIERA ADESSO','YOUR CAREER RIGHT NOW')}</div><div class="gmeR"><div><b>#${r}</b><small>${DSL2('di sempre','all-time')}</small></div><div><b>${Math.round(s)}</b><small>${DSL2('punti GOAT','GOAT points')}</small></div></div>
   ${nx?`<p class="mute small">${DSL2(`Prossimo da superare: <b>${esc(nx.n)}</b> (${Math.round(nx.s)}), mancano ${Math.ceil(nx.s-s)} punti`,`Next to pass: <b>${esc(nx.n)}</b> (${Math.round(nx.s)}), ${Math.ceil(nx.s-s)} points to go`)}</p>`:`<p class="mute small">${DSL2('Sei il GOAT. Nessuno davanti a te.','You are the GOAT. Nobody ahead of you.')}</p>`}</section>`}
 const list=climb?L.filter(x=>!(x.past&&x.n===C.name&&Math.round(x.s)===C.ret.legacy)):L;
 const how=[['MVP',GW.mvp],[DSL2('Titolo NBA','NBA title'),GW.ring],[DSL2('MVP delle Finali','Finals MVP'),GW.fmvp],[DSL2('1° quintetto All-NBA','All-NBA 1st team'),GW.n1],[DSL2('2° quintetto All-NBA','All-NBA 2nd team'),GW.n2],[DSL2('3° quintetto All-NBA','All-NBA 3rd team'),GW.n3],
  [DSL2('Difensore dell\'anno','Defensive POY'),GW.dpoy],[DSL2('Rookie dell\'anno','Rookie of the Year'),GW.roy],[DSL2('Titolo di capocannoniere','Scoring title'),GW.sc],['All-Star',GW.as],[DSL2('NBA Cup','NBA Cup'),GW.cup],[DSL2('Clutch player','Clutch player'),GW.clutch],
  [DSL2('1° quintetto difensivo','All-Defense 1st'),GW.d1],[DSL2('2° quintetto difensivo','All-Defense 2nd'),GW.d2],[DSL2('MVP All-Star / MVP Cup','All-Star MVP / Cup MVP'),1],[DSL2('Gara del tiro o delle schiacciate','3-point or dunk contest'),.5],
  [DSL2('Ogni 1.500 punti segnati','Every 1,500 career points'),1],[DSL2('Ogni stagione NBA','Every NBA season'),.5]];
 return`${hdr(DSL2('Classifica GOAT','GOAT ranking'))}<p class="mute pad1">${DSL2('I più grandi di sempre, con i premi reali fino alla stagione 2025-26. La tua carriera guadagna punti con le stesse regole: a fine carriera scopri fin dove sei arrivato.','The greatest ever, with real honors through the 2025-26 season. Your career earns points by the same rules: at the end you find out how high you climbed.')}</p>
 ${climb?`<section class="card gclimb" id="gClimb"><div class="kick">${esc(C.name)}</div><div class="gmeR"><div><b id="gcR">–</b><small>${DSL2('posizione','rank')}</small></div><div><b id="gcS">0</b><small>${DSL2('punti GOAT','GOAT points')}</small></div></div><p class="mute small" id="gcT">${DSL2('La scalata comincia…','The climb begins…')}</p></section>`:mine}
 <div class="glist" id="gList">${list.map((x,i)=>goatRow(x,list.findIndex(y=>y.s===x.s))).join('')}</div>
 <details class="card ghow"><summary>${DSL2('Come si guadagnano i punti GOAT','How GOAT points are earned')}</summary><div class="ghg">${how.map(([k,v])=>`<span>${k}</span><b>+${v}</b>`).join('')}</div><p class="mute small">${DSL2('Sono gli stessi punti della tua legacy: superi i 110 con almeno 8 stagioni NBA ed entri nella Hall of Fame.','These are the same points as your legacy: pass 110 with at least 8 NBA seasons to make the Hall of Fame.')}</p></details>
 ${actions(climb?`<button class="btn pri full" onclick="ui.goatClimb=0;go('retired')">${DSL2('Torna al riepilogo','Back to summary')}</button>`:`<button class="btn pri full" onclick="go(C&&C.phase&&C.phase!=='retired'?C.phase:'home')">${DSL2('Indietro','Back')}</button>`)}`}

/* climb: the retired player starts at the bottom and passes the legends one by one */
function goatClimb(){const box=document.getElementById('gList'),R_=document.getElementById('gcR'),S_=document.getElementById('gcS'),T_=document.getElementById('gcT');if(!box||!R_||box.dataset.run)return;box.dataset.run=1;
 const fin=C.ret.legacy,me={n:C.name,pos:C.pos,y:DSL2('la tua carriera','your career'),a:{ring:C.aw.nbaChamp||0,mvp:C.aw.mvp||0,fmvp:C.aw.fmvp||0,as:C.aw.allStar||0},s:0,me:1};
 const rows=[...box.children],scores=goatList().filter(x=>!(x.past&&x.n===C.name&&Math.round(x.s)===fin)).map(x=>x.s);
 const el=document.createElement('div');el.innerHTML=goatRow(me,rows.length);const mine=el.firstElementChild;box.appendChild(mine);
 const rankOf=s=>scores.filter(v=>v>s).length;let cur=rows.length,t0=performance.now();const D=Math.min(9000,2500+fin*18);
 setTimeout(()=>mine.scrollIntoView({block:'center',behavior:'smooth'}),100);
 const frame=now=>{if(!document.body.contains(box))return;const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3),s=fin*e;S_.textContent=Math.round(s);mine.querySelector('.grs').textContent=Math.round(s);
  const r=rankOf(s);if(r<cur){/* FLIP: move the row up past the players it just overtook */const before=new Map([...box.children].map(c=>[c,c.getBoundingClientRect().top]));
   const target=box.children[r];box.insertBefore(mine,target);const sv=[...box.children].map(c=>+c.querySelector('.grs').textContent);[...box.children].forEach((c,i)=>{c.querySelector('.grk').textContent=sv.indexOf(sv[i])+1;const b=before.get(c),a=c.getBoundingClientRect().top;if(b!=null&&b!==a){c.style.transition='none';c.style.transform=`translateY(${b-a}px)`;requestAnimationFrame(()=>{c.style.transition='transform .35s';c.style.transform=''})}});
   const passed=box.children[r+1];T_.innerHTML=passed?DSL2(`Superato <b>${esc(passed.querySelector('.gri span').textContent)}</b>`,`Passed <b>${esc(passed.querySelector('.gri span').textContent)}</b>`):'';cur=r;mine.scrollIntoView({block:'center'});
   try{typeof snd==='function'&&sndOn()&&snd('whoosh',.5)}catch(e){}}
  R_.textContent='#'+(cur+1);
  if(k<1)requestAnimationFrame(frame);else{const fr=cur+1;mine.classList.add('done');T_.innerHTML=fr===1?DSL2('🐐 Sei il più grande di tutti i tempi!','🐐 You are the greatest of all time!'):fr<=10?DSL2(`Top 10 di sempre: ${fr}° posto`,`All-time top 10: number ${fr}`):fr<=GOAT.length?DSL2(`Chiudi al ${fr}° posto di sempre`,`You finish number ${fr} all-time`):DSL2('Fuori dalla classifica dei grandi: la prossima volta!','Outside the all-time list: next time!');
   try{typeof snd==='function'&&sndOn()&&snd('cheer',fr<=10?1.3:.7)}catch(e){}}};
 setTimeout(()=>requestAnimationFrame(n=>{t0=n;frame(n)}),900)}

/* ---------- hooks ---------- */
(function(){const _r=render;render=function(){const out=_r.apply(this,arguments);if(ui.screen==='goat'&&ui.goatClimb)setTimeout(goatClimb,60);return out}})();
const _scRetGoat=scRetired;scRetired=function(){const h=_scRetGoat.apply(this,arguments),r=goatRank(C.ret.legacy);
 const card=`<section class="card gret"><div class="kick">${DSL2('CLASSIFICA GOAT','GOAT RANKING')}</div><p>${DSL2(`Con ${C.ret.legacy} punti entri al <b>${r}° posto</b> tra i grandi di sempre.`,`With ${C.ret.legacy} points you rank <b>number ${r}</b> among the all-time greats.`)}</p><button class="btn pri full" id="goatBtn" onclick="ui.goatClimb=1;go('goat')">🐐 ${DSL2('Scala la classifica','Climb the ranking')}</button></section>`;
 const i=h.indexOf('<div class="tiles">');return i>0?h.slice(0,i)+card+h.slice(i):h+card};
const _legBarG=legBar;legBar=function(){const h=_legBarG.apply(this,arguments);try{if(!C||!C.hist||!C.hist.some(x=>x.k==='nba'))return h;const r=goatRank(legacy());
 return h.replace('</small></section>',`</small><button class="gchip" onclick="go('goat')">🐐 GOAT #${r}</button></section>`)}catch(e){return h}};
