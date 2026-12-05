/* Hoop Builder — your player (avatar), court scenes and minigames */
const SKIN=['#f3d2b3','#e0b58f','#c68e63','#a46a43','#7b4a2c','#4f2f1d'];
const HAIRC=['#1b1410','#4a2d1a','#8a5a2b','#d8b25a','#a8442a','#9a9a9a'];
const HAIRS=['bald','buzz','short','afro','flat','braids','dreads','mohawk'];
const BEARDS=['none','stubble','goatee','full'];
const BANDS=['none','#ffffff','#111111','team','#e23b3b','#2f6fe0'];
const ACCS=['none','sleeve','goggles'];
const SHOES=['#ffffff','#111111','#e23b3b','#2f6fe0','#f2c230','team'];
function randLook(){return{skin:ri(0,5),hair:pick(HAIRS),hc:R()<.6?0:ri(0,5),beard:pick(BEARDS),band:R()<.6?'none':pick(BANDS),acc:R()<.7?'none':pick(ACCS),shoe:ri(0,5),num:ri(0,99)}}
const myLook=()=>(C&&C.look)||{skin:2,hair:'short',hc:0,beard:'none',band:'none',acc:'none',shoe:0,num:1};
function jc(){if(C&&C.lvl==='nba'&&C.nba)return[T[C.nba.t].c1,T[C.nba.t].c2];if(C&&C.lvl==='col'&&C.col&&COL[C.col])return[COL[C.col].c,'#ffffff'];return['#2f5d50','#f6f1e6']}
function oppCols(o){if(T[o])return[T[o].c1,T[o].c2];if(COL[o])return[COL[o].c,'#ffffff'];return['#5d6675','#e8ecf2']}
const bandC=(L,c2)=>L.band==='none'?null:L.band==='team'?c2:L.band;

function portrait(L,cols,cls=''){L=L||myLook();cols=cols||jc();const sk=SKIN[L.skin],hc=HAIRC[L.hc],c1=cols[0],c2=cols[1],band=bandC(L,c2);
 const back=L.hair==='afro'?`<circle cx="50" cy="35" r="25" fill="${hc}"/>`:L.hair==='dreads'?`<path d="M31 38 Q27 62 32 76 M37 44 Q34 66 38 78 M63 44 Q66 66 62 78 M69 38 Q73 62 68 76" stroke="${hc}" stroke-width="6" stroke-linecap="round" fill="none"/>`:'';
 const front={bald:'',buzz:`<path d="M33 40 Q32 20 50 20 Q68 20 67 40 Q62 29 50 29 Q38 29 33 40Z" fill="${hc}" opacity=".55"/>`,
  short:`<path d="M32 42 Q29 15 50 16 Q71 15 68 42 Q66 27 50 26 Q35 27 32 42Z" fill="${hc}"/>`,
  afro:`<path d="M33 40 Q34 24 50 24 Q66 24 67 40 Q62 30 50 30 Q38 30 33 40Z" fill="${hc}"/>`,
  flat:`<path d="M33 38 L32 9 L68 9 L67 38 Q62 27 50 27 Q38 27 33 38Z" fill="${hc}"/>`,
  braids:`<path d="M32 42 Q30 17 50 17 Q70 17 68 42 Q66 28 50 27 Q35 28 32 42Z" fill="${hc}"/><path d="M40 19 V30 M46 17 V28 M52 17 V28 M58 18 V29" stroke="${sk}" stroke-width="1.2" opacity=".5"/>`,
  dreads:`<path d="M32 40 Q31 18 50 18 Q69 18 68 40 Q64 28 50 28 Q36 28 32 40Z" fill="${hc}"/>`,
  mohawk:`<path d="M44 30 L43 7 Q50 3 57 7 L56 30 Q50 26 44 30Z" fill="${hc}"/>`}[L.hair]||'';
 const beard={none:'',stubble:`<path d="M34 46 Q36 64 50 64 Q64 64 66 46 Q64 56 50 57 Q36 56 34 46Z" fill="${hc}" opacity=".3"/>`,
  goatee:`<path d="M45 55 Q50 67 55 55 Q50 58 45 55Z" fill="${hc}"/>`,
  full:`<path d="M33 44 Q34 67 50 67 Q66 67 67 44 Q64 57 56 56 Q50 54 44 56 Q36 57 33 44Z" fill="${hc}"/>`}[L.beard]||'';
 return`<svg class="av ${cls}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" class="avbg"/>${back}
<path d="M8 100 Q12 72 36 67 L64 67 Q88 72 92 100Z" fill="${c1}"/><path d="M40 67 L50 78 L60 67" fill="none" stroke="${c2}" stroke-width="3"/>
${L.acc==='sleeve'?`<path d="M82 84 Q88 90 91 100 L80 100 Q78 92 74 88Z" fill="${c2}"/>`:''}
<text x="50" y="95" text-anchor="middle" font-size="13" font-weight="800" fill="${c2}" font-family="system-ui,sans-serif">${L.num}</text>
<rect x="43" y="55" width="14" height="14" fill="${sk}"/><ellipse cx="32" cy="44" rx="3.5" ry="5" fill="${sk}"/><ellipse cx="68" cy="44" rx="3.5" ry="5" fill="${sk}"/>
<ellipse cx="50" cy="42" rx="17" ry="20" fill="${sk}"/>${front}${beard}
<path d="M40 37 h6 M54 37 h6" stroke="${hc}" stroke-width="2" stroke-linecap="round"/><circle cx="43.5" cy="42.5" r="1.8" fill="#1a1410"/><circle cx="56.5" cy="42.5" r="1.8" fill="#1a1410"/>
<path d="M50 44 Q48.5 49 51 49.5" stroke="#00000033" stroke-width="1.4" fill="none"/><path d="M45 54 Q50 57 55 54" stroke="#5a2a20" stroke-width="1.8" fill="none" stroke-linecap="round"/>
${band?`<rect x="32.5" y="27" width="35" height="6" rx="2" fill="${band}" stroke="#0002"/>`:''}
${L.acc==='goggles'?`<g fill="#bfe6ff66" stroke="#222" stroke-width="1.6"><rect x="37" y="38" width="11" height="8" rx="3"/><rect x="52" y="38" width="11" height="8" rx="3"/></g><path d="M48 42 h4 M33 41 h4 M63 41 h4" stroke="#222" stroke-width="1.6"/>`:''}</svg>`}

