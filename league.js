/* Hoop Builder — league life cycle: players age and retire, the college class is drafted,
   and every retiree comes back as a new freshman (new name, new look). Current-players careers only. Loaded last. */
const FN=['Marcus','Jalen','Devon','Terrell','Caleb','Isaiah','Malik','Darius','Elijah','Xavier','Jamal','Trey','Andre','Cameron','Dominic','Jaylen','Tyrese','Kofi','Amir','Rashad','Noah','Mason','Liam','Ethan','Lucas','Owen','Gavin','Colton','Brady','Tanner','Hunter','Wyatt','Carter','Declan','Shane','Ronan','Mateo','Diego','Santiago','Rafael','Luca','Matteo','Dario','Stefan','Nikola','Luka','Marko','Ivan','Dmitri','Tomas','Anton','Viktor','Kwame','Emeka','Chidi','Tunde','Sekou','Moussa','Idris','Yusuf','Omar','Karim','Leo','Jonah','Silas','Felix','Theo','Jasper','Micah','Roman','Zane','Kai','Ezra','Rowan','Dante','Remy','Cedric','Lamar','Booker','Quincy','Reggie','Tariq','Anthony','Jordan','Tyler','Brandon','Austin','Dylan','Cole','Grant','Blake','Reid','Jace','Knox','Brooks','Beau','Hayes','Desmond','Corey','Nate','Eli','Oscar','Pablo','Joaquin','Enzo','Gianluca','Alessio','Tiago','Mikel','Aleksa','Bogdan','Jonas','Erik','Henrik','Sven'];
const LNM=['Johnson','Williams','Brown','Davis','Mitchell','Carter','Robinson','Walker','Hayes','Brooks','Coleman','Jenkins','Bryant','Powell','Henderson','Patterson','Hughes','Fleming','Sutton','Watkins','Boone','Garrison','Whitfield','Calloway','Prescott','Hollis','Thornton','Rhodes','Stokes','Merritt','Kendrick','Odom','Pruitt','Lockett','Fontaine','Beaumont','Ellison','Santos','Rivera','Morales','Castillo','Herrera','Navarro','Delgado','Ortega','Vargas','Romero','Cruz','Ferrari','Bianchi','Moretti','Greco','Lombardi','Conti','Barone','Petrovic','Jovanovic','Horvat','Kovac','Novak','Dragic','Popov','Ivanov','Sokolov','Volkov','Lindqvist','Berg','Nielsen','Hansen','Okafor','Adeyemi','Mensah','Diallo','Traore','Keita','Nkosi','Mwangi','Tembo','Hassan','Rahimi','Yilmaz','Demir','Kaya','Tanaka','Kim','Park','Nguyen','Wong','Murphy','Sullivan','Kelly','Doyle','Gallagher','Fitzgerald','Hoffman','Mueller','Schroeder','Weber','Becker','Lang','Vogel','Duval','Moreau','Laurent','Girard','Fabre','Lopes','Carvalho','Pereira','Barros','Teixeira','Stone','Frost','Banks','Cross','Shaw','Wells','Burke','Grady','Pierce','Rowe','Vance','Booth'];
const CP0={};Object.keys(CP).forEach(x=>{CP0[x]=cloneP(CP[x])});
const lgOn=()=>!!(C&&C.pool&&sp()==='C'&&C.rost);
function lookSeed(sd){const sv=RNG;RNG=mrng(sd);try{return randLook()}finally{RNG=sv}}
const nAge=(q,pos)=>{if(q.a==null)q.a=clamp(Math.round(26.5+gauss()*3.8),20,36);if(q.mr==null){q.mr=q.r.slice();q.mo=ovr(pos,q.r)}return q.a};
const cvO=(q,pos)=>ovr(pos,q.r.map(cvR));
function crInit(){if(C.cr)return;C.cr={};Object.keys(CP0).forEach(x=>{const p=cloneP(CP0[x][sp()]);['E','L'].forEach(ps=>p[ps].forEach(q=>{const u=R();q.yr=u<.3?1:u<.58?2:u<.82?3:4;q.a=17+q.yr}));C.cr[x]=p})}
function crApply(){if(!C||!C.cr)return;Object.keys(C.cr).forEach(x=>{if(CP[x])CP[x][sp()]=C.cr[x]})}
const _rdL=render;render=function(){if(lgOn()&&C.cr&&CP[Object.keys(C.cr)[0]][sp()]!==C.cr[Object.keys(C.cr)[0]])crApply();return _rdL.apply(this,arguments)};

