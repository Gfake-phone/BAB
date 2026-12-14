/* NBA draft picks: every team owns its 1st and 2nd round pick for the next 4 drafts.
   Picks can be traded (GM trades; AI teams also deal them in the summer) and protected (top 4 / top 10 / top 14):
   if a protected pick lands inside its protection it stays with the original team and the new owner gets that
   team's next pick of the same round instead (unprotected).
   C.picks = [{id,y,r,o,w,p}]  y = season index whose draft it is (draft year 2027+y), r round, o original team, w owner, p protection. */
const PK_N=4,PK_PROT=[0,4,10,14];
const pkYear=y=>2027+y;
function pkOn(){return!!(C&&typeof faOn==='function'&&faOn())}
function pkFill(){if(!C.picks)C.picks=[];const y0=C.si;for(let y=y0;y<y0+PK_N;y++){if(C.picks.some(p=>p.y===y))continue;TIDS.forEach(x=>[1,2].forEach(r=>C.picks.push({id:`${y}-${r}-${x}`,y,r,o:x,w:x,p:0})))}}
function pkInit(){if(!pkOn())return;if(!C.picks||!C.picks.some(p=>p.y>=C.si))pkFill();else pkFill();C.pklog=C.pklog||[]}
const pkGet=id=>(C.picks||[]).find(p=>p.id===id);
const pkOwned=x=>(C.picks||[]).filter(p=>p.w===x&&p.y>=C.si).sort((a,b)=>a.y-b.y||a.r-b.r||(a.o===x?-1:1));
const pkOwed=x=>(C.picks||[]).filter(p=>p.o===x&&p.w!==x&&p.y>=C.si).sort((a,b)=>a.y-b.y||a.r-b.r);
/* team strength used for the draft order: the GM season record when there is one, otherwise the league strength */
function pkStr(x){if(C.mode==='gm'&&C.gs&&C.gs.rec&&C.gs.rec[x]){const r=C.gs.rec[x],g=r.w+r.l;const q=typeof gmQ==='function'?gmQ(x):75;return(g?r.w/g:.5)*Math.min(1,g/30)+((q-75)/20+.5)*(1-Math.min(1,g/30))}return C.str?(C.str[x]||.5):.5}
let _po={k:'',v:null};
const projOrd=()=>{const k=C.si+':'+(C.mode||'')+':'+(C.gs?C.gs.day+':'+(C.gs.stage||''):'')+':'+(C.gm&&C.gm.team||'');if(_po.k!==k||!_po.v){_po={k,v:TIDS.slice().sort((a,b)=>pkStr(a)-pkStr(b))}}return _po.v};
/* lottery for the first 4 picks among the 14 worst teams, then reverse order */
function draftOrd(){const o=projOrd(),lot=o.slice(0,14),w=[140,140,140,125,105,90,75,60,45,30,20,15,10,5],top=[];
 for(let k=0;k<4;k++){const tot=lot.reduce((s,x,i)=>s+(top.includes(x)?0:w[i]),0);let r=R()*tot;for(let i=0;i<lot.length;i++){if(top.includes(lot[i]))continue;r-=w[i];if(r<=0){top.push(lot[i]);break}}}
 return top.concat(o.filter(x=>!top.includes(x)))}
const pkProjN=p=>projOrd().indexOf(p.o)+1+(p.r===2?30:0);
const pkProtTxt=p=>p?GLp(`protetta top ${p}`,`top-${p} protected`):'';
function GLp(a,b){return typeof GL==='function'?GL(a,b):(P.lang==='it'?a:b)}
const pkName=p=>`${pkYear(p.y)} · ${p.r===1?GLp('1° giro','1st rd'):GLp('2° giro','2nd rd')}`;
/* value on the same scale as gmVal(player) */
function pkVal(p,prot){const pr=prot!=null?prot:p.p,n=pkProjN(p),yrs=Math.max(0,p.y-C.si);
 if(p.r===2)return 60-(n-31)*.12-yrs*.4;
 const base=82-(n-1)*.5,mean=71;let v=mean+(base-mean)*Math.pow(.62,yrs)-yrs*.6;
 if(pr){if(n<=pr&&yrs===0)v=Math.min(v,66);else v-=pr/14*(yrs?2.5:1.5)}return v}
