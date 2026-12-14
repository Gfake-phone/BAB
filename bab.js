/* Hoop Builder — mid-season decisions with explicit effects, durability, block recap. Loaded after app.js. */

/* trait roles → index for guards (E) and bigs (L) */
const RK={pas:[2,2],ath:[6,6],spd:[5,5],fin:[1,1],def:[4,4],sht:[0,0],iq:[8,8],clu:[9,9],hnd:[3,3],reb:[7,7],blk:[6,6],mid:[0,0]};
const rix=k=>RK[k][C.pos==='E'?0:1];

/* event table. fx: list of effects {tr:{role:d}, tm:win-prob shift, left:games (999 = rest of season), wait:games before it starts, miss:games out, dur:durability for good}.
   p: list of [probability, fx] outcomes. */
const EVD={
 knee:{w:()=>1.2+(100-(C.dur||80))/18,c:[{fx:[{miss:6}]},{p:[[.65,[{tr:{ath:-3,fin:-2},left:15,dur:-3}]],[.35,[{tr:{ath:-3,fin:-2},left:1,miss:9,dur:-6}]]]}]},
 twoman:{c:[{fx:[{tr:{pas:1,fin:-1},tm:.03,left:12}]},{fx:[{tr:{fin:1},tm:-.03,left:12}]}]},
 wear:{ok:S=>S.g>S.n*.55,w:()=>.8+(100-(C.dur||80))/30,c:[{fx:[{tr:{spd:-2,ath:-2},left:999}]},{fx:[{miss:4},{tr:{spd:1,ath:1},left:999,wait:4}]}]},
 full:{c:[{fx:[{tr:{def:1,spd:-1},tm:.03,left:10}]},{fx:[{tr:{sht:1},tm:-.03,left:10}]}]},
 film:{c:[{fx:[{tr:{iq:2},left:15}]},{fx:[{tr:{sht:2},left:12,dur:-2}]}]},
 rival:{c:[{p:[[.55,[{tr:{def:1,clu:1},left:12}]],[.45,[{tm:-.04,left:6}]]]},{fx:[{tr:{iq:1},left:8}]}]},
 media:{ok:S=>S.k==='nba',c:[{fx:[{tm:.02,left:10}]},{fx:[{tr:{clu:1},left:15},{tm:-.02,left:15}]}]},
 mentor:{ok:S=>S.k==='nba'&&C.age<=27,c:[{fx:[{tr:{iq:1,def:1,spd:-1},left:20}]},{fx:[{tr:{spd:1},left:20}]}]},
 load:{c:[{fx:[{tr:{fin:1,clu:1},left:8,dur:-2}]},{fx:[{tr:{fin:-1},left:8,dur:1}]}]}
};

Object.assign(I18N.en,{
 evx_knee:['INJURY REPORT','SORE KNEE','It flared up after the last road trip. The trainers want an answer.',['SIT IT OUT','PLAY THROUGH IT']],
 evx_twoman:['TWO-MAN GAME',{E:'THE BIG MAN WANTS THE BALL',L:'THE POINT GUARD WANTS THE PICK'},{E:'Your center keeps rolling hard and calling for it.',L:'He wants you setting screens instead of posting up.'},{E:['POCKET PASS','KEEP ATTACKING'],L:['SET AND ROLL','DEMAND THE POST']}],
 evx_wear:['STRETCH RUN','THE BODY IS WEARING DOWN','The legs are heavy and the trainers can see it.',['MANAGE IT','REST NOW']],
 evx_full:['DEFENSE',{E:'PICK HIM UP FULL COURT',L:'WALL UP THE PAINT'},'Coach wants more pressure on defense, every night.',['DO IT','SAVE YOUR LEGS']],
 evx_film:['FILM ROOM','THE COACH WANTS MORE FILM','Two extra hours a day. Or the same two hours in the gym.',['WATCH THE TAPE','EXTRA REPS']],
 evx_rival:['TRASH TALK','HE SAYS YOU CAN\'T GUARD HIM','Their best player said it on the mic. Everyone heard.',['TAKE THE MATCHUP','LET IT GO']],
 evx_media:['MEDIA','THE CONTRACT QUESTION','A reporter asks if you plan to stay. The locker room is listening.',['DEFLECT','SPEAK YOUR MIND']],
 evx_mentor:['VETERAN','THE OLD PRO OFFERS TO MENTOR YOU','He wants you in early every day. His way, his drills.',['LEARN FROM HIM','KEEP YOUR ROUTINE']],
 evx_load:['BACK TO BACK','PLAY THE SECOND NIGHT?','The doctors would sit you. The team needs the win.',['PLAY','SIT']],
 fxTeam:v=>`team ${v.s}`,fxGames:v=>`for ${v.n} games`,fxSeason:'for the rest of the season',fxThen:v=>`then, after ${v.n} games,`,fxMiss:v=>`miss ${v.n} games`,fxDur:v=>`${v.s} durability for good`,fxNone:'nothing changes',
 fxHappened:'What happened',evDone:'You chose',mod_wait:v=>`starts in ${v.n}`,durL:'Durability',
 rcGames:v=>`GAMES ${v.a}-${v.b}`,rcBest:v=>`Best night: ${v.p} pts, ${v.r} reb, ${v.a} ast vs ${v.o}`,rcHot:v=>`${v.n} in a row — ${v.t} is rolling`,rcCold:v=>`Pressure mounts: ${v.n}-game skid`,rcBox:'Box scores',rcOut:'Out'});
Object.assign(I18N.it,{
 evx_knee:['BOLLETTINO MEDICO','GINOCCHIO DOLORANTE','Si è infiammato dopo l\'ultima trasferta. Lo staff medico vuole una risposta.',['FERMATI','STRINGI I DENTI']],
 evx_twoman:['GIOCO A DUE',{E:'IL LUNGO VUOLE LA PALLA',L:'IL PLAYMAKER VUOLE IL BLOCCO'},{E:'Il tuo centro rolla forte e chiama palla ogni volta.',L:'Vuole che tu porti blocchi invece di giocare spalle a canestro.'},{E:['PASSAGGIO SUL ROLL','CONTINUA AD ATTACCARE'],L:['BLOCCA E ROLLA','PRETENDI IL POST']}],
 evx_wear:['VOLATA FINALE','IL FISICO CEDE','Le gambe sono pesanti e lo staff se ne accorge.',['GESTISCITI','FERMATI ORA']],
 evx_full:['DIFESA',{E:'PRESSA A TUTTO CAMPO',L:'CHIUDI L\'AREA'},'Il coach vuole più pressione in difesa, ogni sera.',['FALLO','RISPARMIA LE GAMBE']],
 evx_film:['SALA VIDEO','IL COACH VUOLE PIÙ VIDEO','Due ore in più al giorno. O le stesse due ore in palestra.',['STUDIA I FILMATI','TIRI EXTRA']],
 evx_rival:['PROVOCAZIONI','DICE CHE NON PUOI MARCARLO','Il loro giocatore migliore l\'ha detto al microfono. L\'hanno sentito tutti.',['ACCETTA LA SFIDA','LASCIA PERDERE']],
 evx_media:['MEDIA','LA DOMANDA SUL CONTRATTO','Un giornalista chiede se resterai. Lo spogliatoio ascolta.',['SVIA','DÌ COSA PENSI']],
 evx_mentor:['VETERANO','IL VETERANO TI VUOLE FARE DA MENTORE','Vuole vederti presto ogni mattina. A modo suo, con i suoi esercizi.',['IMPARA DA LUI','TIENI LA TUA ROUTINE']],
 evx_load:['BACK TO BACK','GIOCHI LA SECONDA SERA?','I medici ti terrebbero fuori. La squadra ha bisogno della vittoria.',['GIOCA','RIPOSA']],
 fxTeam:v=>`squadra ${v.s}`,fxGames:v=>`per ${v.n} partite`,fxSeason:'per il resto della stagione',fxThen:v=>`poi, dopo ${v.n} partite,`,fxMiss:v=>`salti ${v.n} partite`,fxDur:v=>`${v.s} durabilità per sempre`,fxNone:'non cambia nulla',
 fxHappened:'Com\'è andata',evDone:'Hai scelto',mod_wait:v=>`parte tra ${v.n}`,durL:'Durabilità',
 rcGames:v=>`PARTITE ${v.a}-${v.b}`,rcBest:v=>`Serata migliore: ${v.p} punti, ${v.r} rimbalzi, ${v.a} assist contro ${v.o}`,rcHot:v=>`${v.n} di fila: ${v.t} è in serie`,rcCold:v=>`Cresce la pressione: ${v.n} sconfitte di fila`,rcBox:'Tabellini',rcOut:'Fuori'});
