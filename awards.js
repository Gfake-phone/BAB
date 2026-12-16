/* awards.js — end-of-season awards night: animated voting for every award, then everything together */
Object.assign(I18N.en,{awT:'AWARDS NIGHT',awSub:'The voting is in',awOf:v=>`AWARD ${v.a} OF ${v.b}`,awNext:'Next',awSkip:'Skip to summary',awCount:'Counting the votes…',awYou:'YOU',
 awAllT:'All the awards',awMine:v=>v.n?`You won ${v.n} award${v.n>1?'s':''}`:'No award for you this year',awInd:'Individual awards',awTeams:'Selections',awTm:'Team awards',awCont:'Continue',
 awBest:'Best regular-season record',awTitle:'Champions',awPpg:'PPG',awRec:v=>`${v.w}-${v.l}`,awLead:'Scoring leaders',awAA:'All-America team',awAAn:['All-America First Team','All-America Second Team','All-America Third Team'],awFin:'Finals MVP',awMopN:'Most Outstanding Player',awConf:'Conference champions',awFor:'League vote',awNone:'—'});
Object.assign(I18N.it,{awT:'SERATA DEI PREMI',awSub:'Le votazioni sono chiuse',awOf:v=>`PREMIO ${v.a} DI ${v.b}`,awNext:'Avanti',awSkip:'Vai al riepilogo',awCount:'Spoglio dei voti…',awYou:'TU',
 awAllT:'Tutti i premi',awMine:v=>v.n?`Hai vinto ${v.n} ${v.n>1?'premi':'premio'}`:'Nessun premio per te quest\'anno',awInd:'Premi individuali',awTeams:'Quintetti',awTm:'Premi di squadra',awCont:'Continua',
 awBest:'Miglior record di regular season',awTitle:'Campioni',awPpg:'PPG',awRec:v=>`${v.w}-${v.l}`,awLead:'Classifica marcatori',awAA:'Quintetto All-America',awAAn:['Primo quintetto All-America','Secondo quintetto All-America','Terzo quintetto All-America'],awFin:'MVP delle Finali',awMopN:'Most Outstanding Player',awConf:'Campioni di conference',awFor:'Voto della lega',awNone:'—'});
I18N.en.aw.clutch='Clutch Player of the Year';I18N.en.aw.allDef1='All-Defensive First Team';I18N.en.aw.allDef2='All-Defensive Second Team';
I18N.it.aw.clutch='Clutch Player of the Year';I18N.it.aw.allDef1='Primo quintetto difensivo';I18N.it.aw.allDef2='Secondo quintetto difensivo';I18N.it.aw.allRook1='Primo quintetto rookie';I18N.it.aw.allRook2='Secondo quintetto rookie';I18N.en.aw.allRook1='All-Rookie First Team';I18N.en.aw.allRook2='All-Rookie Second Team';
(()=>{const css=`.awc{text-align:center;overflow:hidden}.awc h2{margin:2px 0 12px;font-size:26px}.awrows{display:grid;gap:9px;text-align:left}
.awr{display:grid;grid-template-columns:1fr 54px;gap:3px 8px;align-items:center;opacity:0;transform:translateY(8px);animation:awin .45s ease forwards;transition:opacity .4s}
.awr .awn{font-weight:700;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.awr .awn small{color:var(--mute);font-weight:600;margin-left:5px}
.awr .awp{text-align:right;font:800 15px var(--font);font-variant-numeric:tabular-nums}
.awbar{grid-column:1/3;height:8px;border-radius:6px;background:var(--sf2);overflow:hidden}.awbar i{display:block;height:100%;width:0;background:var(--acc);border-radius:6px;transition:width 1.7s cubic-bezier(.2,.8,.2,1)}
.awr.awme .awn{color:var(--gold,#e0a93a)}.awr.awme .awbar i{background:var(--gold,#e0a93a)}
.awc.vote.done .awr:not(.win){opacity:.5}.awc.done .awr.win .awn:after{content:' 🏆'}.awc.done .awr.win{transform:scale(1.02)}.awc.done .awr.win .awbar i{background:linear-gradient(90deg,#e0a93a,#f6d36b)}
.awcnt{margin-top:12px;color:var(--mute);font:600 12px var(--font);letter-spacing:.08em;text-transform:uppercase;min-height:16px}
.awbig.awme{color:var(--gold,#e0a93a)}.awtm{display:grid;gap:7px;text-align:left}.awtm .awr{grid-template-columns:1fr}.awbig{font:800 22px var(--font);margin:12px 0 4px;opacity:0;animation:awin .6s .4s ease forwards}
.awsum .awl{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--ln);font-size:14px}.awsum .awl:last-child{border:0}
.awsum .awl b{text-align:right}.awsum .awl.awme b{color:var(--gold,#e0a93a)}.awsum .awl span{color:var(--mute)}
.awq{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.awq span{border:1.5px solid var(--ln);border-radius:999px;padding:4px 10px;font:600 12px var(--font)}.awq span.awme{border-color:var(--gold,#e0a93a);color:var(--gold,#e0a93a)}
.awgold{font:800 17px var(--font);margin:0 0 8px}
@keyframes awin{to{opacity:1;transform:none}}body.noanim .awr{animation:none;opacity:1;transform:none}body.noanim .awbar i{transition:none}`;
 const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)})();