/* full-body figure, side view, feet at (x,y) */
function fig(x,y,L,cols,pose='stand',o={}){const sk=SKIN[L.skin],hc=HAIRC[L.hc],c1=cols[0],c2=cols[1],sh=L.shoe===5?c2:SHOES[L.shoe]||'#fff',band=bandC(L,c2);
 const A={stand:[[10,-34],[-10,-34]],shoot:[[4,-82],[9,-78]],drive:[[15,-40],[-11,-42]],jump:[[-1,-84],[6,-84]],post:[[-15,-46],[13,-48]],run:[[13,-44],[-12,-36]],catch:[[12,-64],[15,-60]],guard:[[16,-52],[-14,-50]]}[pose]||[[10,-34],[-10,-34]];
 const Lg=pose==='run'||pose==='drive'?[[-9,0],[10,-3]]:pose==='guard'||pose==='post'?[[-8,0],[8,0]]:[[-5,0],[5,0]];
 const hair=L.hair==='bald'?'':L.hair==='afro'?`<circle cx="0" cy="-67" r="10.5" fill="${hc}"/>`:L.hair==='flat'?`<rect x="-8" y="-79" width="16" height="11" rx="2" fill="${hc}"/>`:L.hair==='mohawk'?`<rect x="-2.2" y="-78" width="4.4" height="10" rx="2" fill="${hc}"/>`:`<path d="M-8.3 -64 A8.3 8.3 0 0 1 8.3 -64 Z" fill="${hc}" ${L.hair==='buzz'?'opacity=".55"':''}/>`;
 const dread=L.hair==='dreads'?`<path d="M-7 -62 L-10 -48 M-3 -60 L-5 -46 M2 -60 L0 -47" stroke="${hc}" stroke-width="2.6" stroke-linecap="round"/>`:'';
 const leg=(a,b)=>`<line x1="${a}" y1="-24" x2="${b[0]}" y2="${b[1]-3}" stroke="${sk}" stroke-width="5" stroke-linecap="round"/><rect x="${b[0]-5}" y="${b[1]-5}" width="10" height="4.5" rx="2" fill="${sh}" stroke="#0003"/>`;
 const tf=`translate(${x} ${y})${o.flip?' scale(-1 1)':''}${o.rot?` rotate(${o.rot} 0 -20)`:''}`;
 return`<g transform="${tf}"${o.id?` id="${o.id}"`:''}${o.cls?` class="${o.cls}"`:''}>${o.shadow===false?'':`<ellipse cx="0" cy="${o.sh||1}" rx="14" ry="3" fill="#0005"/>`}${dread}
${leg(-4,Lg[0])}${leg(4,Lg[1])}
<rect x="-9.5" y="-37" width="19" height="14" rx="2" fill="${c1}" style="filter:brightness(.82)"/>
<line x1="-6" y1="-53" x2="${A[1][0]}" y2="${A[1][1]}" stroke="${sk}" stroke-width="4.5" stroke-linecap="round"/>
<rect x="-9" y="-58" width="18" height="24" rx="4" fill="${c1}"/><text x="0" y="-42" text-anchor="middle" font-size="9" font-weight="800" fill="${c2}"${o.flip?' transform="scale(-1 1)"':''} font-family="system-ui,sans-serif">${L.num}</text>
<line x1="6" y1="-53" x2="${A[0][0]}" y2="${A[0][1]}" stroke="${L.acc==='sleeve'?c2:sk}" stroke-width="${L.acc==='sleeve'?5.5:4.5}" stroke-linecap="round"/>
<rect x="-2.5" y="-61" width="5" height="5" fill="${sk}"/><circle cx="0" cy="-66" r="8.3" fill="${sk}"/>${hair}<circle cx="4.2" cy="-66.5" r="1.2" fill="#1a1410"/>
${L.acc==='goggles'?`<rect x="1" y="-69" width="7" height="5" rx="2" fill="#bfe6ff88" stroke="#222" stroke-width="1"/>`:''}
${band?`<rect x="-8.6" y="-71" width="17.2" height="3.2" rx="1" fill="${band}"/>`:''}</g>`}