function usedNames(){const u=new Set([C.name]);TIDS.forEach(x=>['E','L'].forEach(p=>C.rost[x][p].forEach(q=>u.add(q.n))));if(C.cr)Object.keys(C.cr).forEach(x=>['E','L'].forEach(p=>C.cr[x][p].forEach(q=>u.add(q.n))));return u}
function newName(u){for(let k=0;k<40;k++){const n=pick(FN)+' '+pick(LNM);if(!u.has(n)){u.add(n);return n}}const n=pick(FN)+' '+pick(LNM)+' Jr.';u.add(n);return n}

function ageNBA(q,pos){nAge(q,pos);const a=q.a;let g=a<=20?.55:a<=22?.4:a<=24?.22:a<=28?.04:a<=31?-.16:a<=33?-.32:a<=35?-.5:-.8;g=g>0?g*LG.gp:g*LG.gn;
 /* growth slows near the top so elite rookies (80-85 at the draft) peak in the low 90s instead of inflating the league */
 if(g>0)g*=clamp((92-ovr(pos,q.r))/16,.08,1);
 q.r=q.r.map((v,i)=>{let d=g+gauss()*.3;if(g<0&&(i===5||i===6))d+=g*.5;const ch=Math.floor(d)+(R()<d-Math.floor(d)?1:0);return clamp(v+ch,0,11)});
 q.a++;const o=ovr(pos,q.r);if(o>(q.mo||0)){q.mo=o;q.mr=q.r.slice()}}
const retChance=(a,o)=>a>=40?1:a>=33?Math.min(.97,(a-32)*.13+Math.max(0,62-o)*.014):(o<44?.3:0);
function devC(q){const g=([0,.7,.5,.35,.2][q.yr]||.2)*LG.cg;q.r=q.r.map(v=>{const d=g+gauss()*.35,ch=Math.floor(d)+(R()<d-Math.floor(d)?1:0);return clamp(v+ch,0,11)})}
const LG={dq:3,gp:.85,gn:1.2,cg:1};
function freshman(tpl,pos,dq,u){const r=tpl.map(v=>clamp(Math.round((v-.3)/.8-2-dq+gauss()*.9),1,11));return{n:newName(u),r,yr:1,a:18,ls:ri(1,2e9),pos}}
function draftOrder(){const asc=TIDS.slice().sort((a,b)=>C.str[a]-C.str[b]+gauss()*.01),lot=asc.slice(0,14),w=[140,140,140,125,105,90,75,60,45,30,20,15,10,5],pool=lot.map((x,i)=>({x,w:w[i]})),first=[];
 for(let k=0;k<4;k++){let tot=pool.reduce((s,p)=>s+p.w,0),r=R()*tot,j=0;for(;j<pool.length-1;j++){r-=pool[j].w;if(r<=0)break}first.push(pool[j].x);pool.splice(j,1)}
 return first.concat(lot.filter(x=>!first.includes(x)),asc.slice(14),asc)}