const awTeamLab=x=>T[x]?T[x].id:x;
function awLeague(k){const out=[],col=k==='col';(col?Object.keys(CP):TIDS).forEach(x=>{const Pl=col?CP[x][sp()]:T[x][sp()];if(!Pl)return;['E','L'].forEach(pos=>(Pl[pos]||[]).forEach(q=>out.push({n:q.n,t:x,pos,o:ovr(pos,q.r),r:q.r,tm:col?.5:(C.str[x]||.5)})))});return out}
const awTop=(list,f,n)=>{const seen=new Set(),o=list.map(p=>Object.assign({},p,{s:f(p)})).sort((a,b)=>b.s-a.s);return o.filter(p=>!seen.has(p.n)&&seen.add(p.n)).slice(0,n)};
function awShares(items,tau){const m=Math.max(...items.map(i=>i.s)),w=items.map(i=>Math.exp((i.s-m)/tau)),sum=w.reduce((a,x)=>a+x,0);let sh=w.map(x=>Math.round(x/sum*1000)/10);const d=Math.round((100-sh.reduce((a,x)=>a+x,0))*10)/10;sh[0]=Math.round((sh[0]+d)*10)/10;return items.map((it,i)=>({n:it.n,t:it.t,me:it.me?1:0,v:sh[i]}))}
function awVote(key,title,ai,me,won,near){let items=ai.slice(0,5).map(p=>Object.assign({},p));
 if(won)items.unshift(Object.assign({},me,{s:items[0].s+1+R()*2.5}));else if(near)items.push(Object.assign({},me,{s:items[0].s-2-R()*4}));
 items.sort((a,b)=>b.s-a.s);items=items.slice(0,5);if(!items.some(i=>i.me)&&(won))items[items.length-1]=Object.assign({},me,{s:items[items.length-2].s-.5}),items.sort((a,b)=>b.s-a.s);
 return{type:'vote',key,ti:title,rows:awShares(items,3.2),mine:!!won}}