for(const k in EVD)['en','it'].forEach(l=>I18N[l]['mod_'+k]=I18N[l]['evx_'+k][1]&&typeof I18N[l]['evx_'+k][1]==='object'?I18N[l]['evx_'+k][0]:I18N[l]['evx_'+k][1]);

const pv=v=>v&&typeof v==='object'&&!Array.isArray(v)?v[C.pos]:v;
const sg=(x,d=0)=>(x>0?'+':'−')+Math.abs(x).toFixed(d);
function fxText(fx){if(!fx||!fx.length)return t('fxNone');return fx.map((e,j)=>{const parts=[];
  if(e.miss)parts.push(t('fxMiss',{n:e.miss}));
  if(e.tr)for(const k in e.tr)parts.push(`${sg(e.tr[k])} ${trn(rix(k))}`);
  if(e.tm)parts.push(t('fxTeam',{s:sg(e.tm*100)+'%'}));
  let s=parts.join(', ');if((e.tr||e.tm)&&e.left)s+=' '+(e.left>900?t('fxSeason'):t('fxGames',{n:e.left}));
  if(e.wait)s=t('fxThen',{n:e.wait})+' '+s;
  if(e.dur)s+=(s?', ':'')+t('fxDur',{s:sg(e.dur)});return s}).filter(Boolean).join('; ')}
function choiceText(c){return c.p?c.p.map(([q,fx])=>`${Math.round(q*100)}%: ${fxText(fx)}`).join('\n'):fxText(c.fx)}

/* --- durability --- */
if(C&&C.dur==null)C.dur=80;
const _ns=newSeason;newSeason=function(k){if(C.dur==null)C.dur=80;_ns(k);C.S.evT=[]};
const durG=()=>GR[clamp(((C&&C.dur)||80)/100*11,0,11)];

/* --- modifiers that start later --- */
effR=function(){const r=C.cur.slice();((C.S&&C.S.mods)||[]).forEach(m=>{if(m.wait>0)return;for(const i in m.tr)r[i]=clamp(r[i]+m.tr[i],0,11)});return r};
tickMods=function(){C.S.mods.forEach(m=>{if(m.wait>0){m.wait--;return}if(m.left<900)m.left--});C.S.mods=C.S.mods.filter(m=>m.left>0)};

/* --- event choice --- */
const _mkEv=makeEvent;
makeEvent=function(dead){const S=C.S;if(dead)return _mkEv(true);S.evT=S.evT||[];
 const pool=Object.keys(EVD).filter(k=>!S.evT.includes(k)&&(!EVD[k].ok||EVD[k].ok(S))).map(k=>[k,EVD[k].w?EVD[k].w():1]);
 if(!S.traded&&!S.evT.includes('trade'))pool.push(['trade',.9]);['sac','hot'].forEach(k=>{if(!S.evT.includes(k))pool.push([k,.7])});
 if(!pool.length)pool.push(['sac',1]);const tot=pool.reduce((a,x)=>a+x[1],0);let r=R()*tot,e=pool[0][0];for(const[k,w]of pool){r-=w;if(r<=0){e=k;break}}S.evT.push(e);
 if(!EVD[e]){let ev;do ev=_mkEv(false);while(ev.e!==e&&!(e==='trade'&&ev.e==='trade'));return ev}
 return{t:'ev',e,nw:1}};
const _evCh=evChoose;
evChoose=function(i){const S=C.S,ev=S.pend;if(!ev||ev.t!=='ev')return;const d=EVD[ev.e],lab=evLab(ev,i);
 if(!d){const old=evOld(ev)[i];S.evRes={k:t('evDone'),h:lab,x:old.fx};_evCh(i);return}
 const c=d.c[i];let fx=c.fx,ch=null;if(c.p){let r=R();for(const[q,f]of c.p){ch=[q,f];if((r-=q)<=0)break}fx=ch[1]}
 fx.forEach(e=>{if(e.miss)S.inj=(S.inj||0)+e.miss;if(e.dur)C.dur=clamp((C.dur||80)+e.dur,10,100);
  if(e.tr||e.tm){const tr={};for(const k in e.tr||{}){const j=rix(k);tr[j]=(tr[j]||0)+e.tr[k]}S.mods.push({k:ev.e,tr,tm:e.tm||0,left:e.left||1,wait:e.wait||0})}});
 S.evRes={k:c.p?t('fxHappened'):t('evDone'),h:lab,x:fxText(fx)};S.pend=null;runBlock()};
const evL=e=>t('evx_'+e);
function evLab(ev,i){if(EVD[ev.e])return pv(evL(ev.e)[3])[i];return evOld(ev)[i].h}
/* old events (coach's call, heat check, trade, deadline) split "Title: effect" */
function evOld(ev){const S=C.S,a=trn(4),b=trn(5),f=(s)=>{const m=s.match(/^([^:]+):\s*(.+)$/);return m?{h:m[1].toUpperCase(),fx:m[2]}:{h:s.toUpperCase(),fx:t('fxNone')}};
 if(ev.e==='inj')return[f(t('ev_inj0',{n:ev.n})),f(t('ev_inj1',{a,b,m:ev.m}))];
 if(ev.e==='sac')return[f(t('ev_sac0',{n:ev.n})),f(t('ev_sac1'))];
 if(ev.e==='hot')return[f(t('ev_hot0',{n:ev.n})),f(t('ev_hot1'))];
 if(ev.e==='trade')return[f(t('ev_trade0',{n:ev.n})),f(t('ev_trade1'))];
 return[f(t('ev_dead0')),f(t('ev_dead1'))]}
evCard=function(ev){const S=C.S;let kick,h,x,ch;
 if(EVD[ev.e]){const L=evL(ev.e);kick=L[0];h=pv(L[1]);x=pv(L[2]);ch=EVD[ev.e].c.map((c,i)=>({h:pv(L[3])[i],fx:choiceText(c)}))}
 else{kick=t('evT');h=t('ev_'+ev.e).toUpperCase();x=ev.e==='inj'?t('ev_injX'):ev.e==='sac'?t('ev_sacX'):ev.e==='hot'?t('ev_hotX'):ev.e==='trade'?(S.k==='col'?t('ev_tradeXc'):t('ev_tradeX',{p:ev.p,t:ev.tn})):t('ev_deadX');ch=evOld(ev)}
 return`<section class="evx"><div class="evk">${esc(kick)}</div><h3 class="evh">${esc(h)}</h3><p class="evp">${esc(x)}</p><div class="evc">${ch.map((c,i)=>`<button class="evb" id="ev${i}" onclick="evChoose(${i})"><b>${esc(c.h)}</b><span>${esc(c.fx)}</span></button>`).join('')}</div></section>`};
function evResCard(S){const r=S.evRes;if(!r)return'';return`<section class="evr"><small>${esc(r.k)}</small><b>${esc(r.h)}</b><span>${esc(r.x)}</span></section>`}
const _sb=startBlock;startBlock=function(){if(C.S)C.S.evRes=null;_sb()};

