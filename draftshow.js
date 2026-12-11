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
/* position shown on draft cards: the player's own role, a stable role for everyone else (from the name, within their group) */
const dsPos=(ps,n)=>{if(n&&C&&n===C.name)return myRole();const pool=ps==='L'?['PF','C']:['PG','SG','SF'];let h=0;for(const ch of (n||''))h=(h*31+ch.charCodeAt(0))>>>0;return pool[h%pool.length]};
function dsCol(p){if(!p.col)return'';const c=(typeof COL!=='undefined'&&COL[p.col])?COL[p.col].n||COL[p.col].name||p.col:p.col;return esc(c)}

/* ---------- screen: a TV broadcast of draft night ---------- */
const DSV={sp:1};
function dsCrest(x,sz){try{return teamCrest(x,sz)}catch(e){return`<span class="dsAb" style="--tc:${T[x].c1}">${dsAb(x)}</span>`}}
function dsCrowd(){let h='<div class="dsCrowd">';for(let k=0;k<34;k++){const x=(k*3.05)%102-1,y=(k*7)%3,s=.8+((k*13)%5)/10;h+=`<i style="left:${x}%;bottom:${y*5-6}px;transform:scale(${s})"></i>`}
 for(let k=0;k<16;k++)h+=`<b style="left:${(k*29+7)%96}%;bottom:${8+(k*11)%30}px;animation-delay:${((k*37)%40)/10}s"></b>`;return h+'</div>'}
function scDraftShow(){const d=C.draft;dsBuild();
 if(d.done)return dsBoardHTML();
 const me=d.k<=60?d.k:0,tm=T[d.t];
 return`<div class="dshow ds2" id="dshow">
  <div class="dsTop"><div class="dsLogo"><b>NBA</b> DRAFT <em>${d.year}</em></div><div class="dsLive"><i></i>${DSL('DIRETTA','LIVE')}</div></div>
  <div class="dsStage" id="dsStage">
   <div class="dsLed" id="dsLed"><div class="dsLedIn" id="dsLedIn"><div class="dsLedLogo"><b>NBA</b><span>DRAFT</span><em>${d.year}</em></div></div><div class="dsScan"></div></div>
   <div class="dsSpot l"></div><div class="dsSpot r"></div>
   <div class="dsCard" id="dsCard"></div>
   <div class="dsPodium"><span>NBA DRAFT</span></div>
   ${dsCrowd()}<div class="dsFlashes" id="dsFlashes"></div><div class="dsWhite" id="dsWhite"></div>
  </div>
  <div class="dsL3" id="dsL3"><div class="dsL3a" id="dsL3a">${DSL('Il commissioner sale sul palco','The commissioner takes the podium')}</div><div class="dsL3b" id="dsL3b">${DSL('Benvenuti al draft NBA','Welcome to the NBA Draft')}</div></div>
  ${me?`<div class="dsGreen" id="dsGreen"><div class="dsGF">${portrait(C.look,['#1b2a22','#e5a93b'],'')}</div><div class="dsGI"><small>GREEN ROOM</small><b>${esc(C.name)}</b><span id="dsGS">${DSL('Proiezione','Projected')}: ${DSL('primo giro','first round')}</span></div>
   <svg class="dsEkg" id="dsEkg" viewBox="0 0 120 30"><path d="M0 15 H40 L46 6 L52 24 L58 15 H120" /></svg><div class="dsGN" id="dsGN">${me}</div></div>`:''}
  <div class="dsTick" id="dsTick"></div>
  <div class="dsBar"><span id="dsRound" class="dsRound">${DSL('Primo giro','First round')}</span><span id="dsProg">0 / 60</span>
   <button class="btn sm ghost" id="dsSpd" onclick="dsSpeed()">${DSV.sp}×</button><button class="btn sm" id="dsSkip" onclick="dsSkip()">${DSL('Salta','Skip')} ⏭</button></div></div>`}
function dsSpeed(){DSV.sp=DSV.sp===1?2:DSV.sp===2?4:1;const b=document.getElementById('dsSpd');if(b)b.textContent=DSV.sp+'×'}

