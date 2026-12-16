/* Hoop Builder — engine and screens */
const $app=document.getElementById('app'),$mg=document.getElementById('mg');
const LS='leggenda_v2',ALBO='leggenda_albo_v1',PK='leggenda_prefs';
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* 3 save slots for each mode: the career key and the GM key point at the active slot (slot 1 keeps the old key, so old saves land there) */
const SLOTK='leggenda_slots',SLOTB={'leggenda_v2':'hb','leggenda_gm_v1':'gm'};
function slotAct(m){try{return(JSON.parse(localStorage.getItem(SLOTK))||{})[m]|0}catch(e){return 0}}
function slotSet(m,i){let o={};try{o=JSON.parse(localStorage.getItem(SLOTK))||{}}catch(e){}o[m]=i;try{localStorage.setItem(SLOTK,JSON.stringify(o))}catch(e){}}
const slotKey=(b,i)=>i?b+'_s'+i:b,slotMap=k=>SLOTB[k]?slotKey(k,slotAct(SLOTB[k])):k;
{const g0=store.get,s0=store.set;store.get=k=>g0(slotMap(k));store.set=(k,v)=>s0(slotMap(k),v);store.raw=g0}
let RNG=Math.random;const R=()=>RNG(),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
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
/* grade table: S 99, A+ 95, A 90, A− 86–87, B+ 83–84, B 80 … down to F 40 */
const GTAB=[[99,'S'],[95,'A+'],[90,'A'],[86,'A−'],[83,'B+'],[80,'B'],[76,'B−'],[73,'C+'],[70,'C'],[66,'C−'],[63,'D+'],[60,'D'],[56,'D−'],[53,'E+'],[50,'E'],[46,'E−'],[43,'F+'],[0,'F']];
const gradeV=v=>{for(const[m,g]of GTAB)if(v>=m-.001)return g;return'F'};
/* attribute levels live on 0..11 (value 35+64*l/11) but may sit between integers, so every grade with its + and − is reachable.
   GR[l] gives the letter for any level, whole or fractional. GSTEP = level of the lowest value of each grade, F..S. */
const lvV=l=>35+64*l/11,vLv=v=>(v-35)*11/64;
const GASC=GTAB.slice().reverse(),GSTEP=GASC.map(([v])=>v?+vLv(v).toFixed(4):0);
const GR=new Proxy([],{get:(t,k)=>{if(typeof k==='string'&&k!==''&&!isNaN(+k)){const l=Math.min(11,Math.max(0,+k));return l>=10.999?'S':gradeV(Math.round(lvV(l)))}return k==='length'?12:t[k]}});
const gIdx=l=>GASC.findIndex(([,g])=>g===GR[l]);
/* the next grade up from level l (null at S) */
const nextLv=l=>{const i=gIdx(l);return i<0||i>=GASC.length-1?null:(i+1===GASC.length-1?11:GSTEP[i+1])};
const gcl=g=>g==='S'?'gs':'g'+({A:'a',B:'b',C:'c',D:'d',E:'e',F:'f'})[g[0]];
const gcls=v=>gcl(GR[clamp(v,0,11)]);
/* attribute categories: s skills, p physical, m mental */
const CAT={E:['s','s','s','s','s','p','p','p','m','m'],L:['s','s','s','s','s','p','p','p','m','m']},CATS=['s','p','m'],CATC={s:'#14a394',p:'#e2496b',m:'#6a5fe8'};
const catOf=i=>CAT[C.pos][i];
const byCat=idx=>CATS.map(c=>[c,idx.filter(i=>catOf(i)===c)]).filter(x=>x[1].length);
const catH=c=>`<div class="cath" style="--cc:${CATC[c]}">${t('catN')[c]}</div>`;
const isSpec=i=>!!(C.spec&&C.spec.includes(i));
const specM=i=>isSpec(i)?`<em class="spm" title="${esc(t('specT'))}">✦</em>`:'';
const WT={E:[1,1,1,1,1,1,1,1,1,1],L:[1,1,1,1,1,1,1,1,1,1]};
const SCO={E:[0,1,3],L:[1,7,0]};
/* position fit: guards get more out of shooting/handles/passing, bigs out of size/finishing/bounce (in OVR points, ± around the plain OVR) */
const WFIT={E:[1.4,1.1,1.2,1.2,1,1,.8,.6,1,.9],L:[.7,1.4,.7,.5,.8,.8,1.2,1.5,1,.8]};
function fitO(pos,r){let w=0,s=0,m=0;WFIT[pos].forEach((x,i)=>{w+=x;s+=x*(r[i]||0);m+=(r[i]||0)});return(s/w-m/10)*64/11-({E:.15,L:2})[pos]}
const defR=(pos,r)=>pos==='E'?.6*r[4]+.2*r[5]+.2*r[8]:.45*r[7]+.3*r[6]+.25*r[4];
const durF=()=>((C&&C.dur!=null?C.dur:80)-80)/100;
/* extra edge from the non-OVR side of the ratings: IQ and passing lift the team, durability keeps the legs late in the season */
function attrEdge(r,min){const S=C.S,late=S&&S.g>S.n*.6?durF()*.03:0;return((r[8]-5.5)*.002+(r[2]-5.5)*.0015)*(min/36)+late}
const dec=s=>[...s].map(c=>parseInt(c,12));
const cvp=(a,pos)=>a.map(q=>({n:q.n,r:cvAttr(pos,q.r,q.n)}));
const T={};TEAMS.forEach(x=>{const p=s=>s?s.split('|').map(y=>{const[n,r]=y.split(':');return{n,r:dec(r)}}):[];T[x[0]]={id:x[0],name:x[1],conf:x[2],c1:x[3],c2:x[4],H:{E:cvp(p(x[5]),'E'),L:cvp(p(x[6]),'L')},C:{E:cvp(p(x[7]),'E'),L:cvp(p(x[8]),'L')}}});
const TIDS=Object.keys(T);
const COL={};COLLEGES.forEach(c=>COL[c[0]]={n:c[0],cf:c[1],p:c[2],c:c[3]});
const BLK=9;
const TIERS=['starter','star','superstar','face','hof'];
const sLabel=si=>`${2026+si}-${String(27+si).slice(-2)}`;
const stars=n=>'★'.repeat(n)+'<span class="dim">'+'★'.repeat(5-n)+'</span>';

function ovr(pos,r){let w=0,s=0;WT[pos].forEach((x,i)=>{w+=x;s+=x*(r[i]||0)});return Math.min(99,Math.round(35+64*(s/w)/11))}
const oC=()=>ovr(C.pos,C.cur),oP=()=>ovr(C.pos,C.pot);
const trn=i=>LX().tr[C.pos][i];
function arch(){const idx=C.pot.map((v,i)=>[v,WT[C.pos][i],i]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);const X=LX().arch[C.pos];
 return X.order==='an'?X.a[idx[1][2]]+' '+X.n[idx[0][2]]:X.n[idx[0][2]]+' '+X.a[idx[1][2]]}

let C=store.get(LS);if(C&&C.look)C.look=normLook(C.look);
/* tiers gained 'Face of the League' at index 3: Hall of Fame moved from 3 to 4 */
function migTier(c){if(!c||c.tierV===2)return;if(c.tier===3)c.tier=4;(c.hist||[]).concat(c.last?[c.last]:[]).forEach(h=>{if(h.tierA===3)h.tierA=4;if(h.tierB===3)h.tierB=4});c.tierV=2}migTier(C);
/* saves from before the unified attribute set: convert every rating array once */
function migAttr(c){if(!c||c.av===2)return;const pos=c.pos||'E',im=IMAP[pos],cv=(arr,nm,ps)=>Array.isArray(arr)&&arr.length>=10?cvAttr(ps||pos,arr,nm):arr;
 try{if(c.cur)c.cur=cv(c.cur,c.name);if(c.pot)c.pot=cv(c.pot,c.name);if(c.cur&&c.pot)c.pot=c.pot.map((v,i)=>Math.max(v,c.cur[i]));
  if(c.spin&&c.spin.r)c.spin.r=cv(c.spin.r,c.spin.n);
  if(c.slots){if(c.slots.every(Boolean)){const v=cv(c.slots.map(x=>x.v),c.name),src=Array(10).fill(null);c.slots.forEach((x,i)=>{if(!src[im[i]])src[im[i]]=x});c.slots=v.map((x,i)=>Object.assign({},src[i]||c.slots[i],{v:x}))}
   else if(c.phase==='build'){c.slots=Array(10).fill(null);c.spin=null}}
  if(c.spec)c.spec=[...new Set(c.spec.map(i=>im[i]))];
  if(c.S&&c.S.mods)c.S.mods.forEach(m=>{if(!m.tr)return;const o={};for(const i in m.tr){const n=im[i];o[n]=(o[n]||0)+m.tr[i]}m.tr=o});
  [c.rost,c.cr].forEach(R_=>{if(!R_)return;Object.keys(R_).forEach(x=>['E','L'].forEach(ps=>(R_[x][ps]||[]).forEach(q=>{q.r=cv(q.r,q.n,ps);if(q.mr)q.mr=cv(q.mr,q.n,ps)})))})}catch(e){}
 c.av=2}
migAttr(C);if(C)store.set(LS,C);
const ui={screen:'home',busy:false,dlg:null,setup:{name:'',pos:'E',role:'SG',start:'col',pool:'H',hide:false}};
function save(){store.set(LS,C)}
function go(s){ui.screen=s;render();window.scrollTo(0,0)}
function phase(p){C.phase=p;save();go(p)}

/* ---------- stats model ---------- */
/* five positions: each belongs to the guard/wing (E) or big (L) group used by the career engine, with a fixed height
   and its own stat profile (multipliers on the group's base line; shooting percentages shifted) */
const ROLES={PG:{g:'E',h:188,m:{pts:.95,reb:.72,ast:1.38,stl:1.18,blk:.55},fg:-.012,tp:.012},
 SG:{g:'E',h:195,m:{pts:1.08,reb:.88,ast:.82,stl:1.05,blk:.75},fg:-.004,tp:.012},
 SF:{g:'E',h:201,m:{pts:1.0,reb:1.28,ast:.88,stl:1.0,blk:1.35},fg:.008,tp:0},
 PF:{g:'L',h:208,m:{pts:1.05,reb:.9,ast:1.12,stl:1.12,blk:.82},fg:-.012,tp:.02},
 C:{g:'L',h:216,m:{pts:.95,reb:1.12,ast:.85,stl:.85,blk:1.22},fg:.022,tp:-.03}};
const ROLE_K=['PG','SG','SF','PF','C'];
const myRole=()=>C&&ROLES[C.role]?C.role:(C&&C.pos==='L'?'C':'SG');
const roleName=k=>P.lang==='it'?{PG:'Playmaker',SG:'Guardia',SF:'Ala piccola',PF:'Ala grande',C:'Centro'}[k]:{PG:'Point guard',SG:'Shooting guard',SF:'Small forward',PF:'Power forward',C:'Center'}[k];
const roleTag=k=>`${k} · ${roleName(k)}`;
/* stat volume: scales points, rebounds, assists, steals and blocks (shooting percentages and overall untouched) */
const SDN=.8;
function rates(pos,r){const R_=ROLES[pos],o=rates0(R_?R_.g:pos,r);for(const k of['pts','reb','ast','stl','blk'])o[k]*=SDN*(R_?R_.m[k]:1);if(R_){o.fg+=R_.fg;o.tp=Math.max(.15,o.tp+R_.tp)}return o}
function rates0(pos,r){const n=i=>(r[i]||0)/11;
 if(pos==='E'){const sc=.3*n(0)+.2*n(1)+.12*n(3)+.08*n(5)+.1*n(9)+.1*n(6)+.05*n(8)+.05*n(7);
  return{pts:6+26*sc,ast:1+9*(.45*n(2)+.25*n(3)+.2*n(8)+.1*n(5)),reb:2.5+4*(.35*n(7)+.3*n(6)+.2*n(8)+.15*n(5)),stl:.4+1.8*(.5*n(4)+.2*n(5)+.2*n(8)+.1*n(6)),blk:.1+.7*n(7)*n(6),fg:.40+.10*(.35*n(1)+.25*n(0)+.2*n(8)+.2*n(7)),tp:.27+.16*n(0)}}
 const sc=.24*n(1)+.2*n(7)+.14*n(0)+.14*n(6)+.1*n(8)+.1*n(9)+.08*n(3);
 return{pts:5+24*sc,reb:5+9*(.45*n(7)+.3*n(6)+.15*n(8)+.1*n(5)),ast:.8+6*(.55*n(2)+.3*n(8)+.15*n(3)),blk:.3+3*(.45*n(7)+.4*n(6)+.15*n(4)),stl:.3+1*(.5*n(4)+.3*n(5)+.2*n(8)),fg:.46+.14*(.5*n(1)+.25*n(7)+.25*n(8)),tp:.22+.17*n(0)}}
function gline(rt,min,mult){const f=min/36*mult,c=x=>Math.max(0,Math.round(x*f*Math.exp(gauss()*.3)));return{pts:c(rt.pts),reb:c(rt.reb),ast:c(rt.ast),stl:c(rt.stl),blk:c(rt.blk)}}
function agg(L,rt){const g=L.length||1,s=k=>L.reduce((a,x)=>a+x[k],0)/g;return{gp:L.length,ppg:s('pts'),rpg:s('reb'),apg:s('ast'),spg:s('stl'),bpg:s('blk'),fg:clamp(rt.fg+gauss()*.015,.3,.7),tp:clamp(rt.tp+gauss()*.02,.15,.5),hi:Math.max(0,...L.map(x=>x.pts))}}
const score=(s,wp,k)=>s.ppg+1.1*s.rpg+1.6*s.apg+2*s.spg+1.5*s.bpg+k*wp;

function develop(){
 const a=C.age,g=a<=19?.9:a<=21?.72:a<=23?.5:a<=26?.28:a<=29?.08:a<=31?-.2:a<=33?-.4:a<=35?-.6:a<=37?-.85:-1.1;
 const ath=[5,6],df=1.5-(C.dur!=null?C.dur:80)/100;const before=oC();
 const gc=ncaaScale()&&g>0?g*1.22:g;
 C.cur=C.cur.map((v,i)=>{let d=gc+gauss()*.45;if(g<0&&ath.includes(i))d+=g*.6*df;
  const ch=Math.floor(d)+(R()<d-Math.floor(d)?1:0);const cap=g>0?(ncaaScale()?Math.min(11,C.pot[i]+2):C.pot[i]):11;
  return ch>0?clamp(v+ch,0,Math.max(v,cap)):clamp(v+ch,0,11)});
 const spec=[];(C.spec||[]).forEach(i=>{if(C.cur[i]<11&&R()<.25){C.cur[i]++;if(C.cur[i]>C.pot[i])C.pot[i]=C.cur[i];spec.push(i)}});
 if(C.dur!=null){const a2=C.age;C.dur=clamp(C.dur+(a2<=24?2:a2<=28?1:a2<=31?-1:a2<=34?-3:-5)+ri(-1,1),10,100)}
 C.age++;return{before,after:oC(),spec}}
function driftTeams(){TIDS.forEach(x=>C.str[x]=clamp(.5+(C.str[x]-.5)*.72+gauss()*.07,.22,.76))}
function legacy(){const a=k=>C.aw[k]||0,N=C.hist.filter(h=>h.k==='nba'),pts=N.reduce((s,h)=>s+h.ppg*h.gp,0);
 return 14*a('mvp')+9*a('nbaChamp')+6*a('fmvp')+6*a('allNba1')+4*a('allNba2')+3*a('allNba3')+2*a('allStar')+4*a('dpoy')+2*a('clutch')+1.5*a('allDef1')+a('allDef2')+3*a('roy')+a('allRook1')+.5*a('allRook2')+3*a('scoring')+2*a('cup')+a('cupMvp')+.5*a('tpc')+.5*a('dunkC')+a('asgMvp')+pts/1500+N.length*.5}
const legIdx=l=>l>=280?5:l>=162?4:l>=92?3:l>=43?2:l>=15?1:0;

/* ---------- setup & build ---------- */
function newCareer(){if(C&&C.phase!=='retired'){ui.dlg={t:(P.lang==='it'?`Iniziare una nuova carriera? Quella di ${C.name} andrà persa.`:`Start a new career? ${C.name}'s career will be lost.`),ok:'reallyNew'};render();return}reallyNew()}
function reallyNew(){ui.dlg=null;ui.setup={name:'',pos:'E',start:'col',pool:'H',hide:false};go('setup')}
function setS(k,v){ui.setup[k]=v;if(k==='pos'&&!(ROLES[ui.setup.role]&&ROLES[ui.setup.role].g===v))ui.setup.role=v==='L'?'C':'SG';render()}
function setRole(k){ui.setup.role=k;ui.setup.pos=ROLES[k].g;render()}
function roleOpt(k,d){const on=(ROLES[ui.setup.role]?ui.setup.role:(ui.setup.pos==='L'?'C':'SG'))===k,h=ROLES[k].h;return`<button class="opt role5 ${on?'on':''}" onclick="setRole('${k}')"><span class="r5k">${k}</span><span class="r5t"><b>${roleName(k)}</b><small>${d}</small></span><span class="r5h">${(h/100).toFixed(2).replace('.',P.lang==='it'?',':'.')} m</span></button>`}
function startBuild(){const s=ui.setup,n=(s.name||'').trim()||(P.lang==='it'?'Rookie senza nome':'Nameless Rookie');
 const str={};TIDS.forEach(x=>str[x]=clamp(.5+gauss()*.09,.25,.72));
 const rk=ROLES[s.role]?s.role:(s.pos==='L'?'C':'SG');C={av:2,id:Date.now(),name:n.slice(0,28),pos:ROLES[rk].g,role:rk,start:s.start,pool:s.pool,sp:'C',hide:s.hide,phase:'build',slots:Array(10).fill(null),resp:{team:1,player:1},spin:null,
  age:s.start==='col'?18:20,si:0,str,hist:[],aw:{},news:null,dp:0,tier:0,tierV:2,lvl:null,look:randLook(),height:ROLES[rk].h};
 phase('look')}