/* --- active effects: show the ones still waiting --- */
const _mb=modsBox;modsBox=function(S){const w=S.mods.filter(m=>m.wait>0),now=S.mods.filter(m=>!(m.wait>0));S.mods=now;let h;try{h=_mb(S)}finally{S.mods=now.concat(w)}
 if(!w.length)return h;const chips=w.map(m=>`<span class="chip"><b>${t('mod_'+m.k)}</b> ${esc(Object.keys(m.tr).map(i=>`${trn(+i)} ${m.tr[i]>0?'+':''}${m.tr[i]}`).join(', '))} · <i>${t('mod_wait',{n:m.wait})}</i></span>`).join('');
 return h?h.replace('</div></section>',chips+'</div></section>'):`<section class="card"><h3>${t('activeT')}</h3><div class="chips">${chips}</div></section>`};

/* --- block recap: W/L pills, averages, best night, streak --- */
function blkCard(S,a,b,cur){const rows=S.log.slice(a,b);if(!rows.length)return'';const L=rows.map(r=>r.ln).filter(Boolean),w=rows.filter(r=>r.win).length,av=k=>L.length?f1(L.reduce((a,x)=>a+x[k],0)/L.length):'–',WL=t('wl');
 let best=null;rows.forEach(r=>{if(r.ln&&(!best||r.ln.pts+r.ln.reb+r.ln.ast>best.ln.pts+best.ln.reb+best.ln.ast))best=r});
 let st=0,last=S.log.length?S.log[S.log.length-1].win:null;for(let j=S.log.length-1;j>=0&&S.log[j].win===last;j--)st++;
 const tmN=S.k==='col'?S.team:T[S.team].name.split(' ').slice(-1)[0],note=cur&&st>=3?(last?t('rcHot',{n:st,t:tmN}):t('rcCold',{n:st})):'';
 return`<section class="card rc"><div class="row2"><span class="rck">${t('rcGames',{a:a+1,b:b})}</span><b class="rcrec">${w}-${rows.length-w}</b></div>
 <div class="wlp">${rows.map(r=>`<span class="${r.win?'w':'l'}${r.km?' km':''}">${WL[r.win?0:1]}</span>`).join('')}</div>
 <div class="rcl">${L.length?`<b>${av('pts')}</b> ${t('h_pts')} · <b>${av('reb')}</b> ${t('h_reb')} · <b>${av('ast')}</b> ${t('h_ast')}`:t('rcOut')}</div>
 ${best?`<div class="rcb">${esc(t('rcBest',{p:best.ln.pts,r:best.ln.reb,a:best.ln.ast,o:oppName(best.o)}))}</div>`:''}${note?`<div class="rcn">${esc(note)}</div>`:''}
 <details class="rcd"${cur?' open':''}><summary>${t('rcBox')}</summary><div class="tw"><table class="bt"><tr><th>#</th><th>${t('h_opp')}</th><th></th><th>${t('h_score')}</th><th>${t('h_pts')}</th><th>${t('h_reb')}</th><th>${t('h_ast')}</th></tr>
 ${rows.map((r,j)=>`<tr><td class="mute">${a+j+1}</td><td class="ell">${esc(oppName(r.o))}${r.km?' <span class="star">★</span>':''}${r.cup?` <span class="ctag">${t('cupTag')}</span>`:''}</td><td><span class="res ${r.win?'w':'l'}">${WL[r.win?0:1]}</span></td><td class="mute">${r.us}-${r.th}</td>${r.ln?`<td><b>${r.ln.pts}</b></td><td>${r.ln.reb}</td><td>${r.ln.ast}</td>`:`<td colspan="3" class="mute">${t('out')}</td>`}</tr>`).join('')}</table></div></details></section>`}
/* every 9-game block stays on screen, newest first */
blockTable=function(S){let h=evResCard(S)+blkCard(S,S.bs,S.g,true);for(let a=S.bs-BLK;a>=0;a-=BLK)h+=blkCard(S,a,a+BLK,false);return h};

render();

/* ================= pre-draft interviews + player comp ================= */
const IVQ=[ /* role 0 owner, 1 head coach, 2 GM; answers [text index, score] */
 {r:0,s:[2,0,-1]},{r:0,s:[2,-1,0]},{r:0,s:[0,2,-1]},
 {r:1,s:[2,0,-1]},{r:1,s:[-1,2,0]},{r:1,s:[2,-1,0]},
 {r:2,s:[2,0,-1]},{r:2,s:[0,-1,2]},{r:2,s:[2,0,-1]}];
Object.assign(I18N.en,{ivRoles:['OWNER','HEAD COACH','GENERAL MANAGER'],
 ivQ:[['Our fans have waited a long time. What do you give them?','Effort every night, win or lose.','A highlight every game.','Honestly, I play for myself first.'],
  ['Would you play your whole career in this city?','If you want me, I\'m home.','Depends on the offer in four years.','I don\'t think that far ahead.'],
  ['You\'d be the face of the franchise. Can you handle that?','I\'d rather let my game talk.','Yes. I want the big moments.','I don\'t like cameras much.'],
  ['We\'d bring you off the bench at first. How do you take it?','Whatever helps us win. I\'ll earn the minutes.','I\'ll start by January.','I didn\'t come here to sit.'],
  ['What\'s the weakest part of your game?','I don\'t really have one.',v=>`${v.w}. I work on it every day.`,'Defense, like every rookie.'],
  ['Tell me about the last time you were benched.','I sat, watched film, came back better.','The coach was wrong, honestly.','I don\'t remember it ever happening.'],
  ['Who do you model your game on?',v=>`${v.c}. I\'ve studied every game.`,'Nobody. I\'m my own player.','Whoever has the ring that year.'],
  ['Your medicals flag some wear. Should we worry?','I\'ve never missed a game I could play.','You\'d have to ask the doctors.','I take care of my body. Here\'s my program.'],
  ['Another team says you\'re their guy. Why should we care?','Because I\'d rather be here.','Because I\'m the best player in this draft.','Maybe you shouldn\'t.']],
 ivT:'THE INTERVIEWS',ivN:v=>`INTERVIEW ${v.a} OF ${v.b}`,ivProj:'PROJECTED',ivSkip:v=>`SKIP ${v.t} INTERVIEW`,
 ivHow:'HOW INTERVIEWS WORK',ivHowD:'Four teams picking near your projected range ask one question each. A good answer raises their interest and moves your stock up about two picks. A bad one can take you off that team\'s board. Skipping cools their interest a little.',
 ivRes:['Off their board','No change','Interest up · stock +2'],ivSkipped:'Interest cooled',ivAll:'All four done.',
 ivDraftNote:v=>`${v.t} traded up to get you.`,ivOffNote:v=>`${v.t} passed after the interview.`,
 compT:'PLAYER COMP',compM:v=>`${v.p}% MATCH`,compAlso:'ALSO PLAYS LIKE',compYou:'YOU'});
