/* Hoop Builder — NBA season hub + continuous simulation for every regular season (college and NBA),
   plus a general visual polish layer. Same layout family as the college hub: team crest, big record,
   win-pace chart, news wire, 82-game grid, milestones, schedule cards with your line, season stats,
   live conference standings. Other teams' results are drawn game by game from a seeded coin with
   their team strength, so the standings move with you and the playoff seeding uses the same numbers. */

/* ---------- other teams' season, deterministic per season ---------- */
function nbaWinAt(x,i){const S=C.S;return(hsh(x+'|'+i+'|'+C.si+'|'+(C.id||''))%10000)/10000<C.str[x]}
function nbaRec(x,g){let w=0;for(let i=0;i<g;i++)if(nbaWinAt(x,i))w++;return w}
window.nbaW=x=>nbaRec(x,82);
function nbaStand(S){const me=S.team,conf=T[me].conf;return TIDS.filter(x=>T[x].conf===conf).map(x=>{const w=x===me?S.w:nbaRec(x,S.g);return{t:x,w,l:(x===me?S.w+S.l:S.g)-w,me:x===me}})
 .sort((a,b)=>b.w-a.w)}
function teamCrest(x,sz=44){const tm=T[x],id='tc'+x,a=String(tm.id||x).toUpperCase().slice(0,3);
 return`<svg class="crest" viewBox="0 0 48 48" width="${sz}" height="${sz}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${tm.c1}"/><stop offset="1" stop-color="${shadeHex(tm.c1,-.4)}"/></linearGradient></defs>
 <circle cx="24" cy="24" r="22" fill="url(#${id})" stroke="${tm.c2}" stroke-width="3"/><circle cx="24" cy="24" r="17" fill="none" stroke="#ffffff30" stroke-width="1"/>
 <text x="24" y="29.5" text-anchor="middle" font-family="Impact,'Arial Black',sans-serif" font-size="15" fill="#fff" stroke="#0007" stroke-width=".6">${esc(a)}</text></svg>`}

/* ---------- pieces ---------- */
function nbaWire(S){const L=S.log,me=C.name.split(' ')[0]||C.name;if(!L.length)return CSL(`Si apre la stagione: ${esc(T[S.team].name)} a caccia dei playoff`,`Season tips off: ${esc(T[S.team].name)} chase a playoff spot`);
 const i=L.length-1,x=L[i],o=T[S.opp[i]]?T[S.opp[i]].name:S.opp[i],st=streak(S),sd=nbaStand(S),pos=sd.findIndex(r=>r.me)+1;
 if(x.ln&&x.ln.pts>=35)return CSL(`${esc(me)} esplode: ${x.ln.pts} punti contro ${esc(o)}`,`${esc(me)} erupts for ${x.ln.pts} vs ${esc(o)}`);
 if(st.w&&st.k>=5)return CSL(`${st.k} vittorie di fila per ${esc(T[S.team].name)}`,`${esc(T[S.team].name)} have won ${st.k} straight`);
 if(!st.w&&st.k>=4)return CSL(`Crisi ${esc(T[S.team].name)}: ${st.k} sconfitte di fila`,`${esc(T[S.team].name)} skid reaches ${st.k}`);
 if(S.g>=20&&S.g%10===0)return CSL(`${esc(T[S.team].name)} ${pos}ª a ${CSL(T[S.team].conf==='E'?'Est':'Ovest','')}`,`${esc(T[S.team].name)} sit ${ordEn(pos)} in the ${T[S.team].conf==='E'?'East':'West'}`);
 if(x.ln&&[x.ln.pts,x.ln.reb,x.ln.ast].filter(v=>v>=10).length>=2)return CSL(`Doppia doppia per ${esc(me)} contro ${esc(o)}`,`Double-double for ${esc(me)} vs ${esc(o)}`);
 return x.win?CSL(`Vittoria su ${esc(o)}, ${x.us}-${x.th}`,`Win over ${esc(o)}, ${x.us}-${x.th}`):CSL(`Ko contro ${esc(o)}, ${x.us}-${x.th}`,`Loss to ${esc(o)}, ${x.us}-${x.th}`)}