const isColDraft=()=>C.start==='col';
/* the wheel may use all-time players; seasons always use the current ones (older saves keep their pool) */
const sp=()=>C.sp||C.pool;
const poolOf=x=>isColDraft()?(CP[x]?CP[x][C.pool][C.pos]:[]):T[x][C.pool][C.pos];
const wheelIds=()=>(isColDraft()?Object.keys(CP):TIDS).filter(x=>poolOf(x).length);
const tname=x=>T[x]?T[x].name:x,tcol=x=>T[x]?T[x].c1:COL[x]?COL[x].c:'#888';
/* college ratings are on a softer scale until the Draft recalibrates them */
/* college → NBA recalibration, applied once at the Draft (and to every college player who enters the league) */
const cvR=v=>clamp(+(v*.7+.3).toFixed(4),0,11);
/* draft conversion college -> NBA. Usual players keep the softer cvR scale; elite college players keep their edge:
   college 90-99 becomes NBA 80-89 in proportion (OVR - 10), with a smooth ramp between 80 and 90. */
function draftTgt(o,now){if(o>=90)return Math.min(89,o-10);if(o>=80)return now+((o-10)-now)*((o-80)/10);return now}
function draftConv(r,pos,tgt){let c=r.map(cvR);const b=ovr(pos,r),T=tgt!=null?tgt:draftTgt(b,ovr(pos,c));
 for(let k=0;k<4;k++){const now=ovr(pos,c);if(Math.abs(now-T)<.5)break;const d=(T-now)*11/64;c=c.map(v=>clamp(+(v+d).toFixed(4),0,11))}return c}