let CROWD='';(()=>{const cs=['#3a4458','#2c3445','#4a3a3a','#394a44','#454058'];for(let r=0;r<4;r++)for(let i=0;i<30;i++)CROWD+=`<circle cx="${i*12+(r%2?6:0)+2}" cy="${30+r*16}" r="5" fill="${cs[(i*7+r*3)%5]}"/>`})();
function court(inner){return`<svg class="scene" viewBox="0 0 360 200" aria-hidden="true"><rect width="360" height="150" fill="#151c28"/><g opacity=".75">${CROWD}</g><rect y="96" width="360" height="54" fill="#1d2534"/>
<rect y="148" width="360" height="52" fill="#c08a52"/><path d="M226 150 H360 V200 H196Z" fill="#9b5a2e" opacity=".55"/><line x1="0" y1="150" x2="360" y2="150" stroke="#ecd7b4" stroke-width="1.5"/>
<rect x="344" y="38" width="6" height="112" fill="#5d6675"/><rect x="330" y="26" width="5" height="50" fill="#eef2f7"/><rect x="330.5" y="44" width="4" height="17" fill="none" stroke="#d44" stroke-width="1.2"/>
<path d="M304 71 L308 93 M311 71 L312 94 M318 71 L317 94 M325 71 L322 93 M306 82 H324" stroke="#fff" stroke-opacity=".8" stroke-width="1" fill="none"/>${inner}<line x1="302" y1="70" x2="331" y2="70" stroke="#ff6a1a" stroke-width="3.5" stroke-linecap="round"/></svg>`}
const ball=(x,y)=>`<circle id="ball" cx="${x}" cy="${y}" r="5" fill="#f07a22" stroke="#7a3a0e" stroke-width="1"/>`;
const setBall=(x,y)=>{const b=document.getElementById('ball');if(b){b.setAttribute('cx',x);b.setAttribute('cy',y)}};
const qb=(a,c,b,p)=>(1-p)*(1-p)*a+2*(1-p)*p*c+p*p*b;
function tween(d,f,done){const t0=performance.now();const st=()=>{const p=Math.min(1,(performance.now()-t0)/d);f(p);if(p<1)MG.raf=requestAnimationFrame(st);else if(done)done()};MG.raf=requestAnimationFrame(st)}
function resetBar(ms){const b=document.getElementById('tb');if(!b)return;b.style.transition='none';b.style.width='100%';void b.offsetWidth;b.style.transition=`width ${ms}ms linear`;b.style.width='0%'}

