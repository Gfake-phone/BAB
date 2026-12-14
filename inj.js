/* Hoop Builder — injuries for everyone: every NBA player can get hurt during the season (named injury, games out,
   team weaker while he is out), your own injuries get a name too, and the team tab has a league-wide infirmary.
   Loaded last. */
/* [key, Italian, English, min games, max games, weight] */
const INJ=[['ankle','Distorsione alla caviglia','Sprained ankle',2,8,16],['knee','Contusione al ginocchio','Knee contusion',1,4,12],['ham','Stiramento al bicipite femorale','Hamstring strain',4,12,9],
 ['groin','Stiramento all\'adduttore','Groin strain',3,10,7],['back','Mal di schiena','Back spasms',1,6,9],['calf','Contrattura al polpaccio','Calf tightness',2,7,8],['ill','Influenza','Illness',1,3,10],
 ['wrist','Distorsione al polso','Wrist sprain',2,6,6],['conc','Commozione cerebrale','Concussion',2,6,4],['patel','Tendinite rotulea','Patellar tendinitis',3,9,5],['hip','Infiammazione all\'anca','Hip soreness',2,6,5],
 ['pf','Fascite plantare','Plantar fasciitis',5,15,3],['shoul','Lussazione alla spalla','Shoulder dislocation',8,20,2],['hand','Frattura alla mano','Fractured hand',10,25,2],
 ['stress','Frattura da stress al piede','Foot stress fracture',20,40,1.2],['menis','Lesione al menisco','Torn meniscus',15,35,1.2],['acl','Rottura del crociato anteriore','Torn ACL',60,82,.35],['achil','Rottura del tendine d\'Achille','Torn Achilles',60,82,.3]];
const injName=k=>{const x=INJ.find(i=>i[0]===k);return x?(P.lang==='it'?x[1]:x[2]):''};
function injPick(){const tot=INJ.reduce((a,x)=>a+x[5],0);let r=R()*tot;for(const x of INJ){r-=x[5];if(r<=0)return x}return INJ[0]}
/* a name that fits a given number of games out (for your own injuries, whose length the game already decided) */
function injFor(n){const ok=INJ.filter(x=>n>=x[3]&&n<=x[4]);return ok.length?pick(ok)[0]:INJ.slice().sort((a,b)=>Math.abs((a[3]+a[4])/2-n)-Math.abs((b[3]+b[4])/2-n))[0][0]}
Object.assign(I18N.en,{injT:'INFIRMARY',injMine:'YOUR TEAM',injLg:v=>`LEAGUE · ${v.n} INJURED`,injNone:'Nobody injured right now.',injOut:v=>`out ${v.n} more game${v.n===1?'':'s'}`,injAll:'WHOLE LEAGUE',injAllT:'All teams',injLess:'ONLY MY TEAM',injYou:'YOU'});
Object.assign(I18N.it,{injT:'INFERMERIA',injMine:'LA TUA SQUADRA',injLg:v=>`LEGA · ${v.n} INFORTUNATI`,injNone:'Nessun infortunato al momento.',injOut:v=>`fuori ancora ${v.n} ${v.n===1?'partita':'partite'}`,injAll:'TUTTA LA LEGA',injAllT:'Tutte le squadre',injLess:'SOLO LA MIA SQUADRA',injYou:'TU'});

const injOn=()=>typeof faOn==='function'&&faOn()&&C&&(C.lvl==='nba'||C.mode==='gm');
const injFind=(n,t)=>{const inT=x=>T[x]&&faAllQ(x).find(q=>q.n===n);if(t&&T[t]){const q=inT(t);if(q)return[t,q]}for(const x of TIDS){const q=inT(x);if(q)return[x,q]}const f=(C.lfa||[]).find(q=>q.n===n);return f?['FA',f]:null};
/* one league day: injured players heal a game, new injuries happen (older and wearier bodies break more often) */
function lgInjTick(rate){if(!injOn())return;C.linj=C.linj||[];
 C.linj=C.linj.filter(e=>{e.g--;if(e.g>0)return true;const f=injFind(e.n,e.t);if(f){f[1].inj=0;delete f[1].injT;if(f[0]!=='FA'&&e.imp)strAdd(f[0],e.imp)}return false});
 TIDS.forEach(x=>{const rk=new Map(plist(x).map((p,i)=>[p.q,i]));faAllQ(x).forEach(q=>{if(q.inj>0)return;const a=typeof faAge==='function'?faAge(q):26,p=.0065*(rate||1)*(a>=33?1.6:a>=30?1.25:1);
  if(R()<p){const ty=injPick(),g=ri(ty[3],ty[4]),i=rk.get(q),imp=i<3?.025:i<8?.01:.003;q.inj=g;q.injT=ty[0];C.linj.push({n:q.n,t:x,ty:ty[0],g,tot:g,imp,o:faO(q)});strAdd(x,-imp)}})})}