function awBuild(){const res=C.last;if(!res||res.bal)return false;const col=res.k==='col',aw=res.aw||[],me={n:C.name,t:res.t,me:1},gp=res.gp||0,wp=res.w/Math.max(1,res.w+res.l),sc=score(res,wp,col?20:25),
  prev=col?null:C.hist.slice(0,-1).reverse().find(h=>h.k==='nba'),rookie=!col&&!prev,lg=(typeof awPool==='function'?awPool(res.k,res.si):awLeague(res.k)),seq=[],sum={ind:[],teams:[],tm:[]};
 const mvpS=p=>p.sc!=null?p.sc:p.o*.55+(p.tm-.5)*40+gauss()*3,tm=x=>col?x:awTeamLab(x);
 const vote=(key,ai,near,title)=>{const b=awVote(key,title||awl(key),ai,me,aw.includes(key),near);seq.push(b);sum.ind.push({k:key,ti:b.ti,n:b.rows[0].n,t:b.rows[0].t,me:b.rows[0].me});return b};
 if(!col){
  vote('mvp',awTop(lg,mvpS,6),gp>=50&&sc>60);
  vote('dpoy',awTop(lg,p=>p.ds!=null?p.ds:defR(p.pos,p.r)*4+p.o*.25+gauss()*2.5,6),gp>=50&&(res.spg*3+res.bpg*3+res.rpg*.3)>=14);
  vote('clutch',awTop(lg,p=>p.r[9]*2+p.o*.3+gauss()*3,6),gp>=50&&C.cur[9]>=8&&res.ppg>=18);
  vote('mip',awTop(lg.filter(p=>p.o>=66&&p.o<=84),p=>gauss()*5+R()*4,6),!!prev&&res.ppg-prev.ppg>=3);
  if(rookie)vote('roy',awTop(lg.filter(p=>p.o<=74),p=>p.o+gauss()*4,6),sc>30);
  /* scoring leaders */
  const ppgAI=awTop(lg,p=>p.ppg!=null?p.ppg:rates(p.pos,p.r).pts*(1+gauss()*.035),5),won=aw.includes('scoring');
  ppgAI.forEach((p,i)=>{if(won&&p.s>=res.ppg-.3)p.s=res.ppg-.3-i*.4-R()*.3;if(!won&&i===0&&p.s<res.ppg+.3)p.s=res.ppg+.3+R()*1.2});
  let rows=ppgAI.slice(0,4).map(p=>({n:p.n,t:p.t,v:Math.round(p.s*10)/10,me:0}));if(won||(gp>=50&&res.ppg>=20))rows.push({n:me.n,t:me.t,v:Math.round(res.ppg*10)/10,me:1});
  rows.sort((a,b)=>b.v-a.v);rows=rows.slice(0,5);seq.push({type:'vote',key:'scoring',ti:awl('scoring'),rows,ppg:1,mine:won});sum.ind.push({k:'scoring',ti:awl('scoring'),n:rows[0].n,t:rows[0].t,me:rows[0].me});
  /* champion + finals MVP */
  const fin=(res.rounds||[]).find(r=>r.ri===3);let champ=res.champ?res.t:(fin&&!fin.win?fin.o:null);
  if(!champ){const cands=TIDS.filter(x=>x!==res.t).sort((a,b)=>C.str[b]-C.str[a]).slice(0,6);champ=cands[Math.floor(R()*R()*cands.length)]}
  const cp=awTop(lg.filter(p=>p.t===champ),mvpS,3);let fm=res.champ&&aw.includes('fmvp')?me:cp[0]||me;if(res.champ&&!aw.includes('fmvp')&&cp[0])fm=cp[0];
  seq.push({type:'one',key:'fmvp',ti:awl('fmvp'),n:fm.n,t:fm.t,me:fm.me?1:0,mine:fm.me?1:0});sum.ind.push({k:'fmvp',ti:awl('fmvp'),n:fm.n,t:fm.t,me:fm.me?1:0});
  /* All-NBA teams */
  const l15=awTop(lg,p=>mvpS(p)+gauss()*2,15),teams=[0,1,2].map(i=>l15.slice(i*5,i*5+5).map(p=>({n:p.n,t:p.t,me:0})));
  ['allNba1','allNba2','allNba3'].forEach((k,i)=>{if(aw.includes(k)){const j=Math.floor(R()*5);teams[i][j]={n:me.n,t:me.t,me:1};teams[i].sort((a,b)=>b.me-a.me||0)}});
  ['allNba1','allNba2','allNba3'].forEach((k,i)=>{seq.push({type:'team',key:k,ti:awl(k),rows:teams[i],mine:aw.includes(k)});sum.teams.push({k,ti:awl(k),rows:teams[i],mine:aw.includes(k)})});
  {const dl=awTop(lg,p=>defR(p.pos,p.r)*4+p.o*.25+gauss()*2.5,10),dt=[0,1].map(i=>dl.slice(i*5,i*5+5).map(p=>({n:p.n,t:p.t,me:0})));
   ['allDef1','allDef2'].forEach((k,i)=>{if(aw.includes(k)){dt[i][Math.floor(R()*5)]={n:me.n,t:me.t,me:1};dt[i].sort((a,b)=>b.me-a.me)}});
   ['allDef1','allDef2'].forEach((k,i)=>{seq.push({type:'team',key:k,ti:awl(k),rows:dt[i],mine:aw.includes(k)});sum.teams.push({k,ti:awl(k),rows:dt[i],mine:aw.includes(k)})})}
  /* All-Rookie teams (shown in your rookie season) */
  if(rookie){const rl=awTop(lg.filter(p=>p.o<=76),p=>p.o+gauss()*3.5,10),rt=[0,1].map(i=>rl.slice(i*5,i*5+5).map(p=>({n:p.n,t:p.t,me:0})));
   ['allRook1','allRook2'].forEach((k,i)=>{if(aw.includes(k)){rt[i][Math.floor(R()*5)]={n:me.n,t:me.t,me:1};rt[i].sort((a,b)=>b.me-a.me)}});
   ['allRook1','allRook2'].forEach((k,i)=>{seq.push({type:'team',key:k,ti:awl(k),rows:rt[i],mine:aw.includes(k)});sum.teams.push({k,ti:awl(k),rows:rt[i],mine:aw.includes(k)})})}
  /* team awards */
  const rec=TIDS.map(x=>({x,w:x===res.t?res.w:binom(82,C.str[x])})).sort((a,b)=>b.w-a.w)[0];
  seq.push({type:'tm',key:'best',ti:t('awBest'),n:tname(rec.x),t:rec.x,sub:t('awRec',{w:rec.w,l:82-rec.w}),me:rec.x===res.t?1:0});
  seq.push({type:'tm',key:'champ',ti:awl('nbaChamp'),n:tname(champ),t:champ,me:champ===res.t?1:0});
  sum.tm.push({ti:t('awBest'),n:tname(rec.x),sub:t('awRec',{w:rec.w,l:82-rec.w}),me:rec.x===res.t?1:0},{ti:awl('nbaChamp'),n:tname(champ),me:champ===res.t?1:0});
 }else{
  const s0=p=>p.o+gauss()*3;
  vote('ncaaPoy',awTop(lg,s0,6),sc>48);
  vote('confPoy',awTop(lg,s0,6),sc>40);
  if(res.year===1)vote('foy',awTop(lg.filter(p=>p.o<=70),p=>p.o+gauss()*4,6),sc>32);
  const champ=res.champ?res.t:pick(Object.keys(CP).filter(x=>x!==res.t));
  const cp=awTop(lg.filter(p=>p.t===champ),s0,2);let m=aw.includes('mop')?me:cp[0]||me;
  seq.push({type:'one',key:'mop',ti:awl('mop'),n:m.n,t:m.t,me:m.me?1:0,mine:m.me?1:0});sum.ind.push({k:'mop',ti:awl('mop'),n:m.n,t:m.t,me:m.me?1:0});
  /* All-America first, second and third team, with a stat line for each player */
  const stl=(pos,r)=>{const x=rates(pos,r),m=33/36;return`${(x.pts*m*(1+gauss()*.05)).toFixed(1)} PTS · ${(x.reb*m).toFixed(1)} REB · ${(x.ast*m).toFixed(1)} AST`};
  const a15=awTop(lg,s0,15),aat=[0,1,2].map(i=>a15.slice(i*5,i*5+5).map(p=>({n:p.n,t:p.t,me:0,s:(p.pos==='L'?'F/C':'G')+' · '+stl(p.pos,p.r)})));
  const myS=`${C.pos==='L'?'F/C':'G'} · ${(res.ppg||0).toFixed(1)} PTS · ${(res.rpg||0).toFixed(1)} REB · ${(res.apg||0).toFixed(1)} AST`;
  ['allAmerican','allAm2','allAm3'].forEach((k,i)=>{if(aw.includes(k)){aat[i][Math.floor(R()*5)]={n:me.n,t:me.t,me:1,s:myS};aat[i].sort((a,b)=>b.me-a.me)}
   const ti=t('awAAn')[i];seq.push({type:'team',key:k,ti,rows:aat[i],mine:aw.includes(k)});sum.teams.push({k,ti,rows:aat[i],mine:aw.includes(k)})});
  const cc=res.cf&&aw.includes('confChamp')?res.t:pick(Object.keys(CP).filter(x=>x!==res.t));
  seq.push({type:'tm',key:'conf',ti:awl('confChamp'),n:cc,t:cc,me:cc===res.t?1:0});seq.push({type:'tm',key:'champ',ti:awl('ncaaChamp'),n:champ,t:champ,me:champ===res.t?1:0});
  sum.tm.push({ti:awl('confChamp'),n:cc,me:cc===res.t?1:0},{ti:awl('ncaaChamp'),n:champ,me:champ===res.t?1:0});
 }
 res.bal={seq,sum};save();return true}