function nbaMiles(S){const L=S.log,out=[],ms=maxStreak(S),best=Math.max(0,...L.map(x=>x.ln?x.ln.pts:0)),add=(it,en)=>out.push(CSL(it,en));
 if(ms>=5)add(`${ms} vittorie di fila`,`${ms<13?NUMW[ms]:ms} straight wins`);
 for(const w of[60,50,40,30,20])if(S.w>=w){add(`${w} vittorie`,`${w} wins`);break}
 if(best>=50)add('Partita da 50 punti','50-point game');else if(best>=40)add('Partita da 40 punti','40-point game');else if(best>=30)add('Partita da 30 punti','30-point game');
 const td=L.filter(x=>x.ln&&[x.ln.pts,x.ln.reb,x.ln.ast].filter(v=>v>=10).length>=3).length,dd=L.filter(x=>x.ln&&[x.ln.pts,x.ln.reb,x.ln.ast].filter(v=>v>=10).length>=2).length;
 if(td)add(td>1?`${td} triple doppie`:'Tripla doppia',td>1?`${td} triple-doubles`:'Triple-double');else if(dd>=5)add(`${dd} doppie doppie`,`${dd} double-doubles`);
 const sd=nbaStand(S);if(S.g>=20&&sd[0].me)add('Primi nella conference','First in the conference');
 if(S.cup&&S.cup.st==='champ')add('Vincitori della NBA Cup','NBA Cup champions');return out}
function nbaDate(i){const d=new Date(2025,9,22+Math.round(i*2.1));return`${MON()[d.getMonth()]} ${d.getDate()}`}
function nbaGame(S,i){const x=S.log[i],o=S.opp[i],h=(hsh(S.team+i+C.si)%2)===0;const ln=x&&x.ln?`${x.ln.pts} PTS, ${x.ln.reb} ${CSL('RIM','REB')}, ${x.ln.ast} AST`:x?CSL('Non ha giocato','Did not play'):'';
 return`<div class="csG ${x?(x.win?'w':'l'):'up'}"><div class="csGd"><b>G ${i+1}</b><span>${nbaDate(i)}</span></div><div class="csGc">${teamCrest(o,30)}</div>
 <div class="csGo"><div><i>${h?'vs':'@'}</i><b>${esc(T[o].name)}</b>${x&&x.cup?'<s>CUP</s>':''}</div><small>${ln}</small></div><div class="csGr">${x?`<u>${x.win?'W':'L'}</u><b>${x.us}-${x.th}</b>`:''}</div></div>`}