/* expected slot of each prospect on this board, for steal / reach and the analysts' grade */
function dsRank(b){const o=b.map((p,i)=>({i,o:p.me?dsMe().o:p.o})).sort((a,c)=>c.o-a.o||a.i-c.i),r=[];o.forEach((x,k)=>r[x.i]=k);return r}
function dsGrade(diff){return diff>=10?'A+':diff>=5?'A':diff>=2?'A-':diff>=-1?'B+':diff>=-4?'B':diff>=-8?'B-':'C+'}
function dsTake(p,i,diff,mine){const q=p.me?dsMe():p,big=q.pos==='L',pick=a=>a[(i*7+(q.n||'').length)%a.length];
 if(mine)return pick(DSL(['Scelta perfetta per il loro sistema','Talento vero: può partire subito titolare','Il front office lo seguiva da mesi','Upside enorme, la piazza è in festa'],['A perfect fit for their system','Real talent: can start from day one','The front office tracked him for months','Huge upside, the fans are thrilled']));
 if(diff>=6)return pick(DSL(['STEAL! Valeva una scelta molto più alta','Colpo da maestro a questo punto','Nessuno se lo aspettava ancora libero'],['STEAL! Worth a much higher pick','A masterstroke at this spot','Nobody expected him still on the board']));
 if(diff<=-8)return pick(DSL(['Sorpresa: scelta un po\' anticipata','Rischio calcolato, piace allo staff','Molti lo avevano più in basso'],['Surprise: a bit of a reach','A calculated risk the staff loves','Most boards had him lower']));
 if(i<3)return pick(DSL(['Il volto della franchigia per i prossimi anni','Il miglior talento della classe','Pronto a prendersi la scena'],['The face of the franchise for years','The best talent in the class','Ready to take center stage']));
 return pick(big?DSL(['Protezione del ferro e rimbalzi','Lungo moderno, corre il campo','Presenza fisica in area'],['Rim protection and boards','A modern big who runs the floor','Physical presence in the paint']):DSL(['Tiratore affidabile sugli scarichi','Esterno con istinti da playmaker','Difensore tenace sul perimetro'],['A reliable catch-and-shoot threat','A wing with playmaking instincts','A tenacious perimeter defender']))}

function dsCardHTML(p,i,mine,diff){const tm=T[p.t],q=p.me?dsMe():p,g=dsGrade(diff),tag=diff>=6?`<s class="st">STEAL</s>`:diff<=-8?`<s class="rc">${DSL('AZZARDO','REACH')}</s>`:'';
 return`<div class="dsIn ${mine?'mine':''}" style="--tc:${tm.c1};--tc2:${tm.c2}">
  <div class="dsCH"><div class="dsNo"><small>${DSL('SCELTA','PICK')}</small>${i+1}</div><div class="dsCr">${dsCrest(p.t,40)}</div></div>
  <div class="dsTeam">${esc(tm.name)}</div>
  <div class="dsFace">${dsFace(p,mine)}<i class="dsCap" style="--tc:${tm.c1};--tc2:${tm.c2}"></i></div>
  <div class="dsName" data-n="${esc(q.n)}"></div>
  <div class="dsMeta"><span>${dsPos(q.pos,q.n)}${p.col?' · '+dsCol(p):''}</span></div>
  <div class="dsRow"><div class="dsOv"><b data-o="${q.o}">0</b><span>OVR</span></div><div class="dsGr g${g[0]}"><b>${g}</b><span>${DSL('VOTO','GRADE')}</span></div></div>
  <div class="dsSt">${dsStatL(p)}</div>${tag}
  ${mine?`<div class="dsYou">${DSL('SEI TU!','THAT\'S YOU!')}</div>`:''}</div>`}