const ncaaScale=()=>C.start==='col'&&!C.conv;
const ovrS=r=>ncaaScale()?ovr(C.pos,r.map(cvR)):ovr(C.pos,r);
const oCv=()=>ovrS(C.cur),oPv=()=>ovrS(C.pot);
function animateReel(id,pool,final,dur,col,cb){const el=document.getElementById(id);if(!el){cb();return}
 let red=false;try{red=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
 if(!dur||red||window.FAST){el.textContent=final;if(col)el.style.setProperty('--rc',col);cb();return}
 let tt=0,d=45;const step=()=>{el.textContent=pick(pool);tt+=d;d*=1.13;if(tt<dur)setTimeout(step,d);else{el.textContent=final;if(col)el.style.setProperty('--rc',col);el.classList.remove('land');void el.offsetWidth;el.classList.add('land');setTimeout(cb,260)}};step()}
function spin(mode){if(ui.busy)return;const ok=wheelIds();let tm,p;
 if(mode==='player'){if(!C.resp.player||!C.spin)return;tm=C.spin.t;const o=poolOf(tm).filter(x=>x.n!==C.spin.n);if(!o.length)return;C.resp.player--;p=pick(o)}
 else{let prev=null;if(mode==='team'){if(!C.resp.team||!C.spin)return;C.resp.team--;prev=C.spin.t}tm=pick(ok.filter(x=>x!==prev));p=pick(poolOf(tm))}
 ui.busy=true;C.spin=null;render();
 animateReel('reelT',ok.map(tname),tname(tm),mode==='player'?0:1100,tcol(tm),()=>{
  animateReel('reelP',poolOf(tm).concat(poolOf(pick(ok))).map(x=>x.n),p.n,800,null,()=>{C.spin={t:tm,n:p.n,r:p.r};ui.busy=false;save();render()})})}
function partOvr(sl){let w=0,s=0;sl.forEach((x,i)=>{if(x==null)return;const v=x;w+=WT[C.pos][i];s+=WT[C.pos][i]*v});return w?Math.min(99,Math.round(35+64*(s/w)/11)):null}
const slotVals=()=>C.slots.map(s=>s?s.v:null);
function lock(i){if(!C.spin||C.slots[i])return;const o0=partOvr(slotVals());C.slots[i]={v:C.spin.r[i],n:C.spin.n,t:C.spin.t};C.spin=null;const o1=partOvr(slotVals());ui.od={d:o0==null?0:o1-o0,k:Date.now()};
 if(C.slots.every(Boolean)){C.spec=[];for(let k=0;k<3;k++)if(R()<[.5,.25,.15][k]){const f=[...Array(10).keys()].filter(x=>!C.spec.includes(x)&&C.slots[x].v<11);if(f.length)C.spec.push(pick(f))}ui.specNew=C.spec.length?1:0;C.pot=C.slots.map(s=>s.v);C.dur=clamp(Math.round(74+gauss()*9),45,98);const dn=C.start==='col'?[1,3]:[1,2];C.cur=C.pot.map(v=>Math.max(0,v-ri(dn[0],dn[1])));
  phase('built')}else{save();render()}}

/* ---------- college ---------- */
/* 7 offers: the stronger you are, the more likely the big programs come calling */
function genOffers(excl){const op=oPv()+gauss()*2.5,tp=clamp(2+(op-74)/6,1.6,5.4);
 let pool=COLLEGES.filter(c=>c[0]!==excl&&(typeof PLAYABLE_COL==='undefined'||PLAYABLE_COL.includes(c[0]))).map(c=>({c,w:Math.exp(-((c[2]-tp)**2)/1.62)+.02}));const out=[];
 while(out.length<7&&pool.length){let r=R()*pool.reduce((a,x)=>a+x.w,0),k=0;while(k<pool.length-1&&(r-=pool[k].w)>0)k++;out.push(pool[k].c);pool.splice(k,1)}
 return out.sort((a,b)=>b[2]-a[2]).map(c=>c[0])}
function colMin(p,o,y){let m=clamp(20+(o-55)*.7,14,35);if(y===1&&p>=4&&o<72)m-=(p-3)*3;return Math.round(clamp(m,12,35))}
const roleK=m=>m>=30?'roleStar':m>=24?'roleStarter':m>=18?'roleRot':'roleBench';
function toRecruit(transfer){C.offers=genOffers(transfer?C.col:null);C.transfer=!!transfer;phase('recruit')}
function chooseCollege(n){const old=C.col;C.col=n;C.lvl='col';
 if(C.transfer){C.cyear++;C.news={k:'news_transfer',v:{o:old,c:n}}}else{C.cyear=1;C.news={k:'news_signed',v:{c:n}}}C.offers=null;phase('ready')}
function stockPick(bonus){const s=.6*oCv()+.4*oPv()+bonus+(C.col?COL[C.col].p*.3:1)-((C.cyear||1)-1)*1.2;return clamp(Math.round(61-(s-58)*2),1,61)}
const projL=p=>p>=61?t('pj_un'):p<=3?t('pj_top',{k:p}):p<=14?t('pj_lot',{k:p}):p<=30?t('pj_r1',{k:p}):t('pj_r2',{k:p});

/* ---------- season engine ---------- */
function effR(){const r=C.cur.slice();((C.S&&C.S.mods)||[]).forEach(m=>{for(const i in m.tr)r[i]=clamp(r[i]+m.tr[i],0,11)});return r}
const tMod=()=>C.S.mods.reduce((a,m)=>a+(m.tm||0),0);
function tickMods(){C.S.mods.forEach(m=>{if(m.left<900)m.left--});C.S.mods=C.S.mods.filter(m=>m.left>0)}
function newSeason(k){const isC=k==='col',n=isC?31:82;const S={k,n,g:0,w:0,l:0,log:[],L:[],mods:[],inj:0,pend:null,bs:0,be:0,kmAt:-1,stage:'reg',post:null,evUsed:[],traded:0};
 if(isC){const col=COL[C.col];S.team=col.n;S.ts=clamp(.42+col.p*.05+gauss()*.05,.3,.78);S.min=colMin(col.p,oCv(),C.cyear);
  const others=COLLEGES.filter(c=>c[0]!==col.n).map(c=>c[0]);S.opp=Array.from({length:n},()=>pick(others))}
 else{driftTeams();const me=C.nba.t,rookie=!C.hist.some(h=>h.k==='nba');S.team=me;S.ts=C.str[me];S.min=Math.round(clamp(8+(oC()-55)*.95-(rookie?2:0),8,37));if(C.nba.c&&C.nba.c.st)S.min=Math.max(S.min,27);if(C.nba.c&&C.nba.c.nt)S.traded=1;
  const others=TIDS.filter(x=>x!==me);S.opp=Array.from({length:n},()=>pick(others));
  const cf=shuffle(TIDS.filter(x=>x!==me&&T[x].conf===T[me].conf));for(let j=0;j<4;j++)S.opp[10+j]=cf[j];S.cup={w:0,l:0,st:'grp',rounds:[],idx:0}}
 const cnt=isC?ri(1,2):ri(2,3),lo=isC?5:8,hi=n-6,set=[];let dead=-1;
 if(!isC){dead=ri(44,54);set.push(dead)}
 let guard=0;while(set.length<cnt&&guard++<200){const x=ri(lo,hi);if(set.every(y=>Math.abs(y-x)>=6))set.push(x)}
 S.ev=set.sort((a,b)=>a-b);S.dead=dead;const kn=isC?1:ri(1,2),km=[];guard=0;while(km.length<kn&&guard++<200){const x=ri(4,n-2);if(!S.ev.includes(x)&&!km.includes(x))km.push(x)}S.km=km;
 const rt=rates(myRole(),C.cur),f=S.min/36*(isC?1.05:1),sec=C.pos==='E'?['apg',rt.ast]:['rpg',rt.reb];
 S.gb=[['ppg',Math.max(4,Math.round(rt.pts*f*1.08))],[sec[0],Math.max(2,Math.round(sec[1]*f*1.1))],['w',Math.round(n*clamp(S.ts+.03,.25,.85))]];S.gl=[1,1,1];
 S.goals=S.gb.map((g,i)=>[g[0],goalTarget(S,i)]);
 C.S=S}
/* goal difficulty: easy / normal / hard / legendary; harder goals pay more development points */
const GLV=[.8,1,1.2,1.4],GWN=[-.1,0,.08,.16],GPT=[1.5,2,4,7];
function goalTarget(S,i){const g=S.gb[i],lv=S.gl[i];return g[0]==='w'?clamp(Math.round(g[1]+GWN[lv]*S.n),1,S.n):Math.max(1,Math.round(g[1]*GLV[lv]))}
const goalLv=(S,i)=>S.gl?S.gl[i]:1;
const goalDp=(S,mets)=>Math.floor(S.goals.reduce((a,g,i)=>a+(mets[i]?GPT[goalLv(S,i)]:0),0)/4);
function setGoal(i,lv){const S=C.S;if(!S||S.g>0||!S.gb)return;S.gl[i]=lv;S.goals[i]=[S.gb[i][0],goalTarget(S,i)];save();render()}
function startSeason(){newSeason(C.lvl);C.news=null;phase('season')}
function simGame(force,km){const S=C.S,r=effR(),o=ovrS(r),out=S.inj>0,isC=S.k==='col';
 const imp=out?0:(o+fitO(C.pos,r)-(isC?62:70))*.012*(S.min/36)+attrEdge(r,S.min),p=clamp(S.ts+tMod()+imp,.08,.92),win=force!=null?force:R()<p;
 const ln=out?null:gline(rates(myRole(),r),S.min,isC?1.05:1);if(ln&&km&&win)ln.pts+=2;
 const b=isC?71:113,hi=Math.round(b+gauss()*8),lo=hi-ri(1,17);
 const cg=!!(S.cup&&S.g>=10&&S.g<=13);if(cg)win?S.cup.w++:S.cup.l++;S.log.push({o:S.opp[S.g],win,us:win?hi:lo,th:win?lo:hi,ln,km:km?1:0,cup:cg?1:0});if(ln)S.L.push(ln);
 win?S.w++:S.l++;S.g++;if(out)S.inj--;else if(R()<(100-(C.dur!=null?C.dur:80))/100*.007){S.inj=ri(1,5)}tickMods()}
function startBlock(){const S=C.S;S.bs=S.g;S.be=Math.min(S.g+BLK,S.n);runBlock()}
function runBlock(){const S=C.S;
 while(S.g<S.be&&!S.pend){
  if(S.cup&&S.cup.st==='grp'&&S.g===30){cupStart();break}
  if(S.k==='nba'&&!S.asb&&S.g===50){asbStart();break}
  if(S.ev.includes(S.g)&&!S.evUsed.includes(S.g)){S.evUsed.push(S.g);S.pend=makeEvent(S.g===S.dead);break}
  if(P.mg!=='off'&&(S.km||[]).includes(S.g)&&S.inj===0){S.km=S.km.filter(x=>x!==S.g);S.pend=makeKM(S.opp[S.g]);break}
  simGame()}
 save();render()}
function makeEvent(dead){const S=C.S;if(dead)return{t:'ev',e:'dead'};
 const opts=['inj','sac','hot'];if(!S.traded)opts.push('trade','trade');const e=pick(opts),ev={t:'ev',e,n:ri(3,12),m:ri(3,12)};
 if(e==='trade'&&S.k==='nba'){const tm=pick(TIDS.filter(x=>x!==S.team&&T[x][sp()].E.length));const pl=pick(T[tm][sp()].E.concat(T[tm][sp()].L));ev.p=pl.n;ev.tn=T[tm].name}
 return ev}
const objOf=(ix,v)=>{const o={};ix.forEach(i=>o[i]=v);return o};
function evChoose(i){const S=C.S,ev=S.pend;if(!ev||ev.t!=='ev')return;const sc=SCO[C.pos],add=(k,tr,tm,left)=>S.mods.push({k,tr,tm,left});
 const best=n=>sc.slice().sort((a,b)=>C.cur[b]-C.cur[a]).slice(0,n);
 if(ev.e==='inj'){if(i===0)S.inj=ev.n;else add('inj',{5:-2,6:-2},0,ev.m)}
 else if(ev.e==='sac'){if(i===0)add('sac',objOf(sc,-1),.06,ev.n)}
 else if(ev.e==='hot'){if(i===0){const o=objOf(sc,1);o[best(1)[0]]=2;add('hot',o,-.05,ev.n)}}
 else if(ev.e==='trade'){if(i===0){S.traded=1;add('trade',objOf(best(2),-1),0,ev.n);add('trade',{},.05,999)}}
 else if(ev.e==='dead'){if(i===0)add('buy',{},.07,999);else{const top=[...Array(10).keys()].sort((a,b)=>C.cur[b]-C.cur[a]).slice(0,3);add('sell',{},-.06,999);add('keys',objOf(top,1),0,12)}}
 S.pend=null;runBlock()}
const KMS={three:{k:'shot',spot:'three',def:1,tr:[0]},pullup:{k:'shot',spot:'mid',def:1,tr:[0,3]},drive:{k:'drive',tr:[1,3,5]},pass:{k:'pass',tr:[2,8]},pnr:{k:'read',set:'pnr',tr:[8,2,3]},closeout:{k:'read',set:'close',tr:[8,0]},
 post:{k:'read',set:'post',tr:[1,7,8]},hook:{k:'shot',spot:'hook',def:1,tr:[1,7]},putback:{k:'timing',kind:'reb',tr:[6,7]},block:{k:'timing',kind:'block',tr:[6,7,4]},dunk:{k:'drive',tr:[6,1,5]}};
/* quality of a key moment: its own ratings, plus clutch (always) and IQ, minus tired legs late in the season */
const kmQ=(tr,r)=>{const S=C.S,late=S&&S.g>S.n*.6?durF()*.06:0;return clamp(tr.reduce((a,i)=>a+r[i],0)/tr.length/11+(r[9]-5)*.012+(r[8]-5)*.005+late,0,1)};
const KMT={E:['three','pullup','drive','pass','pnr','closeout'],L:['post','hook','putback','block','dunk']};
function makeKM(o){return{t:'km',ty:pick(KMT[C.pos]),o,x:C.S.k==='col'?ri(58,74):ri(98,118),s:ri(4,14)}}
const oppName=o=>T[o]?T[o].name:o;
function kmPlay(){const S=C.S,k=S.pend;if(!k||k.t!=='km')return;const sp=KMS[k.ty],r=effR(),q=kmQ(sp.tr,r);
 mgOpen(Object.assign({},sp,{q,title:t('km_'+k.ty),desc:t('km_'+k.ty+'D'),opp:k.o,shots:1}),res=>{S.pend=null;
  if(k.cup){S.pend={t:'cup'};cupGame(res.ok,true);return}
  if(S.stage==='reg'){simGame(res.ok,true);runBlock()}else{postGame(res.ok,true);playRound()}})}

/* postseason */
function startPost(){const S=C.S;S.stage='post';
 if(S.k==='col'){const cf=COL[S.team].cf,mates=shuffle(COLLEGES.filter(c=>c[1]===cf&&c[0]!==S.team).map(c=>c[0])),rest=shuffle(COLLEGES.filter(c=>c[1]!==cf&&c[0]!==S.team).map(c=>c[0]));
  const P_={rounds:[],idx:0,out:null,champ:false,PL:[],opp:shuffle(COLLEGES.filter(c=>c[0]!==S.team).map(c=>c[0])),copp:mates.concat(rest).slice(0,4),cf,cseed:clamp(Math.round(1+(31-S.w)*.5),1,12)};S.post=P_;
  P_.rounds.push(makeRound(P_.cseed<=4?1:0,'conf'))}
 else{const me=S.team,conf=T[me].conf,tab=TIDS.filter(x=>T[x].conf===conf).map(x=>({t:x,w:x===me?S.w:(window.nbaW?nbaW(x):binom(82,C.str[x]))})).sort((a,b)=>b.w-a.w);
  const seed=tab.findIndex(x=>x.t===me)+1;S.post={seed,seed0:seed,conf,tab:tab.map(x=>x.t),rounds:[],idx:0,out:null,champ:false,PL:[],used:[]};
  if(seed>10)S.post.out={k:'missed'};else S.post.rounds.push(makeRound(seed>=7?0:1))}
 save();render()}
function makeRound(r,lv){const S=C.S,P_=S.post;
 if(S.k==='col'){if(lv==='conf')return{lv,ri:r,o:P_.copp[P_.rounds.filter(x=>x.lv==='conf').length],str:.5+r*.03+gauss()*.04,need:1,tries:1,a:0,b:0};
  return{lv:'ncaa',ri:r,o:P_.opp[r],str:.55+r*.045+gauss()*.04,need:1,tries:1,a:0,b:0}}
 const me=S.team,tab=P_.tab,seed=P_.seed;let o;
 if(r===0)o=tab[seed%2?seed:seed-2];
 else if(r===1)o=tab[8-seed];
 else if(r<4){const pool=tab.slice(0,r===2?6:5).filter(x=>x!==me&&!P_.used.includes(x));o=(pool.length?pool:tab.filter(x=>x!==me&&!P_.used.includes(x))).sort((a,b)=>C.str[b]*(.7+R()*.6)-C.str[a]*(.7+R()*.6))[0]}
 else o=pick(TIDS.filter(x=>T[x].conf!==P_.conf).sort((a,b)=>C.str[b]-C.str[a]).slice(0,5));
 if(!o||o===me)o=pick(TIDS.filter(x=>x!==me));P_.used.push(o);
 return{ri:r,o,str:C.str[o]+.03*Math.max(0,r-1),need:r===0?1:4,tries:r===0&&seed<=8?2:1,a:0,b:0}}
function postGame(force,km){const S=C.S,P_=S.post,r=P_.rounds[P_.idx],ef=effR(),o=ovrS(ef),out=S.inj>0,isC=S.k==='col';
 const e=clamp(S.ts+tMod()+(out?0:(o+fitO(C.pos,ef)-(isC?62:70))*.012*((S.min+2)/36)+attrEdge(ef,S.min+2)),.1,.95),clt=!out&&(r.a===r.need-1||r.b===r.need-1)?(ef[9]-5.5)*.008:0,p=clamp(.5+(e-r.str)*(isC?1.4:1.3)+clt,.08,.92);
 const win=force!=null?force:R()<p;
 let ln=null;if(!out){ln=gline(rates(myRole(),ef),S.min+2,isC?1.05:1);if(km&&win)ln.pts+=2;P_.PL.push(ln)}else S.inj--;
 {/* the real score of this game: the live view replays exactly this */const b=isC?71:108,hi=Math.round(b+gauss()*8),lo=hi-ri(1,15);r.gl=(r.gl||[]).concat([{us:win?hi:lo,th:win?lo:hi,win:win?1:0,pts:ln?ln.pts:0}])}
 tickMods();
 if(r.need===1&&!win&&r.tries>1){r.tries--;r.second=1;return}
 win?r.a++:r.b++}
function playRound(){const S=C.S,P_=S.post,r=P_.rounds[P_.idx];if(!r||r.done||S.pend)return;
 while(r.a<r.need&&r.b<r.need){
  const dec_=r.a===r.need-1||r.b===r.need-1;
  if(P.mg!=='off'&&dec_&&!r.km&&S.inj===0&&(r.lv!=='conf'||r.ri===3)){r.km=1;S.pend=Object.assign(makeKM(r.o),{post:1});save();render();return}
  postGame()}
 r.done=1;r.win=r.a>r.b;const isC=S.k==='col';
 if(isC&&r.lv==='conf'){if(r.win&&r.ri<3){P_.idx++;P_.rounds.push(makeRound(r.ri+1,'conf'))}else{if(r.win)P_.cchamp=1;
  if(r.win||S.w>=19){P_.seed=clamp(Math.round(1+(30-S.w)*.85)-(r.win?2:0),1,16);P_.idx++;P_.rounds.push(makeRound(0,'ncaa'))}else P_.out={k:'noMadness'}}
  save();render();return}
 if(!r.win)P_.out=isC?{k:'elim',ri:r.ri,lv:'col'}:r.ri===0?{k:'playinOut'}:r.ri===4?{k:'finalsLost'}:{k:'elim',ri:r.ri,lv:'nba'};
 else{if(!isC&&r.ri===0)P_.seed=(r.second||P_.seed>8)?8:7;
  if(r.ri===(isC?5:4)){P_.champ=true;P_.out={k:isC?'ncaaChampT':'champ'}}else{P_.idx++;P_.rounds.push(makeRound(r.ri+1))}}
 save();render()}
const rName=(r,lv)=>t(r.lv==='conf'?'rConf':r.lv==='cup'?'rCup':lv==='col'?'rNcaa':'rNba')[r.ri];
const outTxt=o=>!o?'':o.k==='elim'?t('elim',{r:t(o.lv==='col'?'rNcaa':'rNba')[o.ri]}):t(o.k);

/* ---------- NBA Cup ---------- */
function cupStart(){const S=C.S,c=S.cup;c.adv=c.w===4||(c.w===3&&R()<.7)||(c.w===2&&R()<.15);c.st=c.adv?'ko':'grpOut';if(c.adv)c.rounds.push(cupRound(0));S.pend={t:'cup'}}
function cupRound(r){const S=C.S,c=S.cup,me=S.team,cf=T[me].conf,used=c.rounds.map(x=>x.o);
 const pool=TIDS.filter(x=>x!==me&&!used.includes(x)&&(r<2?T[x].conf===cf:T[x].conf!==cf)).sort((a,b)=>C.str[b]*(.7+R()*.6)-C.str[a]*(.7+R()*.6));
 const o=pool[0]||pick(TIDS.filter(x=>x!==me));return{lv:'cup',ri:r,o,str:C.str[o]+.02*r,need:1,a:0,b:0}}
function cupGame(force,km){const S=C.S,c=S.cup,r=c.rounds[c.idx];if(!r||r.done||c.st!=='ko')return;
 if(force==null&&P.mg!=='off'&&r.ri===2&&S.inj===0&&!r.km){r.km=1;S.pend=Object.assign(makeKM(r.o),{cup:1});save();render();return}
 const ef=effR(),o=ovrS(ef),out=S.inj>0,e=clamp(S.ts+tMod()+(out?0:(o+fitO(C.pos,ef)-70)*.012*((S.min+2)/36)+attrEdge(ef,S.min+2)),.1,.95),p=clamp(.5+(e-r.str)*1.3,.08,.92),win=force!=null?force:R()<p;
 const ln=out?null:gline(rates(myRole(),ef),S.min+2,1);if(ln&&km&&win)ln.pts+=2;const hi=Math.round(113+gauss()*8),lo=hi-ri(1,15);
 Object.assign(r,{done:1,win,a:win?1:0,b:win?0:1,us:win?hi:lo,th:win?lo:hi,ln});
 if(!win)c.st='out';else if(r.ri===2){c.st='champ';c.mvp=!out&&R()<clamp(.35+(o-74)*.035,.15,.9)}else{c.idx++;c.rounds.push(cupRound(r.ri+1))}
 save();render()}
function cupDone(){const S=C.S;S.cup.done=1;S.pend=null;runBlock()}
function cupCard(){const S=C.S,c=S.cup,r=c.rounds[c.idx];let h=`<section class="card alert cupc"><div class="kick">🏆 ${t('cupT')}</div><h3>${t('cupGrp',{w:c.w,l:c.l})}</h3>`;
 if(c.st==='grpOut')h+=`<p>${t('cupGrpOut')}</p>`;
 else{h+=`<p class="mute small">${t('cupKoD')}</p>`+pathRows(c.rounds,'nba');
  if(r&&r.done&&r.ln)h+=`<p class="small">${t('lastGame',{us:r.us,th:r.th,p:r.ln.pts,r:r.ln.reb,a:r.ln.ast})}</p>`;
  if(c.st==='champ')h+=`<p class="champ"><b>${t('cupWon')}</b>${c.mvp?' · '+esc(awl('cupMvp')):''}</p><p class="mute small">${t('cupPrize')}</p>`;
  else if(c.st==='out')h+=`<p><b>${t('cupOut',{r:rName(r,'nba')})}</b></p>`}
 const go=c.st==='ko'&&r&&!r.done;
 h+=go?`<button class="btn pri full" id="cupBtn" onclick="cupGame()">${t('playRound',{r:rName(r,'nba'),o:oppName(r.o)})}</button>`:`<button class="btn pri full" id="cupBtn" onclick="cupDone()">${t('backSeason')}</button>`;
 return h+'</section>'}
function cupLine(S){const c=S.cup;if(!c||S.g<11)return'';const st=c.st==='grp'?t('cupGrp',{w:c.w,l:c.l}):c.st==='champ'?t('cupWon'):c.st==='grpOut'?t('cupGrpOutS'):t('cupOut',{r:rName(c.rounds[c.idx],'nba')});
 return`<section class="card slim"><div class="row2"><span>🏆 <b>${t('cupT')}</b></span><span class="pill">${esc(st)}</span></div></section>`}
function pendCard(p){return p.t==='ev'?evCard(p):p.t==='cup'?cupCard():p.t==='asb'?asbCard():kmCard(p)}

/* ---------- All-Star weekend ---------- */
function asbStart(){const S=C.S,rt=rates(myRole(),C.cur),st=agg(S.L,rt),sc=score(st,S.w/Math.max(1,S.g),25);
 S.asb={sel:S.inj===0&&st.gp>=20&&sc>51+gauss()*3,st:'pick',q:[],aw:[],dp:0};S.pend={t:'asb'}}
function asbPick(ch){const A=C.S.asb;if(A.st!=='pick')return;A.ch=ch;A.q=[];if(ch==='both'||ch==='tp')A.q.push('tp');if(ch==='both'||ch==='dk')A.q.push('dk');if(A.sel)A.q.push('asg');asbNext()}
function asbNext(){const A=C.S.asb,x=A.q.shift();if(!x){A.st='done';save();render();return}
 if(x==='tp'){A.st='tp';A.tp={r:1,ph:'shoot',ent:[{n:C.name,me:1}].concat(rivals(7,'tp').map(n=>({n,me:0})))};save();render()}
 else if(x==='dk'){A.st='dk';A.dk={r:1,ph:'pick',i:0,att:1,ent:[{n:C.name,me:1,s1:[],s2:[]}].concat(rivals(3,'dk').map(n=>({n,me:0,s1:[],s2:[]})))};save();render()}
 else asgPlay()}
function asbEnd(){const S=C.S;S.asb.st='end';S.pend=null;runBlock()}
function rivals(n,kind){const out=[];for(const x of shuffle(TIDS.slice())){const ps=T[x][sp()][kind==='dk'&&R()<.3?'L':'E'];if(ps&&ps.length){const p=pick(ps).n;if(p!==C.name&&!out.includes(p))out.push(p)}if(out.length>=n)break}return out}
const rankBy=(ent,k)=>ent.slice().sort((a,b)=>(b[k]-a[k])||(b.me-a.me));
const boardH=(ent,k,q,f=x=>x)=>`<div class="board">${ent.map((e,i)=>`<div class="brd${e.me?' me':''}${i<q?' q':''}"><span>${i+1}. ${esc(e.n)}</span><b>${f(e[k])}</b></div>`).join('')}</div>`;
const tpQ=()=>{const r=effR();return clamp((C.pos==='E'?r[0]*.85:r[6]*.85)/11+r[C.pos==='E'?8:9]*.015,0,1)};
const dkQ=()=>{const r=effR();return clamp((C.pos==='E'?r[5]*.6+r[7]*.4:r[4]*.6+r[5]*.4)/11,0,1)};
const tpT=r=>r===1?19:23;
function tpShoot(){const A=C.S.asb,T_=A.tp,k='s'+T_.r;if(T_.ph!=='shoot')return;
 const fin=res=>{const me=T_.ent.find(e=>e.me);me[k]=res;T_.ent.forEach(e=>{if(!e.me)e[k]=Math.round(clamp(tpT(T_.r)+gauss()*4.5,6,50))});
  T_.ent=rankBy(T_.ent,k);T_.ph='board';const pos=T_.ent.findIndex(e=>e.me);T_.pos=pos;
  if(T_.r===2&&pos===0){A.aw.push('tpc');A.dp++;T_.win=1}save();render()};
 const q=tpQ();if(P.mg==='off'){fin(Math.round(clamp(6+26*q+gauss()*4.5,0,50)));return}
 mgOpen({k:'tpc',q,title:t('tpcT'),kicker:t(T_.r===1?'rd1':'rdF'),contest:1,tg:tpT(T_.r)},res=>fin(res.pts||0))}
function tpFinal(){const T_=C.S.asb.tp;T_.ent=T_.ent.slice(0,3);T_.r=2;T_.ph='shoot';save();render()}
function tpView(A){const T_=A.tp,k='s'+T_.r;let h=`<h3>${t('tpcT')} · ${t(T_.r===1?'rd1':'rdF')}</h3>`;
 if(T_.ph==='shoot')return h+`<p>${t(T_.r===1?'tpcD1':'tpcDF')}</p><p class="mute small">${t('tpcRules')}</p><button class="btn pri full" id="asbBtn" onclick="tpShoot()">${t('tpcGo')}</button>`;
 h+=boardH(T_.ent,k,T_.r===1?3:1);
 if(T_.r===1){const q=T_.pos<3;h+=`<p><b>${t(q?'tpcQual':'tpcOut')}</b></p><button class="btn pri full" id="asbBtn" onclick="${q?'tpFinal()':'asbNext()'}">${t(q?'tpcFinal':'cont')}</button>`}
 else h+=`<p class="${T_.win?'champ':''}"><b>${T_.win?t('tpcWin'):t('placeN',{n:T_.pos+1})}</b></p>${T_.win?`<p class="mute small">${t('prizeL',{p:awl('tpc')})}</p>`:''}<button class="btn pri full" id="asbBtn" onclick="asbNext()">${t('cont')}</button>`;
 return h}
const DUNKS=[1,2,3,4,5];
function dkGo(d){const A=C.S.asb,D=A.dk;if(D.ph!=='pick')return;const q=dkQ();
 const fin=res=>{const me=D.ent.find(e=>e.me),k='s'+D.r;
  if(res.ok){me[k].push(Math.round(clamp(33+d*2.4+res.score*4+gauss()*1.5+(q-.5)*6,30,50)));D.last={d,ok:1,v:me[k][me[k].length-1]};D.att=1;D.i++}
  else if(D.att===1){D.att=2;D.last={d,ok:0}}
  else{me[k].push(30+ri(0,3));D.last={d,ok:0,v:me[k][me[k].length-1]};D.att=1;D.i++}
  if(D.i>=2){D.ent.forEach(e=>{if(!e.me)e[k]=[0,0].map(()=>Math.round(clamp(44+gauss()*3.5,32,50)))});D.ent.forEach(e=>e['t'+D.r]=e[k].reduce((a,b)=>a+b,0));
   D.ent=rankBy(D.ent,'t'+D.r);D.pos=D.ent.findIndex(e=>e.me);D.ph='board';if(D.r===2&&D.pos===0){A.aw.push('dunkC');A.dp++;D.win=1}}
  save();render()};
 if(P.mg==='off'){const ok=R()<clamp(.97-d*.1+(q-.55)*.6,.25,.97);fin({ok,score:clamp(.2+.6*q+R()*.3,0,1)});return}
 mgOpen({k:'dunk',diff:d,q,title:t('dks')[d-1],kicker:t('dkT'),contest:1},fin)}
function dkFinal(){const D=C.S.asb.dk;D.ent=D.ent.slice(0,2);D.r=2;D.i=0;D.att=1;D.last=null;D.ph='pick';save();render()}
function dkView(A){const D=A.dk,k='s'+D.r;let h=`<h3>${t('dkT')} · ${t(D.r===1?'rd1':'rdF')}</h3>`;
 if(D.ph==='pick'){if(D.last)h+=`<p class="small"><b>${D.last.ok?t('dkMade',{v:D.last.v}):D.last.v?t('dkMiss2',{v:D.last.v}):t('dkMiss1')}</b></p>`;
  h+=`<p>${t('dkPick',{i:D.i+1,a:D.att})}</p><div class="choices dk">${DUNKS.map(d=>`<button class="choice" id="dk${d}" onclick="dkGo(${d})"><b>${esc(t('dks')[d-1])}</b> <span class="stars">${'★'.repeat(d)}${'☆'.repeat(5-d)}</span></button>`).join('')}</div><p class="mute small">${t('dkRules')}</p>`;return h}
 h+=boardH(D.ent,'t'+D.r,D.r===1?2:1,v=>v);
 if(D.r===1){const q=D.pos<2;h+=`<p><b>${t(q?'dkQual':'dkOut')}</b></p><button class="btn pri full" id="asbBtn" onclick="${q?'dkFinal()':'asbNext()'}">${t(q?'dkFinalB':'cont')}</button>`}
 else h+=`<p class="${D.win?'champ':''}"><b>${D.win?t('dkWin'):t('placeN',{n:D.pos+1})}</b></p>${D.win?`<p class="mute small">${t('prizeL',{p:awl('dunkC')})}</p>`:''}<button class="btn pri full" id="asbBtn" onclick="asbNext()">${t('cont')}</button>`;
 return h}
function asgPlay(){const A=C.S.asb,ln=gline(rates(myRole(),C.cur),ri(20,28),1.3),win=R()<.5,hi=Math.round(170+gauss()*9),lo=hi-ri(2,18);
 const mvp=win&&ln.pts>=20&&R()<clamp(.3+(ln.pts-20)*.06,0,.9);if(mvp){A.aw.push('asgMvp');A.dp++}
 A.asg={ln,win,mvp,us:win?hi:lo,th:win?lo:hi};asbNext()}
function asbSummary(A){const L=[];
 if(A.tp)L.push(`<div class="brd${A.tp.win?' q':''}"><span>${t('tpcT')}</span><b>${A.tp.win?'🏆':t('placeS',{n:A.tp.pos+1})}</b></div>`);
 if(A.dk)L.push(`<div class="brd${A.dk.win?' q':''}"><span>${t('dkT')}</span><b>${A.dk.win?'🏆':t('placeS',{n:A.dk.pos+1})}</b></div>`);
 if(A.asg)L.push(`<div class="brd${A.asg.mvp?' q':''}"><span>${t('asgT')} · ${A.asg.us}-${A.asg.th}</span><b>${A.asg.ln.pts} ${t('h_pts')} · ${A.asg.ln.reb} ${t('h_reb')} · ${A.asg.ln.ast} ${t('h_ast')}</b></div>`);
 if(!L.length)L.push(`<div class="brd"><span>${t('asbRest')}</span><b>–</b></div>`);
 return`<div class="board">${L.join('')}</div>${A.aw.length?`<p class="champ small"><b>${A.aw.map(a=>esc(awl(a))).join(' · ')}</b> · ${t('dpPlus',{n:A.dp})}</p>`:''}`}
function asbCard(){const A=C.S.asb;let h=`<section class="card alert asb"><div class="kick">⭐ ${t('asbT')}</div>`;
 if(A.st==='pick')h+=`<h3>${t(A.sel?'asbSel':'asbNot')}</h3><p>${t('asbPickD')}</p><div class="choices">${[['both','asbBoth'],['tp','asbTp'],['dk','asbDk'],['none','asbNone']].map(x=>`<button class="choice" id="asb_${x[0]}" onclick="asbPick('${x[0]}')">${t(x[1])}</button>`).join('')}</div><p class="mute small">${t('asbPrizes')}</p>`;
 else if(A.st==='tp')h+=tpView(A);else if(A.st==='dk')h+=dkView(A);
 else h+=`<h3>${t('asbDoneT')}</h3>${asbSummary(A)}<button class="btn pri full" id="asbBtn" onclick="asbEnd()">${t('backSeason')}</button>`;
 return h+'</section>'}

/* end of season */
function calcTier(h){const a=h.aw,lg=legacy(),N=C.hist.filter(z=>z.k==='nba'),n=N.length,prev=C.tier||0,mvps=C.aw.mvp||0,
  hs=N.includes(h)?N:N.concat([h]),cnt=k=>hs.reduce((s,z)=>s+((z.aw||[]).filter(x=>x===k).length),0),
  allNba=cnt('allNba1')+cnt('allNba2'),allStars=cnt('allStar'),top=a.includes('mvp')||a.includes('allNba1');let x=0;
 /* Star: an All-Star season at a high level, or elite numbers; once a star you keep it with a slightly lower bar */
 if((a.includes('allStar')&&h.ovr>=81)||(h.ovr>=86&&h.ppg>=22)||(prev>=1&&h.ovr>=80&&(a.includes('allStar')||h.ppg>=19)))x=1;
 /* Superstar: must already be a star, elite overall, a top-5 season, and a track record of All-NBA honours */
 if(x>=1&&prev>=1&&h.ovr>=88&&lg>=55&&allStars>=2&&(top||(a.includes('allNba2')&&h.ppg>=26))&&allNba>=2)x=2;
 else if(x>=1&&prev>=2&&h.ovr>=86&&(top||a.includes('allNba2')||a.includes('allNba3')))x=2;
 /* Face of the League: already a superstar, an MVP-level season and a run of First Team honours */
 const nba1=cnt('allNba1');
 if(x===2&&prev>=2&&h.ovr>=91&&lg>=90&&mvps>=1&&nba1>=3&&(a.includes('mvp')||(a.includes('allNba1')&&h.ppg>=28)))x=3;
 else if(x===2&&prev>=3&&h.ovr>=89&&(a.includes('mvp')||a.includes('allNba1')||a.includes('allNba2')))x=3;
 /* Hall of Fame: long, decorated career */
 if(n>=10&&((x>=1&&lg>=140&&allStars>=6)||(x>=2&&mvps>=2&&lg>=100)))x=4;else if(prev===4&&x>=1)x=4;
 return x}
function finishSeason(){const S=C.S,isC=S.k==='col',o=oC(),rt=rates(myRole(),C.cur),P_=S.post;
 const st=agg(S.L,rt),po=P_&&P_.PL.length?agg(P_.PL,rt):null,wp=S.w/S.n,aw=[];let dp=0;
 const vals={ppg:st.ppg,rpg:st.rpg,apg:st.apg,w:S.w},goals=S.goals.map((g,i)=>[g[0],g[1],vals[g[0]],vals[g[0]]>=g[1],goalLv(S,i)]),met=goals.filter(g=>g[3]).length;dp+=goalDp(S,goals.map(g=>g[3]));
 const res={k:S.k,si:C.si,label:sLabel(C.si),t:S.team,age:C.age,ovr:o,min:S.min,w:S.w,l:S.l,...st,po:po?{gp:po.gp,ppg:po.ppg}:null,aw,
  out:P_.out,seed:P_.seed0||P_.seed||0,conf:P_.conf,rounds:P_.rounds.map(r=>({ri:r.ri,o:r.o,a:r.a,b:r.b,need:r.need,win:r.win,lv:r.lv})),champ:P_.champ,goals,met};
 if(isC){const sc=score(st,wp,20),col=COL[S.team];res.year=C.cyear;
  if(P_.cchamp)aw.push('confChamp');if(P_.champ)aw.push('ncaaChamp');if(P_.champ&&R()<.55+(o-70)*.02)aw.push('mop');
  const pool=awPool('col',C.si),rkSc=pool.filter(p=>p.sc>sc).length,rkCf=pool.filter(p=>p.sc>sc&&COL[p.t]&&COL[p.t].cf===col.cf).length;res.rk=rkSc+1;
  if(rkSc===0&&st.gp>=20)aw.push('ncaaPoy');if(rkSc<5)aw.push('allAmerican');else if(rkSc<10)aw.push('allAm2');else if(rkSc<15)aw.push('allAm3');if(rkCf===0)aw.push('confPoy');if(C.cyear===1&&sc>38+gauss()*3)aw.push('foy');
  let bonus=(aw.includes('ncaaPoy')?3:0)+(aw.includes('allAmerican')?1.5:aw.includes('allAm2')?1:aw.includes('allAm3')?.5:0)+(aw.includes('foy')?1:0);const far=P_.rounds.filter(r=>r.win&&r.lv!=='conf').length;bonus+=far>=4?1.5:far>=2?.5:0;if(P_.cchamp)bonus+=.75;if(P_.champ)bonus+=1.5;
  /* draft stock moves with your numbers: where your stat line ranks among all college players */
  bonus+=rkSc<3?7:rkSc<10?5:rkSc<25?3:rkSc<50?1.5:rkSc<100?0:rkSc<200?-1.5:-3;
  dp+=(aw.includes('ncaaPoy')?1:0)+(aw.includes('allAmerican')?1:0);res.cf=col.cf;
  aw.forEach(a=>C.aw[a]=(C.aw[a]||0)+1);C.dp+=dp;res.dp=dp;res.dev=develop();res.proj=stockPick(bonus);C.proj=res.proj}
 else{const sc=score(st,wp,25),gp=st.gp,prev=[...C.hist].reverse().find(h=>h.k==='nba'),rookie=!prev;
  if(P_.champ)aw.push('nbaChamp');if(P_.champ&&R()<(o>=84?.85:o>=76?.45:.15))aw.push('fmvp');
  /* awards follow the numbers: your stat line is ranked against every player in the league */
  const pool=awPool('nba',C.si),rkSc=pool.filter(p=>p.sc>sc).length,best=pool.reduce((m,p)=>Math.max(m,p.sc),0);
  if(gp>=65&&wp>.5&&rkSc===0&&sc>=best+Math.min(C.aw.mvp||0,8)*.4)aw.push('mvp');
  if(gp>=65){if(rkSc<5)aw.push('allNba1');else if(rkSc<10)aw.push('allNba2');else if(rkSc<15)aw.push('allNba3')}
  if(S.asb?S.asb.sel:(gp>=45&&rkSc<24+Math.floor((C.fame||0)/12)))aw.push('allStar');
  if(S.cup&&S.cup.st==='champ'){aw.push('cup');dp++;if(S.cup.mvp)aw.push('cupMvp')}
  if(S.asb&&S.asb.aw){S.asb.aw.forEach(a=>aw.push(a));dp+=S.asb.dp||0}if(rookie&&sc>36+gauss()*4)aw.push('roy');if(rookie&&gp>=40){const rs=sc+gauss()*2.5;if(aw.includes('roy')||rs>28)aw.push('allRook1');else if(rs>21)aw.push('allRook2')}
  const ds=st.spg*3+st.bpg*3+st.rpg*.3+defR(C.pos,C.cur)*1.2,rkDs=pool.filter(p=>p.ds>ds).length;if(gp>=65&&rkDs===0)aw.push('dpoy');
  if(gp>=65){if(rkDs<5)aw.push('allDef1');else if(rkDs<10)aw.push('allDef2')}
  if(gp>=65&&C.cur[9]*1.6+st.ppg*.35+wp*5>29+gauss()*1.5)aw.push('clutch');
  if(prev&&st.ppg-prev.ppg>=5&&o-prev.ovr>=4&&R()<.65)aw.push('mip');if(gp>=65&&st.ppg>pool.reduce((m,p)=>Math.max(m,p.ppg),0))aw.push('scoring');
  dp+=(aw.includes('mvp')?2:0)+(aw.some(a=>a.startsWith('allNba'))?1:0)+(aw.includes('allStar')?1:0)+(aw.includes('roy')?1:0);
  aw.forEach(a=>C.aw[a]=(C.aw[a]||0)+1);C.hist.push(Object.assign({},res));
  res.tierB=C.tier;C.tier=calcTier(res);res.tierA=C.tier;C.hist.pop();
  C.dp+=dp;res.dp=dp;res.dev=develop();res.sal=C.nba.c.sal;C.nba.c.y--}
 const slim=Object.assign({},res);delete slim.rounds;delete slim.goals;
 C.hist.push(slim);C.last=res;C.S=null;C.si++;C.news=null;phase('sdone')}

/* ---------- combine & draft ---------- */
const DRILLS={E:[['d_shoot',{k:'shot',shots:5,tr:[0]}],['d_lane',{k:'drive',cones:1,tr:[3,5]}],['d_sprint',{k:'mash',mode:'run',tr:[5]}]],L:[['d_post',{k:'read',set:'post',tr:[1,7,8]}],['d_vert',{k:'mash',mode:'jump',tr:[6]}],['d_sprint',{k:'mash',mode:'run',tr:[5,6]}]]};
function toCombine(){if(C.start==='nba'&&!C.col){const s=.6*oC()+.4*oP();C.proj=clamp(Math.round(61-(s-58)*2),1,61)}
 C.comb={d:DRILLS[C.pos].map(x=>({id:x[0],best:null,n:0})),avg:null};phase('combine')}
function runDrill(i){const d=C.comb.d[i],x=DRILLS[C.pos][i];if(d.n>=2)return;const q=x[1].tr.reduce((a,j)=>a+C.cur[j],0)/x[1].tr.length/11;
 mgOpen(Object.assign({},x[1],{q,title:t(x[0]),kicker:t('combT'),showScore:true}),res=>{d.n++;d.best=Math.max(d.best==null?0:d.best,res.score);
  if(C.comb.d.every(z=>z.best!=null))C.comb.avg=C.comb.d.reduce((a,z)=>a+z.best,0)/C.comb.d.length;save();render()})}
function doDraft(){if(isColDraft()&&!C.conv){C.conv={b:oC(),bp:oP()};C.cur=draftConv(C.cur,C.pos);C.pot=C.pot.map((v,i)=>Math.max(C.cur[i],Math.min(11,cvR(v)+1.6)));C.conv.a=oC();C.conv.ap=oP()}
 const base=C.proj||61,cs=C.comb&&C.comb.avg!=null?C.comb.avg:.5;
 const shift=Math.round((cs-.5)*-12*(base<=10?.3:1));let k=clamp(Math.round(base+shift+gauss()*2.5),1,61);if(base>=58&&cs<.6&&R()<.5)k=61;
 const order=TIDS.slice().sort((a,b)=>C.str[a]-C.str[b]);let tm;
 if(k<=4)tm=order[ri(0,5)];else if(k<=30)tm=order[k-1];else if(k<=60)tm=order[k-31];else tm=pick(TIDS);
 const c=k<=30?{y:4,sal:Math.round((13-(k-1)*.36)*10)/10}:k<=60?{y:2,sal:1.9}:{y:1,sal:1.3};
 C.draft={k,t:tm,year:2026+C.si,iv:shuffle(TIDS.filter(x=>x!==tm)).slice(0,2).concat(tm).sort()};C.nba={t:tm,c};C.tradeSi=-1;C.age=Math.max(C.age,19);phase('draft')}
function startNBA(){C.lvl='nba';C.tier=0;C.news=null;phase('ready')}

/* ---------- NBA off-season ---------- */
const mustRet=o=>C.hist.filter(h=>h.k==='nba').length>=20||C.age>=42||(C.age>=38&&o<66)||(C.age>=36&&o<56)||(C.age>=35&&(C.dur!=null?C.dur:80)<20);
function afterNBA(){const o=oC();if(mustRet(o)){retire({k:'r_age',v:{a:C.age}});return}
 if(C.nba.c.y<=0){C.fa=genFA();if(!C.fa.length){retire({k:'r_noOffers',v:{a:C.age}});return}phase('fa')}else phase('ready')}
function genFA(){const o=oC();if(o<50||(o<56&&C.age>=34)||(o<60&&C.age>=38))return[];const base=clamp((o-62)*1.9,1.2,62),yb=C.age<29?ri(3,5):C.age<33?ri(2,3):1;
 const mk=(tm,k,m)=>{const sal=Math.round(base*m*(.95+R()*.1)*10)/10,p=k==='own'?6:5;return{t:tm,k,y:clamp(yb+ri(-1,1),1,5),sal,base:sal,p,pm:p,st:0,nt:0,w:0}};
 const me=C.nba.t,cont=TIDS.filter(x=>x!==me).sort((a,b)=>C.str[b]-C.str[a]).slice(0,6),c=pick(cont),pay=pick(TIDS.filter(x=>x!==me&&x!==c&&!cont.slice(0,3).includes(x)));
 return[mk(me,'own',1),mk(c,'cont',.85),mk(pay,'pay',1.15)]}
const ctr=c=>t('contract',{y:c.y,s:f1(c.sal)})+(c.st?' · '+t('ctSt'):'')+(c.nt?' · '+t('ctNt'):'');
function sign(i){const f=C.fa[i];if(!f||f.w)return;const moved=f.t!==C.nba.t;C.nba.t=f.t;C.nba.c={y:f.y,sal:f.sal,st:f.st?1:0,nt:f.nt?1:0};C.fa=null;ui.fs=null;ui.faMsg=null;C.news={k:moved?'news_fa':'news_resign',v:{t:T[f.t].name,c:ctr(f)}};phase('ready')}
/* contract talks: every change spends the team's patience; at zero the team walks away */
const FA_COST={sal:1,y:1,st:2,nt:2};
function faSel(i){const f=C.fa[i];if(!f||f.w)return;ui.fs=ui.fs===i?null:i;ui.faMsg=null;render()}
function faMod(i,k,d){const f=C.fa[i];if(!f||f.w)return;const cost=FA_COST[k];let v;
 const step=Math.max(.1,Math.round(f.base)/10);
 if(k==='sal'){v=Math.round((f.sal+d*step)*10)/10;if(v<f.base*.5-.001||v>f.base*2+.001)return}
 else if(k==='y'){v=f.y+d;if(v<1||v>5)return}
 else v=f[k]?0:1;
 const alive=C.fa.filter(x=>!x.w).length;let ex=R()<(f.k==='own'?.15:.2)?1:0;if(alive<=1&&f.p-cost-ex<=0)ex=0;
 if(f.p-cost-ex<=0){
  if(alive>1){f.w=1;f.p=0;ui.fs=null;ui.faMsg=t('faGone',{t:T[f.t].name})}else ui.faMsg=t('faLast');
  save();render();return}
 f.p-=cost+ex;ui.faMsg=ex?t('faMore',{t:T[f.t].name}):null;
 if(k==='sal')f.sal=v;else if(k==='y')f.y=v;else f[k]=v;
 save();render()}
/* championship odds for a contract offer: Monte Carlo of next season (drift, standings, play-in, 4 playoff rounds) */
function ringOdds(f){const o=oC();let mn=Math.round(clamp(8+(o-55)*.95,8,37));if(f.st)mn=Math.max(mn,27);
 const key=f.t+'|'+mn;if(f.ch&&f.ch.k===key)return f.ch.v;
 const M=Math.random,G=()=>{let u=0,v=0;while(!u)u=M();while(!v)v=M();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)},N=500,me=f.t;let hit=0;
 for(let n=0;n<N;n++){const e={};TIDS.forEach(x=>e[x]=clamp(.5+(C.str[x]-.5)*.72+G()*.07,.22,.76));
  const em=clamp(e[me]+(o-70)*.012*(mn+2)/36,.1,.95);e[me]=em;
  const gp=(a,b,rb)=>clamp(.5+(e[a]-(e[b]+(b!==me&&a===me&&rb?.03*rb:0)))*1.3,.08,.92);
  const game=(a,b,rb)=>M()<gp(a,b,rb)?a:b;
  const series=(a,b,rb)=>{let x=0,y=0;while(x<4&&y<4){M()<gp(a,b,rb)?x++:y++}return x>y?a:b};
  const cw={};
  ['E','W'].forEach(cf=>{const tm=TIDS.filter(x=>T[x].conf===cf);if(!tm.length)return;
   const tab=tm.map(x=>({x,w:(()=>{let c=0;for(let i=0;i<82;i++)if(M()<e[x])c++;return c})()})).sort((a,b)=>b.w-a.w).map(z=>z.x);
   const s7=game(tab[6],tab[7]),l78=s7===tab[6]?tab[7]:tab[6],s8=game(l78,game(tab[8],tab[9]));
   const sd=[...tab.slice(0,6),s7,s8];
   const r1=[[0,7],[3,4],[2,5],[1,6]].map(p=>series(sd[p[0]],sd[p[1]],0));
   const r2=[series(r1[0],r1[1],1),series(r1[2],r1[3],1)];cw[cf]=series(r2[0],r2[1],2)});
  const ks=Object.keys(cw);if(ks.length<2)continue;if(series(cw[ks[0]],cw[ks[1]],3)===me)hit++}
 const v=Math.round(hit/N*1000)/10;f.ch={k:key,v};return v}