function scNbaSeason(){const S=C.S,me=S.team,tm=T[me],L=S.L,done=S.g>=S.n,st=agg(L,{fg:0,tp:0}),rt=rates(myRole(),effR()),ft=Math.min(.92,.6+(C.cur[0]||0)/11*.3);
 const sd=nbaStand(S),pos=sd.findIndex(r=>r.me)+1,ms=nbaMiles(S),tiers=t('tiers'),tierI=C.tier||0;
 const sec=(a,r='')=>`<div class="csSec"><h3>${a}</h3><hr>${r}</div>`;
 const grid=Array.from({length:S.n},(_,i)=>{const x=S.log[i];return`<i class="${x?(x.win?'w':'l'):i===S.g?'nx':''}"></i>`}).join('');
 const sched=(ui.nbSch?[...Array(S.n).keys()]:[...Array(Math.min(S.n,Math.max(4,S.g+1))).keys()].slice(-4)).map(i=>nbaGame(S,i)).join('');
 const step=tiers.map((n,k)=>`<div class="csStep ${k<tierI?'ok':k===tierI?'on':''}"><span>${k<tierI?'✓':['S','★','✦','♛','HOF'][k]}</span>${k===tierI?`<em>${esc(n).toUpperCase()}</em>`:''}</div>`).join('<b></b>');
 let act='';const pend=S.pend?pendCard(S.pend):cupLine(S);
 if(!S.pend){if(S.g<S.be)act=`<button class="btn pri full csBtn" id="playBtn" onclick="runBlock()">${t('contGames',{a:S.g+1,b:S.be})}</button>`;
  else if(S.g<S.n)act=`<button class="btn pri full csBtn" id="playBtn" onclick="startBlock()">${t('playNext',{a:S.g+1,b:Math.min(S.g+BLK,S.n)})}</button>`;
  else act=`<button class="btn pri full csBtn" id="playBtn" onclick="startPost()">${CSL('PLAYOFF','PLAYOFFS')}</button>`}
 const confN=tm.conf==='E'?CSL('EST','EAST'):CSL('OVEST','WEST');
 return`<div class="top"><button class="back" onclick="go('home')">‹ ${t('menu')}</button></div>
 <div class="csHub nbHub" style="--csA:#e2b24a;--tc:${tm.c1}">
  <header class="csHead">${teamCrest(me,64)}<div><div class="csKick">NBA · ${confN} · ${pos}°</div><h1>${esc(tm.name)}</h1>
   <div class="csGr"><span>${sLabel(C.si)}</span><b>${S.min}'</b><span>${CSL('MIN','MIN')}</span></div></div></header>
  <div class="csWho">${esc(C.name)} · ${t('posSh')[C.pos]} · ${oC()} OVR · ${esc(arch())}</div>
  <div class="csSteps">${step}</div>
  ${sec(CSL('STAGIONE REGOLARE','REGULAR SEASON'))}
  <div class="csGame">${done?CSL('STAGIONE FINITA','SEASON COMPLETE'):CSL(`PARTITA ${S.g+1} DI ${S.n}`,`GAME ${S.g+1} OF ${S.n}`)}</div>
  <div class="csRec"><b>${S.w}</b><i>-</i><span>${S.l}</span></div>
  ${paceChart(S)}<div class="csPaceL"><span>- - - ${CSL('RITMO PLAYOFF','PLAYOFF PACE')}</span><span>— .500</span></div>
  <div class="csWire"><b>WIRE</b><span>${nbaWire(S)}</span></div>
  ${pend}
  <div class="csGrid nb">${grid}</div>
  ${modsBox(S)}
  ${ms.length?sec(CSL('TRAGUARDI','MILESTONES'),`<span class="csN">${ms.length}</span>`)+`<ul class="csMs">${ms.slice(-4).map((m,i)=>`<li class="k${i%2}">${m}</li>`).join('')}</ul>`:''}
  ${goalsBox(S)}
  ${sec(CSL('CALENDARIO','SCHEDULE'),`<span class="csN">${S.g}/${S.n}</span><a onclick="ui.nbSch=!ui.nbSch;render()">${ui.nbSch?CSL('MENO','LESS'):CSL('TUTTE','ALL')}</a>`)}
  <div class="csSched">${sched}</div>
  ${L.length?`<div class="csStats"><div class="csStH"><b>${CSL('STATISTICHE','SEASON STATS')}</b><span>${esc(C.name.split(' ').slice(-1)[0])} · ${CSL('STAGIONE REGOLARE','REGULAR SEASON')}</span></div>
   <table><tr><th>GP</th><th class="on">PTS</th><th>${CSL('RIM','REB')}</th><th>AST</th><th>STL</th><th>BLK</th></tr><tr><td>${st.gp}</td><td>${st.ppg.toFixed(1)}</td><td>${st.rpg.toFixed(1)}</td><td>${st.apg.toFixed(1)}</td><td>${st.spg.toFixed(1)}</td><td>${st.bpg.toFixed(1)}</td></tr>
   <tr><th>FG%</th><th>3P%</th><th>FT%</th><th>HIGH</th><th></th><th></th></tr><tr><td>${(rt.fg*100).toFixed(1)}</td><td>${(rt.tp*100).toFixed(1)}</td><td>${(ft*100).toFixed(1)}</td><td>${st.hi}</td><td></td><td></td></tr></table></div>`:''}
  ${sec(CSL('CLASSIFICA ','')+confN+CSL('',' STANDINGS'),`<span class="csN">${pos}°</span>`)}
  <div class="csStand"><div class="h"><span>#</span><span>${CSL('SQUADRA','TEAM')}</span><span>W-L</span><span>PCT</span></div>
   ${sd.map((r,i)=>`<div class="${r.me?'csme':''} ${i===5||i===9?'cut':''}"><span>${i+1}</span><span class="tm">${teamCrest(r.t,26)}<b>${esc(T[r.t].name)}</b>${i<6?'':i<10?'<s class="pi">PI</s>':''}</span><span>${r.w}-${r.l}</span><span>${(r.w+r.l?r.w/(r.w+r.l):0).toFixed(3).replace(/^0/,'')}</span></div>`).join('')}</div>
  <p class="csNote">${CSL('Le prime 6 vanno ai playoff, dalla 7ª alla 10ª al play-in.','Top 6 make the playoffs, 7th to 10th go to the play-in.')}</p>
 </div>${act?actions(act):''}`}