Object.assign(I18N.it,{ivRoles:['PROPRIETARIO','ALLENATORE','GENERAL MANAGER'],
 ivQ:[['I nostri tifosi aspettano da tanto. Cosa gli dai?','Impegno ogni sera, che si vinca o si perda.','Una giocata da highlight a partita.','Sinceramente, gioco prima per me.'],
  ['Giocheresti tutta la carriera in questa città?','Se mi volete, sono a casa.','Dipende dall\'offerta tra quattro anni.','Non penso così in là.'],
  ['Saresti il volto della franchigia. Te la senti?','Preferisco far parlare il mio gioco.','Sì. Voglio i momenti importanti.','Le telecamere non mi piacciono molto.'],
  ['All\'inizio partiresti dalla panchina. Come la prendi?','Qualsiasi cosa per vincere. I minuti me li guadagno.','Entro gennaio sarò titolare.','Non sono venuto qui per stare seduto.'],
  ['Qual è il punto debole del tuo gioco?','Non ne ho, davvero.',v=>`${v.w}. Ci lavoro ogni giorno.`,'La difesa, come ogni rookie.'],
  ['Raccontami l\'ultima volta che sei finito in panchina.','Mi sono seduto, ho visto i video, sono tornato più forte.','Sinceramente il coach sbagliava.','Non mi ricordo che sia mai successo.'],
  ['A chi ti ispiri?',v=>`${v.c}. Ho studiato ogni sua partita.`,'Nessuno. Sono un giocatore unico.','A chi vince l\'anello quell\'anno.'],
  ['Le visite mediche segnalano un po\' di usura. Dobbiamo preoccuparci?','Non ho mai saltato una partita che potevo giocare.','Dovete chiederlo ai medici.','Mi curo il fisico. Ecco il mio programma.'],
  ['Un\'altra squadra dice che sei il loro uomo. Perché dovrebbe importarci?','Perché preferirei stare qui.','Perché sono il migliore di questo draft.','Forse non dovrebbe.']],
 ivT:'LE INTERVISTE',ivN:v=>`INTERVISTA ${v.a} DI ${v.b}`,ivProj:'PROIEZIONE',ivSkip:v=>`SALTA L'INTERVISTA CON ${v.t}`,
 ivHow:'COME FUNZIONANO',ivHowD:'Quattro squadre che scelgono vicino alla tua proiezione ti fanno una domanda a testa. Una buona risposta aumenta il loro interesse e ti fa salire di circa due posizioni. Una sbagliata può toglierti dalla loro lista. Saltarla raffredda un po\' l\'interesse.',
 ivRes:['Ti hanno tolto dalla lista','Nessun cambiamento','Interesse in crescita · +2 posizioni'],ivSkipped:'Interesse raffreddato',ivAll:'Tutte e quattro fatte.',
 ivDraftNote:v=>`${v.t} è salita nel draft per prenderti.`,ivOffNote:v=>`${v.t} ha rinunciato dopo l'intervista.`,
 compT:'GIOCA COME',compM:v=>`SOMIGLIANZA ${v.p}%`,compAlso:'RICORDA ANCHE',compYou:'TU'});

const ivI=r=>r>0?2:r<0?0:1;
const tLogo=(id,big)=>{const tm=T[id];return`<span class="tlg${big?' big':''}" style="background:${tm.c1};color:${tm.c2}">${id}</span>`};
function comps(){const pos=C.pos,me=C.cur,seen=new Set(),L=[];
 TIDS.forEach(id=>['H','C'].forEach(pl=>(T[id][pl][pos]||[]).forEach(p=>{if(seen.has(p.n))return;seen.add(p.n);const d=p.r.reduce((a,v,i)=>a+Math.abs(v-me[i]),0)/p.r.length;L.push({n:p.n,r:p.r,t:id,m:clamp(Math.round(100-d*9),40,99)})})));
 return L.sort((a,b)=>b.m-a.m)}
function compCard(){const L=comps(),c=L[0];if(!c)return'';const tm=T[c.t];
 return`<section class="card cmp"><div class="row2"><span class="cmpk">${t('compT')}</span><b class="cmpm">${t('compM',{p:c.m})}</b></div>
 <div class="cmph"><span class="jer" style="--j1:${tm.c1};--j2:${tm.c2}">${esc(c.n.split(' ').slice(-1)[0].slice(0,7))}</span><div><b>${esc(c.n)}</b><small>${esc(tm.name)}</small></div></div>
 <div class="cmpg"><span></span><small>${t('compYou')}</small><small>${esc(c.n.split(' ').slice(-1)[0])}</small>${me10().map(i=>`<span>${esc(trn(i))}</span><b class="g ${gcls(C.cur[i])}">${GR[C.cur[i]]}</b><b class="g ${gcls(c.r[i])}">${GR[c.r[i]]}</b>`).join('')}</div>
 <div class="cmpa"><small>${t('compAlso')}</small>${L.slice(1,4).map(x=>`<span class="pill">${esc(x.n)} · ${x.m}%</span>`).join('')}</div></section>`}
const me10=()=>[...Array(10).keys()];

function ivProjK(){const base=C.proj||61,cs=C.comb&&C.comb.avg!=null?C.comb.avg:.5;return clamp(Math.round(base+(cs-.5)*-12*(base<=10?.3:1)),1,61)}
function ivStart(){const k=ivProjK(),order=TIDS.slice().sort((a,b)=>C.str[a]-C.str[b]),slot=k<=30?k-1:k<=60?k-31:27,
  win=order.slice(clamp(slot-3,0,25),clamp(slot-3,0,25)+7),tms=shuffle(win).slice(0,4),qs=shuffle([...IVQ.keys()]);
 C.iv={k,i:0,L:tms.map((id,j)=>({id,q:qs[j],o:shuffle([0,1,2]),a:null,r:null}))};save();render()}
function ivAns(j){const v=C.iv,x=v.L[v.i];if(!x||x.a!=null)return;x.a=j;x.r=j<0?-.5:IVQ[x.q].s[x.o[j]];save();render()}
function ivNext(){C.iv.i++;save();render()}
const _dd=doDraft;
doDraft=function(){if(!C.iv){ivStart();return}if(C.iv.i<C.iv.L.length)return;const v=C.iv,L=v.L,g=L.filter(x=>x.r>0).length,b=L.filter(x=>x.r<0&&x.a>=0).length,sk=L.filter(x=>x.a<0).length,p0=C.proj;
 C.proj=clamp(Math.round((C.proj||61)-2*g+b+.5*sk),1,61);_dd();C.proj=p0;const d=C.draft,order=TIDS.slice().sort((a,b)=>C.str[a]-C.str[b]),slotOf=id=>order.indexOf(id)+(d.k>30?31:1);
 const off=L.filter(x=>x.r<0&&x.a>=0).map(x=>x.id),liked=L.filter(x=>x.r>0).map(x=>x.id);d.iv=L.map(x=>x.id);
 if(d.k<=60){if(off.includes(d.t)){const alt=order.find(id=>!off.includes(id)&&!liked.includes(id)&&Math.abs(slotOf(id)-d.k)<=3)||order.find(id=>!off.includes(id));d.note=t('ivOffNote',{t:T[d.t].name});d.t=alt}
  else if(liked.length&&!liked.includes(d.t)&&R()<.6){const c=liked.filter(id=>Math.abs(slotOf(id)-d.k)<=8);if(c.length){d.t=pick(c);d.note=t('ivDraftNote',{t:T[d.t].name})}}
  C.nba.t=d.t}
 C.ivDone=L.map(x=>({id:x.id,r:x.r}));C.iv=null;save();render()};
const _scC=scCombine;
scCombine=function(){const v=C.iv;if(!v)return _scC();const n=v.L.length,x=v.L[Math.min(v.i,n-1)],tm=T[x.id],Q=t('ivQ')[x.q],ctx={w:trn(me10().sort((a,b)=>C.cur[a]-C.cur[b])[0]),c:(comps()[0]||{n:'Kobe Bryant'}).n},tx=s=>typeof s==='function'?s(ctx):s,done=v.i>=n;
 const head=`<div class="ivh"><div><h2 class="ivn">${done?t('ivAll'):t('ivN',{a:v.i+1,b:n})}</h2></div><div class="ivp"><small>${t('ivProj')}</small><b>${esc(projL(v.k))}</b></div></div>`;
 const dots=`<div class="ivd">${v.L.map((y,j)=>`<span class="${y.r==null?(j===v.i?'cur':''):y.r>0?'g':y.r<0?'b':'m'}">${tLogo(y.id)}</span>`).join('')}</div>`;
 let body;
 if(done)body=`<section class="card"><div class="ivsum">${v.L.map(y=>`<div>${tLogo(y.id)}<b>${esc(T[y.id].name)}</b><small class="${y.r>0?'g':y.r<0?'b':''}">${y.a<0?t('ivSkipped'):t('ivRes')[ivI(y.r)]}</small></div>`).join('')}</div></section>`+actions(`<button class="btn pri full" id="toDraft" onclick="doDraft()">${t('toDraft')}</button>`);
 else body=`<section class="evx ivc"><div class="ivt">${tLogo(x.id,1)}<div><b>${esc(tm.name)}</b><div class="evk">${t('ivRoles')[IVQ[x.q].r]}</div></div></div><h3 class="ivq">“${esc(Q[0])}”</h3>
  <div class="iva-l">${x.o.map((oi,j)=>`<button class="${x.a==null?'iva':'ivx'} ${x.a===j?'on '+(x.r>0?'g':x.r<0?'b':'m'):''}" ${x.a!=null?'disabled':''} onclick="ivAns(${j})">${esc(tx(Q[1+oi]))}</button>`).join('')}</div>
  ${x.a==null?`<button class="ivs" onclick="ivAns(-1)">${t('ivSkip',{t:tm.name.split(' ').slice(-1)[0].toUpperCase()})}</button>`:`<div class="ivr ${x.r>0?'g':x.r<0?'b':'m'}">${x.a<0?t('ivSkipped'):t('ivRes')[ivI(x.r)]}</div><button class="btn pri full iva" onclick="ivNext()">${t('cont')}</button>`}</section>`;
 return`${hdr(t('ivT'))}${head}${dots}${body}${!done&&v.i===0?`<section class="card"><div class="kick">${t('ivHow')}</div><p class="small mute">${t('ivHowD')}</p></section>`:''}${compCard()}`};
