/* Roles matter: every lineup is built as PG · SG · SF · PF · C.
   - bestFive(): the strongest five where each player covers a slot; playing out of position costs rating
     (one spot away a little, two or more a lot), so four point guards on the floor is a bad team.
   - roleRot(): starters in slot order, then a bench that keeps a guard, a wing and a big behind them.
   - team strength (GM games, league table in the career), the GM rotation, the career depth chart and the
     AI's signings and cuts all go through these rules. */
const RL=['PG','SG','SF','PF','C'],FITP=[0,3,9,16,24];
function rolesOf(q){if(!q)return['SF'];if(q.me)return[(typeof myRole==='function'&&myRole())||(C.role)||(C.pos==='L'?'C':'SG')];
 const l=q.pl&&q.pl!=='?'?q.pl.split('/').filter(r=>RL.includes(r)):[];if(l.length)return l;
 const g=q.g||(q.ps&&q.ps[0])||q.pos||'E';return g==='L'?['PF','C']:['SG','SF']}
const roleTxt=q=>rolesOf(q).join('/');
function fitD(q,slot){return Math.min(...rolesOf(q).map(r=>Math.abs(RL.indexOf(r)-slot)))}
const fitPen=(q,slot)=>FITP[fitD(q,slot)];
/* best five by dynamic programming over the top 11 candidates (bitmask), cached by roster */
const _b5=new Map();
function bestFive(list,ovrOf){const c=list.slice().sort((a,b)=>ovrOf(b)-ovrOf(a)).slice(0,11);
 const key=c.map(q=>(q.n||'me')+':'+ovrOf(q)+':'+roleTxt(q)).join('|');if(_b5.has(key)){const idx=_b5.get(key);return idx.map(i=>i<0?null:c[i])}
 const n=c.length,FULL=1<<n,NEG=-1e9;let dp=new Map([[0,0]]),par=[];
 for(let s=0;s<5;s++){const nd=new Map(),pp=new Map();
  dp.forEach((v,m)=>{let any=false;for(let i=0;i<n;i++){if(m&(1<<i))continue;any=true;const nm=m|(1<<i),nv=v+ovrOf(c[i])-fitPen(c[i],s);if(!nd.has(nm)||nv>nd.get(nm)){nd.set(nm,nv);pp.set(nm,[m,i])}}
   if(!any){const nv=v-60;if(!nd.has(m)||nv>nd.get(m)){nd.set(m,nv);pp.set(m,[m,-1])}}});
  dp=nd;par.push(pp)}
 let bm=null,bv=NEG;dp.forEach((v,m)=>{if(v>bv){bv=v;bm=m}});const pick=[];let m=bm;
 for(let s=4;s>=0;s--){const [pm,i]=par[s].get(m);pick[s]=i;m=pm}
 if(_b5.size>400)_b5.clear();_b5.set(key,pick);return pick.map(i=>i<0?null:c[i])}
function roleRot(list,ovrOf){const five=bestFive(list,ovrOf),rest=list.filter(q=>!five.includes(q)).sort((a,b)=>ovrOf(b)-ovrOf(a)),bench=[];
 [[0,1],[2,3],[3,4]].forEach(sl=>{const q=rest.find(q=>!bench.includes(q)&&sl.some(s=>fitD(q,s)===0));if(q)bench.push(q)});
 bench.sort((a,b)=>ovrOf(b)-ovrOf(a));const tail=rest.filter(q=>!bench.includes(q));
 return five.filter(Boolean).concat(bench,tail)}
/* rating of a rotation: starters pay for playing out of position, the first bench unit for missing a guard or a big */
function rotPen(rot){let p=0;rot.slice(0,5).forEach((q,i)=>{if(q)p+=fitPen(q,i)});
 const b=rot.slice(5,8);if(b.length===3){if(!b.some(q=>fitD(q,0)===0||fitD(q,1)===0))p+=4;if(!b.some(q=>fitD(q,3)===0||fitD(q,4)===0))p+=4}return p}