/* ---------- framework ---------- */
const MG={tm:[],raf:0,tap:null};
const later=(f,ms)=>{const id=setTimeout(f,ms);MG.tm.push(id);return id};
function mgClear(){MG.tm.forEach(clearTimeout);MG.tm=[];cancelAnimationFrame(MG.raf);MG.raf=0;MG.tap=null;MG.pad=null;if(typeof g3stop==='function')g3stop()}
const MGI={tpc:'mgTpcI',dunk:'mgDunkI',shot:'mgShotI',drive:'mgDriveI',read:'mgReadI',pass:'mgPassI',timing:'mgTimeI',mash:'mgMashI'};
function mgOpen(spec,cb){spec=Object.assign({},spec,{q:clamp(spec.q,0,1)});
 if(P.mg==='off'){const p=clamp(.3+.6*spec.q,.12,.92),ok=R()<p;cb({ok,score:ok?.62+R()*.38:R()*.55});return}
 if(P.mg==='simple'&&spec.k!=='shot'&&!spec.contest)spec=Object.assign(spec,{k:'shot',spot:'mid',shots:1,def:1});
 MG.spec=spec;MG.cb=cb;MG.res=null;MG.oL=randLook();MG.oc=oppCols(spec.opp);MG.oN=ri(0,55);MG.me=myLook();MG.mc=jc();
 $mg.hidden=false;document.body.classList.add('mgon');
 const ins=spec.k==='timing'?(spec.kind==='reb'?'mgRebI':'mgBlockI'):spec.k==='mash'?(spec.mode==='jump'?'mgJumpI':'mgMashI'):MGI[spec.k];
 $mg.innerHTML=`<div class="mgp"><div class="mgav">${portrait(MG.me,MG.mc)}</div><div class="mgk">${esc(spec.kicker||t('kmT'))}</div><h2>${esc(spec.title)}</h2>${spec.desc?`<p class="mute">${esc(spec.desc)}</p>`:''}<p class="mgi">${t(ins)}</p><button class="btn pri big" id="mgGo" onclick="mgRun()">${t('mgStart')}</button></div>`}
function mgRun(){const k=MG.spec.k,f3=(P.mg==='adv'||MG.spec.contest)&&typeof mgShot3==='function'?{shot:mgShot3,tpc:mgShot3,drive:mgDrive3,read:mgRead3,pass:mgPass3,timing:mgTiming3,mash:mgMash3,dunk:mgDunk3}[k]:null;if(f3){f3();return}({shot:mgShot,drive:mgDrive,read:mgRead,pass:mgPass,timing:mgTiming,mash:mgMash})[MG.spec.k]()}
function mgEnd(res){mgClear();MG.res=res;$mg.innerHTML=`<div class="mgp"><div class="mgav">${portrait(MG.me,MG.mc)}</div><div class="mgres ${res.ok?'ok':'ko'}">${res.ok?t('mgOk'):t('mgFail')}</div>${res.pts!=null?`<div class="mgsc">${res.pts}<small> ${t('ptsL')}</small></div>`:MG.spec.showScore?`<div class="mgsc">${Math.round(res.score*100)}<small>/100</small></div>`:''}<button class="btn pri big" id="mgDone" onclick="mgClose()">${t('cont')}</button></div>`}
function mgClose(){$mg.hidden=true;$mg.innerHTML='';document.body.classList.remove('mgon');const cb=MG.cb;MG.cb=null;if(cb)cb(MG.res)}
const fb=(k,ok)=>{const e=document.getElementById('fb');if(e){e.textContent=t(k);e.className='mgfb '+(ok?'ok':'ko')}};
const frame=(kick,mid,bottom)=>`<div class="mgp wide"><div class="mgk">${kick}</div><div id="scn" class="scn"></div>${mid||''}<div class="mgfb" id="fb">&nbsp;</div>${bottom||''}</div>`;

