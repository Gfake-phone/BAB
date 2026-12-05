/* Leggenda v2 — engine, screens, minigames */
const $app=document.getElementById('app'),$mg=document.getElementById('mg');
const LS='leggenda_v2',ALBO='leggenda_albo_v1',PK='leggenda_prefs';
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const R=Math.random,ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const gauss=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const binom=(n,p)=>{let x=0;for(let i=0;i<n;i++)if(R()<p)x++;return x};

/* ---------- prefs & i18n ---------- */
let P=Object.assign({lang:'en',mg:'adv'},store.get(PK)||{});
document.documentElement.lang=P.lang;
function setPref(k,v){P[k]=v;store.set(PK,P);document.documentElement.lang=P.lang;render()}
const LX=()=>I18N[P.lang];
function t(k,v){let s=LX()[k];if(s===undefined)s=I18N.en[k];if(s===undefined)return k;return typeof s==='function'?s(v||{}):s}
const f1=x=>{const s=(Math.round(x*10)/10).toFixed(1);return P.lang==='it'?s.replace('.',','):s};
const pct=x=>f1(x*100)+'%';
const ordEn=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');

/* ---------- data ---------- */
const GR=['F','D','C−','C','C+','B−','B','B+','A−','A','A+','S'];
const gcls=v=>v>=11?'gs':v>=8?'ga':v>=5?'gb':v>=2?'gc':v>=1?'gd':'gf';
const WT={E:[1.3,1.1,1.1,1,.9,.9,1,1.1,.8,1],L:[1.1,1.2,1,1.2,.9,1,.9,.8,1,1]};
const SCO={E:[0,1,7],L:[0,6,8]};
const dec=s=>[...s].map(c=>parseInt(c,12));
const T={};TEAMS.forEach(x=>{const p=s=>s?s.split('|').map(y=>{const[n,r]=y.split(':');return{n,r:dec(r)}}):[];T[x[0]]={id:x[0],name:x[1],conf:x[2],c1:x[3],c2:x[4],H:{E:p(x[5]),L:p(x[6])},C:{E:p(x[7]),L:p(x[8])}}});
const TIDS=Object.keys(T);
const COL={};COLLEGES.forEach(c=>COL[c[0]]={n:c[0],cf:c[1],p:c[2],c:c[3]});
const BLK=9;
const TIERS=['starter','star','superstar','hof'];
const sLabel=si=>`${2026+si}-${String(27+si).slice(-2)}`;
const stars=n=>'★'.repeat(n)+'<span class="dim">'+'★'.repeat(5-n)+'</span>';

function ovr(pos,r){let w=0,s=0;WT[pos].forEach((x,i)=>{w+=x;s+=x*(r[i]||0)});return Math.min(99,Math.round(35+64*(s/w)/11))}
const oC=()=>ovr(C.pos,C.cur),oP=()=>ovr(C.pos,C.pot);
const trn=i=>LX().tr[C.pos][i];
function arch(){const idx=C.pot.map((v,i)=>[v,WT[C.pos][i],i]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);const X=LX().arch[C.pos];
 return X.order==='an'?X.a[idx[1][2]]+' '+X.n[idx[0][2]]:X.n[idx[0][2]]+' '+X.a[idx[1][2]]}

let C=store.get(LS);
const ui={screen:'home',busy:false,dlg:null,setup:{name:'',pos:'E',start:'col',pool:'H',hide:false}};
function save(){store.set(LS,C)}
function go(s){ui.screen=s;render();window.scrollTo(0,0)}
function phase(p){C.phase=p;save();go(p)}

/* ---------- stats model ---------- */
function rates(pos,r){const n=i=>(r[i]||0)/11;
 if(pos==='E'){const sc=.3*n(0)+.25*n(1)+.25*n(7)+.1*n(2)+.1*n(5);
  return{pts:6+26*sc,ast:1+9*(.6*n(3)+.2*n(2)+.2*n(9)),reb:2.5+4*(.6*n(5)+.4*n(6)),stl:.4+1.8*n(6),blk:.1+.7*n(5)*n(6),fg:.40+.10*(.5*n(7)+.5*n(1)),tp:.27+.16*n(0)}}
 const sc=.35*n(0)+.25*n(8)+.2*n(6)+.1*n(5)+.1*n(4);
 return{pts:5+24*sc,reb:5+9*n(1),ast:.8+6*n(7),blk:.3+3*n(2),stl:.3+1*n(3),fg:.46+.14*(.6*n(8)+.4*n(0)),tp:.22+.17*n(6)}}
function gline(rt,min,mult){const f=min/36*mult,c=x=>Math.max(0,Math.round(x*f*Math.exp(gauss()*.3)));return{pts:c(rt.pts),reb:c(rt.reb),ast:c(rt.ast),stl:c(rt.stl),blk:c(rt.blk)}}
function agg(L,rt){const g=L.length||1,s=k=>L.reduce((a,x)=>a+x[k],0)/g;return{gp:L.length,ppg:s('pts'),rpg:s('reb'),apg:s('ast'),spg:s('stl'),bpg:s('blk'),fg:clamp(rt.fg+gauss()*.015,.3,.7),tp:clamp(rt.tp+gauss()*.02,.15,.5),hi:Math.max(0,...L.map(x=>x.pts))}}
const score=(s,wp,k)=>s.ppg+1.1*s.rpg+1.6*s.apg+2*s.spg+1.5*s.bpg+k*wp;

function develop(){
 const a=C.age,g=a<=19?1:a<=21?.8:a<=23?.55:a<=26?.3:a<=29?.08:a<=31?-.35:a<=33?-.7:-1.1;
 const ath=C.pos==='E'?[4,5]:[4];const before=oC();
 C.cur=C.cur.map((v,i)=>{let d=g+gauss()*.45;if(g<0&&ath.includes(i))d+=g*.6;
  const ch=Math.floor(d)+(R()<d-Math.floor(d)?1:0);const cap=g>0?C.pot[i]:11;
  return ch>0?clamp(v+ch,0,Math.max(v,cap)):clamp(v+ch,0,11)});
 C.age++;return{before,after:oC()}}
function driftTeams(){TIDS.forEach(x=>C.str[x]=clamp(.5+(C.str[x]-.5)*.72+gauss()*.07,.22,.76))}
function legacy(){const a=k=>C.aw[k]||0,N=C.hist.filter(h=>h.k==='nba'),pts=N.reduce((s,h)=>s+h.ppg*h.gp,0);
 return 14*a('mvp')+9*a('nbaChamp')+6*a('fmvp')+6*a('allNba1')+4*a('allNba2')+3*a('allNba3')+2*a('allStar')+4*a('dpoy')+3*a('roy')+3*a('scoring')+pts/1500+N.length*.5}
const legIdx=l=>l>=120?5:l>=80?4:l>=45?3:l>=25?2:l>=10?1:0;

/* ---------- setup & build ---------- */
function newCareer(){if(C&&C.phase!=='retired'){ui.dlg={t:(P.lang==='it'?`Iniziare una nuova carriera? Quella di ${C.name} andrà persa.`:`Start a new career? ${C.name}'s career will be lost.`),ok:'reallyNew'};render();return}reallyNew()}
function reallyNew(){ui.dlg=null;ui.setup={name:'',pos:'E',start:'col',pool:'H',hide:false};go('setup')}
function setS(k,v){ui.setup[k]=v;render()}
function startBuild(){const s=ui.setup,n=(s.name||'').trim()||(P.lang==='it'?'Rookie senza nome':'Nameless Rookie');
 const str={};TIDS.forEach(x=>str[x]=clamp(.5+gauss()*.09,.25,.72));
 C={id:Date.now(),name:n.slice(0,28),pos:s.pos,start:s.start,pool:s.pool,hide:s.hide,phase:'build',slots:Array(10).fill(null),resp:{team:1,player:1},spin:null,
  age:s.start==='col'?18:20,si:0,str,hist:[],aw:{},news:null,dp:0,tier:0,lvl:null};
 phase('build')}