function faCard(f,i){const tm=T[f.t],open=ui.fs===i&&!f.w,yw=n=>P.lang==='it'?(n>1?'anni':'anno'):(n>1?'yrs':'yr');
 const dots='●'.repeat(Math.max(0,f.p))+'○'.repeat(Math.max(0,(f.pm||f.p)-f.p));
 const bd=(f.st?`<em class="fab">${t('ctSt')}</em>`:'')+(f.nt?`<em class="fab">${t('ctNt')}</em>`:'');
 const hd=`<button class="offer" style="--oc:${tm.c1}" id="fa${i}" onclick="faSel(${i})" aria-expanded="${open}"><span class="sw"></span><span class="oi"><b>${esc(tm.name)}</b><small>${t('off_'+f.k)}</small><span class="ring">🏆 ${t('faRing')}: <em>${f.w?'—':ringOdds(f).toFixed(1)+'%'}</em></span>${bd?`<span class="fabs">${bd}</span>`:''}</span><span class="or"><b>$${f1(f.sal)}M</b><small>${f.y} ${yw(f.y)}</small></span></button>`;
 if(f.w)return`<div class="fac gone">${hd.replace('class="offer"','class="offer" disabled')}<div class="fapat">${t('faWd')}</div></div>`;
 const wr=n=>f.p-n<=0,cs=n=>wr(n)?`<small class="risk">${t('faRisk')}</small>`:`<small>${t('faCost',{n})}</small>`;
 const row=(lb,val,k,cost)=>`<div class="farow"><span>${lb}${cs(cost)}</span><div class="fastep"><button class="btn sm" id="fa${k}m${i}" onclick="faMod(${i},'${k}',-1)">−</button><b>${val}</b><button class="btn sm" id="fa${k}p${i}" onclick="faMod(${i},'${k}',1)">+</button></div></div>`;
 const tg=(lb,k,cost)=>`<div class="farow"><span>${lb}${cs(cost)}</span><button class="btn sm fatg ${f[k]?'on':''}" id="fa${k}${i}" onclick="faMod(${i},'${k}',0)">${f[k]?t('faOn'):t('faOff')}</button></div>`;
 return`<div class="fac ${open?'open':''}">${hd}<div class="fapat" title="${t('faPat')}">${t('faPat')} <span class="fad">${dots}</span></div>${open?`<div class="fapanel">${row(t('faSal'),'$'+f1(f.sal)+'M','sal',FA_COST.sal)}${row(t('faYrs'),f.y+' '+yw(f.y),'y',FA_COST.y)}${tg(t('ctSt'),'st',FA_COST.st)}${tg(t('ctNt'),'nt',FA_COST.nt)}<p class="mute small">${t('faHint')}</p><button class="btn pri full" id="faS${i}" onclick="sign(${i})">${t('faSign')}</button></div>`:''}</div>`}