/* 1. Shot: release meter + real arc to the rim */
const SPOTS={corner:38,three:72,mid:168,ft:192,hook:262};
function mgShot(){const s=MG.spec,q=s.q,n=s.shots||1,w=.07+.2*q,spd=.85+(1-q)*.75;let i=0,hits=0,c=.5,t0=0,x=0,lk=false,sx=72;
 const spots=n>1?['corner','three','mid','three','corner']:[s.spot||'three'];
 const draw=(pose,dy=0,bx,by)=>{const def=s.def?fig(sx+30,150,MG.oL,MG.oc,pose==='shoot'?'jump':'guard',{flip:true,sh:1}):'';
  document.getElementById('scn').innerHTML=court(fig(sx,150+dy,MG.me,MG.mc,pose,{id:'me',sh:-dy+1})+def+ball(bx,by))};
 const loop=()=>{const e=(performance.now()-t0)/1000*spd,ph=e%2;x=ph<1?ph:2-ph;const el=document.getElementById('mk');if(el)el.style.left=(x*100)+'%';MG.raf=requestAnimationFrame(loop)};
 const setup=()=>{sx=SPOTS[spots[i%spots.length]];c=.15+R()*.7;lk=false;
  $mg.innerHTML=frame(n>1?t('shotN',{a:i+1,b:n}):esc(s.title),`<div class="meter"><div class="mz" style="left:${(c-w/2)*100}%;width:${w*100}%"></div><div class="mzp" style="left:${(c-w/6)*100}%;width:${w/3*100}%"></div><div class="mk" id="mk"></div></div>`,`<button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap()">${t(s.lab||'mgShoot')}</button>`);
  draw('stand',0,sx+12,118);t0=performance.now();loop()};
 MG.tap=()=>{if(lk)return;lk=true;cancelAnimationFrame(MG.raf);const d=Math.abs(x-c),hit=d<=w/2,per=d<=w/6;if(hit)hits++;
  draw('shoot',-14,sx+7,54);const x0=sx+7,y0=54,cx=(x0+316)/2,cy=Math.min(-10,y0-60-(316-x0)*.12),ex=hit?316:(R()<.5?325:307),ey=hit?72:66;
  tween(700,p=>setBall(qb(x0,cx,ex,p),qb(y0,cy,ey,p)),()=>{
   if(hit)tween(260,p=>setBall(316,72+p*30),()=>{fb(per?'mgSwish':'mgMake',true);next()});
   else tween(420,p=>setBall(qb(ex,ex-30,ex-70,p),qb(ey,ey-45,150,p)),()=>{fb('mgClank',false);next()})})};
 const next=()=>{i++;later(()=>{if(i<n)setup();else mgEnd({ok:n===1?hits===1:hits/n>=.6,score:hits/n})},650)};
 setup()}

/* 2. Drive: beat your defender move by move, finish at the rim */
const ARW=['←','↑','→','↓'];
function mgDrive(){const s=MG.spec,n=4,win=Math.round(750+900*s.q),cones=!!s.cones;let i=0,ok=0,px=48,dx=118,beaten=false,want=0,lk=true,to=0;
 const draw=(pose,dy=0,bx,by)=>{let opp='';
  if(cones)opp=[105,155,205,255].map((cx,j)=>`<path d="M${cx-7} 150 L${cx} 132 L${cx+7} 150Z" fill="#ff7a1a" opacity="${j<i?.35:1}"/>`).join('');
  else opp=fig(dx,150,MG.oL,MG.oc,beaten?'stand':'guard',{flip:true,rot:beaten?-14:0});
  document.getElementById('scn').innerHTML=court(opp+fig(px,150+dy,MG.me,MG.mc,pose,{id:'me',sh:-dy+1})+ball(bx==null?px+14:bx,by==null?142:by))};
 $mg.innerHTML=frame(esc(s.title),`<div class="arw" id="arw" data-w="0">·</div><div class="tbar"><i id="tb"></i></div>`,`<div class="pad">${ARW.map((a,j)=>`<button class="btn padb" id="pd${j}" onpointerdown="MG.tap&&MG.tap(${j})">${a}</button>`).join('')}</div>`);
 draw('drive');
 const step=()=>{want=ri(0,3);lk=false;const a=document.getElementById('arw');a.textContent=ARW[want];a.dataset.w=want;resetBar(win);to=later(()=>res(false),win)};
 const res=hit=>{if(lk)return;lk=true;clearTimeout(to);i++;
  if(hit){ok++;beaten=true;const p0=px;tween(220,p=>{px=p0+48*p;dx=px-28;draw('drive')});fb('mgBeat',true)}
  else{beaten=false;dx=px+34;draw('stand');fb('mgStuck',false)}
  later(()=>{if(i<n)step();else finish()},420)};
 const finish=()=>{const good=ok>=3;document.getElementById('arw').textContent='';
  if(good){const p0=px;tween(650,p=>{px=p0+(292-p0)*p;const dy=-Math.sin(p*Math.PI)*28-(p>.6?10:0);draw(p>.4?'jump':'drive',dy,px+6,150+dy-84)},()=>{tween(220,p=>setBall(314,72+p*28),()=>{fb('mgFinish',true);later(()=>mgEnd({ok:true,score:ok/n}),550)})})}
  else{fb('mgStuck',false);later(()=>mgEnd({ok:false,score:ok/n}),700)}};
 MG.tap=j=>res(j===want);later(step,350)}