const poolOf=x=>T[x][C.pool][C.pos];
function animateReel(id,pool,final,dur,col,cb){const el=document.getElementById(id);if(!el){cb();return}
 let red=false;try{red=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
 if(!dur||red||window.FAST){el.textContent=final;if(col)el.style.setProperty('--rc',col);cb();return}
 let tt=0,d=45;const step=()=>{el.textContent=pick(pool);tt+=d;d*=1.13;if(tt<dur)setTimeout(step,d);else{el.textContent=final;if(col)el.style.setProperty('--rc',col);el.classList.remove('land');void el.offsetWidth;el.classList.add('land');setTimeout(cb,260)}};step()}
function spin(mode){if(ui.busy)return;const ok=TIDS.filter(x=>poolOf(x).length);let tm,p;
 if(mode==='player'){if(!C.resp.player||!C.spin)return;tm=C.spin.t;const o=poolOf(tm).filter(x=>x.n!==C.spin.n);if(!o.length)return;C.resp.player--;p=pick(o)}
 else{let prev=null;if(mode==='team'){if(!C.resp.team||!C.spin)return;C.resp.team--;prev=C.spin.t}tm=pick(ok.filter(x=>x!==prev));p=pick(poolOf(tm))}
 ui.busy=true;C.spin=null;render();
 animateReel('reelT',ok.map(x=>T[x].name),T[tm].name,mode==='player'?0:1100,T[tm].c1,()=>{
  animateReel('reelP',poolOf(tm).concat(poolOf(pick(ok))).map(x=>x.n),p.n,800,null,()=>{C.spin={t:tm,n:p.n,r:p.r};ui.busy=false;save();render()})})}
function lock(i){if(!C.spin||C.slots[i])return;C.slots[i]={v:C.spin.r[i],n:C.spin.n,t:C.spin.t};C.spin=null;
 if(C.slots.every(Boolean)){C.pot=C.slots.map(s=>s.v);const dn=C.start==='col'?[2,4]:[1,2];C.cur=C.pot.map(v=>Math.max(0,v-ri(dn[0],dn[1])));
  C.height=C.pos==='E'?ri(188,203):ri(204,218);phase('built')}else{save();render()}}

/* ---------- college ---------- */
function genOffers(excl){const op=oP()+gauss()*3,mx=op>=90?5:op>=84?4:op>=78?3:2;
 return shuffle(COLLEGES.filter(c=>c[2]<=mx&&c[2]>=mx-2&&c[0]!==excl)).slice(0,4).sort((a,b)=>b[2]-a[2]).map(c=>c[0])}
function colMin(p,o,y){let m=clamp(20+(o-55)*.7,14,35);if(y===1&&p>=4&&o<72)m-=(p-3)*3;return Math.round(clamp(m,12,35))}
const roleK=m=>m>=30?'roleStar':m>=24?'roleStarter':m>=18?'roleRot':'roleBench';
function toRecruit(transfer){C.offers=genOffers(transfer?C.col:null);C.transfer=!!transfer;phase('recruit')}
function chooseCollege(n){const old=C.col;C.col=n;C.lvl='col';
 if(C.transfer){C.cyear++;C.news={k:'news_transfer',v:{o:old,c:n}}}else{C.cyear=1;C.news={k:'news_signed',v:{c:n}}}C.offers=null;phase('ready')}
function stockPick(bonus){const s=.6*oC()+.4*oP()+bonus+(C.col?COL[C.col].p*.3:1)-((C.cyear||1)-1)*1.2;return clamp(Math.round(61-(s-58)*2),1,61)}
const projL=p=>p>=61?t('pj_un'):p<=3?t('pj_top',{k:p}):p<=14?t('pj_lot',{k:p}):p<=30?t('pj_r1',{k:p}):t('pj_r2',{k:p});

/* ---------- season engine ---------- */
function effR(){const r=C.cur.slice();((C.S&&C.S.mods)||[]).forEach(m=>{for(const i in m.tr)r[i]=clamp(r[i]+m.tr[i],0,11)});return r}
const tMod=()=>C.S.mods.reduce((a,m)=>a+(m.tm||0),0);
function tickMods(){C.S.mods.forEach(m=>{if(m.left<900)m.left--});C.S.mods=C.S.mods.filter(m=>m.left>0)}
function newSeason(k){const isC=k==='col',n=isC?31:82;const S={k,n,g:0,w:0,l:0,log:[],L:[],mods:[],inj:0,pend:null,bs:0,be:0,kmAt:-1,stage:'reg',post:null,evUsed:[],traded:0};
 if(isC){const col=COL[C.col];S.team=col.n;S.ts=clamp(.42+col.p*.05+gauss()*.05,.3,.78);S.min=colMin(col.p,oC(),C.cyear);
  const others=COLLEGES.filter(c=>c[0]!==col.n).map(c=>c[0]);S.opp=Array.from({length:n},()=>pick(others))}
 else{driftTeams();const me=C.nba.t,rookie=!C.hist.some(h=>h.k==='nba');S.team=me;S.ts=C.str[me];S.min=Math.round(clamp(8+(oC()-55)*.95-(rookie?2:0),8,37));
  const others=TIDS.filter(x=>x!==me);S.opp=Array.from({length:n},()=>pick(others))}
 const cnt=isC?ri(1,2):ri(2,3),lo=isC?5:8,hi=n-6,set=[];let dead=-1;
 if(!isC){dead=ri(44,54);set.push(dead)}
 let guard=0;while(set.length<cnt&&guard++<200){const x=ri(lo,hi);if(set.every(y=>Math.abs(y-x)>=6))set.push(x)}
 S.ev=set.sort((a,b)=>a-b);S.dead=dead;
 const rt=rates(C.pos,C.cur),f=S.min/36*(isC?1.05:1),sec=C.pos==='E'?['apg',rt.ast]:['rpg',rt.reb];
 S.goals=[['ppg',Math.max(4,Math.round(rt.pts*f*1.08))],[sec[0],Math.max(2,Math.round(sec[1]*f*1.1))],['w',Math.round(n*clamp(S.ts+.03,.25,.85))]];
 C.S=S}
function startSeason(){newSeason(C.lvl);C.news=null;phase('season')}
function simGame(force,km){const S=C.S,r=effR(),o=ovr(C.pos,r),out=S.inj>0,isC=S.k==='col';
 const imp=out?0:(o-(isC?62:70))*.012*(S.min/36),p=clamp(S.ts+tMod()+imp,.08,.92),win=force!=null?force:R()<p;
 const ln=out?null:gline(rates(C.pos,r),S.min,isC?1.05:1);if(ln&&km&&win)ln.pts+=C.pos==='E'?3:2;
 const b=isC?71:113,hi=Math.round(b+gauss()*8),lo=hi-ri(1,17);
 S.log.push({o:S.opp[S.g],win,us:win?hi:lo,th:win?lo:hi,ln,km:km?1:0});if(ln)S.L.push(ln);
 win?S.w++:S.l++;S.g++;if(out)S.inj--;tickMods()}
function startBlock(){const S=C.S;S.bs=S.g;S.be=Math.min(S.g+BLK,S.n);S.kmAt=(P.mg!=='off'&&R()<.65)?ri(S.bs,S.be-1):-1;runBlock()}
function runBlock(){const S=C.S;
 while(S.g<S.be&&!S.pend){
  if(S.ev.includes(S.g)&&!S.evUsed.includes(S.g)){S.evUsed.push(S.g);S.pend=makeEvent(S.g===S.dead);break}
  if(S.g===S.kmAt&&S.inj===0){S.kmAt=-1;S.pend=makeKM(S.opp[S.g]);break}
  simGame()}
 save();render()}
function makeEvent(dead){const S=C.S;if(dead)return{t:'ev',e:'dead'};
 const opts=['inj','sac','hot'];if(!S.traded)opts.push('trade','trade');const e=pick(opts),ev={t:'ev',e,n:ri(3,12),m:ri(3,12)};
 if(e==='trade'&&S.k==='nba'){const tm=pick(TIDS.filter(x=>x!==S.team&&poolOf(x).length));const pl=pick(T[tm][C.pool].E.concat(T[tm][C.pool].L));ev.p=pl.n;ev.tn=T[tm].name}
 return ev}
const objOf=(ix,v)=>{const o={};ix.forEach(i=>o[i]=v);return o};
function evChoose(i){const S=C.S,ev=S.pend;if(!ev||ev.t!=='ev')return;const sc=SCO[C.pos],add=(k,tr,tm,left)=>S.mods.push({k,tr,tm,left});
 const best=n=>sc.slice().sort((a,b)=>C.cur[b]-C.cur[a]).slice(0,n);
 if(ev.e==='inj'){if(i===0)S.inj=ev.n;else add('inj',{4:-2,5:-2},0,ev.m)}
 else if(ev.e==='sac'){if(i===0)add('sac',objOf(sc,-1),.06,ev.n)}
 else if(ev.e==='hot'){if(i===0){const o=objOf(sc,1);o[best(1)[0]]=2;add('hot',o,-.05,ev.n)}}
 else if(ev.e==='trade'){if(i===0){S.traded=1;add('trade',objOf(best(2),-1),0,ev.n);add('trade',{},.05,999)}}
 else if(ev.e==='dead'){if(i===0)add('buy',{},.07,999);else{const top=[...Array(10).keys()].sort((a,b)=>C.cur[b]-C.cur[a]).slice(0,3);add('sell',{},-.06,999);add('keys',objOf(top,1),0,12)}}
 S.pend=null;runBlock()}
const KMS={three:{k:'meter',tr:[0],lab:'mgShoot'},drive:{k:'react',tr:[7,2]},pass:{k:'pass',tr:[3]},post:{k:'react',tr:[0]},putback:{k:'mash',tr:[1]},block:{k:'meter',tr:[2],lab:'mgJump'}};
function makeKM(o){return{t:'km',ty:pick(C.pos==='E'?['three','drive','pass']:['post','putback','block']),o,x:C.S.k==='col'?ri(58,74):ri(98,118),s:ri(4,14)}}
const oppName=o=>T[o]?T[o].name:o;
function kmPlay(){const S=C.S,k=S.pend;if(!k||k.t!=='km')return;const sp=KMS[k.ty],r=effR(),q=sp.tr.reduce((a,i)=>a+r[i],0)/sp.tr.length/11+(r[C.pos==='E'?8:9]-5)*.01;
 mgOpen({k:sp.k,q,title:t('km_'+k.ty),desc:t('km_'+k.ty+'D'),lab:sp.lab,shots:1},res=>{S.pend=null;
  if(S.stage==='reg'){simGame(res.ok,true);runBlock()}else{postGame(res.ok,true);playRound()}})}

/* postseason */
function startPost(){const S=C.S;S.stage='post';
 if(S.k==='col'){const P_={rounds:[],idx:0,out:null,champ:false,PL:[],opp:shuffle(COLLEGES.filter(c=>c[0]!==S.team).map(c=>c[0]))};S.post=P_;
  if(S.w>=19){P_.seed=clamp(Math.round(1+(30-S.w)*.85),1,16);P_.rounds.push(makeRound(0))}else P_.out={k:'noMadness'}}
 else{const me=S.team,conf=T[me].conf,tab=TIDS.filter(x=>T[x].conf===conf).map(x=>({t:x,w:x===me?S.w:binom(82,C.str[x])})).sort((a,b)=>b.w-a.w);
  const seed=tab.findIndex(x=>x.t===me)+1;S.post={seed,seed0:seed,conf,tab:tab.map(x=>x.t),rounds:[],idx:0,out:null,champ:false,PL:[],used:[]};
  if(seed>10)S.post.out={k:'missed'};else S.post.rounds.push(makeRound(seed>=7?0:1))}
 save();render()}
function makeRound(r){const S=C.S,P_=S.post;
 if(S.k==='col')return{ri:r,o:P_.opp[r],str:.55+r*.045+gauss()*.04,need:1,tries:1,a:0,b:0};
 const me=S.team,tab=P_.tab,seed=P_.seed;let o;
 if(r===0)o=tab[seed%2?seed:seed-2];
 else if(r===1)o=tab[8-seed];
 else if(r<4){const pool=tab.slice(0,r===2?6:5).filter(x=>x!==me&&!P_.used.includes(x));o=(pool.length?pool:tab.filter(x=>x!==me&&!P_.used.includes(x))).sort((a,b)=>C.str[b]*(.7+R()*.6)-C.str[a]*(.7+R()*.6))[0]}
 else o=pick(TIDS.filter(x=>T[x].conf!==P_.conf).sort((a,b)=>C.str[b]-C.str[a]).slice(0,5));
 if(!o||o===me)o=pick(TIDS.filter(x=>x!==me));P_.used.push(o);
 return{ri:r,o,str:C.str[o]+.03*Math.max(0,r-1),need:r===0?1:4,tries:r===0&&seed<=8?2:1,a:0,b:0}}
function postGame(force,km){const S=C.S,P_=S.post,r=P_.rounds[P_.idx],ef=effR(),o=ovr(C.pos,ef),out=S.inj>0,isC=S.k==='col';
 const e=clamp(S.ts+tMod()+(out?0:(o-(isC?62:70))*.012*((S.min+2)/36)),.1,.95),p=clamp(.5+(e-r.str)*(isC?1.4:1.3),.08,.92);
 const win=force!=null?force:R()<p;
 if(!out){const ln=gline(rates(C.pos,ef),S.min+2,isC?1.05:1);if(km&&win)ln.pts+=2;P_.PL.push(ln)}else S.inj--;
 tickMods();
 if(r.need===1&&!win&&r.tries>1){r.tries--;r.second=1;return}
 win?r.a++:r.b++}
function playRound(){const S=C.S,P_=S.post,r=P_.rounds[P_.idx];if(!r||r.done||S.pend)return;
 while(r.a<r.need&&r.b<r.need){
  const dec_=r.a===r.need-1||r.b===r.need-1;
  if(P.mg!=='off'&&dec_&&!r.km&&S.inj===0){r.km=1;S.pend=Object.assign(makeKM(r.o),{post:1});save();render();return}
  postGame()}
 r.done=1;r.win=r.a>r.b;const isC=S.k==='col';
 if(!r.win)P_.out=isC?{k:'elim',ri:r.ri,lv:'col'}:r.ri===0?{k:'playinOut'}:r.ri===4?{k:'finalsLost'}:{k:'elim',ri:r.ri,lv:'nba'};
 else{if(!isC&&r.ri===0)P_.seed=(r.second||P_.seed>8)?8:7;
  if(r.ri===(isC?5:4)){P_.champ=true;P_.out={k:isC?'ncaaChampT':'champ'}}else{P_.idx++;P_.rounds.push(makeRound(r.ri+1))}}
 save();render()}
const outTxt=o=>!o?'':o.k==='elim'?t('elim',{r:t(o.lv==='col'?'rNcaa':'rNba')[o.ri]}):t(o.k);

/* end of season */
function calcTier(h){const a=h.aw;let x=0;
 if(a.includes('allStar')||h.ovr>=78||h.ppg>=20)x=1;
 if(a.some(z=>['mvp','allNba1','allNba2'].includes(z))||(h.ovr>=86&&h.ppg>=24))x=2;
 const lg=legacy();if((x>=1&&lg>=45)||(x===2&&a.includes('mvp')&&lg>=30))x=3;return x}
function finishSeason(){const S=C.S,isC=S.k==='col',o=oC(),rt=rates(C.pos,C.cur),P_=S.post;
 const st=agg(S.L,rt),po=P_&&P_.PL.length?agg(P_.PL,rt):null,wp=S.w/S.n,aw=[];let dp=0;
 const vals={ppg:st.ppg,rpg:st.rpg,apg:st.apg,w:S.w},goals=S.goals.map(g=>[g[0],g[1],vals[g[0]],vals[g[0]]>=g[1]]),met=goals.filter(g=>g[3]).length;if(met>=2)dp++;
 const res={k:S.k,si:C.si,label:sLabel(C.si),t:S.team,age:C.age,ovr:o,min:S.min,w:S.w,l:S.l,...st,po:po?{gp:po.gp,ppg:po.ppg}:null,aw,
  out:P_.out,seed:P_.seed0||P_.seed||0,conf:P_.conf,rounds:P_.rounds.map(r=>({ri:r.ri,o:r.o,a:r.a,b:r.b,need:r.need,win:r.win})),champ:P_.champ,goals,met};
 if(isC){const sc=score(st,wp,20),col=COL[S.team];res.year=C.cyear;
  if(P_.champ)aw.push('ncaaChamp');if(P_.champ&&R()<.55+(o-70)*.02)aw.push('mop');
  if(sc>56+gauss()*3)aw.push('ncaaPoy');if(sc>46+gauss()*3)aw.push('allAmerican');if(sc>40+gauss()*3)aw.push('confPoy');if(C.cyear===1&&sc>38+gauss()*3)aw.push('foy');
  let bonus=(aw.includes('ncaaPoy')?3:0)+(aw.includes('allAmerican')?1.5:0)+(aw.includes('foy')?1:0);const far=P_.rounds.filter(r=>r.win).length;bonus+=far>=4?1.5:far>=2?.5:0;if(P_.champ)bonus+=1.5;
  dp+=(aw.includes('ncaaPoy')?1:0)+(aw.includes('allAmerican')?1:0);res.cf=col.cf;
  aw.forEach(a=>C.aw[a]=(C.aw[a]||0)+1);C.dp+=dp;res.dp=dp;res.dev=develop();res.proj=stockPick(bonus);C.proj=res.proj}
 else{const sc=score(st,wp,25),gp=st.gp,prev=[...C.hist].reverse().find(h=>h.k==='nba'),rookie=!prev;
  if(P_.champ)aw.push('nbaChamp');if(P_.champ&&R()<(o>=84?.85:o>=76?.45:.15))aw.push('fmvp');
  if(gp>=65&&wp>.55&&sc>70+gauss()*4)aw.push('mvp');
  const an=sc+gauss()*1.5;if(gp>=65){if(an>62)aw.push('allNba1');else if(an>57)aw.push('allNba2');else if(an>53)aw.push('allNba3')}
  if(gp>=45&&sc>48+gauss()*3)aw.push('allStar');if(rookie&&sc>36+gauss()*4)aw.push('roy');
  const ds=st.spg*3+st.bpg*3+st.rpg*.3+C.cur[C.pos==='E'?6:3]*1.2;if(gp>=65&&ds>24+gauss()*2)aw.push('dpoy');
  if(prev&&st.ppg-prev.ppg>=5&&o-prev.ovr>=4&&R()<.65)aw.push('mip');if(gp>=65&&st.ppg>31+gauss()*1.5)aw.push('scoring');
  dp+=(aw.includes('mvp')?2:0)+(aw.some(a=>a.startsWith('allNba'))?1:0)+(aw.includes('allStar')?1:0)+(aw.includes('roy')?1:0);
  aw.forEach(a=>C.aw[a]=(C.aw[a]||0)+1);C.hist.push(Object.assign({},res));
  res.tierB=C.tier;C.tier=calcTier(res);res.tierA=C.tier;C.hist.pop();
  C.dp+=dp;res.dp=dp;res.dev=develop();res.sal=C.nba.c.sal;C.nba.c.y--}
 const slim=Object.assign({},res);delete slim.rounds;delete slim.goals;
 C.hist.push(slim);C.last=res;C.S=null;C.si++;C.news=null;phase('sdone')}

/* ---------- combine & draft ---------- */
const DRILLS={E:[['d_shoot','meter',[0],5,'mgShoot'],['d_lane','react',[2,4]],['d_sprint','mash',[4]]],L:[['d_post','react',[0]],['d_vert','meter',[4],3,'mgJump'],['d_sprint','mash',[4,5]]]};
function toCombine(){if(C.start==='nba'&&!C.col){const s=.6*oC()+.4*oP();C.proj=clamp(Math.round(61-(s-58)*2),1,61)}
 C.comb={d:DRILLS[C.pos].map(x=>({id:x[0],best:null,n:0})),avg:null};phase('combine')}
function runDrill(i){const d=C.comb.d[i],x=DRILLS[C.pos][i];if(d.n>=2)return;const q=x[2].reduce((a,j)=>a+C.cur[j],0)/x[2].length/11;
 mgOpen({k:x[1],q,title:t(x[0]),kicker:t('combT'),shots:x[3]||1,lab:x[4],showScore:true},res=>{d.n++;d.best=Math.max(d.best==null?0:d.best,res.score);
  if(C.comb.d.every(z=>z.best!=null))C.comb.avg=C.comb.d.reduce((a,z)=>a+z.best,0)/C.comb.d.length;save();render()})}
function doDraft(){const base=C.proj||61,cs=C.comb&&C.comb.avg!=null?C.comb.avg:.5;
 const shift=Math.round((cs-.5)*-12*(base<=10?.3:1));let k=clamp(Math.round(base+shift+gauss()*2.5),1,61);if(base>=58&&cs<.6&&R()<.5)k=61;
 const order=TIDS.slice().sort((a,b)=>C.str[a]-C.str[b]);let tm;
 if(k<=4)tm=order[ri(0,5)];else if(k<=30)tm=order[k-1];else if(k<=60)tm=order[k-31];else tm=pick(TIDS);
 const c=k<=30?{y:4,sal:Math.round((13-(k-1)*.36)*10)/10}:k<=60?{y:2,sal:1.9}:{y:1,sal:1.3};
 C.draft={k,t:tm,year:2026+C.si,iv:shuffle(TIDS.filter(x=>x!==tm)).slice(0,2).concat(tm).sort()};C.nba={t:tm,c};C.tradeSi=-1;C.age=Math.max(C.age,19);phase('draft')}
function startNBA(){C.lvl='nba';C.tier=0;C.news=null;phase('ready')}

/* ---------- NBA off-season ---------- */
function afterNBA(){const o=oC();if(C.age>=40||(C.age>=38&&o<80)){retire({k:'r_age',v:{a:C.age}});return}
 if(C.nba.c.y<=0){C.fa=genFA();if(!C.fa.length){retire({k:'r_noOffers',v:{a:C.age}});return}phase('fa')}else phase('ready')}
function genFA(){const o=oC();if(o<52||(o<58&&C.age>=33))return[];const base=clamp((o-62)*1.9,1.2,62),yb=C.age<29?ri(3,5):C.age<33?ri(2,3):1;
 const mk=(tm,k,m)=>({t:tm,k,y:clamp(yb+ri(-1,1),1,5),sal:Math.round(base*m*(.95+R()*.1)*10)/10});
 const me=C.nba.t,cont=TIDS.filter(x=>x!==me).sort((a,b)=>C.str[b]-C.str[a]).slice(0,6),c=pick(cont),pay=pick(TIDS.filter(x=>x!==me&&x!==c&&!cont.slice(0,3).includes(x)));
 return[mk(me,'own',1),mk(c,'cont',.85),mk(pay,'pay',1.15)]}
const ctr=c=>t('contract',{y:c.y,s:f1(c.sal)});
function sign(i){const f=C.fa[i];const moved=f.t!==C.nba.t;C.nba.t=f.t;C.nba.c={y:f.y,sal:f.sal};C.fa=null;C.news={k:moved?'news_fa':'news_resign',v:{t:T[f.t].name,c:ctr(f)}};phase('ready')}
function askTrade(){ui.dlg={t:t('tradeQ'),ok:'doTrade'};render()}
function doTrade(){if(C.tradeSi===C.si)return;C.tradeSi=C.si;const old=C.nba.t,cont=TIDS.filter(x=>x!==old).sort((a,b)=>C.str[b]-C.str[a]).slice(0,8);
 const tm=R()<.7?pick(cont):pick(TIDS.filter(x=>x!==old));C.nba.t=tm;C.news={k:'news_traded',v:{o:T[old].name,t:T[tm].name}};save();render()}
function askRetire(){ui.dlg={t:t('retireQ'),ok:'retireNow'};render()}
function retireNow(){retire({k:'r_own'})}
function retire(msg){const N=C.hist.filter(h=>h.k==='nba'),tot=k=>N.reduce((a,h)=>a+h[k]*h.gp,0),gp=N.reduce((a,h)=>a+h.gp,0),lg=legacy();
 C.ret={msg,gp,pts:tot('ppg'),reb:tot('rpg'),ast:tot('apg'),legacy:Math.round(lg),hof:lg>=45,seasons:N.length};
 const albo=store.get(ALBO)||[];albo.push({name:C.name,pos:C.pos,legacy:C.ret.legacy,hof:C.ret.hof,ppg:gp?C.ret.pts/gp:0,rings:C.aw.nbaChamp||0,mvp:C.aw.mvp||0,seasons:N.length,teams:[...new Set(N.map(h=>h.t))],pot:oP(),when:Date.now()});
 store.set(ALBO,albo.sort((x,y)=>y.legacy-x.legacy).slice(0,30));C.S=null;phase('retired')}

/* ---------- development points & camp ---------- */
const upCost=i=>{const n=C.cur[i]+1;return(n<=6?1:n<=8?2:n<=10?3:4)*(C.age>=30?2:1)};
function up(i){if(C.cur[i]>=11)return;const c=upCost(i);if(C.dp<c)return;C.dp-=c;C.cur[i]++;if(C.cur[i]>C.pot[i])C.pot[i]=C.cur[i];save();render()}
function runCamp(){if(C.campSi===C.si)return;const ty=pick(C.pos==='E'?['three','drive','pass']:['post','putback','block']),sp=KMS[ty],q=sp.tr.reduce((a,i)=>a+C.cur[i],0)/sp.tr.length/11;
 mgOpen({k:sp.k,q,title:t('km_'+ty),desc:t('km_'+ty+'D'),kicker:t('campT'),lab:sp.lab,shots:sp.k==='meter'?3:1},res=>{C.campSi=C.si;C.campOk=res.ok;if(res.ok)C.dp++;save();render()})}

/* ---------- minigames ---------- */
const MG={tm:[],raf:0,tap:null};
const later=(f,ms)=>{const id=setTimeout(f,ms);MG.tm.push(id);return id};
function mgClear(){MG.tm.forEach(clearTimeout);MG.tm=[];cancelAnimationFrame(MG.raf);MG.raf=0;MG.tap=null}
function mgOpen(spec,cb){spec=Object.assign({},spec,{q:clamp(spec.q,0,1)});
 if(P.mg==='off'){const p=clamp(.3+.6*spec.q,.12,.92),ok=R()<p;cb({ok,score:ok?.62+R()*.38:R()*.55});return}
 if(P.mg==='simple')spec.k='meter',spec.shots=1;
 MG.spec=spec;MG.cb=cb;MG.res=null;$mg.hidden=false;document.body.classList.add('mgon');
 const ins={meter:'mgMeter',react:'mgReact',pass:'mgPass',mash:'mgMash'}[spec.k];
 $mg.innerHTML=`<div class="mgp"><div class="mgk">${esc(spec.kicker||t('kmT'))}</div><h2>${esc(spec.title)}</h2>${spec.desc?`<p class="mute">${esc(spec.desc)}</p>`:''}<p class="mgi">${t(ins)}</p><button class="btn pri big" id="mgGo" onclick="mgRun()">${t('mgStart')}</button></div>`}
function mgRun(){({meter:mgMeter,react:mgReact,pass:mgPass,mash:mgMash})[MG.spec.k]()}
function mgEnd(res){mgClear();MG.res=res;$mg.innerHTML=`<div class="mgp"><div class="mgres ${res.ok?'ok':'ko'}">${res.ok?t('mgOk'):t('mgFail')}</div>${MG.spec.showScore?`<div class="mgsc">${Math.round(res.score*100)}<small>/100</small></div>`:''}<button class="btn pri big" id="mgDone" onclick="mgClose()">${t('cont')}</button></div>`}
function mgClose(){$mg.hidden=true;$mg.innerHTML='';document.body.classList.remove('mgon');const cb=MG.cb;MG.cb=null;if(cb)cb(MG.res)}
const fb=(txt,ok)=>{const e=document.getElementById('fb');if(e){e.textContent=txt;e.className='mgfb '+(ok?'ok':'ko')}};
function mgMeter(){const s=MG.spec,q=s.q,n=s.shots||1,w=.07+.2*q,spd=.85+(1-q)*.75;let i=0,hits=0,c=.5,t0=0,x=0,lk=false;
 const loop=()=>{const e=(performance.now()-t0)/1000*spd,ph=e%2;x=ph<1?ph:2-ph;const el=document.getElementById('mk');if(el)el.style.left=(x*100)+'%';MG.raf=requestAnimationFrame(loop)};
 const setup=()=>{c=.15+R()*.7;lk=false;$mg.innerHTML=`<div class="mgp"><div class="mgk">${n>1?t('shotN',{a:i+1,b:n}):esc(s.title)}</div><p class="mgi">${t('mgMeter')}</p><div class="meter"><div class="mz" style="left:${(c-w/2)*100}%;width:${w*100}%"></div><div class="mzp" style="left:${(c-w/6)*100}%;width:${w/3*100}%"></div><div class="mk" id="mk"></div></div><div class="mgfb" id="fb">&nbsp;</div><button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap()">${t(s.lab||'mgShoot')}</button></div>`;t0=performance.now();loop()};
 MG.tap=()=>{if(lk)return;lk=true;cancelAnimationFrame(MG.raf);const d=Math.abs(x-c),hit=d<=w/2,per=d<=w/6;if(hit)hits++;fb(per?t('mgPerfect'):hit?t('mgHit'):t('mgMiss'),hit);i++;
  later(()=>{if(i<n)setup();else mgEnd({ok:n===1?hits===1:hits/n>=.6,score:hits/n})},650)};
 setup()}
const ARW=['←','↑','→','↓'];
function mgReact(){const s=MG.spec,n=4,win=Math.round(700+900*s.q);let i=0,ok=0,want=0,lk=false,to=0;
 const res=hit=>{if(lk)return;lk=true;clearTimeout(to);if(hit)ok++;fb(hit?t('mgHit'):t('mgMiss'),hit);i++;later(()=>i<n?step():mgEnd({ok:ok>=3,score:ok/n}),380)};
 const step=()=>{want=ri(0,3);lk=false;$mg.innerHTML=`<div class="mgp"><div class="mgk">${i+1}/${n}</div><p class="mgi">${t('mgReact')}</p><div class="arw" id="arw" data-w="${want}">${ARW[want]}</div><div class="tbar"><i id="tb" style="transition-duration:${win}ms"></i></div><div class="mgfb" id="fb">&nbsp;</div><div class="pad">${ARW.map((a,j)=>`<button class="btn padb" id="pd${j}" onpointerdown="MG.tap&&MG.tap(${j})">${a}</button>`).join('')}</div></div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=document.getElementById('tb');if(b)b.style.width='0%'}));to=later(()=>res(false),win)};
 MG.tap=j=>res(j===want);step()}
function mgPass(){const s=MG.spec,n=3,win=Math.round(650+700*s.q),lb=t('passL');let i=0,ok=0,lit=-1,lk=false,to=0,rnd=0;
 const res=hit=>{if(lk)return;lk=true;clearTimeout(to);if(hit)ok++;fb(hit?t('mgHit'):t('mgMiss'),hit);i++;later(()=>i<n?step():mgEnd({ok:ok>=2,score:ok/n}),450)};
 const step=()=>{lit=-1;lk=false;const my=++rnd;$mg.innerHTML=`<div class="mgp"><div class="mgk">${i+1}/${n}</div><p class="mgi">${t('mgPass')}</p><div class="court">${lb.map((x,j)=>`<button class="mate m${j}" id="pm${j}" onpointerdown="MG.tap&&MG.tap(${j})">${esc(x)}</button>`).join('')}<div class="me">●</div></div><div class="mgfb" id="fb">&nbsp;</div></div>`;
  later(()=>{if(my!==rnd||lk)return;lit=ri(0,3);const e=document.getElementById('pm'+lit);if(e)e.classList.add('lit');to=later(()=>res(false),win)},500+R()*1000)};
 MG.tap=j=>res(lit>=0&&j===lit);step()}
function mgMash(){const s=MG.spec,dur=3000,target=Math.round(20-8*s.q);let c=0,on=true;
 $mg.innerHTML=`<div class="mgp"><div class="mgk">${esc(s.title)}</div><p class="mgi">${t('mgMash')}</p><div class="mash"><b id="mc">0</b><small>/ ${target}</small></div><div class="tbar"><i id="tb" style="transition-duration:${dur}ms"></i></div><button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap()">${t('mgTap')}</button></div>`;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=document.getElementById('tb');if(b)b.style.width='0%'}));
 MG.tap=()=>{if(!on)return;c++;const e=document.getElementById('mc');if(e)e.textContent=c};
 later(()=>{on=false;mgEnd({ok:c>=target,score:clamp(c/(target*1.15),0,1)})},dur)}

/* ---------- components ---------- */
function ring(o,p){const r=26,L=2*Math.PI*r,a=o/99,b=p/99,ang=b*2*Math.PI-Math.PI/2;
 return`<div class="ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="rb"/><circle cx="32" cy="32" r="${r}" class="rf" stroke-dasharray="${a*L} ${L}" transform="rotate(-90 32 32)"/><line x1="${32+20*Math.cos(ang)}" y1="${32+20*Math.sin(ang)}" x2="${32+31*Math.cos(ang)}" y2="${32+31*Math.sin(ang)}" class="rt"/></svg><b>${o}</b><small>OVR</small></div>`}
function card(opt={}){const r=C.cur,p=C.pot,upOn=opt.up&&C.dp>0;
 return`<section class="pc"><div class="pch"><div class="pcid"><div class="pcn">${esc(C.name)}</div><div class="mute small">${t('posSh')[C.pos]} · ${t('ageN',{n:C.age})} · ${C.height} ${t('cm')}</div><div class="arch">${esc(arch())}</div></div>${ring(oC(),oP())}</div>
 <div class="pcm"><span>${t('ceilingN',{n:oP()})}</span>${C.lvl==='nba'?`<span class="tier t${C.tier}">${t('tiers')[C.tier]}</span>`:''}</div>
 <div class="bars">${r.map((v,i)=>{const c=upCost(i);return`<div class="br"><span>${trn(i)}</span><i><u style="width:${v/11*100}%"></u><s style="left:${p[i]/11*100}%"></s></i><b class="g ${gcls(v)}">${GR[v]}</b>${upOn?(v<11?`<button class="up" ${C.dp<c?'disabled':''} onclick="up(${i})" aria-label="+">+${c}</button>`:'<span class="up ph"></span>'):''}</div>`}).join('')}</div>
 <div class="legend">${t('barLegend')}</div></section>`}
const tiles=s=>`<div class="tiles">${[['st_pts',f1(s.ppg)],['st_reb',f1(s.rpg)],['st_ast',f1(s.apg)],['st_stl',f1(s.spg)],['st_blk',f1(s.bpg)],['st_fg',pct(s.fg)]].map(x=>`<div class="tile"><b>${x[1]}</b><small>${t(x[0])}</small></div>`).join('')}</div>`;
const awl=a=>t('aw')[a]||a;
const awards=a=>a&&a.length?`<div class="chips">${a.map(x=>`<span class="chip gold">🏆 ${esc(awl(x))}</span>`).join('')}</div>`:'';
const hdr=(title,back=true)=>`<div class="top">${back?`<button class="back" onclick="go('home')">‹ ${t('menu')}</button>`:''}<h2>${title}</h2></div>`;
const newsBox=()=>C.news?`<div class="note">${esc(t(C.news.k,C.news.v))}</div>`:'';
function histTable(){if(!C.hist.length)return'';return`<div class="sec"><h3>${t('careerT')}</h3><div class="tw"><table><tr><th>${t('h_season')}</th><th>${t('h_team')}</th><th>${t('h_age')}</th><th>OVR</th><th>${t('h_pts')}</th><th>${t('h_reb')}</th><th>${t('h_ast')}</th><th>${t('h_wl')}</th><th>${t('h_aw')}</th></tr>${C.hist.map(h=>`<tr><td>${h.label}</td><td>${esc(h.t)}${h.k==='col'?' <span class="mute">NCAA</span>':''}</td><td>${h.age}</td><td>${h.ovr}</td><td>${f1(h.ppg)}</td><td>${f1(h.rpg)}</td><td>${f1(h.apg)}</td><td>${h.w}-${h.l}</td><td>${h.aw.length?h.aw.length+' 🏆':''}</td></tr>`).join('')}</table></div></div>`}
function trophyCase(){const k=Object.keys(C.aw);if(!k.length)return'';return`<div class="sec"><h3>${t('trophyT')}</h3><div class="chips">${k.map(x=>`<span class="chip gold">${C.aw[x]>1?C.aw[x]+'× ':''}${esc(awl(x))}</span>`).join('')}</div></div>`}
const actions=h=>`<div class="actions">${h}</div>`;
const seg=(g,n)=>{const k=Math.ceil(n/BLK);return`<div class="seg">${Array.from({length:k},(_,j)=>{const a=j*BLK,b=Math.min(a+BLK,n),f=clamp((g-a)/(b-a),0,1);return`<i><u style="width:${f*100}%"></u></i>`}).join('')}</div>`};

/* ---------- screens ---------- */
const BALL=`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" class="bf"/><g fill="none" class="bl" stroke-width="3"><path d="M2 32h60M32 2v60"/><path d="M11 11c9 9 9 33 0 42M53 11c-9 9-9 33 0 42"/></g></svg>`;
function scHome(){const albo=store.get(ALBO)||[],live=C&&C.phase!=='retired';
 const seg2=(k,opts)=>`<div class="segc">${opts.map(o=>`<button class="${P[k]===o[0]?'on':''}" onclick="setPref('${k}','${o[0]}')">${o[1]}</button>`).join('')}</div>`;
 return`<header class="hero">${BALL}<h1>Leggenda</h1><p>${t('tagline')}</p></header>
 ${live?`<section class="card resume"><div class="kick">${t('inProgress')}</div><div class="rn">${esc(C.name)}</div><div class="mute small">${t('posSh')[C.pos]} · ${t('ageN',{n:C.age})}${C.cur?' · OVR '+oC():''}${C.lvl==='nba'&&C.nba?' · '+esc(T[C.nba.t].name):C.col?' · '+esc(C.col):''}</div><button class="btn pri full" onclick="go(C.phase)">${t('resume')}</button></section>`:''}
 <div class="stack"><button class="btn ${live?'':'pri'} full" onclick="newCareer()">${t('newCareer')}</button><button class="btn full ghost" onclick="go('albo')">${t('records',{n:albo.length})}</button></div>
 <section class="card"><h3>${t('settings')}</h3><div class="field"><label>${t('lang')}</label>${seg2('lang',[['en','English'],['it','Italiano']])}</div>
 <div class="field"><label>${t('mgMode')}</label>${seg2('mg',[['adv',t('mgAdv')],['simple',t('mgSimple')],['off',t('mgOff')]])}<div class="mute small">${t(P.mg==='adv'?'mgAdvD':P.mg==='simple'?'mgSimpleD':'mgOffD')}</div></div></section>
 <p class="foot">${t('foot')}</p>`}
function opt(k,v,title,desc){const on=ui.setup[k]===v;return`<button class="opt ${on?'on':''}" onclick="setS('${k}','${v}')" aria-pressed="${on}"><b>${title}</b><small>${desc}</small></button>`}
function scSetup(){const s=ui.setup;return`${hdr(t('setupT'))}
 <section class="card"><div class="field"><label for="nm">${t('name')}</label><input id="nm" class="inp" maxlength="28" placeholder="${esc(t('namePh'))}" value="${esc(s.name)}" oninput="ui.setup.name=this.value" autocomplete="off"></div></section>
 <section class="card"><h3>${t('role')}</h3><div class="opts">${opt('pos','E',t('posE'),t('posED'))}${opt('pos','L',t('posL'),t('posLD'))}</div></section>
 <section class="card"><h3>${t('startAt')}</h3><div class="opts">${opt('start','col',t('startCol'),t('startColD'))}${opt('start','nba',t('startNba'),t('startNbaD'))}</div></section>
 <section class="card"><h3>${t('pool')}</h3><div class="opts">${opt('pool','H',t('poolH'),t('poolHD'))}${opt('pool','C',t('poolC'),t('poolCD'))}</div>
 <label class="tog"><input type="checkbox" ${s.hide?'checked':''} onchange="ui.setup.hide=this.checked"><span><b>${t('hide')}</b><small>${t('hideD')}</small></span></label></section>
 <p class="mute small pad1">${t('rules')}</p>
 ${actions(`<button class="btn pri full" id="toWheels" onclick="startBuild()">${t('toWheels')}</button>`)}`}
function scBuild(){const sp=C.spin,n=C.slots.filter(Boolean).length,busy=ui.busy;
 return`${hdr(t('buildT')+` <span class="mute">${n}/10</span>`)}
 <section class="reels"><div class="reel"><small>${t('wheel1')} · ${t('franchise')}</small><div id="reelT" class="rv" style="--rc:${sp?T[sp.t].c1:'transparent'}">${sp?esc(T[sp.t].name):'—'}</div></div>
 <div class="reel"><small>${t('wheel2')} · ${t('player')}</small><div id="reelP" class="rv p">${sp?esc(sp.n):'—'}</div></div></section>
 ${sp?`<div class="row2"><span class="kick">${t('pickTrait')}</span><span class="rsp"><button class="btn sm" ${C.resp.team?'':'disabled'} onclick="spin('team')">${t('respinT',{n:C.resp.team})}</button><button class="btn sm" ${C.resp.player?'':'disabled'} onclick="spin('player')">${t('respinP',{n:C.resp.player})}</button></span></div>`:''}
 <section class="card tl">${C.slots.map((s,i)=>s?`<div class="trow done"><span>${trn(i)}</span><small>${esc(s.n)}</small><b class="g ${gcls(s.v)}">${GR[s.v]}</b></div>`:
  sp?`<button class="trow pickable" onclick="lock(${i})"><span>${trn(i)}</span><small></small><b class="g ${C.hide?'gh':gcls(sp.r[i])}">${C.hide?'?':GR[sp.r[i]]}</b></button>`:
  `<div class="trow empty"><span>${trn(i)}</span><small></small><b class="g gh">·</b></div>`).join('')}</section>
 <p class="mute small pad1">${t('scale')}</p>
 ${sp?'':actions(`<button class="btn pri full" id="spinBtn" ${busy?'disabled':''} onclick="spin()">${busy?t('spinning'):t('spin')}</button>`)}`}
function scBuilt(){return`${hdr(t('builtT'))}${card()}
 <section class="card"><h3>${t('fromWho')}</h3><div class="src">${C.slots.map((s,i)=>`<div><span>${trn(i)}</span><small>${esc(s.n)} · ${esc(T[s.t].name)}</small><b class="g ${gcls(s.v)}">${GR[s.v]}</b></div>`).join('')}</div></section>
 <p class="mute small pad1">${t(C.start==='col'?'builtNoteCol':'builtNoteNba')}</p>
 ${actions(C.start==='col'?`<button class="btn pri full" onclick="toRecruit(false)">${t('toRecruit')}</button>`:`<button class="btn pri full" onclick="toCombine()">${t('toCombine')}</button>`)}`}
function scRecruit(){const y=C.transfer?C.cyear+1:1;return`${hdr(t(C.transfer?'portalT':'offersT'))}<p class="mute pad1">${t(C.transfer?'portalD':'offersD')}</p>
 <div class="stack">${C.offers.map(n=>{const c=COL[n],m=colMin(c.p,oC(),y);return`<button class="offer" style="--oc:${c.c}" onclick="chooseCollege('${esc(n).replace(/'/g,"\\'")}')"><span class="sw"></span><span class="oi"><b>${esc(n)}</b><small>${esc(c.cf)} · ${stars(c.p)}</small></span><span class="or"><b>${t(roleK(m))}</b><small>${t('mins',{n:m})}</small></span></button>`}).join('')}</div>`}
function devBox(){return C.dp>0?`<section class="card devb"><div class="row2"><h3>${t('devT')}</h3><span class="pill">${t('dpHave',{n:C.dp})}</span></div><p class="mute small">${t('devD')}</p></section>`:''}
function campBox(){const done=C.campSi===C.si;return`<section class="card"><div class="row2"><h3>${t('campT')}</h3>${done?`<span class="pill ${C.campOk?'ok':'ko'}">${C.campOk?t('campWon'):t('campLost')}</span>`:''}</div>${done?'':`<p class="mute small">${t('campD')}</p><button class="btn full" id="campBtn" onclick="runCamp()">${t('campBtn')}</button>`}</section>`}
function scReady(){const isC=C.lvl==='col';let head;
 if(isC){const c=COL[C.col];head=`<header class="head" style="--tc:${c.c}"><small>${t('preseason',{s:sLabel(C.si)})}</small><h2>${esc(c.n)}</h2><div class="mute">${esc(c.cf)} · ${stars(c.p)} · ${t('years')[C.cyear-1]}</div></header>`}
 else{const tm=T[C.nba.t];head=`<header class="head" style="--tc:${tm.c1};--tc2:${tm.c2}"><small>${t('preseason',{s:sLabel(C.si)})}</small><h2>${esc(tm.name)}</h2><div class="mute">${ctr(C.nba.c)}</div></header>`}
 const canRet=!isC&&(C.age>=29||C.hist.filter(h=>h.k==='nba').length>=8);
 return`<div class="top"><button class="back" onclick="go('home')">‹ ${t('menu')}</button></div>${head}${newsBox()}
 ${isC&&C.proj?`<div class="kv"><span>${t('draftProj')}</span><b>${projL(C.proj)}</b></div>`:''}
 ${devBox()}${card({up:true})}${campBox()}
 ${actions(`<button class="btn pri full" id="startSeason" onclick="startSeason()">${t('startSeason')}</button>${!isC&&C.tradeSi!==C.si?`<button class="btn sm" onclick="askTrade()">${t('trade')}</button>`:''}${canRet?`<button class="btn sm ghost" onclick="askRetire()">${t('retire')}</button>`:''}`)}`}
function evCard(ev){const S=C.S,a=trn(4),b=trn(5);let x,c0,c1;
 if(ev.e==='inj'){x=t('ev_injX');c0=t('ev_inj0',{n:ev.n});c1=t('ev_inj1',{a,b,m:ev.m})}
 else if(ev.e==='sac'){x=t('ev_sacX');c0=t('ev_sac0',{n:ev.n});c1=t('ev_sac1')}
 else if(ev.e==='hot'){x=t('ev_hotX');c0=t('ev_hot0',{n:ev.n});c1=t('ev_hot1')}
 else if(ev.e==='trade'){x=S.k==='col'?t('ev_tradeXc'):t('ev_tradeX',{p:ev.p,t:ev.tn});c0=t('ev_trade0',{n:ev.n});c1=t('ev_trade1')}
 else{x=t('ev_deadX');c0=t('ev_dead0');c1=t('ev_dead1')}
 return`<section class="card alert"><div class="kick">${t('evT')}</div><h3>${t('ev_'+ev.e)}</h3><p>${esc(x)}</p><div class="choices"><button class="choice" id="ev0" onclick="evChoose(0)">${esc(c0)}</button><button class="choice" id="ev1" onclick="evChoose(1)">${esc(c1)}</button></div></section>`}
function kmCard(k){const sit=t('kmSit',{x:k.x,o:oppName(k.o),s:k.s});return`<section class="card alert km"><div class="kick">${t('kmT')}</div><h3>${t('km_'+k.ty)}</h3><p>${esc(sit)}</p><p class="mute small">${t('km_'+k.ty+'D')}</p><button class="btn pri full" id="kmBtn" onclick="kmPlay()">${t('kmBtn')}</button></section>`}
function blockTable(S){const rows=S.log.slice(S.bs,S.g);if(!rows.length)return'';const L=rows.map(r=>r.ln).filter(Boolean),w=rows.filter(r=>r.win).length,av=k=>L.length?f1(L.reduce((a,x)=>a+x[k],0)/L.length):'–';const WL=t('wl');
 return`<section class="card"><div class="row2"><h3>${t('blockT',{a:S.bs+1,b:S.g})}</h3><span class="pill">${t('blockRec',{w,l:rows.length-w})}</span></div><div class="tw"><table class="bt"><tr><th>#</th><th>${t('h_opp')}</th><th></th><th>${t('h_score')}</th><th>${t('h_pts')}</th><th>${t('h_reb')}</th><th>${t('h_ast')}</th></tr>
 ${rows.map((r,j)=>`<tr><td class="mute">${S.bs+j+1}</td><td class="ell">${esc(oppName(r.o))}${r.km?' <span class="star">★</span>':''}</td><td><span class="res ${r.win?'w':'l'}">${WL[r.win?0:1]}</span></td><td class="mute">${r.us}-${r.th}</td>${r.ln?`<td><b>${r.ln.pts}</b></td><td>${r.ln.reb}</td><td>${r.ln.ast}</td>`:`<td colspan="3" class="mute">${t('out')}</td>`}</tr>`).join('')}
 <tr class="avg"><td></td><td>${t('avg')}</td><td></td><td></td><td><b>${av('pts')}</b></td><td>${av('reb')}</td><td>${av('ast')}</td></tr></table></div></section>`}
function goalsBox(S){const L=S.L,g=L.length||1,v={ppg:L.reduce((a,x)=>a+x.pts,0)/g,rpg:L.reduce((a,x)=>a+x.reb,0)/g,apg:L.reduce((a,x)=>a+x.ast,0)/g,w:S.w};
 return`<section class="card"><h3>${t('goalsT')}</h3><p class="mute small">${t('goalsD')}</p><div class="goals">${S.goals.map(x=>{const cur=v[x[0]],ok=cur>=x[1]&&S.g>0;return`<div class="goal ${ok?'ok':''}"><span>${t('g_'+x[0],{n:x[1]})}</span><b>${x[0]==='w'?cur:L.length?f1(cur):'–'}</b></div>`}).join('')}</div></section>`}
function modsBox(S){const chips=[];if(S.inj>0)chips.push(`<span class="chip bad">🩹 ${t('injuredN',{n:S.inj})}</span>`);
 S.mods.forEach(m=>{const tr=Object.keys(m.tr).map(i=>`${trn(+i)} ${m.tr[i]>0?'+':''}${m.tr[i]}`).join(', '),tm=m.tm?t('teamPct',{s:(m.tm>0?'+':'')+Math.round(m.tm*100)}):'';
  chips.push(`<span class="chip ${((m.tm||0)+Object.values(m.tr).reduce((a,b)=>a+b,0))>=0?'good':'bad'}"><b>${t('mod_'+m.k)}</b> ${esc([tr,tm].filter(Boolean).join(' · '))} · <i>${m.left>900?t('restSeason'):t('leftN',{n:m.left})}</i></span>`)});
 return chips.length?`<section class="card"><h3>${t('activeT')}</h3><div class="chips">${chips.join('')}</div></section>`:''}
function pathRows(rounds,lv){const nm=t(lv==='col'?'rNcaa':'rNba');return`<div class="path">${rounds.map(r=>`<div class="pr ${r.win===true?'w':r.win===false?'l':''}"><span>${nm[r.ri]}<small> · ${esc(oppName(r.o))}</small></span><b>${r.win==null?'…':r.need===1?(r.win?'✓':'✗'):`${r.a}-${r.b}`}</b></div>`).join('')}</div>`}
function scSeason(){const S=C.S;if(!S){go(C.phase==='season'?'ready':C.phase);return''}const isC=S.k==='col',tm=isC?{name:S.team,c1:COL[S.team].c,c2:'#fff'}:T[S.team],Pp=S.post;
 let body='',act='';
 const head=`<header class="head" style="--tc:${tm.c1};--tc2:${tm.c2}"><small>${sLabel(C.si)} · ${esc(tm.name)}</small><div class="big">${S.w}-${S.l}</div>${seg(S.g,S.n)}<div class="mute small">${S.g}/${S.n}</div></header>`;
 if(S.stage==='reg'){
  body=(S.pend?(S.pend.t==='ev'?evCard(S.pend):kmCard(S.pend)):'')+blockTable(S)+modsBox(S)+goalsBox(S);
  if(!S.pend){if(S.g<S.be)act=`<button class="btn pri full" id="playBtn" onclick="runBlock()">${t('contGames',{a:S.g+1,b:S.be})}</button>`;
   else if(S.g<S.n)act=`<button class="btn pri full" id="playBtn" onclick="startBlock()">${t('playNext',{a:S.g+1,b:Math.min(S.g+BLK,S.n)})}</button>`;
   else act=`<button class="btn pri full" id="playBtn" onclick="startPost()">${t('toPost')}</button>`}}
 else{const lv=isC?'col':'nba',r=Pp.rounds[Pp.idx];
  const sl=isC?(Pp.seed?t('madnessSeed',{n:Pp.seed}):''):t('seedLine',{ord:ordEn(Pp.seed0),n:Pp.seed0,c:t(Pp.conf==='E'?'east':'west')});
  body=`<section class="card"><div class="kick">${esc(sl)}</div>${Pp.out?`<h3 class="${Pp.champ?'champ':''}">${esc(outTxt(Pp.out))}</h3>`:''}${Pp.rounds.length?pathRows(Pp.rounds,lv):''}</section>`+(S.pend?kmCard(S.pend):'')+modsBox(S);
  if(!S.pend){if(!Pp.out&&r)act=`<button class="btn pri full" id="playBtn" onclick="playRound()">${t('playRound',{r:t(isC?'rNcaa':'rNba')[r.ri],o:oppName(r.o)})}</button>`;
   else act=`<button class="btn pri full" id="playBtn" onclick="finishSeason()">${t('recap')}</button>`}}
 return`<div class="top"><button class="back" onclick="go('home')">‹ ${t('menu')}</button></div>${head}${body}${act?actions(act):''}`}
function scSDone(){const h=C.last,isC=h.k==='col',tm=isC?{name:h.t,c1:COL[h.t].c,c2:'#fff'}:T[h.t];
 const sl=isC?(h.seed?t('madnessSeed',{n:h.seed}):''):t('seedLine',{ord:ordEn(h.seed),n:h.seed,c:t(h.conf==='E'?'east':'west')});
 const d=h.dev,dx=d.after-d.before;let act;
 if(isC){act=`<button class="btn pri full" id="declare" onclick="toCombine()">${t('declare')}</button>${C.cyear<4?`<button class="btn sm" id="stay" onclick="C.cyear++;C.news=null;phase('ready')">${t('stay')}</button><button class="btn sm ghost" onclick="toRecruit(true)">${t('portal')}</button>`:''}`}
 else act=`<button class="btn pri full" id="contBtn" onclick="afterNBA()">${t('cont')}</button>`;
 const tierLine=!isC&&h.tierA!==h.tierB?`<div class="tierchg ${h.tierA>h.tierB?'up':'dn'}">${t(h.tierA>h.tierB?'tierUp':'tierDown',{t:t('tiers')[h.tierA]})}</div>`:'';
 return`<div class="top"><button class="back" onclick="go('home')">‹ ${t('menu')}</button></div>
 <header class="head" style="--tc:${tm.c1};--tc2:${tm.c2}"><small>${h.label} · ${esc(tm.name)}</small><div class="big">${h.w}-${h.l}</div><h2 class="${h.champ?'champ':''}">${esc(outTxt(h.out))}</h2><div class="mute small">${esc(sl)}</div></header>
 ${tierLine}${h.rounds.length?`<section class="card">${pathRows(h.rounds,isC?'col':'nba')}</section>`:''}
 <section class="card"><div class="kick">${t('regSeason',{g:h.gp,m:h.min})}</div>${tiles(h)}<p class="mute small">${t('tpLine',{p:pct(h.tp),h:h.hi})}${h.po?' · '+t('poLine',{p:f1(h.po.ppg),g:h.po.gp}):''}</p>${awards(h.aw)}</section>
 <section class="card"><h3>${t('goalsT')}</h3><div class="goals">${h.goals.map(x=>`<div class="goal ${x[3]?'ok':''}"><span>${x[3]?'✓':'✗'} ${t('g_'+x[0],{n:x[1]})}</span><b>${x[0]==='w'?x[2]:f1(x[2])}</b></div>`).join('')}</div></section>
 <section class="card"><h3>${t('devSum')}</h3><div class="dev">${d.before} → ${d.after} <span class="${dx>=0?'up':'dn'}">${dx>=0?'+':''}${dx}</span></div>${h.dp?`<div class="pill ok">${t('dpEarned',{n:h.dp})}</div>`:''}${isC?`<div class="kv"><span>${t('draftProj')}</span><b>${projL(h.proj)}</b></div>`:''}${!isC&&C.nba.c.y<=0?`<p class="mute small">${t('contractOver')}</p>`:''}</section>
 ${actions(act)}`}
function scCombine(){const cb=C.comb;return`${hdr(t('combT'))}<p class="mute pad1">${t('combD')}</p>${card()}
 <section class="card"><div class="drills">${cb.d.map((d,i)=>`<div class="drill"><span><b>${t(d.id)}</b><small>${d.best==null?'—':Math.round(d.best*100)+'/100'}</small></span>${d.n===0?`<button class="btn sm pri" id="dr${i}" onclick="runDrill(${i})">${t('go')}</button>`:d.n===1?`<button class="btn sm" id="dr${i}" onclick="runDrill(${i})">${t('redo')}</button>`:`<span class="pill">${t('done')}</span>`}</div>`).join('')}</div>
 ${cb.avg!=null?`<div class="kv"><span>${t('combGrade',{g:''}).replace(/:\s*$/,'')}</span><b>${GR[Math.round(cb.avg*11)]}</b></div>`:''}</section>
 ${actions(`<button class="btn pri full" id="toDraft" ${cb.avg==null?'disabled':''} onclick="doDraft()">${t('toDraft')}</button>`)}`}
function scDraft(){const d=C.draft,tm=T[d.t];return`<div class="draftbg"><div class="kick">${t('draftT',{y:d.year})}</div><p class="mute small">${t('interviews',{l:d.iv.map(x=>T[x].name).join(', ')})}</p>
 ${d.k<=60?`<p>${t('pickLine',{k:d.k,t:tm.name})}</p><h1 class="dn">${esc(C.name)}</h1><div class="dteam" style="--tc:${tm.c1}">${esc(tm.name)}</div><div class="pill">${t(d.k<=30?'round1':'round2')} · #${d.k}</div>`:
 `<h1 class="dn">${t('undrafted')}</h1><p>${t('undraftedD',{t:tm.name})}</p>`}
 <div class="kv"><span>${t('rookieDeal')}</span><b>${ctr(C.nba.c)}</b></div></div>${actions(`<button class="btn pri full" id="startNBA" onclick="startNBA()">${t('startNBA')}</button>`)}`}
function scFA(){return`${hdr(t('faT'))}<p class="mute pad1">${t('faD',{a:C.age,o:oC()})}</p><div class="stack">${C.fa.map((f,i)=>{const tm=T[f.t];return`<button class="offer" style="--oc:${tm.c1}" id="fa${i}" onclick="sign(${i})"><span class="sw"></span><span class="oi"><b>${esc(tm.name)}</b><small>${t('off_'+f.k)}</small></span><span class="or"><b>$${f1(f.sal)}M</b><small>${f.y} ${P.lang==='it'?(f.y>1?'anni':'anno'):(f.y>1?'yrs':'yr')}</small></span></button>`}).join('')}</div>`}
function scRetired(){const r=C.ret,p=r.gp||1,li=legIdx(r.legacy);return`<div class="draftbg"><div class="kick">${t('retT')}</div><h1 class="dn">${esc(C.name)}</h1><p class="mute">${esc(r.msg?t(r.msg.k,r.msg.v):'')}</p>
 <div class="pill ${r.hof?'gold':''}">${r.hof?t('hofIn'):t('hofOut')}</div></div>
 <div class="tiles"><div class="tile"><b>${r.seasons}</b><small>${t('t_seasons')}</small></div><div class="tile"><b>${Math.round(r.pts).toLocaleString(P.lang)}</b><small>${t('t_pts')}</small></div><div class="tile"><b>${esc(t('leg')[li])}</b><small>${t('t_legacy')}</small></div>
 <div class="tile"><b>${f1(r.pts/p)}</b><small>${t('t_ppg')}</small></div><div class="tile"><b>${f1(r.reb/p)}</b><small>${t('t_rpg')}</small></div><div class="tile"><b>${f1(r.ast/p)}</b><small>${t('t_apg')}</small></div></div>
 ${trophyCase()}${histTable()}${actions(`<button class="btn pri full" onclick="reallyNew()">${t('newCareer')}</button><button class="btn sm" onclick="go('albo')">${t('alboT')}</button>`)}`}
function scAlbo(){const a=store.get(ALBO)||[];return`${hdr(t('alboT'))}<p class="mute pad1">${t('alboD')}</p>${a.length?`<div class="stack">${a.map((x,i)=>`<div class="albo ${x.hof?'hof':''}"><span class="rk">${i+1}</span><span class="oi"><b>${esc(x.name)}</b><small>${t('posSh')[x.pos]} · ${t('seasonsN',{n:x.seasons})} · ${f1(x.ppg)} ${t('h_pts')}${x.rings?' · '+x.rings+'💍':''}${x.mvp?' · '+x.mvp+' MVP':''}</small></span><span class="or"><b>${esc(t('leg')[legIdx(x.legacy)])}</b><small>${x.legacy}</small></span></div>`).join('')}</div>`:`<p class="mute">${t('alboNone')}</p>`}`}
function dlg(){const d=ui.dlg;return`<div class="ov" onclick="if(event.target===this){ui.dlg=null;render()}"><div class="dlg" role="dialog"><p>${esc(d.t)}</p><div class="row2"><button class="btn" onclick="ui.dlg=null;render()">${t('cancel')}</button><button class="btn pri" id="dlgOk" onclick="const f=window[ui.dlg.ok];ui.dlg=null;f()">${t('confirm')}</button></div></div></div>`}

function theme(){const s=ui.screen;if(!C||['home','setup','albo','build','built'].includes(s))return'base';
 if(s==='combine'||s==='draft')return'draft';if(s==='retired')return C.ret&&C.ret.hof?'hof':'draft';
 if(s==='recruit')return'college';const lv=s==='season'&&C.S?C.S.k:s==='sdone'&&C.last?C.last.k:C.lvl;
 return lv==='col'?'college':TIERS[C.tier||0]}
function render(){if(!C&&!['home','setup','albo'].includes(ui.screen))ui.screen='home';
 const SC={home:scHome,setup:scSetup,build:scBuild,built:scBuilt,recruit:scRecruit,ready:scReady,season:scSeason,sdone:scSDone,combine:scCombine,draft:scDraft,fa:scFA,retired:scRetired,albo:scAlbo};
 const th=theme();document.body.dataset.theme=th;const sc=C&&C.col&&COL[C.col]?COL[C.col].c:'#2f5d50';document.body.style.setProperty('--sc',sc);
 const mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content=getComputedStyle(document.body).getPropertyValue('--bg').trim()||'#f6f1e6';
 $app.innerHTML=(SC[ui.screen]||scHome)()+(ui.dlg?dlg():'')}
render();
if('serviceWorker' in navigator){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