/* ---------- routing, theme, continuous sim for both levels ---------- */
const _scSeasonNB=scSeason;
/* NBA regular season: classic screen, blocks of 9 games with every result and the block's stats (hub kept for reference, not shown) */
scSeason=function(){const S=C&&C.S;const h=_scSeasonNB.apply(this,arguments);if(S&&S.stage==='reg')csEnsure();return h};
const _themeNB=theme;theme=function(){try{if(C&&C.S&&C.S.stage==='reg'&&ui.screen==='season')return C.S.k==='col'?'colhub':'nbhub'}catch(e){}return _themeNB.apply(this,arguments)};
/* widen the continuous simulation to NBA seasons; it re-arms by itself after the Cup or All-Star stops */
function csArm(ms){clearTimeout(csTo);csTo=setTimeout(()=>{csTo=0;csTick()},ms)}
const csSpeed=S=>window.FAST?5:S.k==='nba'?230:420;
csPlay=function(){const S=C.S;if(!S||S.k!=='col'||S.stage!=='reg')return;S.auto=true;csTick()};
csTick=function(){clearTimeout(csTo);csTo=0;const S=C.S;if(!S||!S.auto||S.k!=='col'||S.stage!=='reg'||ui.screen!=='season'||S.pend)return;if(S.g>=S.n){S.auto=false;save();render();return}S.bs=S.g;S.be=S.g+1;runBlock()};
runBlock=function(){const S=C.S,hub=S&&S.k==='col'&&S.stage==='reg';if(hub){if(!S.auto&&S.g<S.n)S.auto=true;S.be=Math.min(S.n,S.g+1)}
 _rbCS.apply(this,arguments);if(hub&&S.auto&&!S.pend){if(S.g<S.n)csArm(csSpeed(S));else{S.auto=false;save();render()}}};
function csEnsure(){const S=C.S;if(!S||!S.auto||S.k!=='col'||S.pend||S.stage!=='reg'||csTo)return;csArm(csSpeed(S)+150)}

/* ---------- general polish: page transitions, live number pops, haptics on wins ---------- */
const _rdNB=render;let lastScr='';render=function(){const r=_rdNB.apply(this,arguments);try{const a=document.getElementById('app');if(a&&ui.screen!==lastScr){a.classList.remove('scrIn');void a.offsetWidth;a.classList.add('scrIn');lastScr=ui.screen}}catch(e){}return r};

/* ---------- no flicker while the season simulates: same screen → patch the page in place instead of rebuilding it ---------- */
(function(){const el=typeof $app!=='undefined'?$app:document.getElementById('app');if(!el)return;const D=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');let prev='';
 function sync(a,b){if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b);return}
  if(a.nodeType===3||a.nodeType===8){if(a.data!==b.data)a.data=b.data;return}if(a.nodeType!==1)return;
  if(a.outerHTML===b.outerHTML)return;
  for(const at of[...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);for(const at of[...b.attributes])if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
  if(a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'){if('value'in b&&a.value!==b.value)a.value=b.value;return}
  kids(a,b)}
 function kids(a,b){const ac=[...a.childNodes],bc=[...b.childNodes];for(let i=0;i<bc.length;i++){if(!ac[i])a.appendChild(bc[i]);else sync(ac[i],bc[i])}for(let i=bc.length;i<ac.length;i++)ac[i].remove()}
 Object.defineProperty(el,'innerHTML',{configurable:true,get(){return D.get.call(el)},set(h){const key=ui&&ui.screen;
  if(key==='season'&&prev==='season'&&C&&C.S&&C.S.stage==='reg'&&!ui.sets&&el.firstChild){const tp=document.createElement('template');D.set.call(tp,h);kids(el,tp.content);}
  else D.set.call(el,h);prev=key}});})();