/* 3. Read the defense: pick the right play */
const READS={pnr:[['pnr_hedge','o_pass'],['pnr_drop','o_pull'],['pnr_switch','o_drive']],close:[['co_fly','o_drive'],['co_sag','o_shoot'],['co_tight','o_swing']],post:[['ps_left','o_spinR'],['ps_right','o_dropL'],['ps_bite','o_under']]};
function mgRead(){const s=MG.spec,set=READS[s.set||'pnr'],n=3,win=Math.round(2300+1700*s.q);let i=0,ok=0,cur=null,lk=true,to=0,prev=-1;const mate=randLook();
 const scene=k=>{const me=MG.me,mc=MG.mc,o=MG.oL,oc=MG.oc;let h='';
  if(k.startsWith('pnr')){h=fig(146,150,mate,mc,'stand')+fig(92,150,o,oc,'guard',{flip:true,rot:-8});
   h+=k==='pnr_hedge'?fig(166,150,randLook(),oc,'guard',{flip:true}):k==='pnr_drop'?fig(262,150,randLook(),oc,'guard',{flip:true}):fig(140,150,randLook(),oc,'guard',{flip:true});
   h+=fig(118,150,me,mc,'drive')+ball(132,142)}
  else if(k.startsWith('co')){h=fig(90,150,me,mc,'catch')+ball(104,88);
   h+=k==='co_fly'?fig(116,144,o,oc,'jump',{flip:true,sh:7}):k==='co_sag'?fig(178,150,o,oc,'stand',{flip:true}):fig(112,150,o,oc,'guard',{flip:true})+fig(200,150,randLook(),oc,'guard',{flip:true});
   h+=fig(250,150,mate,mc,'stand')}
  else{h=fig(268,150,me,mc,'post',{flip:true})+ball(252,104);
   h+=k==='ps_bite'?fig(290,136,o,oc,'jump',{flip:true,sh:15}):fig(290,150,o,oc,'post',{flip:true,rot:k==='ps_left'?-12:12})}
  document.getElementById('scn').innerHTML=court(h)};
 $mg.innerHTML=frame(esc(s.title),`<p class="rsit" id="rsit"></p><div class="tbar"><i id="tb"></i></div>`,`<div class="ropts" id="ropts"></div>`);
 const step=()=>{let j;do{j=ri(0,set.length-1)}while(j===prev&&set.length>1);prev=j;cur=set[j];lk=false;scene(cur[0]);
  document.getElementById('rsit').textContent=t(cur[0]);
  document.getElementById('ropts').innerHTML=shuffle(set.map(x=>x[1])).map(o=>`<button class="btn ropt" ${o===cur[1]?'data-c="1"':''} onpointerdown="MG.tap&&MG.tap('${o}')">${esc(t(o))}</button>`).join('');
  resetBar(win);to=later(()=>res(false),win)};
 const res=hit=>{if(lk)return;lk=true;clearTimeout(to);if(hit)ok++;fb(hit?'mgRight':'mgWrong',hit);i++;later(()=>i<n?step():mgEnd({ok:ok>=2,score:ok/n}),650)};
 MG.tap=o=>res(o===cur[1]);later(step,250)}