/* slot owners for one draft: 30 first-round + 30 second-round, protections applied */
function pkSlots(ord,si,log){if(!pkOn())return ord.map((x,i)=>({w:x,o:x,n:i+1}));pkInit();const out=[];
 [1,2].forEach(r=>ord.forEach((x,i)=>{const n=(r-1)*30+i+1,pk=C.picks.find(p=>p.y===si&&p.r===r&&p.o===x);let w=pk?pk.w:x;
  if(pk&&pk.w!==x&&pk.p&&i+1<=pk.p){w=x;pkRoll(pk,si,log)}out.push({w,o:x,n})}));return out}
function pkRoll(pk,si,log){const nx=C.picks.find(p=>p.y===si+1&&p.r===pk.r&&p.o===pk.o&&p.w===pk.o)||C.picks.find(p=>p.y===si+1&&p.r===2&&p.o===pk.o&&p.w===pk.o);
 const txt=GLp(`${pkName(pk)} di ${pk.o} protetta: resta a ${pk.o}.`,`${pk.o}'s protected ${pkName(pk)} stays with ${pk.o}.`)+(nx?GLp(` ${pk.w} riceve la ${pkName(nx)} di ${pk.o}.`,` ${pk.w} gets ${pk.o}'s ${pkName(nx)}.`):'');
 if(nx){nx.w=pk.w;nx.p=0}C.pklog.push({si,txt,a:pk.o,b:pk.w})}
/* after the draft: used picks go, a new year is added, AI teams deal picks for veterans */
function pkAfterDraft(si,log){if(!pkOn())return;C.picks=C.picks.filter(p=>p.y>si);const s0=C.si;C.si=si+1;pkFill();C.si=s0;pkAI(si,log)}
function pkAI(si,log){const me=C.mode==='gm'&&C.gm?C.gm.team:null,ord=projOrd(),good=ord.slice(-10).filter(x=>x!==me),bad=ord.slice(0,12).filter(x=>x!==me);let n=ri(3,6);
 for(let k=0;k<n*3&&n>0;k++){const c=pick(good),s=pick(bad);if(!c||!s||c===s)continue;
  const vets=faAllQ(s).filter(q=>!q.tw&&!(q.inj>0)&&faAge(q)>=26&&faO(q)>=77).sort((a,b)=>faO(b)-faO(a)).slice(0,3);const q=vets.length?pick(vets):null;
  const pk=(C.picks||[]).filter(p=>p.w===c&&p.r===1&&p.y>si&&p.y<=si+3).sort((a,b)=>(a.o===c?0:1)-(b.o===c?0:1))[0];if(!q||!pk)continue;
  if(C.mode==='gm'&&C.gm&&C.gm.rules.cap&&payroll(c)+(+q.s||0)>SCAP('ap2'))continue;
  if(faStd(c)>=15){const w=faWorst(c,q,[]);if(!w)continue;faRemove(c,w);w.tw=0;C.lfa.push(w);log.push({si,t:c,n:w.n,o:faO(w),k:'rel',a:w.a})}
  faRemove(s,q);faAdd(c,q,{});pk.w=s;pk.p=pick([0,0,4,10,14]);
  const txt=GLp(`🔁 ${c} prende ${q.n} da ${s} per la ${pkName(pk)} di ${pk.o}${pk.p?' ('+pkProtTxt(pk.p)+')':''}`,`🔁 ${c} get ${q.n} from ${s} for ${pk.o}'s ${pkName(pk)}${pk.p?' ('+pkProtTxt(pk.p)+')':''}`);
  C.pklog.push({si,txt,a:c,b:s});C.tlog=C.tlog||[];C.tlog.push({si,g:-1,a:s,b:c,pa:q.n,pb:pkName(pk)});
  if(C.mode==='gm'&&typeof gmNews==='function')gmNews(txt);n--}
 if(C.pklog.length>80)C.pklog=C.pklog.slice(-80)}

/* ---- shared pick row ---- */
function pkRow(p,x,opts){opts=opts||{};const n=pkProjN(p),from=p.o!==x;
 return`<div class="pkr${opts.sel?' sel':''}${opts.owed?' owed':''}"${opts.on?` onclick="${opts.on}"`:''}><i class="pkb r${p.r}"><b>${String(pkYear(p.y)).slice(2)}</b><small>${p.r===1?'1°':'2°'}</small></i>
  <span><b>${pkName(p)}</b><small>${opts.owed?GLp(`dovuta a ${p.w}`,`owed to ${p.w}`):from?GLp(`via ${p.o}`,`via ${p.o}`):GLp('propria','own')}${p.p?' · '+pkProtTxt(p.p):''} · ${GLp('proiezione','proj.')} #${n}</small></span>${opts.mark||''}${opts.tail||''}</div>`}
