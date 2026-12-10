/* Hoop Builder — redesigned home (aerial court), settings screen (audio / visual effects). Loaded last. */
Object.assign(I18N.en,{
 setT:'Settings',setBack:'Home',
 setAud:'AUDIO',setSnd:'Sound effects',setVol:'Volume',setVolL:['Low','Medium','High'],setAmb:'Crowd ambience',
 setVis:'VISUAL EFFECTS',setAnim:'Interface animations',setShk:'Camera shake',setPart:'Particles and confetti',
 setGame:'GAME',setOn:'On',setOff:'Off',setTest:'Test sound',setNote:'Changes apply immediately and are saved on this device.'
});
Object.assign(I18N.it,{
 setT:'Impostazioni',setBack:'Home',
 setAud:'AUDIO',setSnd:'Effetti sonori',setVol:'Volume',setVolL:['Basso','Medio','Alto'],setAmb:'Pubblico in sottofondo',
 setVis:'EFFETTI VISIVI',setAnim:'Animazioni dell\'interfaccia',setShk:'Scossa della camera',setPart:'Particelle e coriandoli',
 setGame:'GIOCO',setOn:'Sì',setOff:'No',setTest:'Prova il suono',setNote:'Le modifiche sono immediate e restano salvate su questo telefono.'
});
const hpv=(k,d)=>P[k]===undefined?d:P[k];
const VOLS=[.4,.7,1];
/* ---- wiring: audio, shake, particles, animations ---- */
(function(){
 const oi=sndInit;sndInit=function(){const had=SND.ctx;oi.apply(this,arguments);const c=SND.ctx;
  if(c&&!had){try{const real=c.destination,m=c.createGain();m.connect(real);Object.defineProperty(c,'destination',{get:()=>m,configurable:true});SND.master=m;applyVol()}catch(e){}}};
 const oa=ambience;ambience=function(on){return oa.call(this,on&&hpv('amb',1)!==0)};
 const ob=burst;burst=function(){if(hpv('fxp',1)===0)return;return ob.apply(this,arguments)};
 let sh=FX.shake;Object.defineProperty(FX,'shake',{get:()=>sh,set:v=>{sh=hpv('shk',1)===0?{t:-9,a:0}:v},configurable:true,enumerable:true});
 const orr=render;render=function(){document.body.classList.toggle('noanim',hpv('anim',1)===0);return orr.apply(this,arguments)};
})();
function openSet(){ui.sets=1;render();window.scrollTo(0,0)}
function closeSet(){ui.sets=0;render();window.scrollTo(0,0)}
const _ghH=goHome;goHome=function(){ui.sets=0;return _ghH.apply(this,arguments)};
function applyVol(){try{if(SND.master)SND.master.gain.value=VOLS[clamp(hpv('vol',3)-1,0,2)]}catch(e){}}
const _thH=theme;theme=function(){const t=_thH.apply(this,arguments);return t==='base'?'home':t};
function setSet(k,v,test){P[k]=v;store.set(PK,P);if(k==='amb')ambience(false);sndInit();if(SND.ctx&&SND.ctx.state==='suspended')SND.ctx.resume();applyVol();render();if(test&&v!==0&&hpv('snd',1)!==0)setTimeout(()=>snd('swish'),30)}