/* ---------- the show ---------- */
let DS=null;
function dsStop(){if(DS){clearTimeout(DS.to);DS.tt.forEach(clearTimeout);DS=null}}
function dsS(k,v){try{if(typeof snd==='function'&&typeof sndOn==='function'&&sndOn())snd(k,v)}catch(e){}}
function dsT(f,a,b,d,p,t0){try{if(typeof tone==='function'&&sndOn())tone(f,a,b,d,p,SND.ctx.currentTime+(t0||0))}catch(e){}}
function dsN(a,b,c,q,d,p,t0,at){try{if(typeof noise==='function'&&sndOn())noise(a,b,c,q,d,p,SND.ctx.currentTime+(t0||0),at)}catch(e){}}
function dsRun(){const card=document.getElementById('dsCard');if(!card||(DS&&DS.card===card))return;dsStop();
 try{if(typeof sndInit==='function'){sndInit();SND.ctx&&SND.ctx.state==='suspended'&&SND.ctx.resume()}}catch(e){}
 const d=C.draft,b=d.board,me=d.k<=60?d.k-1:-1,rank=dsRank(b),$=id=>document.getElementById(id);
 const stage=$('dsStage'),led=$('dsLedIn'),l3=$('dsL3'),l3a=$('dsL3a'),l3b=$('dsL3b'),tick=$('dsTick'),prog=$('dsProg'),round=$('dsRound'),fl=$('dsFlashes'),wh=$('dsWhite'),gN=$('dsGN'),gS=$('dsGS'),ekg=$('dsEkg'),green=$('dsGreen');
 DS={card,i:-1,to:0,tt:[]};
 const W=(f,ms)=>{const h=setTimeout(()=>{if(DS&&document.body.contains(card))f();else dsStop()},ms/DSV.sp);DS.tt.push(h);return h};
 const L3=(a,bb,cls)=>{if(!l3)return;l3.className='dsL3 '+(cls||'');void l3.offsetWidth;l3.classList.add('in');l3a.innerHTML=a;l3b.innerHTML=bb};
 const flash=n=>{if(!fl)return;for(let k=0;k<n;k++){const e=document.createElement('i');e.style.left=(Math.random()*96+2)+'%';e.style.bottom=(Math.random()*44+4)+'px';e.style.animationDelay=(Math.random()*.5)+'s';fl.appendChild(e);setTimeout(()=>e.remove(),1400)}};
 const tint=x=>{if(stage){stage.style.setProperty('--tc',T[x].c1);stage.style.setProperty('--tc2',T[x].c2)}};
 const type=(el,txt,ms)=>{if(!el)return;el.textContent='';const n=txt.length;for(let k=1;k<=n;k++)W(()=>{el.textContent=txt.slice(0,k)},k*ms)};
 const count=(el,to,ms)=>{if(!el)return;const N=14;for(let k=1;k<=N;k++)W(()=>{el.textContent=Math.round(to*k/N)},k*ms/N)};
 const green1=i=>{if(!gN||me<0)return;const left=me-i;if(left>0){gN.textContent=left;gS.textContent=left===1?DSL('Sei il prossimo?','Are you next?'):DSL(`Mancano ${left} scelte`,`${left} picks to go`);
   const hr=Math.max(.32,1.4-Math.max(0,12-left)*.09);ekg&&ekg.style.setProperty('--hr',hr+'s');green&&green.classList.toggle('hot',left<=3)}};
 const push=(p,i,mine)=>{const q=p.me?dsMe():p;if(prog)prog.textContent=(i+1)+' / '+b.length;if(!tick)return;
  const row=document.createElement('div');row.className='dsT'+(mine?' mine':'');row.innerHTML=`<b>#${i+1}</b><span class="dsAb" style="--tc:${T[p.t].c1}">${dsAb(p.t)}</span><span class="dsTn">${esc(q.n)}</span><i>${q.o}</i>`;
  tick.prepend(row);while(tick.children.length>4)tick.lastChild.remove()};
 const ledClock=(x,i,big)=>{if(!led)return;const tm=T[x];led.innerHTML=`<div class="dsLedT" style="--tc:${tm.c1};--tc2:${tm.c2}">${dsCrest(x,big?64:46)}<div><small>${DSL('IN CORSO','ON THE CLOCK')} · #${i+1}</small><b>${esc(tm.name)}</b></div><svg class="dsRing" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="t" cx="18" cy="18" r="15"/></svg></div>`};
 const reveal=(p,i,mine)=>{const diff=mine?Math.max(0,i-rank[i]):i-rank[i];card.innerHTML=dsCardHTML(p,i,mine,diff);card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');
  const q=p.me?dsMe():p,nm=card.querySelector('.dsName'),ov=card.querySelector('.dsOv b');type(nm,q.n,mine?55:Math.max(14,28/DSV.sp*1));count(ov,q.o,mine?900:420);
  push(p,i,mine);flash(i<5||mine?14:6);dsS('whoosh',.8);if(i<5||mine)dsS('cheer',mine?1.4:.6);
  L3(`<span class="dsAb" style="--tc:${T[p.t].c1}">${dsAb(p.t)}</span> #${i+1} · ${esc(q.n)}`,esc(dsTake(p,i,diff,mine)),mine?'gold':'')};
 const pace=i=>{const after=me>=0&&i>me;return i<5?3300:i<14?2300:i<30?(after?1000:1500):(after?650:950)};
 const step=()=>{const i=++DS.i;
  if(i>=b.length){L3(DSL('Il draft è concluso','The draft is complete'),DSL('Ecco il tabellone finale','Here is the final board'));W(dsFinish,1600);return}
  if(i===30){/* second-round intertitle */if(round){round.textContent=DSL('Secondo giro','Second round');round.classList.add('flash')}
   card.innerHTML=`<div class="dsInter"><small>NBA DRAFT ${d.year}</small><b>${DSL('SECONDO GIRO','SECOND ROUND')}</b><span>${DSL('scelte 31-60','picks 31-60')}</span></div>`;card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');dsS('whoosh',1.2);
   W(()=>{DS.i=30;doPick(30)},1700);return}
  doPick(i)};
 const doPick=i=>{const p=b[i],mine=i===me;tint(p.t);green1(i);
  if(mine)return myPick(p,i);
  const pc=pace(i);ledClock(p.t,i,false);led&&led.style.setProperty('--clk',(pc*.38/DSV.sp)+'ms');
  if(i<14){card.classList.add('dim');L3(`#${i+1} · ${esc(T[p.t].name)}`,DSL('sono al telefono…','are on the clock…'),'clk');W(()=>{card.classList.remove('dim');dsT('triangle',880,880,.12,.05);reveal(p,i,false)},pc*.38)}
  else reveal(p,i,false);
  W(step,pc)};
 const myPick=(p,i)=>{const tm=T[p.t];if(stage)stage.classList.add('dark');if(green){green.classList.add('call')}
  ledClock(p.t,i,true);led&&led.style.setProperty('--clk','3600ms');card.classList.add('dim');
  L3(`#${i+1} · ${esc(tm.name)}`,DSL('📞 Il tuo telefono squilla…','📞 Your phone is ringing…'),'clk');gS&&(gS.textContent=DSL('Ti stanno chiamando!','They are calling you!'));
  for(let k=0;k<6;k++){W(()=>{dsT('sine',62,44,.18,.5);dsT('sine',58,40,.14,.35,.2)},k*620)}
  W(()=>{card.classList.remove('dim');card.innerHTML=`<div class="dsIn clock" style="--tc:${tm.c1};--tc2:${tm.c2}"><div class="dsCr big">${dsCrest(p.t,72)}</div><div class="dsLine" id="dsCom"></div><div class="dsDots"><i></i><i></i><i></i></div></div>`;
   type(document.getElementById('dsCom'),t('pickLine',{k:i+1,t:tm.name}),42);dsN('bandpass',180,260,1.5,2.4,.25,0,.05);
   W(()=>{if(wh){wh.classList.remove('go');void wh.offsetWidth;wh.classList.add('go')}if(stage)stage.classList.remove('dark');if(green){green.classList.remove('call','hot');green.classList.add('done')}
    gS&&(gS.textContent=DSL(`Scelto: #${i+1} ${tm.name}`,`Picked: #${i+1} ${tm.name}`));gN&&(gN.textContent='✓');
    dsT('sine',90,36,.6,.9);reveal(p,i,true);card.insertAdjacentHTML('beforeend',dsConfetti(tm)+dsFire(tm));card.classList.add('boom');stage&&stage.classList.add('party');
    try{navigator.vibrate&&navigator.vibrate([60,40,140])}catch(e){}
    W(()=>{card.classList.remove('boom');stage&&stage.classList.remove('party');step()},5600)},2600)},3700)};
 if(stage)stage.classList.add('intro');dsS('cheer',.5);
 W(()=>{stage&&stage.classList.remove('intro');L3(DSL('Il commissioner è al podio','The commissioner is at the podium'),DSL(`${me>=0?'Tutti gli occhi sul green room':'60 scelte, due giri'}`,`${me>=0?'All eyes on the green room':'60 picks, two rounds'}`));flash(10)},1500);
 W(step,3200)}