const _scD=scDraft;scDraft=function(){const h=_scD(),d=C.draft;return d&&d.note?h.replace('<div class="kv">',`<p class="ivnote">${esc(d.note)}</p><div class="kv">`):h};
render();

/* ================= March Madness ================= */
const MMX=['Gonzaga','Houston','Purdue','Arizona','Baylor','Creighton','Marquette','Tennessee','Auburn','Alabama','Iowa State','Illinois','Texas Tech','Wisconsin','BYU','Saint Mary\'s','San Diego State','Dayton','Florida','Michigan State','Clemson','Texas A&M','Mississippi State','Nevada','Colorado State','Utah State','Drake','McNeese','Yale','Oakland','Grand Canyon','Vermont','Akron','Samford','Colgate','Longwood','Stetson','Montana State','Wagner','Grambling','Howard','Morehead State','Western Kentucky','Long Beach State','South Dakota State','James Madison','Duquesne','NC State','Northwestern','Boise State','New Mexico','Washington State','Oregon','Florida Atlantic','Virginia','TCU','Kansas State','Nebraska','Texas','Missouri','Xavier','Providence','Villanova','St. John\'s','Memphis','Cincinnati','Ohio State','Michigan','Indiana','Louisville','Syracuse','Arkansas','LSU','Vanderbilt','Iowa','Maryland','Rutgers','Penn State','Minnesota','Utah','Stanford','USC','Colorado','Oklahoma','Ole Miss','Georgia','Wake Forest','Pittsburgh','Notre Dame','Miami'];
const MMO=[1,16,8,9,5,12,4,13,6,11,3,14,7,10,2,15];
Object.assign(I18N.en,{mmReg:['EAST','WEST','SOUTH','MIDWEST'],mmFF:'FINAL FOUR',mmR:['1ST RD','2ND RD','SWEET 16','ELITE 8','FINAL 4','TITLE'],mmT:'NCAA TOURNAMENT',mmSeed:v=>`NO. ${v.n} SEED · ${v.r}`,
 mmSteps:['SEASON','CONF TOURNEY','SELECTION','NCAA','DRAFT'],mmLive:'NEXT',mmWon:'WON',mmLost:'LOST',mmBk:'THE BRACKET',mmGames:'TOURNAMENT GAMES',mmNext:v=>`NEXT UP: ${v.r}`,mmCT:'CONFERENCE TOURNAMENT'});
Object.assign(I18N.it,{mmReg:['EST','OVEST','SUD','MIDWEST'],mmFF:'FINAL FOUR',mmR:['1° TURNO','2° TURNO','SWEET 16','ELITE 8','FINAL 4','FINALE'],mmT:'TORNEO NCAA',mmSeed:v=>`TESTA DI SERIE N. ${v.n} · ${v.r}`,
 mmSteps:['STAGIONE','TORNEO CONF.','SELEZIONE','NCAA','DRAFT'],mmLive:'PROSSIMA',mmWon:'VINTA',mmLost:'PERSA',mmBk:'IL TABELLONE',mmGames:'PARTITE DEL TORNEO',mmNext:v=>`PROSSIMA: ${v.r}`,mmCT:'TORNEO DI CONFERENCE'});
const mrng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let x=Math.imul(s^s>>>15,1|s);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const abv=n=>{const w=n.replace(/[^A-Za-z ]/g,'').split(' ').filter(Boolean);return(w.length>1?w.map(x=>x[0]).join('').slice(0,4):n.slice(0,4)).toUpperCase()};
const colC=n=>COL[n]?COL[n].c:'#'+((n.split('').reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0)%0xffffff).toString(16).padStart(6,'4');
function mmBuild(P_,me){const rnd=mrng((P_.seed||1)*977+me.length*131+(C.si||0)*7),reg=Math.floor(rnd()*4),opp=P_.opp.slice(0,6);
 const pool=COLLEGES.map(c=>c[0]).concat(MMX).filter((n,i,a)=>a.indexOf(n)===i&&n!==me&&!opp.includes(n));
 /* teams[r][i] in bracket order, seeds by MMO */
 const R=[0,1,2,3].map(()=>Array(16).fill(null));let k=0;for(let s=1;s<=16;s++)for(let r=0;r<4;r++){const i=MMO.indexOf(s);if(r===reg&&s===P_.seed){R[r][i]=me;continue}R[r][i]=null}
 const pos=MMO.indexOf(P_.seed);R[reg][pos^1]=opp[0];
 const blk=(p,sz)=>{const b=Math.floor(p/sz)*sz;return[...Array(sz).keys()].map(j=>b+j)};
 const pickIn=(arr)=>arr.filter(j=>R[reg][j]==null)[Math.floor(rnd()*arr.filter(j=>R[reg][j]==null).length)];
 const p2=pickIn(blk(pos^2,2));R[reg][p2]=opp[1];const p3=pickIn(blk(pos^4,4));R[reg][p3]=opp[2];const p4=pickIn(blk(pos^8,8));R[reg][p4]=opp[3];
 const reg5=reg^1,p5=Math.floor(rnd()*16);R[reg5][p5]=opp[4];const reg6=reg<2?2+Math.floor(rnd()*2):Math.floor(rnd()*2),p6=Math.floor(rnd()*16);R[reg6][p6]=opp[5];
 let q=0;const sorted=pool;for(let s=1;s<=16;s++)for(let r=0;r<4;r++){const i=MMO.indexOf(s);if(R[r][i]==null)R[r][i]=sorted[q++%sorted.length]}
 /* forced winners: our path opponents win their sub-brackets until they meet us */
 const force={};force[opp[1]]=1;force[opp[2]]=2;force[opp[3]]=3;force[opp[4]]=4;force[opp[5]]=5;
 const seedOf=(r,i)=>MMO[i],G=[];/* G[r][round] = list of {a,b,sa,sb,w,s:[x,y]} */
 for(let r=0;r<4;r++){let cur=R[r].map((n,i)=>({n,s:MMO[i]}));G[r]=[];for(let rd=0;rd<4;rd++){const nx=[],gs=[];for(let j=0;j<cur.length;j+=2){const A=cur[j],B=cur[j+1];
   let w;if(force[A.n]>rd)w=A;else if(force[B.n]>rd)w=B;else{const pA=clamp(.5+(B.s-A.s)*.035,.05,.95);w=rnd()<pA?A:B}
   const hi=62+Math.floor(rnd()*25),lo=hi-1-Math.floor(rnd()*16);gs.push({a:A,b:B,w:w.n,sc:w===A?[hi,lo]:[lo,hi]});nx.push(w)}G[r].push(gs);cur=nx}}
 P_.bk={reg,R,G,ff:null};ui.mmTab=null;return P_.bk}