/* summer: everyone gets ~25 games of rest; strength impact ends with the season */
function lgInjSummer(){if(!C||!C.linj)return;C.linj=C.linj.filter(e=>{e.g-=25;e.imp=0;const f=injFind(e.n,e.t);if(e.g>0){if(f){f[1].inj=e.g;e.t=f[0]}return true}if(f){f[1].inj=0;delete f[1].injT}return false})}
/* your own injury gets a name */
function injSync(){const S=C&&C.S;if(!S)return;if(S.inj>0){if(!S.injT)S.injT=injFor(S.inj)}else if(S.injT)delete S.injT}

const _simI=simGame;simGame=function(){const r=_simI.apply(this,arguments);try{injSync();if(C.S&&C.S.k==='nba')lgInjTick(1)}catch(e){console.error(e)}return r};
if(typeof postGame==='function'){const _pgI=postGame;postGame=function(){const r=_pgI.apply(this,arguments);try{injSync();if(C.S&&C.S.k==='nba')lgInjTick(.7)}catch(e){console.error(e)}return r}}
const _fsI=finishSeason;finishSeason=function(){const r=_fsI.apply(this,arguments);try{lgInjSummer();save()}catch(e){console.error(e)}return r};
const _rdI=render;render=function(){try{injSync()}catch(e){}return _rdI.apply(this,arguments)};
/* your chip in the season tab names the injury */
const _mbI=modsBox;modsBox=function(S){let h=_mbI.apply(this,arguments);if(S&&S.inj>0&&S.injT)h=h.replace(`🩹 ${t('injuredN',{n:S.inj})}`,`🩹 ${esc(injName(S.injT))} · ${t('injuredN',{n:S.inj})}`);return h};
/* injured teammates do not play: out of the rotation and the depth chart */
if(typeof nbaAll==='function'){const _naI=nbaAll;nbaAll=function(id,withMe){const L=_naI.apply(this,arguments);return withMe?L.filter(q=>!(q.inj>0)):L}}

/* infirmary card */
function injRow(e,me){return`<div class="kv${me?' bme':''}"><span>${e.t?`<b>${e.t}</b> `:''}${esc(e.n)} <small class="mute">${esc(injName(e.ty))} · ${t('injOut',{n:e.g})}</small></span><b class="injg">${e.g}</b></div>`}
function injCard(){const S=C.S,me=S&&S.team,all=(C.linj||[]).filter(e=>e.g>0),mine=all.filter(e=>e.t===me).sort((a,b)=>b.g-a.g),oth=all.filter(e=>e.t!==me).sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:b.g-a.g);
 const f=ui.injF&&T[ui.injF]?ui.injF:'',sel=oth.filter(e=>!f||e.t===f),teams=[...new Set(sel.map(e=>e.t))];
 const you=S&&S.inj>0?injRow({t:'',n:C.name+' ('+t('injYou')+')',ty:S.injT||injFor(S.inj),g:S.inj},1):'';
 return`<section class="card injc"><div class="mmk">🩹 ${t('injT')}</div><div class="injh">${t('injMine')}</div>${you}${mine.map(e=>injRow(e,0)).join('')}${!you&&!mine.length?`<p class="small mute">${t('injNone')}</p>`:''}
 <div class="injh">${t('injLg',{n:all.length+(you?1:0)})}</div><select class="injsel" onchange="ui.injF=this.value;render()"><option value="">${t('injAllT')}</option>${TIDS.filter(x=>x!==me).map(x=>`<option value="${x}"${x===f?' selected':''}>${esc(T[x].name)} (${oth.filter(e=>e.t===x).length})</option>`).join('')}</select>
 ${teams.length?teams.map(x=>`<div class="injtm">${esc(T[x].name)}</div>`+sel.filter(e=>e.t===x).map(e=>injRow(Object.assign({},e,{t:''}),0)).join('')).join(''):`<p class="small mute">${t('injNone')}</p>`}</section>`}
const _ttI=tabTeam;tabTeam=function(){const h=_ttI.apply(this,arguments);if(!injOn()||!C.S||C.S.k!=='nba')return h;const i=h.indexOf('<section class="card"><div class="mmk">'+t('capT'));return i>=0?h.slice(0,i)+injCard()+h.slice(i):h+injCard()};