/* ---- aerial court ---- */
const GEAR=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M9.93 5.31 L10.38 2.54 L13.62 2.54 L14.07 5.31 L15.27 5.81 L17.54 4.16 L19.84 6.46 L18.19 8.73 L18.69 9.93 L21.46 10.38 L21.46 13.62 L18.69 14.07 L18.19 15.27 L19.84 17.54 L17.54 19.84 L15.27 18.19 L14.07 18.69 L13.62 21.46 L10.38 21.46 L9.93 18.69 L8.73 18.19 L6.46 19.84 L4.16 17.54 L5.81 15.27 L5.31 14.07 L2.54 13.62 L2.54 10.38 L5.31 9.93 L5.81 8.73 L4.16 6.46 L6.46 4.16 L8.73 5.81 Z"/><circle cx="12" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>`;
const BACKI=`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="m14.5 6-6 6 6 6"/></svg>`;
function courtSVG(){
 const leaf=(x,y,r,c,o)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o||1}"/>`;
 const trees=[[2,40,34,'#1d3a1b'],[-2,128,36,'#21421d'],[4,214,32,'#1d3a1b'],[360,34,34,'#1d3a1b'],[364,126,38,'#21421d'],[358,216,32,'#1d3a1b'],[62,0,26,'#244a1f'],[150,-10,24,'#1d3a1b'],[252,-4,28,'#244a1f'],[322,0,26,'#1d3a1b']].map(a=>leaf(...a)).join('')
  +[[14,28,20,'#3e6a26',.9],[2,118,22,'#4b7a2a',.85],[16,204,19,'#3e6a26',.9],[346,24,20,'#3e6a26',.9],[360,116,22,'#4b7a2a',.85],[344,206,19,'#3e6a26',.9],[104,2,17,'#4b7a2a',.8],[214,-2,18,'#3e6a26',.8],[292,4,16,'#4b7a2a',.8]].map(a=>leaf(...a)).join('')
  +[[20,20,8,'#b9c24f',.55],[4,110,9,'#c4c957',.5],[18,196,8,'#b9c24f',.5],[342,16,8,'#c4c957',.5],[358,108,9,'#b9c24f',.5],[342,198,8,'#c4c957',.5],[108,0,7,'#b9c24f',.5],[294,2,7,'#c4c957',.5]].map(a=>leaf(...a)).join('');
 const fig=(x,y,c)=>`<g class="pl"><ellipse cx="${x+3}" cy="${y+4}" rx="6" ry="3" fill="#0006"/><circle cx="${x}" cy="${y}" r="4.6" fill="${c}"/><circle cx="${x}" cy="${y}" r="2" fill="#1a1a1a"/></g>`;
 return`<svg class="court" viewBox="0 0 360 250" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
 <defs><filter id="bl1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter>
 <radialGradient id="vg" cx="50%" cy="40%" r="75%"><stop offset="62%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".4"/></radialGradient></defs>
 <rect width="360" height="250" fill="#3b453f"/>
 <rect x="26" y="26" width="308" height="260" fill="#2c6b58"/>
 <rect x="26" y="26" width="308" height="260" fill="#1f4f40" opacity=".3"/>
 <rect x="124" y="26" width="112" height="120" fill="#b9561f"/>
 <g fill="none" stroke="#f3ead3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <rect x="26" y="26" width="308" height="260" opacity=".9"/><rect x="124" y="26" width="112" height="120"/>
  <path d="M138 146a42 42 0 0 0 84 0"/><path d="M138 146a42 42 0 0 1 84 0" stroke-dasharray="5 5" opacity=".8"/>
  <path d="M54 26V122A145 145 0 0 0 306 122V26" opacity=".95"/><path d="M154 70a26 26 0 0 0 52 0" opacity=".8"/><path d="M160 34h40" stroke-width="3"/>
 </g>
 <g class="sun" filter="url(#bl1)"><ellipse cx="212" cy="58" rx="22" ry="14" fill="#f08a3a" opacity=".75"/><ellipse cx="190" cy="94" rx="28" ry="12" fill="#f4a24a" opacity=".6"/><ellipse cx="224" cy="118" rx="16" ry="9" fill="#ffd9a0" opacity=".55"/></g>
 <circle cx="180" cy="46" r="7" fill="none" stroke="#e8793a" stroke-width="2.4"/>
 ${fig(94,160,'#fff')}${fig(142,184,'#e8793a')}${fig(236,176,'#e8793a')}${fig(276,142,'#fff')}${fig(66,196,'#e8793a')}${fig(296,192,'#fff')}
 <g><ellipse class="bsh" cx="204" cy="200" rx="8" ry="3" fill="#0007"/><g class="bb"><circle cx="200" cy="194" r="8.5" fill="#e8793a" stroke="#7a2f0c" stroke-width=".8"/><path d="M191.5 194h17M200 185.5v17" stroke="#7a2f0c" stroke-width=".9" fill="none"/></g></g>
 <g>${trees}</g>
 <rect width="360" height="250" fill="url(#vg)"/>
 </svg>`}
/* foreground canopies that spill over the frame: drawn in an unclipped layer on top, for a fake 3D pop-out */
function treesPop(){const T=(x,y,r,dark,mid,hi,sw)=>`<g class="tp" style="--sw:${sw}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${dark}"/><circle cx="${x-r*.28}" cy="${y-r*.26}" r="${r*.64}" fill="${mid}"/><circle cx="${x+r*.34}" cy="${y-r*.12}" r="${r*.42}" fill="${mid}" opacity=".85"/><circle cx="${x-r*.36}" cy="${y-r*.4}" r="${r*.24}" fill="${hi}" opacity=".7"/><circle cx="${x+r*.22}" cy="${y+r*.34}" r="${r*.3}" fill="#0002"/></g>`;
 return`<svg class="hm-pop" viewBox="0 0 360 250" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
 ${T(2,26,30,'#173016','#2f5a22','#b9c24f',6.5)}${T(-2,150,28,'#1a3618','#3a6a26','#c4c957',7.2)}
 ${T(362,112,32,'#173016','#2f5a22','#b9c24f',6.8)}${T(348,-4,20,'#1a3618','#3e6a26','#c4c957',5.9)}
 ${T(118,-4,19,'#1d3a1b','#3e6a26','#b9c24f',6.1)}${T(262,-6,22,'#173016','#2f5a22','#c4c957',7.5)}</svg>`}