function mmFF(bk,P_){if(bk.ff)return bk.ff;const rnd=mrng(bk.reg*13+7),ch=[0,1,2,3].map(r=>bk.G[r][3][0]),win=g=>({n:g.w,s:g.w===g.a.n?g.a.s:g.b.s});
 const semis=[[0,1],[2,3]].map(([x,y])=>{const A=win(ch[x]),B=win(ch[y]),w=rnd()<.5?A:B,hi=64+Math.floor(rnd()*20),lo=hi-1-Math.floor(rnd()*12);return{a:A,b:B,w:w.n,sc:w===A?[hi,lo]:[lo,hi]}});
 const A={n:semis[0].w,s:semis[0].w===semis[0].a.n?semis[0].a.s:semis[0].b.s},B={n:semis[1].w,s:semis[1].w===semis[1].a.n?semis[1].a.s:semis[1].b.s},w=rnd()<.5?A:B,hi=66+Math.floor(rnd()*16),lo=hi-1-Math.floor(rnd()*10);
 bk.ff={semis,fin:{a:A,b:B,w:w.n,sc:w===A?[hi,lo]:[lo,hi]}};return bk.ff}
/* apply our real results on top of the simulated bracket, then carry every winner forward */
function mmSync(P_,me){const bk=P_.bk,nc=P_.rounds.filter(r=>r.lv==='ncaa'),G=bk.G[bk.reg];
 nc.forEach(r=>{if(r.done&&!r.sc){const hi=r.win?64+ri(0,22):60+ri(0,20),lo=hi-ri(1,15);r.sc=r.win?[hi,lo]:[lo,hi]}});
 const wn=g=>g.w===g.a.n?g.a:g.b,fix=g=>{if(g.w!==g.a.n&&g.w!==g.b.n)g.w=g.a.s<=g.b.s?g.a.n:g.b.n},
  mine=(g,r)=>{if(!r||!r.done||(g.a.n!==me&&g.b.n!==me))return;g.w=r.win?me:r.o;g.sc=g.a.n===me?r.sc:[r.sc[1],r.sc[0]]};
 for(let rg=0;rg<4;rg++)for(let rd=0;rd<4;rd++){const gs=bk.G[rg][rd];if(rd)gs.forEach((g,j)=>{g.a=wn(bk.G[rg][rd-1][2*j]);g.b=wn(bk.G[rg][rd-1][2*j+1])});
  gs.forEach(g=>{fix(g);if(rg===bk.reg)mine(g,nc.find(r=>r.ri===rd))})}
 const ff=mmFF(bk,P_);ff.semis.forEach((g,j)=>{g.a=wn(bk.G[2*j][3][0]);g.b=wn(bk.G[2*j+1][3][0]);fix(g);mine(g,nc.find(r=>r.ri===4))});
 ff.fin.a=wn(ff.semis[0]);ff.fin.b=wn(ff.semis[1]);fix(ff.fin);mine(ff.fin,nc.find(r=>r.ri===5))}
function mmShield(n,s,big){return`<span class="shd${big?' big':''}" style="--sc:${colC(n)}"><i>${esc(abv(n))}</i>${s?`<b>${s}</b>`:''}</span>`}
function mmGame(g,me,shown,known=true){const row=(x,j)=>!known?`<div class="bg"><small></small><span class="mute">—</span></div>`:`<div class="bg ${shown&&g.w===x.n?'w':''} ${x.n===me?'bme':''}"><small>${x.s}</small><span>${esc(x.n)}</span>${shown?`<b>${g.sc[j]}</b>`:''}</div>`;return`<div class="bgm">${row(g.a,0)}${row(g.b,1)}</div>`}
function mmBracket(P_,me,played,over){const bk=P_.bk,tab=ui.mmTab==null?bk.reg:ui.mmTab,L=t('mmReg');
 const tabs=`<div class="mtabs">${L.map((n,i)=>`<button class="${i===tab?'on':''}" onclick="ui.mmTab=${i};render()">${n}</button>`).join('')}<button class="${tab===4?'on':''}" onclick="ui.mmTab=4;render()">${t('mmFF')}</button></div>`;
 let cols;if(tab<4)cols=bk.G[tab].map((gs,rd)=>`<div class="bcol"><div class="bch">${t('mmR')[rd]}</div>${gs.map(g=>mmGame(g,me,over||rd<played,over||rd<=played)).join('')}</div>`).join('');
 else{const ff=bk.ff;cols=`<div class="bcol"><div class="bch">${t('mmR')[4]}</div>${ff.semis.map(g=>mmGame(g,me,over||played>4,over||played>=4)).join('')}</div><div class="bcol"><div class="bch">${t('mmR')[5]}</div>${mmGame(ff.fin,me,over||played>5,over||played>=5)}</div>`}
 return`<section class="card mmb"><div class="mmk">${t('mmBk')} <small>64</small></div>${tabs}<div class="bwrap">${cols}</div></section>`}
const _scS=scSeason;
scSeason=function(){const h=_scS(),S=C.S;if(!S||S.k!=='col'||S.stage!=='post'||!S.post)return h;const P_=S.post,me=S.team,nc=P_.rounds.filter(r=>r.lv==='ncaa'),inN=!!P_.seed&&nc.length>0;
 const hd=(h.match(/^[\s\S]*?<\/header>/)||[''])[0],act=(h.match(/<div class="actions">[\s\S]*$/)||[''])[0],pend=S.pend?pendCard(S.pend):'';
 const step=inN?3:2,steps=`<div class="mstep">${t('mmSteps').map((s,i)=>`<span class="${i<step?'d':i===step?'on':''}">${s}</span>`).join('<i></i>')}</div>`;
 if(!inN){const cr=P_.rounds.filter(r=>r.lv==='conf');return hd+steps+`<section class="card"><div class="mmk">${t('mmCT')} · ${esc(P_.cf)}</div>${P_.out?`<h3>${esc(outTxt(P_.out))}</h3>`:''}<div class="mtl">${cr.map(r=>`<div class="mt ${r.done?(r.win?'w':'l'):'nx'}"><small>${esc(rName(r,'col'))}</small><b>${r.done?(r.win?t('mmWon'):t('mmLost')):t('mmLive')}</b><span>${esc(r.o)}</span></div>`).join('')}</div></section>`+pend+act}
 if(!P_.bk)mmBuild(P_,me);mmSync(P_,me);const played=nc.filter(r=>r.done).length,over=!!P_.out,last=[...nc].reverse().find(r=>r.done),regN=t('mmReg')[P_.bk.reg];
 const tiles=`<div class="mtl six">${t('mmR').map((n,i)=>{const r=nc.find(x=>x.ri===i);return`<div class="mt ${r&&r.done?(r.win?'w':'l'):r?'nx':''}"><small>${n}</small><b>${r&&r.done?r.sc.join('-'):r?t('mmLive'):'—'}</b></div>`}).join('')}</div>`;
 const oSeed=r=>{const g=r.ri<4?P_.bk.G[P_.bk.reg][r.ri].find(x=>x.a.n===me||x.b.n===me):r.ri===4?P_.bk.ff.semis[P_.bk.reg<2?0:1]:P_.bk.ff.fin;if(!g)return'';return g.a.n===r.o?g.a.s:g.b.n===r.o?g.b.s:''};
 const big=last?`<section class="card mgc"><small>${t('mmR')[last.ri]}</small><div class="mgr">${mmShield(me,P_.seed,1)}<b class="${last.win?'w':''}">${last.sc[0]}</b><i>–</i><b class="${last.win?'':'w'}">${last.sc[1]}</b>${mmShield(last.o,oSeed(last),1)}</div><div class="mgo ${last.win?'w':'l'}">${last.win?t('mmWon'):t('mmLost')} · ${last.sc.join('-')}</div></section>`:'';
 const games=nc.filter(r=>r.done).map((r,j)=>{const ln=P_.PL[P_.PL.length-played+j];return`<div class="tg"><span><small>${t('mmR')[r.ri]}</small><b>${esc(r.o)}</b></span><span class="mute small">${ln?`${ln.pts} ${t('h_pts')} · ${ln.reb} ${t('h_reb')} · ${ln.ast} ${t('h_ast')}`:''}</span><b class="${r.win?'w':'l'}">${(t('wl')[r.win?0:1])} ${r.sc.join('-')}</b></div>`}).join('');
 const nx=nc.find(r=>!r.done),act2=nx&&!over&&!S.pend?act.replace(/(<button[^>]*id="playBtn"[^>]*>)[\s\S]*?(<\/button>)/,`$1${t('mmNext',{r:t('mmR')[nx.ri]})}$2`):act;
 save();return hd+steps+`<section class="card"><div class="mmk">${t('mmT')}</div><h3 class="mms">${t('mmSeed',{n:P_.seed,r:regN})}</h3>${over?`<p class="${P_.champ?'champ':''}">${esc(outTxt(P_.out))}</p>`:''}${tiles}</section>`+big+pend+mmBracket(P_,me,played,over)+(games?`<section class="card"><div class="mmk">${t('mmGames')}</div>${games}</section>`:'')+act2};