const _fsAw=finishSeason;finishSeason=function(){_fsAw.apply(this,arguments);try{if(awBuild()){ui.awI=0;ui.awSum=hpv('anim',1)===0;ui.awT=(ui.awT||0)+1;go('awards')}}catch(e){console.error(e)}};
function awNext(){const b=C.last&&C.last.bal;if(!b)return go('sdone');ui.awT=(ui.awT||0)+1;if(ui.awI+1>=b.seq.length)ui.awSum=true;else ui.awI++;render();window.scrollTo(0,0)}
function awSkip(){ui.awT=(ui.awT||0)+1;ui.awSum=true;render();window.scrollTo(0,0)}
function awEnd(){ui.awT=(ui.awT||0)+1;go('sdone')}
function awAnim(){const el=document.querySelector('.awc');if(!el)return;const tk=ui.awT,fast=hpv('anim',1)===0,rows=[...el.querySelectorAll('.awr')],T0=performance.now();
 const fin=()=>{if(tk!==ui.awT)return;el.classList.add('done');const w=el.querySelector('.awr.win');if(w)w.classList.add('win');const c=el.querySelector('.awcnt');if(c)c.textContent=''};
 rows.forEach((r,i)=>{r.style.animationDelay=(i*.12)+'s'});
 requestAnimationFrame(()=>requestAnimationFrame(()=>{rows.forEach(r=>{const i=r.querySelector('.awbar i');if(i)i.style.width=r.dataset.w+'%'});
  const dur=1700,tick=n=>{if(tk!==ui.awT)return;const p=Math.min(1,(n-T0)/dur),e=1-Math.pow(1-p,3);rows.forEach(r=>{const p_=r.querySelector('.awp');if(p_&&r.dataset.v!=null)p_.textContent=(+r.dataset.v*e).toFixed(1).replace('.',P.lang==='it'?',':'.')+r.dataset.u});if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}));
 setTimeout(fin,fast?0:2300);setTimeout(()=>{if(tk===ui.awT&&ui.screen==='awards'&&!ui.awSum)awNext()},fast?400:5600)}
function scAwards(){const res=C.last,b=res&&res.bal;if(!b){setTimeout(()=>go('sdone'),0);return''}
 const meChip=n=>`<span class="chip gold">${esc(n)}</span>`,nm=(p,i)=>`<div class="awr me" style="display:block"></div>`;
 const tmc=res.k==='col'?(COL[res.t]?COL[res.t].c:'#2f5d50'):(T[res.t]?T[res.t].c1:'#2f5d50'),head=`<div class="top"><button class="back" onclick="awEnd()">‹ ${t('awCont')}</button></div>`;
 if(ui.awSum){const mine=b.sum.ind.filter(x=>x.me).length+b.sum.teams.filter(x=>x.mine).length+b.sum.tm.filter(x=>x.me).length;
  return`${head}<header class="head" style="--tc:${tmc};--tc2:#fff"><small>${res.label}</small><div class="big" style="font-size:30px">${t('awAllT')}</div><div class="mute small">${esc(t('awMine',{n:mine}))}</div></header>
  <section class="card awsum"><h3>${t('awInd')}</h3>${b.sum.ind.map(x=>`<div class="awl ${x.me?'awme':''}"><span>${esc(x.ti)}</span><b>${esc(x.n)}${x.t?` <small class="mute">${esc(awTeamLab(x.t))}</small>`:''}${x.me?' 🏆':''}</b></div>`).join('')}</section>
  ${b.sum.teams.map(tm=>`<section class="card awsum"><h3>${esc(tm.ti)}</h3><div class="awq">${tm.rows.map(p=>`<span class="${p.me?'awme':''}">${esc(p.n)} · ${esc(awTeamLab(p.t))}</span>`).join('')}</div></section>`).join('')}
  <section class="card awsum"><h3>${t('awTm')}</h3>${b.sum.tm.map(x=>`<div class="awl ${x.me?'awme':''}"><span>${esc(x.ti)}</span><b>${esc(x.n)}${x.sub?` <small class="mute">${esc(x.sub)}</small>`:''}${x.me?' 🏆':''}</b></div>`).join('')}</section>
  ${actions(`<button class="btn pri full" id="awDone" onclick="awEnd()">${t('awCont')}</button>`)}`}
 const s=b.seq[ui.awI],lab=t('awOf',{a:ui.awI+1,b:b.seq.length});let body='';
 if(s.type==='vote'){const mx=Math.max(...s.rows.map(r=>r.v));body=`<div class="awrows">${s.rows.map((r,i)=>`<div class="awr ${r.me?'awme':''} ${i===0?'win':''}" data-v="${r.v}" data-w="${(s.ppg?r.v/mx*100:r.v/mx*100).toFixed(1)}" data-u="${s.ppg?'':'%'}"><span class="awn">${esc(r.n)}<small>${esc(awTeamLab(r.t))}</small></span><b class="awp">0</b><div class="awbar"><i></i></div></div>`).join('')}</div><div class="awcnt">${t('awCount')}</div>`}
 else if(s.type==='team')body=`<div class="awtm">${s.rows.map((r,i)=>`<div class="awr ${r.me?'awme':''}" style="animation-delay:${.35+i*.45}s;grid-template-columns:1fr"><span class="awn">${esc(r.n)}<small>${esc(awTeamLab(r.t))}${r.me?' · '+t('awYou'):''}${r.s?' · '+esc(r.s):''}</small></span></div>`).join('')}</div>`;
 else if(s.type==='one')body=`<div class="awbig ${s.me?'awme':''}">${esc(s.n)}</div><div class="mute">${esc(awTeamLab(s.t))}${s.me?' · '+t('awYou'):''}</div>`;
 else body=`<div class="awbig">${esc(s.n)}</div>${s.sub?`<div class="mute">${esc(s.sub)}</div>`:''}${s.me?`<div class="chip gold" style="margin-top:8px">${t('awYou')}</div>`:''}`;
 setTimeout(awAnim,0);
 return`${head}<header class="head" style="--tc:${tmc};--tc2:#fff"><small>${res.label}</small><div class="big" style="font-size:28px">${t('awT')}</div><div class="mute small">${t('awSub')}</div></header>
 <section class="card awc ${s.type==='vote'?'vote':''}"><div class="kick">${lab}</div><h2>${esc(s.ti)}</h2>${body}</section>
 ${actions(`<button class="btn sm ghost" onclick="awSkip()">${t('awSkip')}</button><button class="btn pri full" id="awNext" onclick="awNext()">${t('awNext')}</button>`)}`}