/* 4. Pass: top view, find the teammate whose defender leaves */
function mgPass(){const s=MG.spec,n=3,win=Math.round(700+800*s.q),lb=t('passL'),TM=[[44,62],[70,172],[292,172],[214,98]],H=[180,182],nums=shuffle([...Array(60).keys()]).slice(0,4);
 let i=0,ok=0,open=-1,lk=true,to=0,rnd=0,D=[];const mc=MG.mc,oc=MG.oc;
 const draw=()=>{const svg=`<svg class="scene" viewBox="0 0 360 250"><rect width="360" height="250" fill="#c08a52"/><rect x="128" y="0" width="104" height="128" fill="#9b5a2e" opacity=".6"/><path d="M20 0 V70 Q30 225 180 225 Q330 225 340 70 V0" fill="none" stroke="#f3e3c4" stroke-width="2"/><circle cx="180" cy="128" r="30" fill="none" stroke="#f3e3c4" stroke-width="2"/><line x1="156" y1="12" x2="204" y2="12" stroke="#eef2f7" stroke-width="4"/><circle cx="180" cy="24" r="9" fill="none" stroke="#ff6a1a" stroke-width="3"/>
 ${TM.map((p,j)=>`<g id="tm${j}" class="tm${open===j?' open':''}" onpointerdown="MG.tap&&MG.tap(${j})"><circle cx="${p[0]}" cy="${p[1]}" r="22" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="13" fill="${mc[0]}" stroke="${mc[1]}" stroke-width="2"/><text x="${p[0]}" y="${p[1]+4}" text-anchor="middle" font-size="11" font-weight="800" fill="${mc[1]}" font-family="system-ui">${nums[j]}</text><text x="${p[0]}" y="${p[1]+27}" text-anchor="middle" font-size="9" fill="#2b1a0b" font-weight="700" font-family="system-ui">${esc(lb[j])}</text></g>`).join('')}
 ${D.map((p,j)=>`<circle id="df${j}" cx="${p[0]}" cy="${p[1]}" r="11" fill="${oc[0]}" stroke="#0006" stroke-width="2" opacity=".92"/>`).join('')}
 <g transform="translate(180 222)"><circle r="15" fill="${mc[0]}" stroke="${mc[1]}" stroke-width="2"/><g transform="translate(-13 -40) scale(.26)">${portrait(MG.me,mc).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}</g></g>${ball(196,214)}</svg>`;document.getElementById('scn').innerHTML=svg};
 $mg.innerHTML=frame(esc(s.title),'',`<div class="tbar"><i id="tb"></i></div>`);
 const step=()=>{open=-1;lk=false;const my=++rnd;D=TM.map(p=>{const dx=180-p[0],dy=40-p[1],l=Math.hypot(dx,dy);return[p[0]+dx/l*20,p[1]+dy/l*20]});draw();
  later(()=>{if(my!==rnd||lk)return;open=ri(0,3);const from=D[open].slice(),to_=[180+(R()-.5)*40,178];
   tween(320,p=>{D[open]=[from[0]+(to_[0]-from[0])*p,from[1]+(to_[1]-from[1])*p];const e=document.getElementById('df'+open);if(e){e.setAttribute('cx',D[open][0]);e.setAttribute('cy',D[open][1])}},()=>{const g=document.getElementById('tm'+open);if(g)g.classList.add('open')});
   resetBar(win);to=later(()=>res(-1),win)},700+R()*1100)};
 const res=j=>{if(lk)return;lk=true;clearTimeout(to);cancelAnimationFrame(MG.raf);const hit=j>=0&&j===open&&open>=0;if(hit)ok++;
  if(j>=0){const tg=hit?TM[j]:(open>=0&&j!==open?D[j]:[TM[j][0]+(180-TM[j][0])*.3,TM[j][1]+(40-TM[j][1])*.3]);tween(260,p=>setBall(196+(tg[0]-196)*p,214+(tg[1]-214)*p))}
  fb(hit?'mgDime':j<0?'mgLate':'mgPick',hit);i++;later(()=>i<n?step():mgEnd({ok:ok>=2,score:ok/n}),700)};
 MG.tap=j=>{if(open<0){if(!lk)res(j);return}res(j)};step()}