function pkCard(x,title){const own=pkOwned(x),owed=pkOwed(x);return`<div class="pkc"><div class="pkh">${title}<small>${own.filter(p=>p.r===1).length} ${GLp('prime scelte','firsts')} · ${own.filter(p=>p.r===2).length} ${GLp('seconde','seconds')}</small></div>
 ${own.map(p=>pkRow(p,x)).join('')}${owed.length?`<div class="pkh sub">${GLp('CEDUTE','TRADED AWAY')}</div>`+owed.map(p=>pkRow(p,x,{owed:1})).join(''):''}</div>`}

/* ---- hooks ---- */
(function(){
 const _rd=render;render=function(){try{if(C&&pkOn()&&!C.picks)pkInit()}catch(e){}return _rd.apply(this,arguments)};
 /* GM: picks in the team tab, draft news after the offseason */
 if(typeof gmTabTeam==='function'){const _t=gmTabTeam;gmTabTeam=function(){const h=_t.apply(this,arguments);try{pkInit();return h+`<div class="ghd">${GLp('PICK DEL DRAFT','DRAFT PICKS')}<small>${GLp('scambiabili','tradable')}</small></div>`+pkCard(C.gm.team,'')}catch(e){console.error(e);return h}}}
 if(typeof gmOffseason==='function'){const _o=gmOffseason;gmOffseason=function(){const si=C.si,r=_o.apply(this,arguments);try{const me=C.gm.team;{const top=(C.falog||[]).filter(e=>e.si===si&&e.k==='dr').sort((a,b)=>a.p-b.p).slice(0,3);if(top.length)gmNews(GLp(`🎓 Draft ${pkYear(si)}: `,`🎓 ${pkYear(si)} draft: `)+top.map(e=>`#${e.p} ${e.n} (${e.t})`).join(' · '))}
   (C.falog||[]).filter(e=>e.si===si&&e.k==='dr'&&e.t===me).forEach(e=>gmNews(GLp(`🎓 Draft ${pkYear(si)}: con la pick #${e.p}${e.via?' (via '+e.via+')':''} scegli ${e.n}`,`🎓 ${pkYear(si)} draft: with pick #${e.p}${e.via?' (via '+e.via+')':''} you take ${e.n}`)));
   (C.pklog||[]).filter(e=>e.si===si&&(e.a===me||e.b===me)&&!/^🔁/.test(e.txt)).forEach(e=>gmNews(e.txt));save()}catch(e){console.error(e)}return r}}
 /* Hoop Builder: the team you land on at the draft is the one that owns that pick */
 if(typeof doDraft==='function'){const _d=doDraft;doDraft=function(){const r=_d.apply(this,arguments);try{if(pkOn()&&C.draft&&C.draft.k<=60){pkInit();const k=C.draft.k,rd=k<=30?1:2,orig=C.draft.t,y=Math.min(...C.picks.map(p=>p.y)),pk=C.picks.find(p=>p.y===y&&p.r===rd&&p.o===orig);
    if(pk&&pk.w!==orig&&!(pk.p&&((k-1)%30)+1<=pk.p)){C.draft.t=pk.w;C.draft.via=orig;C.nba.t=pk.w;C.draft.iv=shuffle(TIDS.filter(x=>x!==pk.w)).slice(0,2).concat(pk.w).sort();C.draft.board=null;save();render()}}}catch(e){console.error(e)}return r}}
 /* Hoop Builder: your team's picks and the league's pick trades in the team tab */
 if(typeof tabTeam==='function'){const _tt=tabTeam;tabTeam=function(){const h=_tt.apply(this,arguments);try{const S=C.S;if(!S||S.k!=='nba'||!pkOn())return h;pkInit();
   const lg=(C.pklog||[]).slice(-6).reverse();
   return h+`<section class="card"><div class="mmk">${GLp('PICK DEL DRAFT','DRAFT PICKS')} · ${esc(T[S.team].name)}</div>${pkCard(S.team,'')}</section>`+(lg.length?`<section class="card"><div class="mmk">${GLp('SCAMBI DI PICK NELLA LEGA','PICK TRADES AROUND THE LEAGUE')}</div>${lg.map(e=>`<p class="small pkl">${esc(e.txt)}</p>`).join('')}</section>`:'')}catch(e){console.error(e);return h}}}
})();