render();

/* ================= season tabs + always-visible player card ================= */
const LTH=[0,15,43,92,162,280];
Object.assign(I18N.en,{stabs:['SEASON','PLAYER','TEAM','CAREER'],ltN:['ROOKIE','STARTER','STAR','ALL-STAR','SUPERSTAR','LEGEND'],ltT:'LEGACY TIER',ltPts:v=>`${v.n} legacy pts`,ltNext:v=>`${v.n} more points to reach ${v.t}`,ltTop:'Top tier reached',
 ltD:'Legacy grows with awards, rings, All-NBA teams and the points you score in the NBA.',ovrL:'OVR',srcUp:v=>`+${v.n}`,specB:'SPECIALTY',
 edit3d:'EDIT YOUR 3D PLAYER',pTiles:['AGE','DURABILITY','REPUTATION','UPGRADES'],pHt:'HEIGHT',pCtr:'CONTRACT',pSpec:'SPECIALTY',pSpecD:'Specialties can improve on their own every season. Outside them, growth comes from your training and development points; from 30 the body starts to give some back.',pNone:'None yet',
 tmAround:v=>`THE TEAM AROUND ${v.n}`,tmSt:['REBUILDING','IN THE MIX','CONTENDING'],tmG:['BACKCOURT','FRONTCOURT','BENCH','DEFENSE'],tmStart:'STARTING FIVE',tmBench:'BENCH',tmCol:'College rosters are not tracked. Your team strength:',
 crTiles:['PPG','RPG','APG','RINGS','MVPS','ALL-STARS','ALL-NBA'],crTop:'YOUR GREATEST CAREERS',crNone:'Finish a career to start your own all-time list.',crMore:v=>`${v.n} more legacy points to crack your top ${v.k}`,crStory:'THE STORY',crCur:'NOW'});
Object.assign(I18N.it,{stabs:['STAGIONE','GIOCATORE','SQUADRA','CARRIERA'],ltN:['ROOKIE','TITOLARE','STELLA','ALL-STAR','SUPERSTAR','LEGGENDA'],ltT:'LIVELLO LEGACY',ltPts:v=>`${v.n} punti legacy`,ltNext:v=>`Ancora ${v.n} punti per diventare ${v.t}`,ltTop:'Livello massimo raggiunto',
 ltD:'La legacy cresce con premi, anelli, quintetti All-NBA e i punti che segni in NBA.',ovrL:'OVR',srcUp:v=>`+${v.n}`,specB:'SPECIALITÀ',
 edit3d:'MODIFICA IL TUO GIOCATORE 3D',pTiles:['ETÀ','RESISTENZA','REPUTAZIONE','MIGLIORAMENTI'],pHt:'ALTEZZA',pCtr:'CONTRATTO',pSpec:'SPECIALITÀ',pSpecD:'Le specialità possono migliorare da sole ogni stagione. Fuori da quelle, cresci con l\'allenamento e i punti sviluppo; dai 30 anni il fisico inizia a restituire qualcosa.',pNone:'Nessuna per ora',
 tmAround:v=>`LA SQUADRA ATTORNO A ${v.n}`,tmSt:['IN RICOSTRUZIONE','A METÀ CLASSIFICA','DA TITOLO'],tmG:['RECCOLA','LUNGHI','PANCHINA','DIFESA'],tmStart:'QUINTETTO',tmBench:'PANCHINA',tmCol:'Le rose del college non sono tracciate. Forza della tua squadra:',
 crTiles:['PPG','RPG','APG','ANELLI','MVP','ALL-STAR','ALL-NBA'],crTop:'LE TUE CARRIERE MIGLIORI',crNone:'Finisci una carriera per iniziare la tua classifica di tutti i tempi.',crMore:v=>`Ancora ${v.n} punti legacy per entrare nella tua top ${v.k}`,crStory:'LA STORIA',crCur:'ORA'});
I18N.it.tmG[0]='ESTERNI';
const lastN=n=>{const w=n.split(' ');let x=w.pop();if(/^(Jr\.?|Sr\.?|II|III|IV)$/.test(x)&&w.length)x=w.pop();return x};
const ovrG=o=>gradeV(o);
function legBar(){const l=legacy(),i=legIdx(l),nx=LTH[i+1],a=LTH[i],pc=nx?clamp((l-a)/(nx-a),0,1):1;
 return`<section class="lgb"><div class="row2"><span class="lgk">${t('ltT')} · <b>${t('ltN')[i]}</b></span><span class="lgpts">${t('ltPts',{n:Math.round(l)})}</span></div><div class="lgt"><i style="width:${pc*100}%"></i>${LTH.slice(1).map((x,j)=>`<s style="left:${(j+1)/5*100}%"></s>`).join('')}</div>
 <small>${nx?t('ltNext',{n:Math.ceil(nx-l),t:t('ltN')[i+1]}):t('ltTop')}</small></section>`}
function fullBody(){try{const L=myLook(),s=figV2(L,jc(),'stand','front',L.num,surname());return`<img class="pfig" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}">`}catch(e){return portrait(C.look,jc(),'pcav')}}
const jerI=(c1,c2,txt)=>`<span class="jer sm" style="--j1:${c1};--j2:${c2}">${esc(txt||'')}</span>`;
function slotCols(sl){if(!sl)return['#888','#fff'];if(T[sl.t])return[T[sl.t].c1,T[sl.t].c2];if(COL[sl.t])return[COL[sl.t].c,'#fff'];return['#5b6b64','#fff']}
function pCard(){const r=C.cur,o=oC();
 return`<section class="pcx"><div class="pcxh">${fullBody()}<div class="pcxi"><div class="pcxo"><b>${o}</b><small>${t('ovrL')}</small></div><div class="pcxn">${esc(C.name)}</div><div class="mute small">${roleTag(myRole())} · ${t('ageN',{n:C.age})} · ${C.height} ${t('cm')}</div><div class="arch">${esc(arch())}</div></div></div>
 <div class="agr">${[...Array(10).keys()].map(i=>{const sl=C.slots&&C.slots[i],c=slotCols(sl),up=sl?r[i]-sl.v:0,sn=sl?lastN(sl.n):'';
  return`<div class="ag${isSpec(i)?' sp':''}">${jerI(c[0],c[1])}<div><b>${esc(trn(i))}</b><small>${esc(sn)}${up>0?` <em class="u">+${up}</em>`:''}</small>${isSpec(i)?`<span class="spb">${t('specB')}</span>`:''}</div><span class="g ${gcls(r[i])}">${GR[r[i]]}</span></div>`}).join('')}
  <div class="ag dur">${jerI('#3b4a44','#fff')}<div><b>${t('durL')}</b><small>${(C.dur||80)}/100</small></div><span class="g ${gcls(clamp(Math.round((C.dur||80)/100*11),0,11))}">${durG()}</span></div></div></section>`}