function askTrade(){ui.dlg={t:t('tradeQ'),ok:'doTrade'};render()}
function doTrade(){if(C.tradeSi===C.si)return;C.tradeSi=C.si;const old=C.nba.t,cont=TIDS.filter(x=>x!==old).sort((a,b)=>C.str[b]-C.str[a]).slice(0,8);
 const tm=R()<.7?pick(cont):pick(TIDS.filter(x=>x!==old));C.nba.t=tm;C.news={k:'news_traded',v:{o:T[old].name,t:T[tm].name}};save();render()}
function askRetire(){ui.dlg={t:t('retireQ'),ok:'retireNow'};render()}
function retireNow(){retire({k:'r_own'})}
function retire(msg){const N=C.hist.filter(h=>h.k==='nba'),tot=k=>N.reduce((a,h)=>a+h[k]*h.gp,0),gp=N.reduce((a,h)=>a+h.gp,0),lg=legacy();
 C.ret={msg,gp,pts:tot('ppg'),reb:tot('rpg'),ast:tot('apg'),legacy:Math.round(lg),hof:lg>=110&&N.length>=8,seasons:N.length};
 const albo=store.get(ALBO)||[];albo.push({name:C.name,pos:C.pos,legacy:C.ret.legacy,hof:C.ret.hof,ppg:gp?C.ret.pts/gp:0,rings:C.aw.nbaChamp||0,mvp:C.aw.mvp||0,seasons:N.length,teams:[...new Set(N.map(h=>h.t))],pot:oP(),when:Date.now()});
 store.set(ALBO,albo.sort((x,y)=>y.legacy-x.legacy).slice(0,30));C.S=null;phase('retired')}

/* ---------- development points & camp ---------- */
/* every step up to A costs 1 point; from A on the cost grows by one per grade: A+ 2, S 3 (doubled from age 30) */
const upCost=i=>{const n=nextLv(C.cur[i]);if(n==null)return 99;const g=GR[n],b=g==='S'?5:g==='A+'?3:g[0]==='A'?2:1;return C.age>=30?Math.ceil(b*1.5):b};
function up(i){const n=nextLv(C.cur[i]);if(n==null)return;const c=upCost(i);if(C.dp<c)return;C.dp-=c;C.cur[i]=n;if(C.cur[i]>C.pot[i])C.pot[i]=C.cur[i];save();render()}
function runCamp(){if(C.campSi===C.si)return;const ty=pick(KMT[C.pos]),sp=KMS[ty],q=sp.tr.reduce((a,i)=>a+C.cur[i],0)/sp.tr.length/11;
 mgOpen(Object.assign({},sp,{q,title:t('km_'+ty),desc:t('km_'+ty+'D'),kicker:t('campT'),shots:sp.k==='shot'?3:1}),res=>{C.campSi=C.si;C.campOk=res.ok;if(res.ok)C.dp++;save();render()})}


/* ---------- save transfer (no account needed) ---------- */
const b64e=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s)};
const b64d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function packSave(){const c0=store.get(LS);if(c0){delete c0.p3d;delete c0.p3dK}const j=JSON.stringify({v:1,c:c0,a:store.get(ALBO)||[]}),u=new TextEncoder().encode(j);
 if(window.CompressionStream){try{const z=new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());return'HB1:'+b64e(z)}catch(e){}}return'HB0:'+b64e(u)}
