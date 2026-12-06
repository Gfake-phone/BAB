/* Hoop Builder — college rosters (max 10 incl. you) and team chemistry. No trades in college. Loaded after roster.js. */
Object.assign(I18N.en,{
 cchemD:'Winning raises it, losing and drama lower it. It carries into next season: a happy locker room plays above its talent.',
 evx_nil:['OPPORTUNITY','YOUR FIRST NIL DEAL','A local sponsor wants you. Your teammates saw the post.',['SHARE THE WIN','KEEP IT QUIET']],
 evx_portal:['LOCKER ROOM','A TEAMMATE IS IN THE PORTAL','He feels buried on the depth chart. Everyone is whispering.',['TALK HIM OUT OF IT','WISH HIM LUCK']],
 mod_nil:'NIL DEAL',mod_portal:'THE PORTAL'
});
Object.assign(I18N.it,{
 cchemD:'Vincere la alza, perdere e i drammi la abbassano. Si porta dietro alla stagione dopo: uno spogliatoio unito gioca sopra il suo talento.',
 evx_nil:['OPPORTUNITÀ','IL TUO PRIMO CONTRATTO NIL','Uno sponsor locale vuole te. I compagni hanno visto il post.',['CONDIVIDI','TIENILO PER TE']],
 evx_portal:['SPOGLIATOIO','UN COMPAGNO VA NEL PORTALE','Si sente sepolto in panchina. Tutti bisbigliano.',['CONVINCILO A RESTARE','AUGURAGLI BUONA FORTUNA']],
 mod_nil:'CONTRATTO NIL',mod_portal:'IL PORTALE'
});
const colOk=S=>S.k==='nba'||S.k==='col';
EVD.locker.ok=colOk;EVD.dinner.ok=colOk;
EVD.nil={ok:S=>S.k==='col',c:[{fx:[{tm:.02,left:8}]},{fx:[{tr:{clu:1},left:10}]}]};
EVD.portal={ok:S=>S.k==='col',c:[{fx:[{tm:.02,left:8}]},{fx:[{tr:{iq:1},left:8}]}]};
Object.assign(CHM,{nil:[5,-4],portal:[4,-3]});

function cchemGet(s){C.cchem=C.cchem||{};if(C.cchem[s]==null)C.cchem[s]=clamp(Math.round(58+gauss()*8),38,80);return C.cchem[s]}
function cchemAdd(d){const S=C.S;if(!S||S.k!=='col'||!d)return;cchemGet(S.team);C.cchem[S.team]=clamp(Math.round(C.cchem[S.team]+d),0,100);S.ts=clamp(S.ts+d*.0012,.1,.9)}
/* a happy locker room plays above its talent from the first game of the season */
const _nsC=newSeason;newSeason=function(k){_nsC.apply(this,arguments);const S=C.S;if(S&&S.k==='col')S.ts=clamp(S.ts+(cchemGet(S.team)-58)*.0012,.1,.9)};
/* season results move chemistry */
const _fsC=finishSeason;finishSeason=function(){const S=C.S;
 if(S&&S.k==='col'&&S.post){const P_=S.post,wins=(P_.rounds||[]).filter(r=>r.win).length,c=cchemGet(S.team);
  let d=(S.w/S.n-.5)*30+wins*2+(P_.cchamp?3:0)+(P_.champ?8:0)+gauss()*3;d+=(60-c)*.15;C.cchem[S.team]=clamp(Math.round(c+d),0,100)}
 return _fsC.apply(this,arguments)};
/* event choices move chemistry */
const _ecC=evChoose;evChoose=function(i){const S=C.S,ev=S&&S.pend;let d=0;
 if(S&&S.k==='col'&&ev&&ev.t==='ev'){const m=CHM[ev.e];d=m?m[i]||0:0;if(d)cchemAdd(d)}
 _ecC.apply(this,arguments);if(d&&S.evRes){S.evRes.cx=d;save();render()}};

function chemCardV(c){const lv=chemLvI(c);return`<section class="card"><div class="mmk">${t('chemT')} — <span class="chl l${lv}">${t('chemLv')[lv]}</span></div><div class="chb"><i class="l${lv}" style="width:${c}%"></i><em style="left:45%"></em></div><div class="chn"><b>${c}</b>/100</div><p class="small mute">${t('cchemD')}</p></section>`}
const _ttC=tabTeam;tabTeam=function(){const S=C.S;if(!S||S.k!=='col'||!CP[S.team])return _ttC.apply(this,arguments);
 const id=S.team,col=COL[id],pl=CP[id][C.pool],me={n:C.name,o:oCv(),pos:C.pos,me:1};
 const all=pl.E.map(p=>({n:p.n,o:ovr('E',p.r),pos:'E',d:p.r[6]})).concat(pl.L.map(p=>({n:p.n,o:ovr('L',p.r),pos:'L',d:p.r[3]}))).sort((a,b)=>b.o-a.o).slice(0,9);
 const E=all.filter(p=>p.pos==='E'),L=all.filter(p=>p.pos==='L');let sE=E.slice(0,3),sL=L.slice(0,2);
 if(C.pos==='E')sE=[me].concat(E).slice(0,3);else sL=[me].concat(L).slice(0,2);
 const st=sE.concat(sL),bench=all.filter(p=>!st.includes(p)).sort((a,b)=>b.o-a.o),avg=a=>a.length?a.reduce((x,p)=>x+p.o,0)/a.length:60;
 const dv=st.filter(p=>!p.me).map(p=>p.d||5),def=dv.reduce((a,b)=>a+b,0)/(dv.length||1);
 const gr=[ovrG(avg(sE)),ovrG(avg(sL)),ovrG(avg(bench.slice(0,4))-3),GR[clamp(Math.round(def),0,11)]],sti=S.ts>.62?2:S.ts<.5?0:1;
 const spots=[[50,20],[20,40],[80,40],[32,72],[68,72]];
 return chemCardV(cchemGet(id))+`<section class="card"><div class="mmk">${t('tmAround',{n:esc(C.name.split(' ').slice(-1)[0].toUpperCase())})} — <span style="color:var(--gold)">${t('tmSt')[sti]}</span></div>
 <div class="ptl">${gr.map((g,j)=>`<div class="pt"><small>${t('tmG')[j]}</small><b class="g ${gcls(GR.indexOf(g))}">${g}</b></div>`).join('')}</div></section>
 <section class="card"><div class="mmk">${t('tmStart')}</div><div class="crt">${st.map((p,j)=>`<div class="cp${p.me?' bme':''}" style="left:${spots[j][0]}%;top:${spots[j][1]}%">${jerI(col.c,'#fff')}<b>${p.o}</b><small>${esc(lastN(p.n))}</small></div>`).join('')}</div></section>
 <section class="card"><div class="mmk">${t('tmBench')} <small class="mute">· ${t('rost10')}</small></div>${bench.map(p=>`<div class="kv"><span>${esc(p.n)} <small class="mute">${t('posSh')[p.pos]}</small></span><b>${p.o}</b></div>`).join('')}</section>`};
render();