function tabPlayer(){const ups=C.slots?Math.round(C.cur.reduce((a,v,i)=>a+Math.max(0,v-(C.slots[i]?C.slots[i].v:v)),0)):0,rep=GR[clamp(Math.round(legacy()/12)+3,0,11)];
 const tiles=[C.age,durG(),rep,ups].map((v,j)=>`<div class="pt"><small>${t('pTiles')[j]}</small><b>${v}</b></div>`).join('');
 const spec=C.spec&&C.spec.length?C.spec.map(i=>`<span class="pill spc">✦ ${esc(trn(i))}</span>`).join(' '):`<span class="mute">${t('pNone')}</span>`;
 return`<section class="card"><div class="ptl">${tiles}</div>${C.lvl==='nba'&&C.nba?`<div class="kv"><span>${t('pCtr')}</span><b>${ctr(C.nba.c)}</b></div>`:''}</section>
 <section class="card"><div class="mmk">${t('pSpec')}</div><div style="margin:8px 0">${spec}</div><p class="small mute">${t('pSpecD')}</p></section>${pCard()}<button class="btn sm ghost full lookbtn" onclick="go('look')">✎ ${t('edit3d')}</button>${compCard()}`}
function tabTeam(){const S=C.S;if(!S||S.k!=='nba'){const s=S?S.ts:.5;return`<section class="card"><p class="mute">${t('tmCol')}</p><div class="pt big"><b>${ovrG(55+s*45)}</b></div></section>`}
 const id=S.team,tm=T[id],pl=T[id][sp()],me={n:C.name,o:oCv(),pos:C.pos,pl:typeof myRole==='function'?myRole():null,me:1},all=typeof nbaAll==='function'?nbaAll(id,1):pl.E.concat(pl.L),asg=typeof nbaAssign==='function'?nbaAssign(all,{o:me.o,g:C.pos}):new Map(all.map(q=>[q,q.g])),mk=(q,g)=>({n:q.n,o:ovr(g,q.r),pos:g,pl:q.pl,tw:q.tw,d:defR(g,q.r)}),E=all.filter(q=>asg.get(q)==='E').map(q=>mk(q,'E')),L=all.filter(q=>asg.get(q)==='L').map(q=>mk(q,'L'));
 E.sort((a,b)=>b.o-a.o);L.sort((a,b)=>b.o-a.o);let sE=E.slice(0,3),sL=L.slice(0,2);
 const dS=C.S&&C.S.starter!==false;if(C.pos==='E'){if(dS)sE=[me].concat(E).slice(0,3)}else{if(dS)sL=[me].concat(L).slice(0,2)}
 const st=sE.concat(sL),bench=E.concat(L).concat(dS?[]:[me]).filter(p=>!st.includes(p)).sort((a,b)=>b.o-a.o),avg=a=>a.length?a.reduce((x,p)=>x+p.o,0)/a.length:60;
 const dv=st.filter(p=>!p.me).map(p=>p.d||5),def=dv.reduce((a,b)=>a+b,0)/(dv.length||1);
 const gr=[ovrG(avg(sE)),ovrG(avg(sL)),ovrG(avg(bench.slice(0,5))-3),GR[clamp(def,0,11)]],sti=C.str[id]>.6?2:C.str[id]<.45?0:1;
 const spots=[[50,20],[20,40],[80,40],[32,72],[68,72]];
 return`<section class="card"><div class="mmk">${t('tmAround',{n:esc(C.name.split(' ').slice(-1)[0].toUpperCase())})} — <span style="color:var(--gold)">${t('tmSt')[sti]}</span></div>
 <div class="ptl">${gr.map((g,j)=>`<div class="pt"><small>${t('tmG')[j]}</small><b class="g ${gcl(g)}">${g}</b></div>`).join('')}</div></section>
 <section class="card"><div class="mmk">${t('tmStart')}</div><div class="crt">${st.map((p,j)=>`<div class="cp${p.me?' bme':''}" style="left:${spots[j][0]}%;top:${spots[j][1]}%">${jerI(tm.c1,tm.c2)}<b>${p.o}</b><small>${esc(lastN(p.n))}</small></div>`).join('')}</div></section>
 <section class="card"><div class="mmk">${t('tmBench')}</div>${bench.map(p=>`<div class="kv${p.me?' bme':''}"><span>${p.me?'<b>':''}${esc(p.n)}${p.me?'</b>':''} <small class="mute">${p.pl&&p.pl!=='?'?esc(p.pl):t('posSh')[p.pos]}${p.tw?' · 2W':''}</small></span><b>${p.o}</b></div>`).join('')}</section>`}
function tabCareer(){const N=C.hist.filter(h=>h.k==='nba'),gp=N.reduce((a,h)=>a+(h.gp||0),0),av=k=>gp?f1(N.reduce((a,h)=>a+(h[k]||0)*(h.gp||0),0)/gp):'–',a=k=>C.aw[k]||0;
 const tiles=[av('ppg'),av('rpg'),av('apg'),a('nbaChamp'),a('mvp'),a('allStar'),a('allNba1')+a('allNba2')+a('allNba3')].map((v,j)=>`<div class="pt"><small>${t('crTiles')[j]}</small><b>${v}</b></div>`).join('');
 const al=(store.get(ALBO)||[]).slice(0,25),l=legacy(),k=Math.min(25,Math.max(al.length,1)),cut=al.length>=25?al[24].legacy:null;
 const list=al.length?al.map((x,j)=>`<div class="kv"><span><small class="mute">${j+1}</small> ${esc(x.name)}</span><b>${Math.round(x.legacy)}</b></div>`).join(''):`<p class="mute small">${t('crNone')}</p>`;
 const aw=t('aw'),story=C.hist.map((h,j)=>{const tn=h.k==='nba'?(T[h.t]?T[h.t].name:h.t):h.t;return`<div class="sty"><span class="sy">Y${j+1}</span><div><b>${esc(h.label)} · ${esc(tn)}</b><small>${f1(h.ppg||0)} ${t('h_pts')} · ${f1(h.rpg||0)} ${t('h_reb')} · ${f1(h.apg||0)} ${t('h_ast')} · ${h.w}-${h.l}</small>${h.aw&&h.aw.length?`<small class="sta">${h.aw.map(x=>esc(aw[x]||x)).join(' · ')}</small>`:''}</div></div>`}).join('');
 return`<section class="card"><div class="ptl seven">${tiles}</div></section><section class="card"><div class="mmk">${t('crTop')}</div>${list}${cut!=null&&l<cut?`<p class="small mute">${t('crMore',{n:Math.ceil(cut-l),k:25})}</p>`:''}</section>
 <section class="card"><div class="mmk">${t('crStory')}</div>${story||''}<div class="sty"><span class="sy now">${t('crCur')}</span><div><b>${esc(C.S?sLabel(C.si):'')} · ${esc(C.S?(C.S.k==='nba'?T[C.S.team].name:C.S.team):'')}</b><small>${C.S?`${C.S.w}-${C.S.l}`:''}</small></div></div></section>`}
const _scS2=scSeason;
scSeason=function(){const h=_scS2(),S=C.S;if(!S)return h;const tab=ui.stab||0,m=h.match(/^([\s\S]*?<\/header>)([\s\S]*?)(<div class="actions">[\s\S]*)?$/);if(!m)return h;
 const tabs=`<div class="stabs">${t('stabs').map((n,i)=>`<button class="${i===tab?'on':''}" id="stab${i}" onclick="ui.stab=${i};render();scrollTo(0,0)">${n}</button>`).join('')}</div>`;
 const lb=S.k==='nba'?legBar():'';const body=tab===0?m[2]:tab===1?tabPlayer():tab===2?tabTeam():tabCareer();
 return m[1]+lb+tabs+body+(m[3]||'')};
const _sb2=startBlock;startBlock=function(){ui.stab=0;_sb2()};
render();
