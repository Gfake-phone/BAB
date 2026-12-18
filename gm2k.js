/* GM, 2K style: card tiers on every overall, a player card sheet with ratings and stats,
   a "tale of the tape" before each game, and team OFF/DEF ratings with league ranks. */
(function(){if(typeof gmTabSeason!=='function')return;
 const L=(a,b)=>GL(a,b),isGM=()=>C.mode==='gm'&&C.gm&&C.gm.stage==='season';
 /* 2K card tiers */
 const TIERS=[[96,'opal','GALAXY OPAL'],[93,'pink','PINK DIAMOND'],[90,'dia','DIAMOND'],[87,'ame','AMETHYST'],[84,'ruby','RUBY'],[80,'sapph','SAPPHIRE'],[75,'emer','EMERALD'],[70,'gold','GOLD'],[65,'silv','SILVER'],[0,'brnz','BRONZE']];
 const tierOf=o=>TIERS.find(t=>o>=t[0]);window.gmTier=tierOf;
 function tierPass(){if(!C||C.mode!=='gm')return;document.querySelectorAll('#app .gpr>em, #app .rcp1>em, #app .gtr em.ov').forEach(e=>{const v=parseInt(e.textContent,10);if(!(v>=40&&v<=99))return;const t=tierOf(v);e.classList.add('tier');e.dataset.tier=t[1]})}
 const _r=render;render=function(){_r.apply(this,arguments);try{tierPass()}catch(e){}};

 /* team ratings from the rotation's attributes (0–11 → 2K 25–99) */
 const to99=v=>Math.round(25+v*74/11);
 const pr=(q,ix)=>q.r&&q.r.length>=10?ix.reduce((s,i)=>s+(q.r[i]||0),0)/ix.length:(faO(q)-25)*11/74;
 const OFFI=[0,1,2,3,8],DEFI=[4,5,6,7];
 function teamRaw(x){const rot=gmRot(x).slice(0,8),w=[1.3,1.3,1.3,1.3,1.3,.9,.8,.6];let o=0,d=0,s=0;rot.forEach((q,i)=>{o+=to99(pr(q,OFFI))*w[i];d+=to99(pr(q,DEFI))*w[i];s+=w[i]});return{ov:gmOvr(x),o:o/s,d:d/s}}
 let cache=null;function ranks(){const k=C.si+':'+(C.gs?C.gs.day:0)+':'+(C.gm.trN||0)+':'+faAllQ(C.gm.team).map(q=>q.n).join('').length;if(cache&&cache.k===k)return cache;
  const raw={};TIDS.forEach(x=>raw[x]=teamRaw(x));const mo=TIDS.reduce((s,x)=>s+raw[x].o,0)/TIDS.length,md=TIDS.reduce((s,x)=>s+raw[x].d,0)/TIDS.length;
  const R_={};TIDS.forEach(x=>{const r=raw[x],eo=r.o-mo,ed=r.d-md,bal=(eo+ed)/2;R_[x]={ov:r.ov,off:clamp(Math.round(r.ov+(eo-bal)*1.6+bal*.6),40,99),def:clamp(Math.round(r.ov+(ed-bal)*1.6+bal*.6),40,99)}});
  const rk=f=>{const s=TIDS.slice().sort((a,b)=>R_[b][f]-R_[a][f]);const m={};s.forEach((x,i)=>m[x]=i+1);return m};
  cache={k,R:R_,off:rk('off'),def:rk('def'),ov:rk('ov')};return cache}
 window.gmTeamR=x=>ranks().R[x];

 /* tale of the tape */
 function form(x){const gs=C.gs;if(x===C.gm.team)return gs.res.slice(-5).map(r=>r.w);return null}
 function streak(){const r=C.gs.res;if(!r.length)return'';const w=r[r.length-1].w;let n=0;for(let i=r.length-1;i>=0&&r[i].w===w;i--)n++;return(w?'W':'L')+n}
 function tape(){const gs=C.gs,me=C.gm.team;if(gs.stage!=='reg')return'';const m=gmMyGameToday();if(!m)return'';const home=m[0]===me,o=home?m[1]:m[0];
  const K=ranks(),a=K.R[me],b=K.R[o],qh=gmQ(m[0])+1.1,qa=gmQ(m[1]),ph=1/(1+Math.exp(-(qh-qa)/3.1)),p=Math.round((home?ph:1-ph)*100);
  const row=(lab,va,vb,ra,rb)=>`<div class="tt"><b class="${va>vb?'ttup':''}">${va}${ra?`<small>${ord(ra)}</small>`:''}</b><span>${lab}</span><b class="${vb>va?'ttup':''}">${rb?`<small>${ord(rb)}</small>`:''}${vb}</b></div>`;
  const f=form(me)||[];
  return`<section class="gcard tape"><div class="gch"><b>${L('TESTA A TESTA','TALE OF THE TAPE')}</b><small>${esc(T[me].n||me)} vs ${esc(T[o].n||o)}</small></div>
   <div class="tthd">${gmCrest(me,36)}<div class="ttwp"><i style="width:${p}%;background:${T[me].c1}"></i><u style="background:${T[o].c1}"></u><em>${p}%</em></div>${gmCrest(o,36)}</div>
   <small class="ttwl">${L('probabilità di vittoria','win probability')}</small>
   ${row('OVR',a.ov,b.ov,K.ov[me],K.ov[o])}${row(L('ATTACCO','OFFENSE'),a.off,b.off,K.off[me],K.off[o])}${row(L('DIFESA','DEFENSE'),a.def,b.def,K.def[me],K.def[o])}${row('RECORD',gs.rec[me].w+'-'+gs.rec[me].l,gs.rec[o].w+'-'+gs.rec[o].l)}
   ${f.length?`<div class="ttform"><span>${L('ULTIME 5','LAST 5')}</span>${f.map(w=>`<i class="${w?'w':'l'}">${w?'V':'S'}</i>`).join('')}<b>${streak()}</b></div>`:''}</section>`}
 const _ts=gmTabSeason;gmTabSeason=function(){let h=_ts.apply(this,arguments);if(!isGM()||!C.gs||C.gs.stage!=='reg'||(C.gm.drPlan&&C.gm.drPlan.si===C.si&&C.gm.drPlan.ph!=='done')||(C.gm.recap&&!C.gm.recap.seen))return h;
  const i=h.indexOf('</section>');if(i<0)return h;
  const K=ranks(),me=C.gm.team,r=K.R[me];
  const strip=`<div class="g2k">${[['OVR',r.ov,K.ov[me]],[L('ATT','OFF'),r.off,K.off[me]],[L('DIF','DEF'),r.def,K.def[me]]].map(([l,v,k])=>`<div data-tier="${tierOf(v)[1]}"><small>${l}</small><b>${v}</b><i>${ord(k)}</i></div>`).join('')}</div>`;
  return h.slice(0,i+10)+tape()+strip+h.slice(i+10)};

 /* player card sheet */
 function findQ(last,num,fa){const me=C.gm.team,U=s=>String(s).toUpperCase();
  const pool=fa?(C.lfa||[]):faAllQ(me).concat(C.lfa||[]);return pool.find(q=>U(gmLast(q.n))===last&&(fa||num==null||String(q.num)===num))||pool.find(q=>U(gmLast(q.n))===last)}
 window.gmCardOpen=function(q,x){if(!q)return;x=x||C.gm.team;const o=faO(q),tr_=tierOf(o),g=q.g||(q.ps&&q.ps[0])||'E',names=(t_=>t_&&t_[g])(t('tr'))||[];
  let st=null;try{st=awPool('nba',C.si).find(p=>p.n===q.n)}catch(e){}
  const attrs=q.r&&q.r.length>=10?q.r.slice(0,10).map((v,i)=>({n:names[i]||'',v:to99(v)})):[];
  const pt=typeof persTag==='function'?persTag(q):'';
  const off=Math.round(to99(pr(q,OFFI))),def=Math.round(to99(pr(q,DEFI)));
  const el=document.createElement('div');el.className='pcs';el.onclick=e=>{if(e.target===el)gmCardClose()};
  el.innerHTML=`<div class="pcsh"><div class="pcc" data-tier="${tr_[1]}" style="--c1:${T[x]?T[x].c1:'#333'};--c2:${T[x]?T[x].c2:'#666'}">
   <div class="pcct"><span><em>${o}</em><small>${esc(roleTxt(q))}</small></span>${T[x]?gmCrest(x,40):''}</div>
   <div class="pccn"><small>#${q.num!=null?q.num:'—'} · ${tr_[2]}</small><b>${esc(q.n)}</b></div><i class="pccsh"></i></div>
   <div class="pcsb"><div class="pcsg"><div><small>${L('ETÀ','AGE')}</small><b>${faAge(q)}</b></div><div><small>POT</small><b>${typeof progPot==='function'?progPot(q):(q.pot||'—')}</b><i>${typeof progPhaseL==='function'?progPhaseL(faAge(q)):''}</i></div><div><small>${L('CONTRATTO','CONTRACT')}</small><b>${q.s?money(+q.s):'—'}</b><i>${q.y?q.y+' '+L('anni','yrs'):''}</i></div></div>
   ${typeof progMinBonus==='function'&&C.mode==='gm'?(()=>{const m=Math.round(q.mp||0),pj=progMinProj(q,x),b=progMinBonus(q,x),pc=Math.min(100,pj/2400*100);return`<div class="pcmin"><small>${L('MINUTI IN STAGIONE','SEASON MINUTES')}</small><b>${m.toLocaleString('it-IT')}<small> → ${pj.toLocaleString('it-IT')}</small></b><i><u style="width:${pc}%"></u></i><span>${b==null?L('Over 27: i minuti non danno crescita, ma frenano il calo','Over 27: minutes add no growth but slow the decline'):L('Con questo ritmo, effetto sulla crescita: ','At this pace, effect on growth: ')+'<em class="'+(b>0?'pmup':b<0?'pmdn':'')+'">'+(b>0?'+':'')+b+'</em>'+L(' a fine stagione',' at season end')}</span></div>`})():''}
   ${typeof progTal==='function'?(t_=>`<div class="pctal" data-t="${t_}"><small>${L('TALENTO','TALENT')}</small><b>${progStars(t_)}</b><span>${progTalL(t_)} · ${L('aiuta la crescita e rallenta il declino','boosts growth, slows decline')}</span></div>`)(progTal(q)):''}
   ${q.pg&&typeof progWhy==='function'?`<div class="pcpg ${q.pg.d>0?'up':q.pg.d<0?'dn':''}">${L('Ultima estate','Last summer')}: <b>${q.pg.d>0?'+':''}${q.pg.d}</b> · ${progWhy(q.pg.why)}</div>`:''}
   ${pt?`<div class="pcsp">${pt}</div>`:''}
   ${st?`<div class="pcst"><div><b>${st.ppg.toFixed(1)}</b><small>PPG</small></div><div><b>${st.rpg.toFixed(1)}</b><small>RPG</small></div><div><b>${st.apg.toFixed(1)}</b><small>APG</small></div><div><b>${(st.spg||0).toFixed(1)}</b><small>SPG</small></div><div><b>${(st.bpg||0).toFixed(1)}</b><small>BPG</small></div></div>`:''}
   <div class="pcod"><div><small>${L('ATTACCO','OFFENSE')}</small><b>${off}</b></div><div><small>${L('DIFESA','DEFENSE')}</small><b>${def}</b></div></div>
   ${attrs.length?`<div class="pcat">${attrs.map((a,i)=>`<div style="--d:${i*.04}s"><span>${esc(a.n)}</span><i><u style="width:${a.v}%" data-tier="${tierOf(a.v)[1]}"></u></i><b>${a.v}</b></div>`).join('')}</div>`:''}
   <button class="gcta ghost" onclick="gmCardClose()">${L('CHIUDI','CLOSE')}</button></div></div>`;
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'))};
 window.gmCardClose=function(){document.querySelectorAll('.pcs').forEach(e=>{e.classList.remove('on');setTimeout(()=>e.remove(),250)})};
 document.addEventListener('click',e=>{if(!C||C.mode!=='gm'||ui.gred)return;const row=e.target.closest('#app .gpr');if(!row||e.target.closest('button'))return;
  const b=row.querySelector('span>b');if(!b)return;const tx=row.querySelectorAll('.gjer text'),num=tx.length>1?tx[1].textContent:null,fa=num==='FA';
  const q=findQ(b.textContent.trim(),fa?null:num,fa);if(q)gmCardOpen(q,fa?null:C.gm.team)},true);
})();