/* ---- GM: rotation and team strength ---- */
(function(){if(typeof gmRot!=='function')return;
 gmRot=function(x){const L=gmAvail(x).filter(q=>!q.tw);
  if(x===C.gm.team&&C.gm.rot){const o=C.gm.rot;L.sort((a,b)=>{const ia=o.indexOf(a.n),ib=o.indexOf(b.n);return(ia<0?99:ia)-(ib<0?99:ib)||faO(b)-faO(a)});return L}
  return roleRot(L,faO)};
 gmQ=function(x){const rot=gmRot(x),L=rot.slice(0,8);let s=0,w=0;
  L.forEach((q,i)=>{const pen=i<5?fitPen(q,i):0;s+=(faO(q)-pen)*GMW[i];w+=GMW[i]});let v=w?s/w:70;
  const b=rot.slice(5,8);if(b.length===3){if(!b.some(q=>fitD(q,0)===0||fitD(q,1)===0))v-=.6;if(!b.some(q=>fitD(q,3)===0||fitD(q,4)===0))v-=.6}
  if(x===C.gm.team&&C.gm.coach){const c=C.gm.coach.r;v+=(c[1]+c[2]-12)*.18+(c[3]-6)*.08}else{const c=gmCoachOf(x).r;v+=(c[1]+c[2]-12)*.12}return v};
 window.gmAutoRot=function(){C.gm.rot=null;ui.gsel=null;save();render()};
 /* team tab: each starter shows the slot he covers; out of position is flagged */
 const _tt=gmTabTeam;gmTabTeam=function(){let h=_tt.apply(this,arguments);const me=C.gm.team,rot=gmRot(me);
  const tag=(q,i)=>{if(i<5){const d=fitD(q,i);return`<i class="rtag${d?' off':''}">${RL[i]}</i>`}return`<i class="rtag b">${esc(roleTxt(q))}</i>`};
  let k=0;h=h.replace(/<div class="gpr([^"]*)"([^>]*)><div class="gmin">/g,(m,cls,att)=>{if(/ inj/.test(cls))return m;const q=rot[k],i=k;k++;if(!q||k>rot.length)return m;return`<div class="gpr${cls}"${att}><div class="gmin">${tag(q,i)}`});
  const off=rot.slice(0,5).map((q,i)=>({q,i,d:fitD(q,i)})).filter(o=>o.d>0);
  const msg=off.length?`<div class="rwarn${off.some(o=>o.d>1)?' bad':''}"><b>${GL('FUORI RUOLO','OUT OF POSITION')}</b>${off.map(o=>`<span>${esc(gmLast(o.q.n))}: ${roleTxt(o.q)} → ${RL[o.i]} <em>−${FITP[o.d]}</em></span>`).join('')}${C.gm.rot?`<button onclick="gmAutoRot()">${GL('SISTEMA I RUOLI','FIX THE ROLES')}</button>`:''}</div>`
   :`<div class="rwarn ok"><b>✓ ${GL('QUINTETTO BILANCIATO','BALANCED FIVE')}</b><span>PG · SG · SF · PF · C</span></div>`;
  return h.replace(`<div class="ghd2">${GL('TITOLARI','STARTERS')}</div>`,msg+`<div class="ghd2">${GL('TITOLARI','STARTERS')}<small>PG · SG · SF · PF · C</small></div>`)};
})();

