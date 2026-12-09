/* Hoop Builder — draft night show.
   After the player is drafted, the picks are announced one by one (team, face, name, overall).
   The player's own pick gets a build-up and a spotlight. A skip button jumps straight to the final
   draft board: every pick of both rounds with face, team, position and overall. Loaded after league.js. */
const DSL=(it,en)=>P.lang==='it'?it:en;

/* ---------- the board: 60 picks, the player sits at his own pick ---------- */
function dsTeamOrder(){const asc=TIDS.slice().sort((a,b)=>C.str[a]-C.str[b]);return asc.concat(asc)}
function dsBuild(){const d=C.draft;if(d.board)return d.board;const me=d.k<=60?d.k:0,u=new Set([C.name]),board=[];
 const lg=C.lg&&C.lg.all&&C.lg.all.length>=30?C.lg.all:null;
 if(lg){/* current-players careers: the real class of this year, the player is slotted in at his pick */
  const others=lg.map(p=>({n:p.n,t:p.t,o:p.o,pos:p.pos,ls:p.ls,col:p.col}));
  for(let i=0;i<60;i++){if(i+1===me){board.push({me:1,t:d.t});continue}const p=others.shift();if(!p)break;board.push(p)}}
 else{/* fictional careers: a believable class, best first with some steals and busts */
  const ord=dsTeamOrder(),nm=()=>{for(let k=0;k<30;k++){const n=pick(FN)+' '+pick(LNM);if(!u.has(n)){u.add(n);return n}}return pick(FN)+' '+pick(LNM)+' Jr.'};
  for(let i=0;i<60;i++){if(i+1===me){board.push({me:1,t:d.t});continue}
   const o=i<5?clamp(Math.round(85-i*1.15+gauss()*.7),80,86):clamp(Math.round(78.5-(i-5)*.28+gauss()*2.6),48,80);board.push({n:nm(),t:ord[i],o,pos:R()<.58?'E':'L',ls:ri(1,2e9),col:null})}}
 d.board=board;save();return board}
const dsMe=()=>({n:C.name,o:oC(),pos:C.pos});
/* last college season line: real one for the player, believable one (from overall, role and a seed) for everybody else */
function dsStats(p){if(p.me){const h=(C.hist||[]).filter(x=>x.k==='col').slice(-1)[0];return h?{p:h.ppg,r:h.rpg,a:h.apg}:null}
 if(!p.st){let s=(p.ls||7)%9973;const rn=()=>{s=(s*16807)%2147483647;return s/2147483647-.5};const o=p.co||p.o+8,big=p.pos==='L',lv=clamp((o-60)/35,0,1.2);
  p.st={p:+(clamp(9+lv*15+rn()*5,5,31)*SDN).toFixed(1),r:+(clamp((big?6.5:3.2)+lv*(big?5:2.5)+rn()*2,1.5,15)*SDN).toFixed(1),a:+(clamp((big?1.2:2.6)+lv*(big?1.5:3.5)+rn()*1.6,.4,10)*SDN).toFixed(1)}}return p.st}
const dsStatL=p=>{const s=dsStats(p);return s?`${s.p.toFixed(1)} ${DSL('PT','PTS')} · ${s.r.toFixed(1)} ${DSL('RIM','REB')} · ${s.a.toFixed(1)} AST`:''};
function dsFace(p,big){if(p.me)return portrait(C.look,[T[p.t].c1,T[p.t].c2],big?'big':'');
 let L;try{L=lookSeed(p.ls||1)}catch(e){L=randLook()}return portrait(L,[T[p.t].c1,T[p.t].c2],big?'big':'')}
const dsAb=x=>esc(String(T[x].id||x).toUpperCase().slice(0,3));
const dsPos=ps=>DSL(ps==='E'?'Esterno':'Lungo',ps==='E'?'Wing':'Big');
function dsCol(p){if(!p.col)return'';const c=(typeof COL!=='undefined'&&COL[p.col])?COL[p.col].n||COL[p.col].name||p.col:p.col;return esc(c)}