async function unpackSave(code){code=(code||'').trim().replace(/\s+/g,'');let u;
 if(code.startsWith('HB1:')){u=new Uint8Array(await new Response(new Blob([b64d(code.slice(4))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
 else if(code.startsWith('HB0:'))u=b64d(code.slice(4));else throw new Error('bad');
 const o=JSON.parse(new TextDecoder().decode(u));if(!o||o.v!==1)throw new Error('bad');return o}
async function xferOut(){ui.xfer={mode:'out',code:'…'};render();ui.xfer.code=await packSave();render()}
function xferIn(){ui.xfer={mode:'in',err:''};render()}
function xferCopy(){const c=ui.xfer.code;try{navigator.clipboard.writeText(c).then(()=>{ui.xfer.copied=1;render()}).catch(()=>{selCode()})}catch(e){selCode()}}
function selCode(){const e=document.getElementById('xcode');if(e){e.focus();e.select()}}
function xferFile(){const b=new Blob([ui.xfer.code],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='hoop-builder-save.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function xferPick(inp){const f=inp.files&&inp.files[0];if(!f)return;f.text().then(x=>{const e=document.getElementById('xcode');if(e)e.value=x})}
async function xferApply(){const e=document.getElementById('xcode');try{const o=await unpackSave(e?e.value:'');if(o.c)store.set(LS,o.c);store.set(ALBO,o.a||[]);C=store.get(LS);migAttr(C);migTier(C);if(C)store.set(LS,C);if(C&&C.look)C.look=normLook(C.look);ui.xfer=null;ui.screen='home';render();toast(t('xOk'))}catch(err){ui.xfer.err=t('xBad');render()}}
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
function xferDlg(){const x=ui.xfer;return`<div class="ov" onclick="if(event.target===this){ui.xfer=null;render()}"><div class="dlg xfer" role="dialog">
 <h3>${t(x.mode==='out'?'xOutT':'xInT')}</h3><p class="mute small">${t(x.mode==='out'?'xOutD':'xInD')}</p>
 <textarea id="xcode" class="inp code" ${x.mode==='out'?'readonly onclick="this.select()"':''} placeholder="HB1:…">${x.mode==='out'?esc(x.code):''}</textarea>
 ${x.err?`<p class="err">${esc(x.err)}</p>`:''}
 ${x.mode==='out'?`<div class="row2"><button class="btn" onclick="xferFile()">${t('xFile')}</button><button class="btn pri" onclick="xferCopy()">${x.copied?t('xCopied'):t('xCopy')}</button></div>`
 :`<label class="btn full filebtn">${t('xPick')}<input type="file" accept=".txt,text/plain" onchange="xferPick(this)" hidden></label><div class="row2"><button class="btn" onclick="ui.xfer=null;render()">${t('cancel')}</button><button class="btn pri" id="xApply" onclick="xferApply()">${t('xLoad')}</button></div>`}
 ${x.mode==='out'?`<button class="btn ghost full" onclick="ui.xfer=null;render()">${t('done')}</button>`:''}</div></div>`}
/* ---------- components ---------- */
function ring(o,p){const r=26,L=2*Math.PI*r,a=o/99,b=p/99,ang=b*2*Math.PI-Math.PI/2;
 return`<div class="ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="rb"/><circle cx="32" cy="32" r="${r}" class="rf" stroke-dasharray="${a*L} ${L}" transform="rotate(-90 32 32)"/><line x1="${32+20*Math.cos(ang)}" y1="${32+20*Math.sin(ang)}" x2="${32+31*Math.cos(ang)}" y2="${32+31*Math.sin(ang)}" class="rt"/></svg><b>${o}</b><small>OVR</small></div>`}
const durV=()=>C&&C.dur!=null?C.dur:80,durL11=()=>clamp(durV()/100*11,0,11);
const durBar=upOn=>`<div class="br" style="--cc:${CATC.p}"><span>${t('durL')}</span><i><u style="width:${durV()}%"></u></i><b class="g ${gcls(durL11())}">${GR[durL11()]}</b>${upOn?'<span class="up ph"></span>':''}</div>`;
function card(opt={}){const r=C.cur,p=C.pot,upOn=opt.up&&C.dp>0;
 return`<section class="pc"><div class="pch">${portrait(C.look,jc(),"pcav")}<div class="pcid"><div class="pcn">${esc(C.name)}</div><div class="mute small">${roleTag(myRole())} · ${t('ageN',{n:C.age})} · ${C.height} ${t('cm')}</div><div class="arch">${esc(arch())}</div></div>${ring(oC(),oP())}</div>
 <div class="pcm"><span>${t('ceilingN',{n:oP()})}${ncaaScale()?` · <b class="ncaa">${t('ncaaScale')}</b>`:''}</span>${C.lvl==='nba'?`<span class="tier t${C.tier}">${t('tiers')[C.tier]}</span>`:''}</div>
 <div class="bars">${byCat([...Array(10).keys()]).map(([cg,ix])=>catH(cg)+ix.map(i=>{const v=r[i],c=upCost(i);return`<div class="br${isSpec(i)?' spec':''}${opt.shine&&isSpec(i)?' shine':''}" style="--cc:${CATC[cg]}"><span>${trn(i)}${specM(i)}</span><i><u style="width:${v/11*100}%"></u><s style="left:${p[i]/11*100}%"></s></i><b class="g ${gcls(v)}">${GR[v]}</b>${upOn?(v<11?`<button class="up" ${C.dp<c?'disabled':''} onclick="up(${i})" aria-label="+">+${c}</button>`:'<span class="up ph"></span>'):''}</div>`}).join('')+(cg==='p'?durBar(upOn):'')).join('')}</div>
 <div class="legend">${t('barLegend')}${C.spec&&C.spec.length?` · ✦ ${t('specT')}`:''}</div></section>`}
const tiles=s=>`<div class="tiles">${[['st_pts',f1(s.ppg)],['st_reb',f1(s.rpg)],['st_ast',f1(s.apg)],['st_stl',f1(s.spg)],['st_blk',f1(s.bpg)],['st_fg',pct(s.fg)]].map(x=>`<div class="tile"><b>${x[1]}</b><small>${t(x[0])}</small></div>`).join('')}</div>`;
const awl=a=>t('aw')[a]||a;
const awards=a=>a&&a.length?`<div class="chips">${a.map(x=>`<span class="chip gold">🏆 ${esc(awl(x))}</span>`).join('')}</div>`:'';
const hdr=title=>`<div class="top"><h2>${title}</h2></div>`;
function goHome(){ui.dlg=null;ui.xfer=null;go('home')}
const HOMEI=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 11.2 12 4l9 7.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v9.5h4.5v-5.5h3v5.5H18V10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
/* restart the attribute draft from scratch (only before the career starts) */
function askRebuild(){ui.dlg={t:t('rebuildQ'),ok:'rebuild'};render()}
function rebuild(){if(!C||!['build','built'].includes(C.phase))return;Object.assign(C,{slots:Array(10).fill(null),resp:{team:1,player:1},spin:null,spec:[]});delete C.pot;delete C.cur;ui.od=null;phase('build')}
const newsBox=()=>C.news?`<div class="note">${esc(t(C.news.k,C.news.v))}</div>`:'';
function histTable(){if(!C.hist.length)return'';return`<div class="sec"><h3>${t('careerT')}</h3><div class="tw"><table><tr><th>${t('h_season')}</th><th>${t('h_team')}</th><th>${t('h_age')}</th><th>OVR</th><th>${t('h_pts')}</th><th>${t('h_reb')}</th><th>${t('h_ast')}</th><th>${t('h_wl')}</th><th>${t('h_aw')}</th></tr>${C.hist.map(h=>`<tr><td>${h.label}</td><td>${esc(h.t)}${h.k==='col'?' <span class="mute">NCAA</span>':''}</td><td>${h.age}</td><td>${h.ovr}</td><td>${f1(h.ppg)}</td><td>${f1(h.rpg)}</td><td>${f1(h.apg)}</td><td>${h.w}-${h.l}</td><td>${h.aw.length?h.aw.length+' 🏆':''}</td></tr>`).join('')}</table></div></div>`}
function trophyCase(){const k=Object.keys(C.aw);if(!k.length)return'';return`<div class="sec"><h3>${t('trophyT')}</h3><div class="chips">${k.map(x=>`<span class="chip gold">${C.aw[x]>1?C.aw[x]+'× ':''}${esc(awl(x))}</span>`).join('')}</div></div>`}
const actions=h=>`<div class="actions">${h}</div>`;
const seg=(g,n)=>{const k=Math.ceil(n/BLK);return`<div class="seg">${Array.from({length:k},(_,j)=>{const a=j*BLK,b=Math.min(a+BLK,n),f=clamp((g-a)/(b-a),0,1);return`<i><u style="width:${f*100}%"></u></i>`}).join('')}</div>`};

/* ---------- screens ---------- */
const BALL=`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" class="bf"/><g fill="none" class="bl" stroke-width="3"><path d="M2 32h60M32 2v60"/><path d="M11 11c9 9 9 33 0 42M53 11c-9 9-9 33 0 42"/></g></svg>`;
function scHome(){const albo=store.get(ALBO)||[],live=C&&C.phase!=='retired';
 const seg2=(k,opts)=>`<div class="segc">${opts.map(o=>`<button class="${P[k]===o[0]?'on':''}" onclick="setPref('${k}','${o[0]}')">${o[1]}</button>`).join('')}</div>`;
 return`<header class="hero">${BALL}<h1>Hoop <span>Builder</span></h1><p>${t('tagline')}</p></header>
 ${live?`<section class="card resume"><div class="resh">${C.look?portrait(C.look,jc(),"sm"):""}<div><div class="kick">${t('inProgress')}</div><div class="rn">${esc(C.name)}</div><div class="mute small">${t('posSh')[C.pos]} · ${t('ageN',{n:C.age})}${C.cur?' · OVR '+oC():''}${C.lvl==='nba'&&C.nba?' · '+esc(T[C.nba.t].name):C.col?' · '+esc(C.col):''}</div></div></div><button class="btn pri full" onclick="go(C.phase)">${t('resume')}</button></section>`:''}
 <div class="stack"><button class="btn ${live?'':'pri'} full" onclick="newCareer()">${t('newCareer')}</button><button class="btn full ghost" onclick="go('albo')">${t('records',{n:albo.length})}</button><button class="btn full ghost" onclick="go('goat')">🐐 ${P.lang==='it'?'Classifica GOAT':'GOAT ranking'}</button></div>
 <section class="card"><h3>${t('settings')}</h3><div class="field"><label>${t('lang')}</label>${seg2('lang',[['en','English'],['it','Italiano']])}</div>
 <div class="field"><label>${t('mgMode')}</label>${seg2('mg',[['adv',t('mgAdv')],['simple',t('mgSimple')],['off',t('mgOff')]])}<div class="mute small">${t(P.mg==='adv'?'mgAdvD':P.mg==='simple'?'mgSimpleD':'mgOffD')}</div></div><div class="field"><label>${t('xT')}</label><div class="row2 x2"><button class="btn sm" onclick="xferOut()">↑ ${t('xOut')}</button><button class="btn sm" onclick="xferIn()">↓ ${t('xIn')}</button></div><div class="mute small">${t('xD')}</div></div></section>
 <p class="foot">${t('foot')}</p>`}
function opt(k,v,title,desc){const on=ui.setup[k]===v;return`<button class="opt ${on?'on':''}" onclick="setS('${k}','${v}')" aria-pressed="${on}"><b>${title}</b><small>${desc}</small></button>`}
function nmRandom(){const F=['Marco','Luca','Andrea','Jalen','Tyrese','Darius','Malik','Nico','Leo','Isaiah','Gabriel','Mattia','Jordan','Kobe','Zion','Elia','Tommaso','Devin','Chris','Simone'],L=['Rossi','Bianchi','Carter','Johnson','Moretti','Brooks','Ricci','Williams','Greene','Colombo','Harris','Romano','Walker','Galli','Bryant','Conti','Hayes','Fontana','Price','Marino'];
 const n=F[Math.floor(Math.random()*F.length)]+' '+L[Math.floor(Math.random()*L.length)];ui.setup.name=n;const el=document.getElementById('nm');if(el){el.value=n;el.classList.remove('pop');void el.offsetWidth;el.classList.add('pop')}}
function scSetup(){const s=ui.setup;return`${hdr(t('setupT'))}
 <section class="card nmCard"><div class="field"><label for="nm" class="nmLab">✍️ ${P.lang==='it'?'Come si chiama il tuo giocatore?':'What is your player called?'}</label><div class="nmWrap"><input id="nm" class="inp nmBig" maxlength="28" placeholder="${esc(t('namePh'))}" value="${esc(s.name)}" oninput="ui.setup.name=this.value" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button type="button" class="nmDice" onclick="nmRandom()" aria-label="${P.lang==='it'?'Nome casuale':'Random name'}">🎲</button></div><small class="mute">${P.lang==='it'?'Lo vedrai sulla maglia, al draft e nella classifica GOAT. Tocca 🎲 per un nome a caso.':'You will see it on the jersey, at the draft and in the GOAT ranking. Tap 🎲 for a random name.'}</small></div></section>
 <section class="card"><h3>${t('role')}</h3><div class="opts roles5">${roleOpt('PG',P.lang==='it'?'Regia e assist, tiro da fuori, recuperi.':'Playmaking and assists, outside shot, steals.')}${roleOpt('SG',P.lang==='it'?'Il miglior realizzatore: tiro e punti.':'The scorer: shooting and points.')}${roleOpt('SF',P.lang==='it'?'Completo: punti, rimbalzi e difesa.':'All-round: points, boards and defense.')}${roleOpt('PF',P.lang==='it'?'Rimbalzi, gioco in post e tiro dalla media.':'Boards, post game and mid-range touch.')}${roleOpt('C',P.lang==='it'?'Area, rimbalzi e stoppate.':'The paint: rebounds and blocks.')}</div></section>
 <section class="card"><h3>${t('startAt')}</h3><div class="opts">${opt('start','col',t('startCol'),t('startColD'))}${opt('start','nba',t('startNba'),t('startNbaD'))}</div></section>
 <section class="card"><h3>${t('pool')}</h3><div class="opts">${opt('pool','H',t('poolH'),t('poolHD'))}${opt('pool','C',t('poolC'),t('poolCD'))}</div>
 <label class="tog"><input type="checkbox" ${s.hide?'checked':''} onchange="ui.setup.hide=this.checked"><span><b>${t('hide')}</b><small>${t('hideD')}</small></span></label></section>
 <p class="mute small pad1">${t('rules')}</p>
 ${actions(`<button class="btn pri full" id="toWheels" onclick="startBuild()">${t('toWheels')}</button>`)}`}
const HR={E:[183,206],L:[203,224]};
function setLook(k,v){if(k==='num')v=clamp(parseInt(v)||0,0,99);if(k==='height'){C.height=+v;save();const e=document.getElementById('hv');if(e)e.textContent=v+' '+t('cm');return}C.look[k]=v;save();render()}
function setAcc(a){const s=C.look.accs||(C.look.accs=[]),i=s.indexOf(a);if(i<0)s.push(a);else s.splice(i,1);save();render()}
function lookDone(){if(C.phase==='look')phase('build');else go(C.phase)}
const LTABS=['look','hair','tat','gear'];
function setTat(z,d){C.look.tat[z]=d;ui.lv=['rl','ll'].includes(z)||['ra','la'].includes(z)?(ui.lv||'front'):ui.lv;save();render()}
function togAcc(k,v){ui.ac=ui.ac||{};ui.ac[k]=!!v;render()}
function setTT(v){C.look.tt=String(v||'').slice(0,14);save();render()}
function scLook(){C.look=normLook(C.look);const L=C.look,cr=C.phase==='look',jc_=jc(),tab=LTABS.includes(ui.lt)?ui.lt:'look';
 const sw=(k,arr,col)=>`<div class="sws">${arr.map((v,i)=>{const num=['skin','hc','shoe','ec','tc','bc','hc2','gc','sk','so','cs'].includes(k),val=num?i:v,on=num?(L[k]==null?0:L[k])===val:L[k]===val;return`<button class="swb ${on?'on':''}" aria-label="${k} ${i}" style="${col(v,i)}" onclick="setLook('${k}',${num?val:`'${val}'`})"></button>`}).join('')}</div>`;
 const thumbs=(k,arr,names,vb,extra={})=>`<div class="lths">${arr.map((v,i)=>{const Lv=Object.assign({},L,extra,{[k]:v});return`<button class="lth ${(L[k]==null?arr[0]:L[k])===v?'on':''}" onclick="setLook('${k}','${v}')">${portrait(Lv,jc_,'th',{vb,bg:false,expr:k==='expr'?v:extra.expr})}<small>${esc(names[i])}</small></button>`}).join('')}</div>`;
 const bandBg=v=>v==='none'?'background:repeating-linear-gradient(45deg,var(--sf2) 0 6px,var(--ln) 6px 8px)':v==='team'?`background:${jc_[1]};outline:2px dashed ${jc_[0]};outline-offset:-5px`:`background:${v}`;
 const F=(lab,body)=>`<div class="field"><label>${lab}</label>${body}</div>`;
 const acc=(k,ti,bd,body,def,sub)=>{const o=ui.ac&&ui.ac[k]!=null?ui.ac[k]:!!def;return`<div class="acc ${sub?'sub ':''}${o?'open':''}"><button class="acch" onclick="togAcc('${k}',${o?0:1})" aria-expanded="${o}"><span>${ti}</span>${bd?`<em>${bd}</em>`:''}<i>▾</i></button>${o?`<div class="accb">${typeof body==='function'?body():body}</div>`:''}</div>`};
 const chips=(ids,lab)=>`<div class="lchips">${ids.map(a=>`<button class="lchip ${hasAcc(L,a)?'on':''}" onclick="setAcc('${a}')">${esc(t('accN')[ACCS.indexOf(a)])}</button>`).join('')}</div>`;
 const chipK=(k,names,def)=>`<div class="lchips">${names.map((n,i)=>`<button class="lchip ${(L[k]==null?def||0:L[k])===i?'on':''}" onclick="setLook('${k}',${i})">${esc(n)}</button>`).join('')}</div>`;
 const hairNm=h=>t('hairN')[HAIRS.indexOf(h)]||h,hcBg=v=>`background:${v}`;
 const VBH='21 3 58 62',VBF='25 17 50 50',VBE='31 29 38 20',VBN='36 38 28 24';
 const P={body:()=>F(t('lk_skin'),sw('skin',SKIN,v=>`background:${v}`))+(cr?`<div class="field"><label>${t('lk_h')} · <b id="hv">${C.height} ${t('cm')}</b></label><small class="mute">${roleTag(myRole())}: ${P.lang==='it'?'statura fissa del ruolo':'fixed height for the position'}</small></div>`:'')+
   `<div class="field"><label for="lnum">${t('lk_num')}</label><input id="lnum" class="inp num" type="number" inputmode="numeric" min="0" max="99" value="${L.num}" onchange="setLook('num',this.value)"></div>`,
  face:()=>F(t('lk_face'),thumbs('face',FACESH,t('faceN'),VBH,{hair:'bald',beard:'none',band:'none',accs:[]}))+F(t('lk_mark'),thumbs('mark',MARKS,t('markN'),VBF))+F(t('lk_ears'),`<div class="lchips">${[0,1,2].map(i=>`<button class="lchip ${(L.ears==null?1:L.ears)===i?'on':''}" onclick="setLook('ears',${i})">${esc(t('earsN')[i])}</button>`).join('')}</div>`),
  eyes:()=>F(t('lk_eyes'),thumbs('eyes',EYES,t('eyesN'),VBE,{accs:[]}))+F(t('lk_ec'),sw('ec',EYEC,v=>`background:radial-gradient(circle,#0d0a08 0 22%,${v} 24% 62%,#fbf8f2 64%)`))+F(t('lk_brows'),thumbs('brows',BROWS,t('browsN'),VBE,{accs:[]})),
  feat:()=>F(t('lk_expr'),thumbs('expr',EXPRS,t('exprN'),VBF))+F(t('lk_nose'),thumbs('nose',NOSES,t('noseN'),VBN))+F(t('lk_mouth'),thumbs('mouth',MOUTHS,t('mouthN'),VBN,{beard:'none'})),
  hair:(()=>{const ac=t('acN'),hs=L.hair,hgrp=HAIRG.find(g=>g[1].includes(hs)),hcb=v=>`<i class="sw1" style="background:${v}"></i>`;
   const bd={mus:['mustache','handlebar','soulpatch','circle'],goat:['goatee','vandyke','anchor'],full:['chinstrap','full','long','boxed'],side:['sideburns','chops'],stub:['stubble']};
   const thB=ids=>`<div class="lths">${ids.map(v=>{const Lv=Object.assign({},L,{beard:v,accs:[]});return`<button class="lth ${L.beard===v?'on':''}" onclick="setLook('beard','${v}')">${portrait(Lv,jc_,'th',{vb:VBF,bg:false})}<small>${esc(t('beardN')[BEARDS.indexOf(v)])}</small></button>`}).join('')}</div>`;
   const thH=ids=>`<div class="lths">${ids.map(h=>{const Lv=Object.assign({},L,{hair:h,band:'none',bs:'band',accs:[]});return`<button class="lth ${hs===h?'on':''}" onclick="setLook('hair','${h}')">${portrait(Lv,jc_,'th',{vb:VBH,bg:false})}<small>${esc(hairNm(h))}</small></button>`}).join('')}</div>`;
   return {st:acc('h_st',ac.hair_st,esc(hairNm(hs)),()=>HAIRG.map(([g,ids])=>acc('h_g'+g,t('hgN')[g],ids.includes(hs)?esc(hairNm(hs)):'',()=>thH(ids),g===(hgrp&&hgrp[0]),1)).join(''),true),
    hc:acc('h_hc',ac.hair_hc,hcb(HAIRC[L.hc]||HAIRC[0]),()=>sw('hc',HAIRC,hcBg)),
    hl:acc('h_hl',ac.hair_hl,esc(t('hlN')[Math.max(0,HLN.indexOf(L.hl||'none'))]),()=>thumbs('hl',HLN,t('hlN'),VBH,{accs:[],band:'none'})),
    hm:acc('h_hm',ac.hair_hm,esc(t('hmN')[Math.max(0,HLM.indexOf(L.hm||'none'))]),()=>thumbs('hm',HLM,t('hmN'),VBH,{hc2:L.hc2==null?11:L.hc2,accs:[],band:'none'})+(L.hm&&L.hm!=='none'?F(t('lk_hc2'),sw('hc2',HAIRC,hcBg)):'')),
    bd:acc('h_bd',ac.hair_bd,esc(L.beard==='none'?t('beardN')[0]:t('beardN')[BEARDS.indexOf(L.beard)]||''),()=>`<div class="lths"><button class="lth ${L.beard==='none'?'on':''}" onclick="setLook('beard','none')">${portrait(Object.assign({},L,{beard:'none',accs:[]}),jc_,'th',{vb:VBF,bg:false})}<small>${esc(t('beardN')[0])}</small></button></div>`+Object.keys(bd).map(g=>acc('h_b'+g,t('bdgN')[g],bd[g].includes(L.beard)?esc(t('beardN')[BEARDS.indexOf(L.beard)]):'',()=>thB(bd[g]),bd[g].includes(L.beard),1)).join('')+F(t('lk_bc'),`<div class="sws"><button class="swb ${L.bc>=0?'':'on'}" aria-label="${esc(t('bcSame'))}" title="${esc(t('bcSame'))}" style="background:linear-gradient(135deg,${HAIRC[L.hc]||HAIRC[0]} 50%,var(--sf2) 50%)" onclick="setLook('bc',-1)"></button>${HAIRC.map((v,i)=>`<button class="swb ${L.bc===i?'on':''}" aria-label="bc ${i}" style="background:${v}" onclick="setLook('bc',${i})"></button>`).join('')}</div>`))}})(),
  tat:(()=>{const z=TZ.includes(ui.tz)?ui.tz:'ra',sk=SKIN[L.skin]||SKIN[3],fc=z==='face',ac=t('acN'),cur=L.tat[z]||'none',nm=d=>esc(t('tatN')[d]||d),
   th=d=>`<button class="lth ${cur===d?'on':''}" onclick="setTat('${z}','${d}')"><svg class="av th" viewBox="-3 -2 26 34" aria-hidden="true"><rect x="-3" y="-2" width="26" height="34" fill="${sk}"/>${d==='none'?`<path d="M2 8 L18 24 M18 8 L2 24" stroke="${shade(sk,-.3)}" stroke-width="1.6"/>`:`<g opacity=".9">${tatArt(d,L,fc)}</g>`}</svg><small>${nm(d)}</small></button>`,
   al=TATZ[z],inkb=(v,i)=>i>=TCOL?'background:conic-gradient(#c8323c,#e8923a,#e7bf3a,#2f8a52,#2f6fc0,#c8323c)':`background:${v}`,
   cats=['sym','band','sleeve','text'].map(g=>[g,tatSubFor(g,al)]).filter(x=>x[1].length),
   dsg=fc||z==='neck'&&false?`<div class="lths">${al.map(th).join('')}</div>`:`<div class="lths">${th('none')}</div>`+cats.map(([g,subs])=>acc('t_'+z+g,esc(t('tcN')[g]),subs.some(s=>s[1].includes(cur))?nm(cur):'',()=>subs.map(([sid,ds])=>acc('t_'+z+sid,esc(t('tsN')[sid]),ds.includes(cur)?nm(cur):'',()=>`<div class="lths">${ds.map(th).join('')}</div>`,ds.includes(cur),1)).join(''),subs.some(s=>s[1].includes(cur)))).join(''),
   zg=[['arm',['ra','la','rf','lf']],['leg',['rl','ll']],['head',['neck','face']]],
   hasT=al.includes('custom');
   return {z:acc('t_z',ac.tat_z,esc(t('tzN')[z]),()=>`<div class="lchips">${TZ.map(k=>`<button class="lchip ${k===z?'on':''}${(L.tat[k]||'none')!=='none'?' has':''}" onclick="ui.tz='${k}';render()">${esc(t('tzN')[k])}${(L.tat[k]||'none')!=='none'?' ✓':''}</button>`).join('')}</div>`,true),
    d:acc('t_d',ac.tat_d,cur!=='none'?nm(cur):'',()=>dsg,true),
    t:(hasT?acc('t_t',ac.tat_t,L.tt?esc(L.tt):'',()=>`<input class="txin" maxlength="14" value="${esc(L.tt||'')}" placeholder="${esc(t('lk_tt'))}" onchange="setTT(this.value)">`+F(t('lk_tf'),chipK('tf',t('tfN')))):''),
    i:acc('t_i',ac.tat_i,'',()=>F(t('lk_tink'),sw('tc',TINK,inkb))+(fc?'':F(t('lk_tsz'),`<div class="lchips">${[.75,1,1.2].map((v,i)=>`<button class="lchip ${(L.ts||1)===v?'on':''}" onclick="setLook('ts',${v})">${esc(t('tszN')[i])}</button>`).join('')}</div>`))+F(t('lk_ta'),chipK('ta',t('taN'))))}})(),
  gear:(()=>{const ac=t('acN'),gcb=(v,i)=>v?`background:${v}`:`background:${jc_[1]};outline:2px dashed ${jc_[0]};outline-offset:-5px`,sb=(v,i)=>v==='team'?bandBg('team'):`background:${v}`;
   const bandThumbs=`<div class="lths">${BSTYLES.map((v,i)=>{const Lv=Object.assign({},L,{bs:v,band:L.band==='none'||!L.band?'#e23b3b':L.band,hair:v==='durag'?'bald':L.hair,accs:[]});return`<button class="lth ${(L.bs||'band')===v?'on':''}" onclick="setLook('bs','${v}')">${portrait(Lv,jc_,'th',{vb:VBH,bg:false})}<small>${esc(t('bsN')[i])}</small></button>`}).join('')}</div>`;
   const sec=[['g_head',acc('g_head',ac.g_head,'',()=>F(t('lk_band2'),sw('band',BANDS,bandBg))+F(t('lk_bs'),bandThumbs)+F(t('lk_acc'),chips(['goggles','glasses','shades','headphones','earring','studs','hoops','nosestud','nosetape','mouthguard'])),true)],
    ['g_arm',acc('g_arm',ac.g_arm,'',()=>chips(['sleeve','wrist','bracelet','watch']))],
    ['g_leg',acc('g_leg',ac.g_leg,'',()=>chips(['knee','calf','ankle'])+F(t('lk_sk'),sw('sk',SOCKC,sb))+F(t('lk_sl'),chipK('sl',t('slN'))))],
    ['g_foot',acc('g_foot',ac.g_foot,'',()=>F(t('lk_shoe2'),sw('shoe',SHOES,(v,i)=>bandBg(v)))+F(t('lk_so'),sw('so',SOLEC,sb)))],
    ['g_neck',acc('g_neck',ac.g_neck,'',()=>chips(['chain'])+F(t('lk_cs'),sw('cs',METAL,v=>`background:${v.c}`))+F(t('lk_cp'),chipK('cp',t('cpN')))+F(t('lk_cst'),chipK('cst',t('cstN'))))],
    ['g_col',acc('g_col',ac.g_col,'',()=>F(t('lk_gc'),sw('gc',GEARC,gcb)))]];
   return {all:sec.map(x=>x[1]).join(''),m:Object.fromEntries(sec)}})()};
 const HPo=P.hair,TPo=P.tat,GSo=P.gear;P.hair=HPo.st+HPo.hc+HPo.hl+HPo.hm+HPo.bd;P.tat=TPo.z+TPo.d+TPo.t+TPo.i;P.gear=GSo.all;
 const nmOf=(arr,v,key)=>{const i=arr.indexOf(v==null?arr[0]:v);return i>=0?esc(t(key)[i]||''):''};
 const LK={body:acc('l_body',t('lt_body'),'',P.body,1),face:acc('l_face',t('lt_face'),nmOf(FACESH,L.face,'faceN'),P.face),eyes:acc('l_eyes',t('lt_eyes'),nmOf(EYES,L.eyes,'eyesN'),P.eyes),feat:acc('l_feat',t('lt_feat'),nmOf(EXPRS,L.expr,'exprN'),P.feat)};P.look=LK.body+LK.face+LK.eyes+LK.feat;
 const zk=ui.zn&&ZONES[ui.zn]?ui.zn:null;
 return`${hdr(t('lookT'),!cr)}
 ${figCard(L,jc_,zk)}${zChips(zk)}
 ${zk?`<section class="card zpan"><div class="zph"><b>${esc(t('znN')[zk])}</b><small>${esc(t('znD')[zk])}</small></div>${zonePanel(zk,{LK,HPo,TPo,GSo})}</section><button class="btn sm zall" onclick="ui.zn=null;render()">${t('znOpt')}</button>`:`<div class="ltabs" role="tablist">${LTABS.map(k=>`<button role="tab" class="ltab ${k===tab?'on':''}" onclick="ui.lt='${k}';render()">${t(k==='look'?'lt_look':'lt_'+k)}</button>`).join('')}</div>
 <section class="card">${P[tab]}</section>`}
 ${actions(`<button class="btn sm" onclick="C.look=randLook();save();render()">🎲 ${t('random')}</button><button class="btn pri full" id="lookDone" onclick="lookDone()">${cr?t('toWheels'):t('save')}</button>`)}`}
function scBuild(){const sp=C.spin,n=C.slots.filter(Boolean).length,busy=ui.busy,left=C.slots.map((s,i)=>s?null:i).filter(i=>i!=null),cur=partOvr(slotVals());
 const od=ui.od&&Date.now()-ui.od.k<1500?ui.od.d:0;
 const picked=C.slots.map((s,i)=>s?{s,i}:null).filter(Boolean);
 return`${hdr(t('buildT'))}
 <section class="card wheelbox"><div class="kick">${t('wheelT')}</div>
 <div class="reels"><div class="reel"><small>${t('wheel1')} · ${t(isColDraft()?'school':'franchise')}</small><div id="reelT" class="rv" style="--rc:${sp?tcol(sp.t):'transparent'}">${sp?esc(tname(sp.t)):'—'}</div></div>
 <div class="reel"><small>${t('wheel2')} · ${t('player')}</small><div id="reelP" class="rv p">${sp?esc(sp.n):'—'}</div></div></div>
 ${sp?`<div class="row2"><span class="kick">${t('pickTrait')}</span><span class="rsp"><button class="btn sm" ${C.resp.team?'':'disabled'} onclick="spin('team')">${t('respinT',{n:C.resp.team})}</button><button class="btn sm" ${C.resp.player?'':'disabled'} onclick="spin('player')">${t('respinP',{n:C.resp.player})}</button></span></div>
 <div class="tl picks">${byCat(left).map(([cg,ix])=>catH(cg)+ix.map(i=>{let pv='';if(!C.hide){const sv=slotVals();sv[i]=sp.r[i];const nx=partOvr(sv),d=cur==null?null:nx-cur;pv=`<small class="dlt ${d>0?'gup':d<0?'gdn':''}">→ ${nx}${d==null?'':` (${d>0?'+':''}${d})`}</small>`}else pv='<small></small>';
  return`<button class="trow pickable" style="--cc:${CATC[cg]}" onclick="lock(${i})"><span>${trn(i)}</span>${pv}<b class="g ${C.hide?'gh':gcls(sp.r[i])}">${C.hide?'?':GR[sp.r[i]]}</b></button>`}).join('')).join('')}</div>`
 :`<p class="mute small">${t('spinHint',{n:left.length})}</p>`}</section>
 <section class="card mybuild"><div class="row2"><h3>${t('yourBuild')}</h3><span class="povr ${od>0?'gup':od<0?'gdn':''}"><small>OVR</small><b>${cur==null?'—':cur}</b>${od?`<em>${od>0?'▲ +':'▼ '}${od}</em>`:''}</span><span class="pill">${n}/10</span></div>
 ${picked.length?`<div class="tl">${byCat(picked.map(x=>x.i)).map(([cg,ix])=>catH(cg)+ix.map(i=>{const sl=C.slots[i];return`<div class="trow done" style="--cc:${CATC[cg]}"><span>${trn(i)}</span><small>${esc(sl.n)}</small><b class="g ${gcls(sl.v)}">${GR[sl.v]}</b></div>`}).join('')).join('')}</div>`:`<p class="mute small">${t('buildEmpty')}</p>`}
 <div class="slots">${C.slots.map(s=>`<i class="${s?'f':''}"></i>`).join('')}</div>${n?`<button class="btn sm ghost rebtn" id="rebuildBtn" onclick="askRebuild()">↺ ${t('rebuild')}</button>`:''}</section>
 <p class="mute small pad1">${t('scale')}</p>
 ${sp?'':actions(`<button class="btn pri full" id="spinBtn" ${busy?'disabled':''} onclick="spin()">${busy?t('spinning'):t('spin')}</button>`)}`}
function scBuilt(){const sh=ui.specNew;ui.specNew=0;return`${hdr(t('builtT'))}${C.spec&&C.spec.length?`<section class="card specb${sh?' new':''}"><div class="kick">✦ ${t(C.spec.length>2?'specT3':C.spec.length>1?'specT2':'specT')}</div><h3>${C.spec.map(i=>esc(trn(i))).join(' · ')}</h3><p class="mute small">${t('specD')}</p></section>`:''}${card({shine:true})}
 <section class="card"><h3>${t('fromWho')}</h3><div class="src">${C.slots.map((s,i)=>`<div><span>${trn(i)}${specM(i)}</span><small>${esc(s.n)} · ${esc(tname(s.t))}</small><b class="g ${gcls(s.v)}">${GR[s.v]}</b></div>`).join('')}</div></section>
 <p class="mute small pad1">${t(C.start==='col'?'builtNoteCol':'builtNoteNba')}</p>
 ${actions(`<button class="btn sm" id="rebuildBtn" onclick="askRebuild()">↺ ${t('rebuild')}</button>`+(C.start==='col'?`<button class="btn pri full" onclick="toRecruit(false)">${t('toRecruit')}</button>`:`<button class="btn pri full" onclick="toCombine()">${t('toCombine')}</button>`))}`}
/* college offers: crest cards with draft exposure / freshman minutes bars; tap to select, then sign */
function colInit(n){const w=n.replace(/[^A-Za-z ]/g,'').split(' ').filter(x=>x&&!/^(of|the)$/i.test(x));return(w.length>1?w.map(x=>x[0]).join('').slice(0,3):w[0].slice(0,1)).toUpperCase()}
function colInk(hex){const h=hex.replace('#',''),r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return(r*299+g*587+b*114)/1000>150?'#14231b':'#fff'}
function colCrest(c){const ini=colInit(c.n),fs=ini.length>2?15:ini.length>1?19:24,ink=colInk(c.c);
 return`<svg class="ocrest" viewBox="0 0 48 56" aria-hidden="true"><path d="M24 2 L45 9 V27 C45 41 35 50 24 54 C13 50 3 41 3 27 V9 Z" fill="${c.c}" stroke="rgba(255,255,255,.55)" stroke-width="2"/><path d="M24 6 L41 12 V27 C41 38 33 46 24 50" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2"/><text x="24" y="${ini.length>2?33:34}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${ink}" font-family="var(--font),system-ui" letter-spacing=".5">${esc(ini)}</text></svg>`}
function pickOffer(n){ui.offSel=n;render()}
function scRecruit(){const y=C.transfer?C.cyear+1:1,it=P.lang==='it',o=oCv();
 const L=C.offers.map(n=>{const c=COL[n],m=typeof depthMin==='function'?depthMin(c.n,colMin(c.p,o,y)):colMin(c.p,o,y);return{n,c,m,fit:(c.p/5)*.55+(m/35)*.45}});
 const best=L.reduce((a,b)=>b.fit>a.fit?b:a,L[0]).n;if(!C.offers.includes(ui.offSel))ui.offSel=null;const sel=ui.offSel&&COL[ui.offSel];
 const cards=L.map(({n,c,m})=>{const on=ui.offSel===n,big=c.p>=5;return`<button class="ocard${on?' on':''}${(n===best||big)&&!on?' otg':''}" style="--oc:${c.c}" data-n="${esc(n)}" onclick="pickOffer(this.dataset.n)">
  <span class="otop">${colCrest(c)}<span class="oi"><b>${esc(n)}</b><span class="ometa"><span class="oconf">${esc(c.cf)}</span><span class="ostars">${stars(c.p)}</span></span></span><span class="orole"><b>${t(roleK(m))}</b><small>${t('mins',{n:m})}</small></span></span>
  <span class="obars"><span class="obar"><i>${it?'Vetrina Draft':'Draft exposure'}</i><u><s style="width:${c.p/5*100}%"></s></u></span><span class="obar"><i>${it?'Minuti da matricola':'Freshman minutes'}</i><u><s style="width:${Math.min(100,m/35*100)}%"></s></u></span></span>
  ${n===best?`<span class="otag">★ ${it?'Scelta consigliata':'Best fit'}</span>`:big?`<span class="otag blue">${it?'Programma d’élite':'Blue blood'}</span>`:''}${on?'<span class="ochk">✓</span>':''}</button>`}).join('');
 return`${hdr(t(C.transfer?'portalT':'offersT'))}
 <section class="ohero"><span class="oenv">✉️</span><span><b>${L.length} ${C.transfer?(it?'università interessate':'schools interested'):(it?'lettere di offerta':'scholarship offers')}</b><small>${t(C.transfer?'portalD':'offersD')}</small></span></section>
 <div class="ostack">${cards}</div>
 ${actions(sel?`<button class="btn full osign" style="--oc:${sel.c};--oi:${colInk(sel.c)}" onclick="chooseCollege(ui.offSel)">✍️ ${it?'Firma con':'Sign with'} ${esc(sel.n)}</button>`:`<button class="btn full" disabled>${it?'Scegli un’università':'Pick a school'}</button>`)}`}
function devBox(){return C.dp>0?`<section class="card devb"><div class="row2"><h3>${t('devT')}</h3><span class="pill">${t('dpHave',{n:C.dp})}</span></div><p class="mute small">${t('devD')}</p></section>`:''}
function campBox(){const done=C.campSi===C.si;return`<section class="card camp${done?'':' live'}"><div class="row2"><h3>🏋️ ${t('campT')}</h3>${done?`<span class="pill ${C.campOk?'ok':'ko'}">${C.campOk?t('campWon'):t('campLost')}</span>`:`<span class="campTag">+1 ${P.lang==='it'?'punto':'point'}</span>`}</div>${done?'':`<p class="small campD">${t('campD')}</p><button class="btn pri full campGo" id="campBtn" onclick="runCamp()">▶ ${t('campBtn')}</button>`}</section>`}
function scReady(){const isC=C.lvl==='col';let head;
 if(isC){const c=COL[C.col];head=`<header class="head" style="--tc:${c.c}"><small>${t('preseason',{s:sLabel(C.si)})}</small><h2>${esc(c.n)}</h2><div class="mute">${esc(c.cf)} · ${stars(c.p)} · ${t('years')[C.cyear-1]}</div></header>`}
 else{const tm=T[C.nba.t];head=`<header class="head" style="--tc:${tm.c1};--tc2:${tm.c2}"><small>${t('preseason',{s:sLabel(C.si)})}</small><h2>${esc(tm.name)}</h2><div class="mute">${ctr(C.nba.c)}</div></header>`}
 const canRet=!isC&&(C.age>=29||C.hist.filter(h=>h.k==='nba').length>=8);
 return`<div class="top"><button class="back" onclick="go('home')">‹ ${t('menu')}</button></div>${head}${newsBox()}
 ${isC&&C.proj?`<div class="kv"><span>${t('draftProj')}</span><b>${projL(C.proj)}</b></div>`:''}
 ${devBox()}${card({up:true})}<button class="btn sm ghost full lookbtn" onclick="go('look')">✎ ${t('customize')}</button>${campBox()}
 ${actions(`<button class="btn pri full" id="startSeason" onclick="startSeason()">${t('startSeason')}</button>${!isC&&C.tradeSi!==C.si?`<button class="btn sm" onclick="askTrade()">${t('trade')}</button>`:''}${canRet?`<button class="btn sm ghost" onclick="askRetire()">${t('retire')}</button>`:''}`)}`}
function evCard(ev){const S=C.S,a=trn(4),b=trn(5);let x,c0,c1;
 if(ev.e==='inj'){x=t('ev_injX');c0=t('ev_inj0',{n:ev.n});c1=t('ev_inj1',{a,b,m:ev.m})}
 else if(ev.e==='sac'){x=t('ev_sacX');c0=t('ev_sac0',{n:ev.n});c1=t('ev_sac1')}
 else if(ev.e==='hot'){x=t('ev_hotX');c0=t('ev_hot0',{n:ev.n});c1=t('ev_hot1')}
 else if(ev.e==='trade'){x=S.k==='col'?t('ev_tradeXc'):t('ev_tradeX',{p:ev.p,t:ev.tn});c0=t('ev_trade0',{n:ev.n});c1=t('ev_trade1')}
 else{x=t('ev_deadX');c0=t('ev_dead0');c1=t('ev_dead1')}
 return`<section class="card alert"><div class="kick">${t('evT')}</div><h3>${t('ev_'+ev.e)}</h3><p>${esc(x)}</p><div class="choices"><button class="choice" id="ev0" onclick="evChoose(0)">${esc(c0)}</button><button class="choice" id="ev1" onclick="evChoose(1)">${esc(c1)}</button></div></section>`}
function kmCard(k){const sit=t('kmSit',{x:k.x,o:oppName(k.o),s:k.s});return`<section class="card alert km"><div class="kmh">${portrait(C.look,jc(),"sm")}<div><div class="kick">${t('kmT')}</div><h3>${t('km_'+k.ty)}</h3></div></div><p>${esc(sit)}</p><p class="mute small">${t('km_'+k.ty+'D')}</p><button class="btn pri full" id="kmBtn" onclick="kmPlay()">${t('kmBtn')}</button></section>`}
function blockTable(S){const rows=S.log.slice(S.bs,S.g);if(!rows.length)return'';const L=rows.map(r=>r.ln).filter(Boolean),w=rows.filter(r=>r.win).length,av=k=>L.length?f1(L.reduce((a,x)=>a+x[k],0)/L.length):'–';const WL=t('wl');
 return`<section class="card"><div class="row2"><h3>${t('blockT',{a:S.bs+1,b:S.g})}</h3><span class="pill">${t('blockRec',{w,l:rows.length-w})}</span></div><div class="tw"><table class="bt"><tr><th>#</th><th>${t('h_opp')}</th><th></th><th>${t('h_score')}</th><th>${t('h_pts')}</th><th>${t('h_reb')}</th><th>${t('h_ast')}</th></tr>
 ${rows.map((r,j)=>`<tr><td class="mute">${S.bs+j+1}</td><td class="ell">${esc(oppName(r.o))}${r.km?' <span class="star">★</span>':''}${r.cup?` <span class="ctag">${t('cupTag')}</span>`:''}</td><td><span class="res ${r.win?'w':'l'}">${WL[r.win?0:1]}</span></td><td class="mute">${r.us}-${r.th}</td>${r.ln?`<td><b>${r.ln.pts}</b></td><td>${r.ln.reb}</td><td>${r.ln.ast}</td>`:`<td colspan="3" class="mute">${t('out')}</td>`}</tr>`).join('')}
 <tr class="avg"><td></td><td>${t('avg')}</td><td></td><td></td><td><b>${av('pts')}</b></td><td>${av('reb')}</td><td>${av('ast')}</td></tr></table></div></section>`}
function goalsBox(S){const L=S.L,g=L.length||1,v={ppg:L.reduce((a,x)=>a+x.pts,0)/g,rpg:L.reduce((a,x)=>a+x.reb,0)/g,apg:L.reduce((a,x)=>a+x.ast,0)/g,w:S.w},ed=S.g===0&&S.gb;
 const all=goalDp(S,[1,1,1]),two=Math.max(...[[1,1,0],[1,0,1],[0,1,1]].map(m=>goalDp(S,m)));
 return`<section class="card"><div class="row2"><h3>${t('goalsT')}</h3>${ed?`<span class="pill">${t('goalEdit')}</span>`:''}</div><p class="mute small">${t('goalsD2',{a:all,b:two})}</p><div class="goals">${S.goals.map((x,i)=>{const cur=v[x[0]],ok=cur>=x[1]&&S.g>0,lv=goalLv(S,i);
  return`<div class="goal lv${lv} ${ok?'ok':''}"><div class="gt"><span>${t('g_'+x[0],{n:x[1]})}</span><b>${x[0]==='w'?cur:L.length?f1(cur):'–'}</b></div>${ed?`<div class="seg">${t('glvN').map((nm,k)=>`<button class="${k===lv?'on':''} l${k}" onclick="setGoal(${i},${k})">${nm}</button>`).join('')}</div>`:`<small class="glv l${lv}">${t('glvN')[lv]}</small>`}</div>`}).join('')}</div></section>`}
function modsBox(S){const chips=[];if(S.inj>0)chips.push(`<span class="chip bad">🩹 ${t('injuredN',{n:S.inj})}</span>`);
 S.mods.forEach(m=>{const tr=Object.keys(m.tr).map(i=>`${trn(+i)} ${m.tr[i]>0?'+':''}${m.tr[i]}`).join(', '),tm=m.tm?t('teamPct',{s:(m.tm>0?'+':'')+Math.round(m.tm*100)}):'';
  chips.push(`<span class="chip ${((m.tm||0)+Object.values(m.tr).reduce((a,b)=>a+b,0))>=0?'good':'bad'}"><b>${t('mod_'+m.k)}</b> ${esc([tr,tm].filter(Boolean).join(' · '))} · <i>${m.left>900?t('restSeason'):t('leftN',{n:m.left})}</i></span>`)});
 return chips.length?`<section class="card"><h3>${t('activeT')}</h3><div class="chips">${chips.join('')}</div></section>`:''}
function pathRows(rounds,lv){return`<div class="path">${rounds.map(r=>`<div class="pr ${r.win===true?'w':r.win===false?'l':''}${r.lv==='conf'?' cf':''}"><span>${rName(r,lv)}<small> · ${esc(oppName(r.o))}</small></span><b>${r.win==null?'…':r.need===1?(r.win?'✓':'✗'):`${r.a}-${r.b}`}</b></div>`).join('')}</div>`}
function scSeason(){const S=C.S;if(!S){go(C.phase==='season'?'ready':C.phase);return''}const isC=S.k==='col',tm=isC?{name:S.team,c1:COL[S.team].c,c2:'#fff'}:T[S.team],Pp=S.post;
 let body='',act='';
 const head=`<header class="head" style="--tc:${tm.c1};--tc2:${tm.c2}"><small>${sLabel(C.si)} · ${esc(tm.name)}</small><div class="big">${S.w}-${S.l}</div>${seg(S.g,S.n)}<div class="mute small">${S.g}/${S.n}</div></header>`;
 if(S.stage==='reg'){
  body=(S.pend?pendCard(S.pend):cupLine(S))+blockTable(S)+modsBox(S)+goalsBox(S);
  if(!S.pend){if(S.g<S.be)act=`<button class="btn pri full" id="playBtn" onclick="runBlock()">${t('contGames',{a:S.g+1,b:S.be})}</button>`;
   else if(S.g<S.n)act=`<button class="btn pri full" id="playBtn" onclick="startBlock()">${t('playNext',{a:S.g+1,b:Math.min(S.g+BLK,S.n)})}</button>`;
   else act=`<button class="btn pri full" id="playBtn" onclick="startPost()">${t('toPost')}</button>`}}
 else{const lv=isC?'col':'nba',r=Pp.rounds[Pp.idx];
  const sl=isC?(Pp.seed?t('madnessSeed',{n:Pp.seed}):Pp.cseed?t('confSeedL',{n:Pp.cseed,c:Pp.cf}):''):t('seedLine',{ord:ordEn(Pp.seed0),n:Pp.seed0,c:t(Pp.conf==='E'?'east':'west')});
  body=`<section class="card"><div class="kick">${esc(sl)}</div>${Pp.out?`<h3 class="${Pp.champ?'champ':''}">${esc(outTxt(Pp.out))}</h3>`:''}${Pp.rounds.length?pathRows(Pp.rounds,lv):''}</section>`+(S.pend?pendCard(S.pend):'')+modsBox(S);
  if(!S.pend){if(!Pp.out&&r)act=`<button class="btn pri full" id="playBtn" onclick="playRound()">${t('playRound',{r:rName(r,lv),o:oppName(r.o)})}</button>`;
   else act=`<button class="btn pri full" id="playBtn" onclick="finishSeason()">${t('recap')}</button>`}}
 return`<div class="top"><button class="back" onclick="go('home')">‹ ${t('menu')}</button></div>${head}${body}${act?actions(act):''}`}
function scSDone(){const h=C.last,isC=h.k==='col',tm=isC?{name:h.t,c1:COL[h.t].c,c2:'#fff'}:T[h.t];
 const sl=isC?(h.seed?t('madnessSeed',{n:h.seed}):''):t('seedLine',{ord:ordEn(h.seed),n:h.seed,c:t(h.conf==='E'?'east':'west')});
 const d=h.dev,dx=d.after-d.before;let act;
 if(isC){const pj=C.proj?projL(C.proj):'',yN=C.cyear+1;act=`<div class="cdec"><button class="btn pri full cdBig cdDraft" id="declare" onclick="toCombine()"><span class="cdI">🏀</span><span class="cdT"><b>${t('declare')}</b><small>${pj?(P.lang==='it'?'Proiezione: ':'Projection: ')+pj:(P.lang==='it'?'Combine, poi la serata del Draft':'Combine, then Draft night')}</small></span><span class="cdA">›</span></button>${C.cyear<4?`<button class="btn full cdBig cdStay" id="stay" onclick="C.cyear++;C.news=null;phase('ready')"><span class="cdI">🎓</span><span class="cdT"><b>${t('stay')}</b><small>${P.lang==='it'?`Anno ${yN} di college · più tempo per crescere`:`College year ${yN} · more time to grow`}</small></span><span class="cdA">›</span></button><button class="btn sm ghost cdPortal" onclick="toRecruit(true)">${t('portal')}</button>`:''}</div>`}
 else act=`<button class="btn pri full" id="contBtn" onclick="afterNBA()">${t('cont')}</button>`;
 const tierLine=!isC&&h.tierA!==h.tierB?`<div class="tierchg ${h.tierA>h.tierB?'up':'dn'}">${t(h.tierA>h.tierB?'tierUp':'tierDown',{t:t('tiers')[h.tierA]})}</div>`:'';
 return`<div class="top"><button class="back" onclick="go('home')">‹ ${t('menu')}</button></div>
 <header class="head" style="--tc:${tm.c1};--tc2:${tm.c2}"><small>${h.label} · ${esc(tm.name)}</small><div class="big">${h.w}-${h.l}</div><h2 class="${h.champ?'champ':''}">${esc(outTxt(h.out))}</h2><div class="mute small">${esc(sl)}</div></header>
 ${tierLine}${h.rounds.length?`<section class="card">${pathRows(h.rounds,isC?'col':'nba')}</section>`:''}
 <section class="card"><div class="kick">${t('regSeason',{g:h.gp,m:h.min})}</div>${tiles(h)}<p class="mute small">${t('tpLine',{p:pct(h.tp),h:h.hi})}${h.po?' · '+t('poLine',{p:f1(h.po.ppg),g:h.po.gp}):''}</p>${awards(h.aw)}</section>
 <section class="card"><h3>${t('goalsT')}</h3><div class="goals">${h.goals.map(x=>`<div class="goal ${x[3]?'ok':''}"><span>${x[3]?'✓':'✗'} ${t('g_'+x[0],{n:x[1]})}${x[4]!=null&&x[4]!==1?` <small class="glv l${x[4]}">${t('glvN')[x[4]]}</small>`:''}</span><b>${x[0]==='w'?x[2]:f1(x[2])}</b></div>`).join('')}</div></section>
 <section class="card"><h3>${t('devSum')}</h3><div class="dev">${d.before} → ${d.after} <span class="${dx>=0?'up':'dn'}">${dx>=0?'+':''}${dx}</span></div>${d.spec&&d.spec.length?`<div class="pill spc">✦ ${d.spec.map(i=>esc(trn(i))+' +1').join(' · ')}</div>`:''}${h.dp?`<div class="pill ok">${t('dpEarned',{n:h.dp})}</div>`:''}${isC?`<div class="kv"><span>${t('draftProj')}</span><b>${projL(h.proj)}</b></div>`:''}${!isC&&C.nba.c.y<=0?`<p class="mute small">${t('contractOver')}</p>`:''}</section>
 ${actions(act)}`}
function scCombine(){const cb=C.comb;return`${hdr(t('combT'))}<p class="mute pad1">${t('combD')}</p>${card()}
 <section class="card"><div class="drills">${cb.d.map((d,i)=>`<div class="drill"><span><b>${t(d.id)}</b><small>${d.best==null?'—':Math.round(d.best*100)+'/100'}</small></span>${d.n===0?`<button class="btn sm pri" id="dr${i}" onclick="runDrill(${i})">${t('go')}</button>`:d.n===1?`<button class="btn sm" id="dr${i}" onclick="runDrill(${i})">${t('redo')}</button>`:`<span class="pill">${t('done')}</span>`}</div>`).join('')}</div>
 ${cb.avg!=null?`<div class="kv"><span>${t('combGrade',{g:''}).replace(/:\s*$/,'')}</span><b>${GR[cb.avg*11]}</b></div>`:''}</section>
 ${actions(`<button class="btn pri full" id="toDraft" ${cb.avg==null?'disabled':''} onclick="doDraft()">${t('toDraft')}</button>`)}`}
function scDraft(){const d=C.draft,tm=T[d.t];return`<div class="draftbg"><div class="kick">${t('draftT',{y:d.year})}</div><p class="mute small">${t('interviews',{l:d.iv.map(x=>T[x].name).join(', ')})}</p>
 ${d.k<=60?`<p>${t('pickLine',{k:d.k,t:tm.name})}</p><div class="dav">${portrait(C.look,[tm.c1,tm.c2],"big")}</div><h1 class="dn">${esc(C.name)}</h1><div class="dteam" style="--tc:${tm.c1}">${esc(tm.name)}</div><div class="pill">${t(d.k<=30?'round1':'round2')} · #${d.k}</div>`:
 `<h1 class="dn">${t('undrafted')}</h1><p>${t('undraftedD',{t:tm.name})}</p>`}
 ${C.conv?`<div class="conv"><div class="kick">${t('convT')}</div><div class="dev">${C.conv.b} → ${C.conv.a}</div><p class="mute small">${t('convD')}</p></div>`:''}<div class="kv"><span>${t('rookieDeal')}</span><b>${ctr(C.nba.c)}</b></div></div>${actions(`<button class="btn pri full" id="startNBA" onclick="startNBA()">${t('startNBA')}</button>`)}`}
function scFA(){return`${hdr(t('faT'))}<p class="mute pad1">${t('faD',{a:C.age,o:oC()})}</p><p class="mute small pad1">${t('faNeg')}</p>${ui.faMsg?`<div class="fam">${esc(ui.faMsg)}</div>`:''}<div class="stack">${C.fa.map(faCard).join('')}</div>`}
function scRetired(){const r=C.ret,p=r.gp||1,li=legIdx(r.legacy);return`<div class="draftbg"><div class="dav">${portrait(C.look,jc(),"big")}</div><div class="kick">${t('retT')}</div><h1 class="dn">${esc(C.name)}</h1><p class="mute">${esc(r.msg?t(r.msg.k,r.msg.v):'')}</p>
 <div class="pill ${r.hof?'gold':''}">${r.hof?t('hofIn'):t('hofOut')}</div></div>
 <div class="tiles"><div class="tile"><b>${r.seasons}</b><small>${t('t_seasons')}</small></div><div class="tile"><b>${Math.round(r.pts).toLocaleString(P.lang)}</b><small>${t('t_pts')}</small></div><div class="tile"><b>${esc(t('leg')[li])}</b><small>${t('t_legacy')}</small></div>
 <div class="tile"><b>${f1(r.pts/p)}</b><small>${t('t_ppg')}</small></div><div class="tile"><b>${f1(r.reb/p)}</b><small>${t('t_rpg')}</small></div><div class="tile"><b>${f1(r.ast/p)}</b><small>${t('t_apg')}</small></div></div>
 ${trophyCase()}${histTable()}${actions(`<button class="btn pri full" onclick="reallyNew()">${t('newCareer')}</button><button class="btn sm" onclick="go('albo')">${t('alboT')}</button>`)}`}
function scAlbo(){const a=store.get(ALBO)||[];return`${hdr(t('alboT'))}<p class="mute pad1">${t('alboD')}</p>${a.length?`<div class="stack">${a.map((x,i)=>`<div class="albo ${x.hof?'hof':''}"><span class="rk">${i+1}</span><span class="oi"><b>${esc(x.name)}</b><small>${t('posSh')[x.pos]} · ${t('seasonsN',{n:x.seasons})} · ${f1(x.ppg)} ${t('h_pts')}${x.rings?' · '+x.rings+'💍':''}${x.mvp?' · '+x.mvp+' MVP':''}</small></span><span class="or"><b>${esc(t('leg')[legIdx(x.legacy)])}</b><small>${x.legacy}</small></span></div>`).join('')}</div>`:`<div class="empty-st"><i>🏆</i><b>${t('alboNone')}</b><small>${P.lang==='it'?'Quando un tuo giocatore si ritira, la sua carriera entra qui con la legacy che ha costruito.':'When one of your players retires, his career lands here with the legacy he built.'}</small></div>`}`}
function dlg(){const d=ui.dlg;return`<div class="ov" onclick="if(event.target===this){ui.dlg=null;render()}"><div class="dlg" role="dialog"><p>${esc(d.t)}</p><div class="row2"><button class="btn" onclick="ui.dlg=null;render()">${t('cancel')}</button><button class="btn pri" id="dlgOk" onclick="const f=window[ui.dlg.ok];ui.dlg=null;f()">${t('confirm')}</button></div></div></div>`}

function theme(){const s=ui.screen;if(!C||['home','setup','albo','goat','fb','fbin','build','built'].includes(s)||(s==='look'&&C.phase==='look'))return'base';
 if(s==='combine'||s==='draft')return'draft';if(s==='retired')return C.ret&&C.ret.hof?'hof':'draft';
 if(s==='recruit')return'college';const lv=s==='season'&&C.S?C.S.k:(s==='sdone'||s==='awards')&&C.last?C.last.k:C.lvl;
 return lv==='col'?'college':TIERS[C.tier||0]}
function render(){if(!C&&!['home','setup','albo','goat','fb','fbin'].includes(ui.screen))ui.screen='home';
 const SC={fb:typeof scFb==='function'?scFb:scHome,fbin:typeof scFbIn==='function'?scFbIn:scHome,goat:typeof scGoat==='function'?scGoat:scHome,look:scLook,home:scHome,setup:scSetup,build:scBuild,built:scBuilt,recruit:scRecruit,ready:scReady,season:scSeason,sdone:scSDone,combine:scCombine,draft:scDraft,fa:scFA,retired:scRetired,albo:scAlbo,awards:typeof scAwards==='function'?scAwards:scHome,upg:typeof scUpg==='function'?scUpg:scHome};
 const th=theme();document.body.dataset.theme=th;const sc=C&&C.col&&COL[C.col]?COL[C.col].c:'#2f5d50';document.body.style.setProperty('--sc',sc);
 const mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content=getComputedStyle(document.body).getPropertyValue('--bg').trim()||'#f6f1e6';
 const setOv=ui.sets&&ui.screen!=='home'&&typeof scSettings==='function';
 $app.innerHTML=(ui.screen!=='home'&&!setOv?`<button class="homefab" id="homeFab" onclick="goHome()" aria-label="Home">${HOMEI}</button><button class="homefab gearfab" id="gearFab" onclick="openSet()" aria-label="${t('setT')}">${(()=>{try{return GEAR}catch(e){return'⚙'}})()}</button>`:'')+(setOv?scSettings():(SC[ui.screen]||scHome)())+(ui.dlg?dlg():'')+(ui.xfer?xferDlg():'')}
try{if(typeof ncaaFix==='function')ncaaFix()}catch(e){console.error(e)}
render();
if('serviceWorker' in navigator){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