function leagueTurn(){if(!lgOn())return;crInit();crApply();const u=usedNames(),yr=2026+C.si,q0={};TIDS.forEach(x=>q0[x]=teamQ(x));
 /* 1 · NBA veterans age, the old ones retire */
 const ret=[],reb=[];
 TIDS.forEach(x=>['E','L'].forEach(ps=>{const l=C.rost[x][ps];for(let i=l.length-1;i>=0;i--){const q=l[i];ageNBA(q,ps);const o=ovr(ps,q.r);
   if(R()<retChance(q.a,o)&&l.length>2){l.splice(i,1);ret.push({n:q.n,a:q.a,t:x,o:q.mo||o,pos:ps});reb.push({pos:ps,tpl:q.mr})}}}));
 /* 2 · college: grow, then the best leave for the draft, seniors graduate */
 const cand=[];Object.keys(C.cr).forEach(x=>['E','L'].forEach(ps=>C.cr[x][ps].forEach(q=>{if(q.yr==null){q.yr=1;q.a=18}devC(q);cand.push({q,x,ps,v:cvO(q,ps)+gauss()*2})})));
 cand.sort((a,b)=>b.v-a.v);const cls=cand.slice(0,60);
 cls.forEach(c=>{const l=C.cr[c.x][c.ps];l.splice(l.indexOf(c.q),1)});
 /* 3 · the NBA draft: lottery for the 14 worst teams, two rounds, best available */
 const order=draftOrder(),left=cls.slice(),picks=[];
 for(let i=0;i<60;i++){const tm=order[i],u2=R(),j=Math.min(left.length-1,u2<.75?0:u2<.95?1:2),c=left.splice(j,1)[0];if(!c)break;
  const q={n:c.q.n,r:draftConv(c.q.r,c.ps,i<5?clamp(85-i*1.15+gauss()*.7,80,86):ovr(c.ps,c.q.r.map(cvR))-1.3),a:c.q.a+1,ls:c.q.ls||ri(1,2e9)};q.mr=q.r.slice();q.mo=ovr(c.ps,q.r);C.rost[tm][c.ps].push(q);
  picks.push({p:i+1,n:q.n,t:tm,col:c.x,o:q.mo,ls:q.ls,pos:c.ps,co:Math.round(c.v)})}
 /* 4 · rosters stay at 10: the weakest are waived, team strength follows the talent */
 TIDS.forEach(x=>{const rs=C.rost[x];let l=plist(x);while(l.length>10){const w=l.slice().reverse().find(p=>rs[p.pos].length>2);if(!w)break;rs[w.pos].splice(rs[w.pos].indexOf(w.q),1);l=plist(x)}
  strAdd(x,(teamQ(x)-q0[x])*.02)});
 /* 5 · everyone who left college is replaced: retirees come back as freshmen, new name and new face */
 const act=[];TIDS.forEach(x=>['E','L'].forEach(ps=>C.rost[x][ps].forEach(q=>{if(q.mr)act.push({pos:ps,tpl:q.mr})})));
 const cols=Object.keys(C.cr).sort((a,b)=>(COL[b]?COL[b].p:3)-(COL[a]?COL[a].p:3)+gauss()*.8);
 /* seniors graduate, the rest move up a class */
 cols.forEach(x=>['E','L'].forEach(ps=>{C.cr[x][ps]=C.cr[x][ps].filter(q=>q.yr<4);C.cr[x][ps].forEach(q=>{q.yr++;q.a++})}));
 const size=x=>C.cr[x].E.length+C.cr[x].L.length;let rbi=0;
 shuffle(cols).sort((a,b)=>(COL[b]?COL[b].p:3)-(COL[a]?COL[a].p:3)).forEach(x=>{
  while(size(x)<(CP0[x]?CP0[x][sp()].E.length+CP0[x][sp()].L.length:8)){let f;
   if(rbi<reb.length){const r=reb[rbi++];f=freshman(r.tpl,r.pos,0,u)}else{const t=pick(act);f=freshman(t.tpl,t.pos,LG.dq,u)}
   const ps=f.pos;delete f.pos;C.cr[x][ps].push(f)}});
 crApply();
 /* 6 · remember what happened */
 ret.sort((a,b)=>b.o-a.o);C.lg={si:C.si,y:yr,ret:ret.slice(0,8),nr:ret.length,dr:picks.slice(0,6),all:picks};
}
const _fsLG=finishSeason;finishSeason=function(){const r=_fsLG.apply(this,arguments);try{leagueTurn()}catch(e){console.error(e)}return r};

Object.assign(I18N.en,{lgT:v=>`NBA DRAFT ${v.y}`,lgRet:'RETIRED THIS SUMMER',lgRetD:v=>`${v.n} veterans hung it up. Their talent comes back as new freshmen.`,lgPk:'No. ',lgCol:'from'});
Object.assign(I18N.it,{lgT:v=>`DRAFT NBA ${v.y}`,lgRet:'RITIRATI QUEST\'ESTATE',lgRetD:v=>`${v.n} veterani hanno smesso. Il loro talento torna sotto forma di nuove matricole.`,lgPk:'N. ',lgCol:'da'});
function lgCard(){const L=C.lg;if(!L)return'';const rows=L.dr.map(d=>{const g=ovrG(d.o);return`<div class="lgr"><span class="lgp">${portrait(lookSeed(d.ls),[T[d.t].c1,T[d.t].c2],'sm')}</span><div><b>${t('lgPk')}${d.p} ${esc(d.n)}</b><small>${t('lgCol')} ${esc(d.col)} → ${T[d.t].name}</small></div><i class="g ${gcl(g)}">${g}</i></div>`}).join('');
 return`<section class="card"><div class="mmk">${t('lgT',{y:L.y})}</div>${rows}<div class="mmk lgsub">${t('lgRet')}</div><p class="small mute">${L.ret.map(r=>`${esc(lastN(r.n))} (${r.a}, ${r.t})`).join(' · ')}</p><p class="small mute">${t('lgRetD',{n:L.nr})}</p></section>`}
const _srLG=scReady;scReady=function(){const h=_srLG.apply(this,arguments);if(!C.lg||C.lg.si!==C.si||!lgOn())return h;
 const n=h.indexOf('<div class="note">'),j=n>=0?h.indexOf('</div>',n)+6:h.indexOf('</header>')+9;return j<9?h+lgCard():h.slice(0,j)+lgCard()+h.slice(j)};
render();