/* ---------- screen ---------- */
function scDraftShow(){const d=C.draft;dsBuild();
 if(d.done)return dsBoardHTML();
 return`<div class="dshow" id="dshow"><div class="dsTop"><div class="kick">${t('draftT',{y:d.year})}</div><div class="dsRound" id="dsRound">${DSL('Primo giro','First round')}</div></div>
  <div class="dsStage"><div class="dsBeam"></div><div class="dsPod">🎙️</div>
   <div class="dsCard" id="dsCard"><div class="dsWait">${DSL('Il commissioner sale sul palco…','The commissioner takes the podium…')}</div></div></div>
  <div class="dsTick" id="dsTick"></div>
  <div class="dsBar"><span id="dsProg">0 / 60</span><button class="btn sm" id="dsSkip" onclick="dsSkip()">${DSL('Salta','Skip')} ⏭</button></div></div>`}

function dsCardHTML(p,i,mine){const tm=T[p.t],q=p.me?dsMe():p;
 return`<div class="dsIn ${mine?'mine':''}" style="--tc:${tm.c1};--tc2:${tm.c2}">
  <div class="dsNo">#${i+1}</div><div class="dsTeam">${esc(tm.name)}</div>
  <div class="dsFace">${dsFace(p,mine)}</div>
  <div class="dsName">${esc(q.n)}</div>
  <div class="dsMeta"><span>${dsPos(q.pos)}</span><b>${q.o}</b><span>OVR</span></div>
  <div class="dsSt">${dsStatL(p)}</div>
  ${mine?`<div class="dsYou">${DSL('SEI TU!','THAT\'S YOU!')}</div>`:''}</div>`}

/* ---------- the show ---------- */
let DS=null;
function dsStop(){if(DS){clearTimeout(DS.to);DS=null}}
function dsRun(){const card=document.getElementById('dsCard');if(!card||(DS&&DS.card===card))return;dsStop();
 const d=C.draft,b=d.board,me=d.k<=60?d.k-1:-1;DS={card,i:-1};
 const tick=document.getElementById('dsTick'),prog=document.getElementById('dsProg'),round=document.getElementById('dsRound');
 const step=()=>{if(!DS||!document.body.contains(card))return dsStop();const i=++DS.i;
  if(i>=b.length){DS.to=setTimeout(dsFinish,900);return}
  if(i===30&&round){round.textContent=DSL('Secondo giro','Second round');round.classList.add('flash')}
  const p=b[i],tm=T[p.t],mine=i===me;
  if(mine){/* build-up: team on the clock, drum roll, then the reveal */
   card.innerHTML=`<div class="dsIn clock" style="--tc:${tm.c1};--tc2:${tm.c2}"><div class="dsNo">#${i+1}</div><div class="dsTeam">${esc(tm.name)}</div><div class="dsWait">${DSL('sono al telefono…','are on the clock…')}</div><div class="dsDots"><i></i><i></i><i></i></div></div>`;
   DS.to=setTimeout(()=>{if(!DS)return;card.innerHTML=`<div class="dsIn clock" style="--tc:${tm.c1};--tc2:${tm.c2}"><div class="dsNo">#${i+1}</div><div class="dsLine">${t('pickLine',{k:i+1,t:tm.name})}</div><div class="dsDots"><i></i><i></i><i></i></div></div>`;
    DS.to=setTimeout(()=>{if(!DS)return;card.innerHTML=dsCardHTML(p,i,true)+dsConfetti(tm);card.classList.add('boom');try{navigator.vibrate&&navigator.vibrate([60,40,120])}catch(e){}
     push(p,i,true);DS.to=setTimeout(()=>{card.classList.remove('boom');step()},3400)},1700)},1500);return}
  card.innerHTML=dsCardHTML(p,i,false);card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');push(p,i,false);
  /* first picks slow and solemn, then faster, second round fastest; after your pick it speeds up */
  const after=me>=0&&i>me,ms=i<5?1500:i<14?1050:i<30?(after?420:720):(after?260:420);DS.to=setTimeout(step,ms)};
 const push=(p,i,mine)=>{const q=p.me?dsMe():p;if(prog)prog.textContent=(i+1)+' / '+b.length;if(!tick)return;
  const row=document.createElement('div');row.className='dsT'+(mine?' mine':'');row.innerHTML=`<b>#${i+1}</b><span class="dsAb" style="--tc:${T[p.t].c1}">${dsAb(p.t)}</span><span class="dsTn">${esc(q.n)}</span><i>${q.o}</i>`;
  tick.prepend(row);while(tick.children.length>5)tick.lastChild.remove()};
 DS.to=setTimeout(step,1300)}