function dsConfetti(tm){let h='<div class="dsConf">';const cs=[tm.c1,tm.c2,'#e5a93b','#ffffff'];for(let k=0;k<48;k++)h+=`<i style="left:${(k*37)%100}%;background:${cs[k%4]};animation-delay:${(k%12)*.06}s;--dx:${((k*53)%140)-70}px"></i>`;return h+'</div>'}
function dsFire(tm){let h='<div class="dsFire">';const cs=[tm.c1,tm.c2,'#e5a93b','#fff'];for(let f=0;f<3;f++){const x=[18,82,50][f],y=[24,30,8][f];h+=`<div class="fw" style="left:${x}%;top:${y}%;animation-delay:${f*.45}s">`;
 for(let k=0;k<14;k++){const a=k/14*Math.PI*2;h+=`<i style="--x:${Math.cos(a)*62}px;--y:${Math.sin(a)*62}px;background:${cs[(k+f)%4]};animation-delay:${f*.45}s"></i>`}h+='</div>'}return h+'</div>'}
function dsFinish(){dsStop();C.draft.done=true;save();render();window.scrollTo(0,0);setTimeout(dsFocusMe,250)}
function dsSkip(){dsFinish()}

/* ---------- final board ---------- */
function dsBoardHTML(){const d=C.draft,b=d.board,tm=T[d.t],r=ui.dsR||((d.k>30&&d.k<=60)?2:1);
 const rows=b.slice((r-1)*30,r*30).map((p,j)=>{const i=(r-1)*30+j,q=p.me?dsMe():p,t2=T[p.t];
  return`<div class="dbR${p.me?' dbme':''}" ${p.me?'id="dbMe"':''}><div class="dbN">${i+1}</div><div class="dbF" style="--tc:${t2.c1}">${dsFace(p,false)}</div>
   <div class="dbI"><b>${esc(q.n)}</b><span>${dsPos(q.pos,q.n)}${p.col?' · '+dsCol(p):''}</span><em>${dsStatL(p)}</em></div>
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