/* 5. Timing: rebound or block, tap when the ball is in the green */
function mgTiming(){const s=MG.spec,reb=s.kind==='reb',q=s.q,T0=reb?1500:1300,h=reb?16+30*q:12+22*q,bt=reb?56:38;let t0=0,lk=false,p=0,bx=0,by=0;
 const path=pp=>reb?[qb(316,282,236,pp),qb(70,-34,150,pp)]:(pp<.55?[qb(222,226,230,pp/.55),qb(108,60,40,pp/.55)]:[qb(230,280,316,(pp-.55)/.45),qb(40,10,70,(pp-.55)/.45)]);
 const draw=(mePose,meDy=0,oppPose,oppDy=0)=>{const band=`<rect x="${reb?212:210}" y="${bt}" width="${reb?64:44}" height="${h}" fill="#3ddc84" opacity=".28" rx="6"/>`;
  const shooter=reb?fig(176,150,MG.oL,MG.oc,'stand',{flip:false}):fig(220,150+oppDy,MG.oL,MG.oc,oppPose||'stand',{sh:-oppDy+1});
  const me=reb?fig(246,150+meDy,MG.me,MG.mc,mePose,{flip:true,sh:-meDy+1}):fig(256,150+meDy,MG.me,MG.mc,mePose,{flip:true,sh:-meDy+1});
  document.getElementById('scn').innerHTML=court(band+shooter+me+ball(bx,by))};
 $mg.innerHTML=frame(esc(s.title),'',`<button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap()">${t(reb?'mgGrab':'mgJump')}</button>`);
 [bx,by]=path(0);draw('guard',0,'shoot',reb?0:-10);
 const inBand=()=>by>=bt&&by<=bt+h&&(reb?p>.5:p<.6);
 const loop=()=>{p=Math.min(1,(performance.now()-t0)/T0);[bx,by]=path(p);setBall(bx,by);if(p<1)MG.raf=requestAnimationFrame(loop);else if(!lk)done(false,'mgLate')};
 const done=(hit,k)=>{lk=true;cancelAnimationFrame(MG.raf);fb(k,hit);
  if(hit){draw('jump',-24,reb?null:'shoot',reb?0:-10);if(!reb){const x0=bx,y0=by;tween(380,pp=>setBall(x0-90*pp,y0+(150-y0)*pp*pp))}}
  else if(!reb&&p<.55)draw('jump',-24,'shoot',-10);
  later(()=>mgEnd({ok:hit,score:hit?1:0}),800)};
 MG.tap=()=>{if(lk||!t0)return;const hit=inBand();done(hit,hit?(reb?'mgGrab2':'mgRej'):(reb?(p<=.5||by<bt?'mgEarly':'mgLate'):(by>bt+h&&p<.3?'mgEarly':'mgLate')))};
 later(()=>{t0=performance.now();loop()},500)}

/* 6. Mash: sprint or max vertical */
function mgMash(){const s=MG.spec,jump=s.mode==='jump',dur=3000,target=Math.round(20-8*s.q);let c=0,on=true;
 const draw=()=>{const f=clamp(c/target,0,1.15);const x=jump?200:20+f*250,dy=jump?-f*46:0;document.getElementById('scn').innerHTML=court((jump?`<rect x="226" y="${150-46*1.15-80}" width="3" height="${46*1.15+80}" fill="#ffffff55"/><rect x="222" y="${150-80-46}" width="11" height="3" fill="#3ddc84"/>`:`<line x1="270" y1="150" x2="270" y2="200" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/>`)+fig(x,150+dy,MG.me,MG.mc,jump?(c?'jump':'stand'):(c%2?'run':'drive'),{sh:-dy+1}))};
 $mg.innerHTML=frame(esc(s.title),`<div class="mash"><b id="mc">0</b><small>/ ${target}</small></div><div class="tbar"><i id="tb"></i></div>`,`<button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap()">${t('mgTap')}</button>`);
 draw();resetBar(dur);
 MG.tap=()=>{if(!on)return;c++;const e=document.getElementById('mc');if(e)e.textContent=c;draw()};
 later(()=>{on=false;fb(c>=target?'mgOk':'mgFail',c>=target);later(()=>mgEnd({ok:c>=target,score:clamp(c/(target*1.15),0,1)}),500)},dur)}