const _shH=scHome;
scHome=function(){
 if(ui.sets)return scSettings();
 const albo=store.get(ALBO)||[],live=C&&C.phase!=='retired';
 return`<main class="hm"><section class="hm-hero"><div class="hm-art">${courtSVG()}</div>${treesPop()}<button class="hm-gear" onclick="openSet()" aria-label="${t('setT')}">${GEAR}</button>
 <div class="hm-title"><h1>Hoop <span>Builder</span></h1><p>${t('tagline')}</p></div></section>
 ${live?`<section class="hm-resume"><div class="resh">${C.look?portrait(C.look,jc(),"sm"):""}<div><div class="kick">${t('inProgress')}</div><div class="rn">${esc(C.name)}</div><div class="mute small">${t('posSh')[C.pos]} · ${t('ageN',{n:C.age})}${C.cur?' · OVR '+oC():''}${C.lvl==='nba'&&C.nba?' · '+esc(T[C.nba.t].name):C.col?' · '+esc(C.col):''}</div></div></div><button class="btn pri full hm-cta" onclick="go(C.phase)">${t('resume')}</button></section>`:''}
 <div class="hm-act"><button class="btn ${live?'ghost':'pri'} full hm-cta" onclick="newCareer()">${t('newCareer')}</button><button class="btn full ghost" onclick="go('albo')">${t('records',{n:albo.length})}</button><button class="btn full ghost" onclick="go('goat')">🐐 ${P.lang==='it'?'Classifica GOAT':'GOAT ranking'}</button><button class="btn full ghost" onclick="fbOpen()">💬 Feedback</button>${typeof FB!=='undefined'&&FB.owner?`<button class="btn full ghost" onclick="go('fbin')">📬 ${P.lang==='it'?'Feedback ricevuti':'Received feedback'}</button>`:''}</div>
 <p class="foot">${t('foot')}</p></main>`};
function scSettings(){
 const tog=(k,d,test)=>`<div class="segc">${[[1,t('setOn')],[0,t('setOff')]].map(o=>`<button class="${hpv(k,d)===o[0]?'on':''}" onclick="setSet('${k}',${o[0]},${test?1:0})">${o[1]}</button>`).join('')}</div>`;
 const seg2=(k,opts)=>`<div class="segc">${opts.map(o=>`<button class="${P[k]===o[0]?'on':''}" onclick="setPref('${k}','${o[0]}')">${o[1]}</button>`).join('')}</div>`;
 const row=(l,c)=>`<div class="field"><label>${l}</label>${c}</div>`;
 return`<main class="hm st"><div class="st-top"><button class="hm-back" onclick="closeSet()">${BACKI}<span>${t('setBack')}</span></button><h2>${t('setT')}</h2></div>
 <section class="card"><h3>${t('setAud')}</h3>${row(t('setSnd'),tog('snd',1,1))}${row(t('setVol'),`<div class="segc">${t('setVolL').map((l,i)=>`<button class="${hpv('vol',3)===i+1?'on':''}" onclick="setSet('vol',${i+1},1)">${l}</button>`).join('')}</div>`)}${row(t('setAmb'),tog('amb',1))}</section>
 <section class="card"><h3>${t('setVis')}</h3>${row(t('setAnim'),tog('anim',1))}${row(t('setShk'),tog('shk',1))}${row(t('setPart'),tog('fxp',1))}</section>
 <section class="card"><h3>${t('setGame')}</h3><div class="field"><label>${t('lang')}</label>${seg2('lang',[['en','English'],['it','Italiano']])}</div>
 <div class="field"><label>${t('mgMode')}</label>${seg2('mg',[['adv',t('mgAdv')],['simple',t('mgSimple')],['off',t('mgOff')]])}<div class="mute small">${t(P.mg==='adv'?'mgAdvD':P.mg==='simple'?'mgSimpleD':'mgOffD')}</div></div><div class="field"><label>${t('xT')}</label><div class="row2 x2"><button class="btn sm" onclick="xferOut()">↑ ${t('xOut')}</button><button class="btn sm" onclick="xferIn()">↓ ${t('xIn')}</button></div><div class="mute small">${t('xD')}</div></div></section>
 <section class="card"><h3>Feedback</h3><button class="btn full" onclick="fbOpen()">💬 ${P.lang==='it'?'Lascia un feedback':'Leave feedback'}</button>${typeof FB!=='undefined'&&FB.owner?`<button class="btn full ghost" style="margin-top:8px" onclick="ui.sets=0;go('fbin')">📬 ${P.lang==='it'?'Feedback ricevuti':'Received feedback'}</button>`:''}</section>
 <p class="foot">${t('setNote')}</p></main>`}
render();