/* ---- Career: league strength, depth chart and the team tab ---- */
(function(){
 if(typeof teamQW==='function')teamQW=function(x){const l=plist(x).map(p=>Object.assign({},p,{n:p.q.n,pl:p.q.pl,g:p.pos})),o=p=>p.o,rot=roleRot(l,o).slice(0,8);let s=0,w=0;
  rot.forEach((p,i)=>{s+=(p.o-(i<5?fitPen(p,i):0))*RW[i];w+=RW[i]});return w?s/w:70};
 if(typeof myDepth==='function'){const _md=myDepth;myDepth=function(S){
  try{if(S.k==='nba'&&T[S.team]){const all=nbaAll(S.team,1).filter(q=>!q.tw),mo=oCv(),me={me:1,n:C.name,o:mo};
    const L=all.map(q=>({n:q.n,pl:q.pl,g:q.g,o:ovr(q.g||'E',q.r)})).concat([me]),five=bestFive(L,p=>p.o);
    const mine=rolesOf(me)[0],rivals=L.filter(p=>!p.me&&fitD(p,RL.indexOf(mine))===0&&p.o>mo+.5).length;
    return{rank:five.includes(me)?0:Math.max(1,rivals),slots:1}}}catch(e){console.error(e)}
  return _md.apply(this,arguments)}}
 if(typeof tabTeam==='function'){const _tb=tabTeam;tabTeam=function(){const S=C.S;if(!S||S.k!=='nba')return _tb.apply(this,arguments);
  try{const id=S.team,tm=T[id],all=nbaAll(id,1),dS=S.starter!==false,me={n:C.name,o:oCv(),me:1,d:5};
   const L=all.map(q=>({n:q.n,o:ovr(q.g||'E',q.r),pl:q.pl,g:q.g,tw:q.tw,d:defR(q.g||'E',q.r)}));
   const pool=L.filter(p=>!p.tw).concat([me]);let five=bestFive(pool,p=>p.o);
   if(dS&&!five.includes(me)){const s=RL.indexOf(rolesOf(me)[0]);five=five.slice();five[s]=me}
   if(!dS&&five.includes(me)){const s=five.indexOf(me);const alt=pool.filter(p=>p!==me&&!five.includes(p)).sort((a,b)=>(b.o-fitPen(b,s))-(a.o-fitPen(a,s)))[0];five=five.slice();five[s]=alt||null}
   const st=five.filter(Boolean),bench=L.concat(dS?[]:[me]).filter(p=>!five.includes(p)).sort((a,b)=>b.o-a.o),avg=a=>a.length?a.reduce((x,p)=>x+p.o,0)/a.length:60;
   const gs=five.slice(0,3).filter(Boolean),bs=five.slice(3).filter(Boolean),dv=st.filter(p=>!p.me).map(p=>p.d||5),def=dv.reduce((a,b)=>a+b,0)/(dv.length||1);
   const gr=[ovrG(avg(gs)),ovrG(avg(bs)),ovrG(avg(bench.slice(0,5))-3),GR[clamp(def,0,11)]],sti=C.str[id]>.6?2:C.str[id]<.45?0:1;
   const spots=[[50,20],[18,42],[82,42],[30,74],[70,74]],off=five.map((p,i)=>p&&fitD(p,i)>0?i:-1).filter(i=>i>=0);
   return`<section class="card"><div class="mmk">${t('tmAround',{n:esc(C.name.split(' ').slice(-1)[0].toUpperCase())})} — <span style="color:var(--gold)">${t('tmSt')[sti]}</span></div>
   <div class="ptl">${gr.map((g,j)=>`<div class="pt"><small>${t('tmG')[j]}</small><b class="g ${gcl(g)}">${g}</b></div>`).join('')}</div></section>
   <section class="card"><div class="mmk">${t('tmStart')} <small class="mute">· PG · SG · SF · PF · C</small></div><div class="crt">${five.map((p,j)=>p?`<div class="cp${p.me?' bme':''}" style="left:${spots[j][0]}%;top:${spots[j][1]}%"><i class="rtag${fitD(p,j)?' off':''}">${RL[j]}</i>${jerI(tm.c1,tm.c2)}<b>${p.o}</b><small>${esc(lastN(p.n))}</small></div>`:'').join('')}</div>
   ${off.length?`<p class="small rnote">${P.lang==='it'?'Fuori ruolo':'Out of position'}: ${off.map(i=>`${esc(lastN(five[i].n))} (${roleTxt(five[i])} → ${RL[i]})`).join(', ')}</p>`:''}</section>
   <section class="card"><div class="mmk">${t('tmBench')}</div>${bench.map(p=>`<div class="kv${p.me?' bme':''}"><span>${p.me?'<b>':''}${esc(p.n)}${p.me?'</b>':''} <small class="mute">${esc(roleTxt(p))}${p.tw?' · 2W':''}</small></span><b>${p.o}</b></div>`).join('')}</section>`}
  catch(e){console.error(e);return _tb.apply(this,arguments)}}}
})();

/* ---- AI teams build balanced rosters: signings fill missing roles, cuts come from crowded roles ---- */
(function(){if(typeof faWorst!=='function')return;
 const cnt=(x,r)=>{try{return faAllQ(x).filter(q=>!q.tw&&rolesOf(q).includes(r)).length}catch(e){return 2}};
 const _fw=faWorst;faWorst=function(x,rk,keep){const R_=T[x][sp()],L=R_.E.concat(R_.L).filter(q=>!q.tw&&!keep.includes(q));if(!L.length)return _fw.apply(this,arguments);
  const val=q=>{const o=faO(q),a=faAge(q);let v=o;if(q.pot&&a<=25)v+=Math.max(0,q.pot-o)*.5;if(a>=32)v-=(a-31)*.8;v+=Math.min(3,(q.y||0)*.5);
   const n=Math.min(...rolesOf(q).map(r=>cnt(x,r)));if(n<=2)v+=7;else if(n>=5)v-=3;return v};
  return L.reduce((a,b)=>val(b)<val(a)?b:a)};
 const _fp=faPick;faPick=function(x,maxO,fit){const need=RL.filter(r=>cnt(x,r)<2);if(!need.length)return _fp.apply(this,arguments);
  return _fp.call(this,x,maxO,q=>(!fit||fit(q))&&rolesOf(q).some(r=>need.includes(r)))||_fp.apply(this,arguments)};
})();