function dsConfetti(tm){let h='<div class="dsConf">';const cs=[tm.c1,tm.c2,'#e5a93b','#ffffff'];for(let k=0;k<36;k++)h+=`<i style="left:${(k*37)%100}%;background:${cs[k%4]};animation-delay:${(k%9)*.07}s;--dx:${((k*53)%120)-60}px"></i>`;return h+'</div>'}
function dsFinish(){dsStop();C.draft.done=true;save();render();window.scrollTo(0,0);setTimeout(dsFocusMe,250)}
function dsSkip(){dsFinish()}

/* ---------- final board ---------- */
function dsBoardHTML(){const d=C.draft,b=d.board,tm=T[d.t],r=ui.dsR||((d.k>30&&d.k<=60)?2:1);
 const rows=b.slice((r-1)*30,r*30).map((p,j)=>{const i=(r-1)*30+j,q=p.me?dsMe():p,t2=T[p.t];
  return`<div class="dbR${p.me?' dbme':''}" ${p.me?'id="dbMe"':''}><div class="dbN">${i+1}</div><div class="dbF" style="--tc:${t2.c1}">${dsFace(p,false)}</div>
   <div class="dbI"><b>${esc(q.n)}</b><span>${dsPos(q.pos)}${p.col?' · '+dsCol(p):''}</span><em>${dsStatL(p)}</em></div>
   <div class="dbTm" style="--tc:${t2.c1};--tc2:${t2.c2}" title="${esc(t2.name)}">${dsAb(p.t)}</div><div class="dbO">${q.o}</div></div>`}).join('');
 const mine=d.k<=60?`<div class="dbMine" style="--tc:${tm.c1}"><div class="dav">${portrait(C.look,[tm.c1,tm.c2],"big")}</div><div><div class="kick">${t(d.k<=30?'round1':'round2')} · #${d.k}</div><h2 class="dn">${esc(C.name)}</h2><div class="dteam" style="--tc:${tm.c1}">${esc(tm.name)}</div></div></div>`
  :`<div class="dbMine"><div><h2 class="dn">${t('undrafted')}</h2><p>${t('undraftedD',{t:tm.name})}</p></div></div>`;
 return`<div class="draftbg dboard"><div class="kick">${t('draftT',{y:d.year})} · ${DSL('Tabellone finale','Final board')}</div>${mine}
  ${C.conv?`<div class="conv"><div class="kick">${t('convT')}</div><div class="dev">${C.conv.b} → ${C.conv.a}</div><p class="mute small">${t('convD')}</p></div>`:''}
  <div class="kv"><span>${t('rookieDeal')}</span><b>${ctr(C.nba.c)}</b></div>
  <div class="dbTabs"><button class="${r===1?'on':''}" onclick="ui.dsR=1;render()">${DSL('1° giro','Round 1')}</button><button class="${r===2?'on':''}" onclick="ui.dsR=2;render()">${DSL('2° giro','Round 2')}</button><button onclick="C.draft.done=false;save();render()">↺ ${DSL('Rivedi','Replay')}</button></div>
  <div class="dbHead"><span>#</span><span></span><span>${DSL('Giocatore','Player')}</span><span>Team</span><span>OVR</span></div>
  <div class="dbList">${rows}</div></div>${actions(`<button class="btn pri full" id="startNBA" onclick="startNBA()">${t('startNBA')}</button>`)}`}
function dsFocusMe(){const m=document.getElementById('dbMe');if(m)m.scrollIntoView({block:'center',behavior:'smooth'})}

/* ---------- hooks ---------- */
const _scDraftOld=scDraft;
scDraft=function(){if(!C||!C.draft)return _scDraftOld();const h=scDraftShow();setTimeout(dsRun,60);return h};
const _doDraftDS=doDraft;doDraft=function(){const r=_doDraftDS.apply(this,arguments);ui.dsR=0;if(C&&C.draft)try{dsBuild()}catch(e){console.error(e)}return r};
const _startNBADS=startNBA;startNBA=function(){dsStop();return _startNBADS.apply(this,arguments)};
