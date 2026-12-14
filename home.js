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
const _shH=scHome;
scHome=function(){
 if(ui.sets)return scSettings();
 const albo=store.get(ALBO)||[],live=C&&C.phase!=='retired';
 return`<main class="hm"><section class="hm-hero"><div class="hm-art">${streetSVG()}</div><button class="hm-gear" onclick="openSet()" aria-label="${t('setT')}">${GEAR}</button>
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

/* ---- street theme: original NYC night street-court scene (comic print look) ---- */
function streetSVG(){
 let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 const bld=(y0,col,win,count,hmin,hmax)=>{let x=-6,o='';while(x<366){const w=18+R()*30|0,h=hmin+R()*(hmax-hmin)|0,y=y0-h;o+=`<rect x="${x}" y="${y}" width="${w}" height="${h+4}" fill="${col}"/>`;
  if(R()<.28)o+=`<g fill="${col}"><rect x="${x+w*.3}" y="${y-13}" width="11" height="9" rx="2"/><path d="M${x+w*.3} ${y-13}l5.5-6l5.5 6z"/><rect x="${x+w*.3+2}" y="${y-4}" width="1.4" height="4"/><rect x="${x+w*.3+7.6}" y="${y-4}" width="1.4" height="4"/></g>`;
  if(win)for(let wy=y+5;wy<y0-4;wy+=7)for(let wx=x+3;wx<x+w-4;wx+=6)if(R()<win)o+=`<rect class="w" style="--d:${(.55+R()*.9).toFixed(2)}s" x="${wx}" y="${wy}" width="2.6" height="3.4" fill="${R()<.7?'#ffd23f':'#21e6ff'}" opacity="${.45+R()*.5}"/>`;
  x+=w+1}return o};
 return`<svg class="court street" viewBox="0 0 360 250" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
 <defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120c2e"/><stop offset=".55" stop-color="#3a1458"/><stop offset=".8" stop-color="#ff2e88"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient>
  <pattern id="ht" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.15" fill="#fff" opacity=".16"/></pattern>
  <pattern id="ht2" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.3" fill="#000" opacity=".35"/></pattern>
  <pattern id="fence" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0L10 10M10 0L0 10" stroke="#c9c4ff" stroke-width=".7" opacity=".38"/></pattern>
  <linearGradient id="crt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1d5c"/><stop offset="1" stop-color="#120c2a"/></linearGradient>
  <radialGradient id="lamp" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="360" height="250" fill="url(#sky)"/>
 <g class="moon"><circle cx="262" cy="52" r="30" fill="#ffd23f"/><circle cx="262" cy="52" r="30" fill="url(#ht2)"/>
 <circle cx="259" cy="52" r="30" fill="none" stroke="#21e6ff" stroke-width="2" opacity=".7"/></g>
 <g class="sk1"><g opacity=".95">${bld(150,'#2b1550',.0,0,40,95)}</g></g>
 <g class="brg"><g stroke="#1a0c33" stroke-width="2.2" fill="none"><path d="M-10 128 Q60 96 130 128 Q200 96 270 128 Q330 104 370 118"/><path d="M60 98V150M200 98V150"/></g>
 <g stroke="#1a0c33" stroke-width=".8" opacity=".9">${[70,80,90,100,110,120,140,150,160,170,180,190,210,220,230,240,250,260].map(x=>{const y=x<130?128-32*(1-Math.pow((x-95)/35,2)):x<270?128-32*(1-Math.pow((x-235)/35,2)):118;return`<path d="M${x} ${y.toFixed(1)}V130"/>`}).join('')}</g>
 <rect x="-5" y="128" width="370" height="4" fill="#1a0c33"/></g>
 <g class="sk2"><g>${bld(172,'#120a26',.22,0,30,70)}</g></g>
 <clipPath id="gclip"><rect id="gcr" x="-4" y="100" width="200" height="90"/></clipPath>
 <g class="gwall">
  <rect x="-4" y="122" width="168" height="58" fill="#4a1f3c"/>
  <g stroke="#2a0f24" stroke-width="1.1" opacity=".9">${[129,136,143,150,157,164,171].map((y,i)=>`<path d="M-4 ${y}H164"/>`+Array.from({length:12},(_,k)=>`<path d="M${k*14+(i%2?7:0)} ${y-7}V${y}"/>`).join('')).join('')}</g>
  <path d="M-4 122H164V180H-4Z" fill="url(#ht2)" opacity=".35"/>
  <g clip-path="url(#gclip)"><g transform="rotate(-6 80 152)">
   <text x="80" y="164" text-anchor="middle" font-family="'Marker Felt','Chalkboard SE',Impact,sans-serif" font-weight="900" font-size="34" letter-spacing="-1" fill="#07050f" transform="translate(3 3)">STREET</text>
   <text x="80" y="164" text-anchor="middle" font-family="'Marker Felt','Chalkboard SE',Impact,sans-serif" font-weight="900" font-size="34" letter-spacing="-1" fill="#21e6ff" stroke="#07050f" stroke-width="3.4" paint-order="stroke">STREET</text>
   <text x="80" y="164" text-anchor="middle" font-family="'Marker Felt','Chalkboard SE',Impact,sans-serif" font-weight="900" font-size="34" letter-spacing="-1" fill="none" stroke="#ff2e88" stroke-width="1" transform="translate(-1.5 -1.5)" opacity=".9">STREET</text>
  </g>
  </g><g class="gdrip" fill="#21e6ff"><rect x="36" y="168" width="2.2" height="9" rx="1"/><circle cx="37.1" cy="178" r="1.6"/><rect x="92" y="166" width="2" height="12" rx="1"/><circle cx="93" cy="179" r="1.5"/><rect x="128" y="160" width="2" height="7" rx="1"/><circle cx="129" cy="168" r="1.4"/></g>
  <path d="M10 132l8-4 2 6 7-5" fill="none" stroke="#ffd23f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
  <path d="M138 130l4 6 4-6 4 6" fill="none" stroke="#fff4e6" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
 </g>
 <rect y="150" width="360" height="100" fill="url(#ht)" opacity=".5"/>
 <path d="M0 176 H360 V250 H0Z" fill="url(#crt)"/>
 <rect x="0" y="146" width="360" height="34" fill="url(#fence)"/><path d="M0 146H360M0 180H360" stroke="#c9c4ff" stroke-width="1.2" opacity=".45"/>
 ${[20,110,200,290].map(x=>`<rect x="${x}" y="144" width="2.4" height="38" fill="#c9c4ff" opacity=".55"/>`).join('')}
 <g fill="none" stroke-linecap="round">
  <path d="M-20 250 L60 186 H300 L380 250" stroke="#21e6ff" stroke-width="2.4"/>
  <path d="M120 186 L104 222 H256 L240 186" stroke="#ff2e88" stroke-width="2.4"/>
  <path d="M138 222 A42 14 0 0 0 222 222" stroke="#ff2e88" stroke-width="2.4"/>
  <path d="M60 186 Q180 252 300 186" stroke="#ffd23f" stroke-width="2.2" opacity=".9"/>
 </g>
 <g transform="translate(36 0)"><rect x="-1.6" y="64" width="3.2" height="120" fill="#0b0716"/><path d="M0 66 Q0 56 12 56 H22" stroke="#0b0716" stroke-width="3.2" fill="none"/><rect x="18" y="55" width="10" height="4" rx="2" fill="#ffe9a8"/><path class="lampc" d="M23 59 L-30 186 L80 186Z" fill="url(#lamp)"/></g>
 <g transform="translate(180 0)"><rect x="-2" y="132" width="4" height="56" fill="#0b0716"/><rect x="-22" y="104" width="44" height="30" rx="2" fill="#f4f0ff" stroke="#0b0716" stroke-width="2.4"/><rect x="-8" y="116" width="16" height="12" fill="none" stroke="#ff2e88" stroke-width="2"/><ellipse cx="0" cy="134" rx="10" ry="2.6" fill="none" stroke="#ff8a3d" stroke-width="2.2"/></g>
 

 <g fill="#0b0716"><path d="M0 250V230Q20 214 40 230V250Z"/><path d="M320 250V226Q342 210 360 222V250Z"/></g>
 <text x="300" y="214" font-family="Impact,'Arial Black',sans-serif" font-size="15" fill="#ffd23f" stroke="#0b0716" stroke-width="3" paint-order="stroke" transform="rotate(-8 300 214)" text-anchor="middle">NYC</text>
 </svg><svg class="court streetfx" viewBox="0 0 360 250" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g transform="translate(180 0)"><path class="net" d="M-9 135 L-6 147 M-3 136 L-2 148 M3 136 L2 148 M9 135 L6 147 M-7 141 H7" stroke="#e8e4ff" stroke-width=".9"/></g> <g class="pow" transform="translate(222 96)"><g class="powi"><path d="M0-30L8-12L28-20L16-2L34 8L12 10L14 32L0 16L-14 32L-12 10L-34 8L-16-2L-28-20L-8-12Z" fill="#ffd23f" stroke="#07050f" stroke-width="2.4" stroke-linejoin="round"/><text y="6" text-anchor="middle" font-family="Impact,'Arial Black',sans-serif" font-size="13" fill="#ff2e88" stroke="#07050f" stroke-width="2.6" paint-order="stroke" transform="rotate(-10)">SWISH!</text></g></g><g class="bb"><circle cx="114" cy="156" r="5.2" fill="#ff8a3d" stroke="#07050f" stroke-width="1.5"/><path d="M108.8 156h10.4M114 150.8v10.4" stroke="#07050f" stroke-width="1" fill="none"/></g><g class="fig"></g></svg>`}

/* ---- home intro: comic panel slams in, the city lights up, the wall gets painted, swish ---- */
function hmIntro(){
 const hm=document.querySelector('.hm'),sv=hm&&hm.querySelector('.hm-art');if(!hm||!sv)return;
 if(document.body.classList.contains('noanim')||window.__hmIntro)return;window.__hmIntro=1;
 // hide everything, wait two frames so layout/raster are done, then start all CSS + JS on the same frame
 hm.classList.add('introPre');let T0=0;const E=t=>1-Math.pow(1-t,3);
 const ball=sv.querySelector('.bb'),pow=sv.querySelector('.pow'),net=sv.querySelector('.net');
 // ball path (scene coords): in from bottom-left, arc into the rim, drop through the net, two bounces to its spot
 const H=[114,156],q=(a,b,c,t)=>(1-t)*(1-t)*a+2*(1-t)*t*b+t*t*c;
 const seg=[[0,.48,t=>[q(-24,128,180,t),q(236,52,131,t)]],[.48,.60,t=>[180,131+46*t*t]],[.60,.80,t=>[180+(150-180)*t,177-34*Math.sin(Math.PI*t)]],[.80,1,t=>[150+(H[0]-150)*t,177+(H[1]-177)*t-18*Math.sin(Math.PI*t)]]];
 let swished=0;
 function f(now){if(!T0){T0=now;hm.classList.add('intro');hm.classList.remove('introPre')}const el=(now-T0)/1000;if(!document.body.contains(sv))return;
  const bt=(el-.85)/1.05;
  if(bt>=.6&&!sv.__loop){if(ball)ball.style.display='none';hoopLoop(sv,true)}
  if(ball&&!sv.__loop){if(bt<0)ball.style.opacity='0';else if(bt<1){ball.style.opacity='1';const sg=seg.find(x=>bt>=x[0]&&bt<=x[1]),[x,y]=sg[2]((bt-sg[0])/(sg[1]-sg[0]));ball.setAttribute('transform',`translate(${(x-H[0]).toFixed(1)} ${(y-H[1]).toFixed(1)}) rotate(${(bt*540).toFixed(0)} ${H[0]} ${H[1]})`)}
   else{ball.removeAttribute('transform');ball.style.opacity=''}}
  if(!swished&&bt>=.5){swished=1;pow&&pow.classList.add('go');net&&net.classList.add('go');try{if(SND.ctx&&SND.ctx.state==='running')snd('swish')}catch(e){}}
  if(el<2.2)requestAnimationFrame(f);else hm.classList.remove('intro'),hm.classList.add('introDone')}
 requestAnimationFrame(()=>requestAnimationFrame(f))}
(function(){const r0=render;render=function(){const o=r0.apply(this,arguments);if(ui.screen==='home'&&!ui.sets)setTimeout(()=>{hmIntro();const sv=document.querySelector('.hm-art');if(sv&&!sv.__loop&&!document.querySelector('.hm.intro,.hm.introPre')){const b=sv.querySelector('.bb');if(b)b.style.display='none';hoopLoop(sv,false)}},0);return o}})();

/* ---- 2D street baller on the home scene: dribbles to a spot, shoots, chases the ball, repeats ---- */
function hoopLoop(sv,fromIntro){
 if(sv.__loop)return;sv.__loop=1;const NS='http://www.w3.org/2000/svg',g=sv.querySelector('.fig');if(!g)return;
 const mk=(tag,at)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);g.appendChild(e);return e};
 const shF=mk('ellipse',{fill:'#000',opacity:'.4'}),shB=mk('ellipse',{fill:'#000',opacity:'.35'});
 const L=(c,w)=>mk('path',{fill:'none',stroke:c,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'});
 const bLi=L('#07050f',5),bL=L('#c41f68',3),bAi=L('#07050f',4.4),bA=L('#6a3f27',2.8),
  tI=L('#07050f',9),tJ=L('#ffd23f',6.4),num=mk('text',{'font-family':'Impact,Arial Black,sans-serif','text-anchor':'middle',fill:'#ff2e88'}),
  fLi=L('#07050f',5),fL=L('#ff2e88',3),fSh=L('#8a5636',3),bSh=L('#6a3f27',3),shoeB=mk('ellipse',{fill:'#e8e4ff',stroke:'#07050f','stroke-width':.8}),shoeF=mk('ellipse',{fill:'#fff',stroke:'#07050f','stroke-width':.8}),
  head=mk('circle',{fill:'#8a5636',stroke:'#07050f','stroke-width':1.6}),band=L('#21e6ff',1.8),fAi=L('#07050f',4.4),fA=L('#8a5636',2.8);
 num.textContent='23';
 const ball=mk('g',{}),bc=document.createElementNS(NS,'circle'),bs=document.createElementNS(NS,'path');
 bc.setAttribute('fill','#ff8a3d');bc.setAttribute('stroke','#07050f');bs.setAttribute('stroke','#07050f');bs.setAttribute('fill','none');ball.appendChild(bc);ball.appendChild(bs);
 const net=sv.querySelector('.net'),pow=sv.querySelector('.pow'),RIM=[180,128],GB=199;
 const SP=[[96,207],[262,204],[134,197],[238,212],[178,215],[110,194],[250,196]];let si=0;
 const sc=y=>.98+(y-195)/25*.2,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),E=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 const F={x:fromIntro?-24:SP[0][0],y:fromIntro?206:SP[0][1],dir:1,ph:0};
 const B={x:180,y:150,gy:GB,vx:0,vy:70,held:!fromIntro,rot:0};
 let st=fromIntro?'chase':'gather',t=0,shot=null,last=performance.now(),shots=0;
 const pose={legs:[.08,.05,-.08,-.03],arms:[.15,.35,-.1,.1],lean:.05,up:0};
 function joints(P,s){const d=F.dir,seg=(o,a,l)=>[o[0]+Math.sin(a)*l*s*d,o[1]+Math.cos(a)*l*s];
  const [t1,s1,t2,s2]=P.legs,ext=Math.max(9*Math.cos(t1)+9*Math.cos(s1),9*Math.cos(t2)+9*Math.cos(s2));
  const hip=[F.x,F.y-ext*s-P.up*s],k1=seg(hip,t1,9),f1=seg(k1,s1,9),k2=seg(hip,t2,9),f2=seg(k2,s2,9);
  const sh=[hip[0]+Math.sin(P.lean)*12*s*d,hip[1]-Math.cos(P.lean)*12*s],neck=[hip[0]+Math.sin(P.lean)*14*s*d,hip[1]-Math.cos(P.lean)*14*s],hd=[hip[0]+Math.sin(P.lean)*19*s*d,hip[1]-Math.cos(P.lean)*19*s];
  const [u1,a1,u2,a2]=P.arms,e1=seg(sh,u1,7),h1=seg(e1,a1,7),e2=seg(sh,u2,7),h2=seg(e2,a2,7);return{hip,k1,f1,k2,f2,sh,neck,hd,e1,h1,e2,h2}}
 const pd=(...p)=>'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L');
 function draw(){const s=sc(F.y),J=joints(pose,s);
  shF.setAttribute('cx',F.x);shF.setAttribute('cy',F.y+1);shF.setAttribute('rx',8*s*(1-pose.up/30));shF.setAttribute('ry',2.2*s);
  // back leg/arm = second pair; front = first pair
  bLi.setAttribute('d',pd(J.hip,J.k2));bL.setAttribute('d',pd(J.hip,J.k2));bSh.setAttribute('d',pd(J.k2,J.f2));
  bAi.setAttribute('d',pd(J.sh,J.e2,J.h2));bA.setAttribute('d',pd(J.sh,J.e2,J.h2));
  tI.setAttribute('d',pd(J.hip,J.neck));tJ.setAttribute('d',pd(J.hip,J.neck));
  const mid=[(J.hip[0]+J.neck[0])/2,(J.hip[1]+J.neck[1])/2+1.6*s];num.setAttribute('x',mid[0]);num.setAttribute('y',mid[1]);num.setAttribute('font-size',5*s);
  fLi.setAttribute('d',pd(J.hip,J.k1,J.f1));fL.setAttribute('d',pd(J.hip,J.k1));fSh.setAttribute('d',pd(J.k1,J.f1));
  [[shoeB,J.f2],[shoeF,J.f1]].forEach(([e,f])=>{e.setAttribute('cx',f[0]+.9*s*F.dir);e.setAttribute('cy',f[1]+.2*s);e.setAttribute('rx',2*s);e.setAttribute('ry',1.05*s);e.setAttribute('stroke-width',(.8*s).toFixed(2))});
  head.setAttribute('cx',J.hd[0]);head.setAttribute('cy',J.hd[1]);head.setAttribute('r',4.4*s);
  band.setAttribute('d',pd([J.hd[0]-4.2*s,J.hd[1]-1.6*s],[J.hd[0]+4.2*s,J.hd[1]-1.6*s]));
  fAi.setAttribute('d',pd(J.sh,J.e1,J.h1));fA.setAttribute('d',pd(J.sh,J.e1,J.h1));
  ['stroke-width'].forEach(()=>{[[bLi,5],[bL,3],[bAi,4.4],[bA,2.8],[tI,9],[tJ,6.4],[fLi,5],[fL,3],[fSh,3],[bSh,3],[fAi,4.4],[fA,2.8]].forEach(([e,w])=>e.setAttribute('stroke-width',(w*s).toFixed(2)))});
  return J}
 function drawBall(){const s=sc(B.gy),r=4.4*s;bc.setAttribute('cx',B.x);bc.setAttribute('cy',B.y);bc.setAttribute('r',r);bc.setAttribute('stroke-width',1.3*s);
  const a=B.rot,c=Math.cos(a)*r,sn=Math.sin(a)*r;bs.setAttribute('d',`M${B.x-c} ${B.y-sn}L${B.x+c} ${B.y+sn}M${B.x+sn} ${B.y-c}L${B.x-sn} ${B.y+c}`);bs.setAttribute('stroke-width',.9*s);
  const h=B.held?0:cl(1-(B.gy-B.y)/80,.15,1);shB.setAttribute('cx',B.x);shB.setAttribute('cy',B.gy+1.5);shB.setAttribute('rx',r*1.1*h);shB.setAttribute('ry',r*.35*h)}
 const P=(o)=>Object.assign(pose,o);
 function stand(){P({legs:[.1,.04,-.1,-.04],arms:[.2,.45,-.12,.15],lean:.06,up:0})}
 function run(dt,v,dribble){F.ph+=dt*v*.16;const p=F.ph,sp=Math.sin(p);
  P({legs:[.6*sp,.6*sp-.8*Math.max(0,Math.sin(p+1.7)),-.6*sp,-.6*sp-.8*Math.max(0,Math.sin(p+1.7+Math.PI))],
   arms:dribble?[.45,.75,.5*sp,.5*sp+.5]:[-.6*sp,-.6*sp+.9,.6*sp,.6*sp+.9],lean:.22,up:Math.abs(Math.cos(p))*1.4})}
 function crouch(c){P({legs:[.95*c,-.55*c,.75*c,-.7*c],arms:[.25+.6*c,.45+.7*c,.1+.5*c,.3+.6*c],lean:.06+.4*c,up:0})}
 function step(dt){t+=dt;const s=sc(F.y);
  if(st==='toSpot'){const T=SP[si],dx=T[0]-F.x,dy=T[1]-F.y,d=Math.hypot(dx,dy),v=52;if(Math.abs(dx)>1)F.dir=Math.sign(dx);
   if(d<1.5){F.x=T[0];F.y=T[1];st='gather';t=0}else{const m=Math.min(d,v*dt);F.x+=dx/d*m;F.y+=dy/d*m}
   run(dt,v,1);const J=joints(pose,s),ph=(t*2.6)%1,bh=Math.abs(Math.cos(ph*Math.PI));B.gy=F.y;B.x=J.h1[0]+2*s*F.dir;B.y=lerp(F.y-4.4*s,J.h1[1]+4*s,bh);B.rot+=dt*6;B.held=1}
  else if(st==='gather'){F.dir=Math.sign(RIM[0]-F.x)||1;const c=Math.min(1,t/.32);crouch(E(c));const J=joints(pose,s);B.gy=F.y;B.x=lerp(B.x,J.h1[0]+3*s*F.dir,.35);B.y=lerp(B.y,J.h1[1]-3*s,.35);B.held=1;if(t>=.32){st='jump';t=0}}
  else if(st==='jump'){const k=Math.min(1,t/.3),e=E(k);P({legs:[lerp(.95,.05,e),lerp(-.55,0,e),lerp(.75,-.1,e),lerp(-.7,-.25,e)],arms:[lerp(.85,2.75,e),lerp(1.15,2.95,e),lerp(.6,2.55,e),lerp(.9,2.8,e)],lean:lerp(.46,-.05,e),up:9*Math.sin(k*Math.PI/2)});
   const J=joints(pose,s);B.x=J.h1[0];B.y=J.h1[1]-4*s;B.gy=F.y;
   if(k>=1){st='flight';t=0;const p0=[B.x,B.y],apex=Math.min(p0[1],RIM[1])-46-Math.abs(p0[0]-RIM[0])*.12;shot={p0,c:[(p0[0]+RIM[0])/2,apex*2-(p0[1]+RIM[1])/2],T:.85,gy0:F.y};B.held=0;shots++}}
  else if(st==='flight'||st==='net'||st==='fall'){
   // the player lands and follows through, then watches
   const lt=st==='flight'?t:9;if(lt<.35){const k=lt/.35;P({legs:[lerp(.05,.2,k),lerp(0,-.1,k),lerp(-.1,.15,k),lerp(-.25,-.15,k)],arms:[2.75,lerp(2.95,2.2,Math.min(1,k*2)),2.55,2.6],lean:-.05,up:9*Math.cos(k*Math.PI/2)})}else if(st==='flight'){P({arms:[lerp(2.75,.2,Math.min(1,(lt-.35)/.4)),lerp(2.2,.45,Math.min(1,(lt-.35)/.4)),lerp(2.55,-.1,Math.min(1,(lt-.35)/.4)),lerp(2.6,.15,Math.min(1,(lt-.35)/.4))],legs:[.1,.04,-.1,-.04],up:0,lean:.06})}
   if(st==='flight'){const k=Math.min(1,t/shot.T),q=(a,b,c)=>(1-k)*(1-k)*a+2*(1-k)*k*b+k*k*c;B.x=q(shot.p0[0],shot.c[0],RIM[0]);B.y=q(shot.p0[1],shot.c[1],RIM[1]);B.gy=lerp(shot.gy0,GB,k);B.rot+=dt*9;
    if(k>=1){st='net';t=0;if(net){net.classList.remove('go');void net.getBBox();net.classList.add('go')}
     if(pow&&shots%3===0){pow.classList.remove('go');void pow.getBBox();pow.classList.add('go')}
     try{if(SND.ctx&&SND.ctx.state==='running')snd('swish',.6)}catch(e){}}}
   else if(st==='net'){B.x=RIM[0];B.y=RIM[1]+t/.18*22;B.gy=GB;if(t>=.18){st='fall';t=0;B.vy=80;B.vx=(Math.random()<.5?-1:1)*(28+Math.random()*40)}}
   else{ballPhys(dt);if(B.y>=B.gy-.5&&t>.05){st='chase';t=0}}}
  else if(st==='chase'){ballPhys(dt);const tx=B.x,ty=B.gy+2,dx=tx-F.x,dy=ty-F.y,d=Math.hypot(dx,dy),v=95;if(Math.abs(dx)>1)F.dir=Math.sign(dx);
   if(d<3&&B.rest){st='pick';t=0;stand()}else if(d<3){stand()}else{const m=Math.min(d,v*dt);F.x+=dx/d*m;F.y+=dy/d*m;run(dt,v,0)}}
  else if(st==='pick'){const k=Math.min(1,t/.5),c=Math.sin(k*Math.PI);crouch(c*.9);const J=joints(pose,sc(F.y));
   if(k>.45){B.held=1;B.x=lerp(B.x,J.h1[0]+2*s*F.dir,.4);B.y=lerp(B.y,J.h1[1]+2*s,.4)}if(k>=1){si=(si+1)%SP.length;st='toSpot';t=0}}
 }
 function ballPhys(dt){if(B.rest)return;B.vy+=520*dt;B.y+=B.vy*dt;B.x+=B.vx*dt;B.rot+=B.vx*dt*.25;
  if(B.x<14||B.x>346){B.vx*=-.6;B.x=cl(B.x,14,346)}
  if(B.y>=B.gy){B.y=B.gy-0;if(B.vy>60){B.vy*=-.55;B.vx*=.85}else{B.vy=0;B.vx*=Math.pow(.2,dt);if(Math.abs(B.vx)<4){B.vx=0;B.rest=1}}}
  B.y=Math.min(B.y,B.gy)}
 let onScr=true;try{const io=new IntersectionObserver(es=>{onScr=es[0].isIntersecting});io.observe(sv)}catch(e){}
 function frame(now){if(!document.body.contains(sv))return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!onScr){requestAnimationFrame(frame);return}
  if(st!=='chase'&&st!=='fall')B.rest=0;step(dt);draw();drawBall();
  // ball in front of the player except while it sits in the hoop
  requestAnimationFrame(frame)}
 if(document.body.classList.contains('noanim')){stand();const J=draw();B.held=1;B.gy=F.y;B.x=J.h1[0]+3;B.y=J.h1[1]+2;drawBall();return}
 if(!fromIntro){stand()}
 requestAnimationFrame(frame)}
