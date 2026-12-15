/* Team themes: every NBA team gets its own landmark silhouette (drawn here, no images) and its own background
   texture in its three colours. Used on the GM team pick, the GM header and matchup boxes, and the season header
   of a Hoop Builder career when your player is on an NBA team. */
const THM=(()=>{const F='fill="currentColor"',S='fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
 const palm=(x,h,s=1)=>`<path ${F} d="M${x} 120 Q${x+2*s} ${120-h*.5} ${x+6*s} ${120-h} L${x+9*s} ${120-h} Q${x+4*s} ${120-h*.5} ${x+4} 120Z"/><path ${F} d="M${x+7*s} ${120-h} q-14 -4 -24 6 q12 -10 24 -10 q-6 -10 -18 -12 q14 0 20 9 q4 -12 16 -14 q-8 6 -10 15 q12 -2 22 8 q-12 -6 -22 -4 q6 6 8 16 q-6 -9 -16 -14Z"/>`;
 const pine=(x,y,w)=>`<polygon ${F} points="${x},${y} ${x-w/2},${y+w*.9} ${x-w/4},${y+w*.9} ${x-w*.6},${y+w*1.7} ${x+w*.6},${y+w*1.7} ${x+w/4},${y+w*.9} ${x+w/2},${y+w*.9}"/><rect ${F} x="${x-2}" y="${y+w*1.7}" width="4" height="${120-y-w*1.7}"/>`;
 const wheel=(cx,cy,r)=>`<g ${S} stroke-width="3"><circle cx="${cx}" cy="${cy}" r="${r}"/>${[0,30,60,90,120,150].map(a=>{const c=Math.cos(a*Math.PI/180)*r,s=Math.sin(a*Math.PI/180)*r;return`<line x1="${cx-c}" y1="${cy-s}" x2="${cx+c}" y2="${cy+s}" stroke-width="1.6"/>`}).join('')}<line x1="${cx}" y1="${cy}" x2="${cx-r*.6}" y2="120"/><line x1="${cx}" y1="${cy}" x2="${cx+r*.6}" y2="120"/></g>${[0,45,90,135,180,225,270,315].map(a=>`<circle ${F} cx="${cx+Math.cos(a*Math.PI/180)*r}" cy="${cy+Math.sin(a*Math.PI/180)*r}" r="3.4"/>`).join('')}`;
 const star=(x,y,r)=>{let p=[];for(let i=0;i<10;i++){const rr=i%2?r*.42:r,a=-Math.PI/2+i*Math.PI/5;p.push((x+Math.cos(a)*rr).toFixed(1)+','+(y+Math.sin(a)*rr).toFixed(1))}return`<polygon ${F} points="${p.join(' ')}"/>`};
 const sky=(l)=>l.map(([x,w,h])=>`<rect ${F} x="${x}" y="${120-h}" width="${w}" height="${h}"/>`).join('');
 const M={
  NYK:[`<rect ${F} x="42" y="96" width="36" height="24"/><rect ${F} x="38" y="91" width="44" height="6"/><polygon ${F} points="49,91 71,91 67,52 53,52"/><circle ${F} cx="60" cy="45" r="5.5"/><polygon ${F} points="51,42 53,33 56,40 60,29 64,40 67,33 69,42"/><polygon ${F} points="64,55 69,55 78,22 73,20"/><polygon ${F} points="70,20 81,20 79,14 72,14"/><polygon ${F} points="72,14 78,14 75,4"/><rect ${F} x="47" y="58" width="6" height="13" rx="1"/>`,'p-str'],
  BKN:[`<path ${F} fill-rule="evenodd" d="M18 26h22v94H18Z M23 40h5v22h-5Z M30 40h5v22h-5Z M80 26h22v94H80Z M85 40h5v22h-5Z M92 40h5v22h-5Z"/><rect ${F} x="0" y="88" width="120" height="6"/><g ${S} stroke-width="1.6"><path d="M0 60 Q15 84 29 28 Q60 92 91 28 Q105 84 120 60"/>${[36,44,52,60,68,76,84].map(x=>`<line x1="${x}" y1="${x<60?38+(60-x)*.1:38+(x-60)*.1}" x2="${x}" y2="88"/>`).join('')}</g>`,'p-grid'],
  BOS:[`<rect ${F} x="42" y="72" width="36" height="48"/><rect ${F} x="49" y="52" width="22" height="20"/><rect ${F} x="52" y="38" width="16" height="14"/><polygon ${F} points="52,38 68,38 60,4"/><path fill="#0004" d="M55 60h4v8h-4zM61 60h4v8h-4zM56 84a4 4 0 0 1 8 0v14h-8z"/>`,'p-chev'],
  CHA:[`${sky([[8,16,48],[28,14,64],[86,16,56],[104,12,40]])}<rect ${F} x="46" y="26" width="28" height="94"/><polygon ${F} points="46,26 50,12 54,24 58,8 62,24 66,8 70,24 74,12 74,26"/>`,'p-hex'],
  CHI:[`${sky([[4,14,50],[20,12,70],[34,12,58],[78,14,76],[94,10,54],[106,12,44]])}<rect ${F} x="48" y="22" width="26" height="98"/><rect ${F} x="52" y="12" width="18" height="12"/><rect ${F} x="54" y="0" width="3" height="12"/><rect ${F} x="64" y="2" width="3" height="10"/>`,'p-str'],
  CLE:[`<rect ${F} x="30" y="82" width="60" height="38"/><rect ${F} x="44" y="34" width="32" height="50"/><rect ${F} x="49" y="22" width="22" height="12"/><rect ${F} x="53" y="12" width="14" height="10"/><polygon ${F} points="55,12 65,12 60,0"/>`,'p-chev'],
  DAL:[`<rect ${F} x="54" y="44" width="12" height="76"/><rect ${F} x="46" y="70" width="4" height="50"/><rect ${F} x="70" y="70" width="4" height="50"/><circle ${F} cx="60" cy="30" r="17"/><g fill="#0003"><rect x="43" y="26" width="34" height="2"/><rect x="45" y="34" width="30" height="2"/><rect x="59" y="13" width="2" height="34"/></g>`,'p-dot'],
  DEN:[`<polygon ${F} points="0,120 0,84 22,52 34,68 58,24 76,56 88,42 120,92 120,120"/><polygon fill="#fff8" points="58,24 50,40 56,38 60,44 64,36 68,42"/><polygon fill="#fff8" points="22,52 17,60 22,58 26,62"/>`,'p-chev'],
  DET:[`<rect ${F} x="49" y="16" width="22" height="104" rx="6"/><rect ${F} x="30" y="44" width="16" height="76" rx="4"/><rect ${F} x="74" y="44" width="16" height="76" rx="4"/><rect ${F} x="14" y="62" width="13" height="58" rx="3"/><rect ${F} x="93" y="62" width="13" height="58" rx="3"/>`,'p-grid'],
  GSW:[`<rect ${F} x="24" y="18" width="8" height="102"/><rect ${F} x="88" y="18" width="8" height="102"/><g ${F}><rect x="22" y="30" width="12" height="3"/><rect x="22" y="50" width="12" height="3"/><rect x="86" y="30" width="12" height="3"/><rect x="86" y="50" width="12" height="3"/></g><rect ${F} x="0" y="86" width="120" height="6"/><g ${S} stroke-width="2"><path d="M0 50 Q14 82 28 20 Q60 96 92 20 Q106 82 120 50"/>${[40,48,56,64,72,80].map(x=>`<line x1="${x}" y1="${46+Math.abs(60-x)*-.9+18}" x2="${x}" y2="86" stroke-width="1"/>`).join('')}</g>`,'p-wave'],
  HOU:[`<path ${F} d="M60 4 Q72 22 72 52 L72 92 L48 92 L48 52 Q48 22 60 4Z"/><polygon ${F} points="48,72 34,98 48,92"/><polygon ${F} points="72,72 86,98 72,92"/><circle fill="#0004" cx="60" cy="40" r="6"/><polygon ${F} opacity=".7" points="50,94 70,94 60,120"/>${star(20,24,6)}${star(98,40,5)}`,'p-dot'],
  IND:[`<rect ${F} x="36" y="98" width="48" height="22"/><rect ${F} x="44" y="86" width="32" height="12"/><polygon ${F} points="50,86 70,86 64,24 56,24"/><rect ${F} x="56" y="16" width="8" height="8"/><polygon ${F} points="57,16 63,16 60,4"/><path ${F} d="M86 30h28v20h-28z"/><path fill="#0005" d="M86 30h7v5h-7zM100 30h7v5h-7zM93 35h7v5h-7zM107 35h7v5h-7zM86 40h7v5h-7zM100 40h7v5h-7zM93 45h7v5h-7zM107 45h7v5h-7z"/><rect ${F} x="84" y="28" width="2.5" height="60"/>`,'p-chk'],
  LAC:[`${wheel(60,52,34)}<rect ${F} x="0" y="104" width="120" height="5"/>${[8,24,96,112].map(x=>`<rect ${F} x="${x}" y="109" width="3" height="11"/>`).join('')}`,'p-wave'],
  LAL:[`<circle ${F} opacity=".45" cx="60" cy="78" r="30"/>${palm(26,86)}${palm(80,70,-1)}<rect ${F} x="0" y="112" width="120" height="8"/>`,'p-str'],
  MEM:[`<polygon ${F} points="10,120 60,30 110,120"/><g fill="#0003"><polygon points="60,30 66,120 54,120"/><rect x="30" y="94" width="60" height="2"/><rect x="42" y="72" width="36" height="2"/></g><rect ${F} x="58" y="18" width="4" height="14"/>`,'p-grid'],
  MIA:[`<circle ${F} opacity=".45" cx="78" cy="70" r="26"/>${palm(34,92)}<g ${S} stroke-width="3"><path d="M0 104 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/><path d="M0 114 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/></g>`,'p-wave'],
  MIL:[`<rect ${F} x="16" y="92" width="88" height="28"/><polygon ${F} points="60,88 8,40 12,36 60,80"/><polygon ${F} points="60,88 112,40 108,36 60,80"/>${[0,1,2,3,4,5,6].map(i=>`<line x1="${60-i*7}" y1="${84-i*6}" x2="${60-i*7-6}" y2="${78-i*6}" stroke="currentColor" stroke-width="2"/><line x1="${60+i*7}" y1="${84-i*6}" x2="${60+i*7+6}" y2="${78-i*6}" stroke="currentColor" stroke-width="2"/>`).join('')}<polygon ${F} points="56,92 64,92 62,30 58,30"/>`,'p-chev'],
  MIN:[`${pine(26,40,20)}${pine(58,22,26)}${pine(92,46,18)}<g ${S} stroke-width="2.5"><path d="M4 112 h112"/><path d="M14 118 h92"/></g>${star(100,18,5)}`,'p-dot'],
  NOP:[`<rect ${F} x="26" y="70" width="68" height="50"/><rect ${F} x="52" y="46" width="16" height="24"/><polygon ${F} points="52,46 68,46 60,10"/><rect ${F} x="28" y="52" width="12" height="18"/><polygon ${F} points="28,52 40,52 34,30"/><rect ${F} x="80" y="52" width="12" height="18"/><polygon ${F} points="80,52 92,52 86,30"/><path fill="#0004" d="M54 92a6 6 0 0 1 12 0v28h-12z"/>`,'p-str'],
  OKC:[`${sky([[8,14,46],[24,12,62],[86,12,58],[100,14,40]])}<polygon ${F} points="46,120 46,26 60,12 74,22 74,120"/><polygon ${F} points="92,2 78,34 88,34 80,60 102,24 91,24 100,2"/>`,'p-dot'],
  ORL:[`${star(30,36,14)}${star(78,24,9)}${star(96,62,6)}${star(54,70,7)}<path ${F} d="M86 92a22 22 0 1 1 -18 -36 a17 17 0 1 0 18 36z" opacity=".7"/>`,'p-dot'],
  PHI:[`<rect ${F} x="30" y="6" width="60" height="8" rx="2"/><rect ${F} x="56" y="14" width="8" height="10"/><path ${F} d="M60 24 C44 24 42 40 41 66 C40 86 34 92 30 96 L90 96 C86 92 80 86 79 66 C78 40 76 24 60 24Z"/><rect ${F} x="26" y="96" width="68" height="7" rx="3"/><circle ${F} cx="60" cy="110" r="6"/><path d="M58 40 l4 10 -4 8 4 10 -3 12" stroke="#0006" stroke-width="2" fill="none"/>`,'p-str'],
  PHX:[`<circle ${F} opacity=".45" cx="78" cy="58" r="26"/><path ${F} d="M50 120V30a8 8 0 0 1 16 0V120Z"/><path ${F} d="M50 84H38a8 8 0 0 1 -8 -8V52a6 6 0 0 1 12 0V72h8Z"/><path ${F} d="M66 70h10V50a6 6 0 0 1 12 0V70a8 8 0 0 1 -8 8H66Z"/><rect ${F} x="0" y="114" width="120" height="6"/>`,'p-chev'],
  POR:[`<polygon ${F} points="20,120 60,26 100,120"/><polygon fill="#fff9" points="60,26 50,50 56,46 60,54 65,46 70,50"/>${pine(10,70,12)}${pine(108,66,12)}`,'p-chev'],
  SAC:[`<rect ${F} x="0" y="80" width="120" height="6"/><rect ${F} x="20" y="22" width="16" height="98"/><rect ${F} x="84" y="22" width="16" height="98"/><rect ${F} x="23" y="12" width="10" height="10"/><rect ${F} x="87" y="12" width="10" height="10"/><rect ${F} x="36" y="30" width="48" height="5"/><g ${S} stroke-width="1.6"><path d="M36 35 L84 80 M84 35 L36 80 M60 35 V80"/></g>`,'p-grid'],
  SAS:[`<path ${F} d="M14 120V66h18l6-10h10a12 12 0 0 1 24 0h10l6 10h18v54Z"/><path fill="#0004" d="M52 120V92a8 8 0 0 1 16 0v28z M30 80h6v10h-6z M84 80h6v10h-6z"/><circle fill="#0004" cx="60" cy="64" r="4"/>`,'p-str'],
  TOR:[`<polygon ${F} points="56,120 58,10 62,10 64,120"/><rect ${F} x="59" y="0" width="2" height="12"/><ellipse ${F} cx="60" cy="40" rx="12" ry="6"/><rect ${F} x="52" y="42" width="16" height="6"/><ellipse ${F} cx="60" cy="26" rx="5" ry="3"/>${sky([[6,14,40],[22,12,56],[80,14,50],[96,12,64],[108,10,36]])}`,'p-grid'],
  UTA:[`<path ${F} fill-rule="evenodd" d="M16 120 C16 70 26 30 60 30 C94 30 104 70 104 120 L84 120 C84 80 76 56 60 56 C44 56 36 80 36 120Z"/><polygon ${F} points="0,120 0,100 20,96 30,120"/><polygon ${F} points="120,120 120,96 100,92 92,120"/>`,'p-chev'],
  WAS:[`<rect ${F} x="14" y="96" width="92" height="24"/><rect ${F} x="30" y="80" width="60" height="16"/><g fill="#0004">${[34,42,50,58,66,74,82].map(x=>`<rect x="${x}" y="82" width="3" height="14"/>`).join('')}</g><path ${F} d="M36 80a24 22 0 0 1 48 0Z"/><rect ${F} x="56" y="44" width="8" height="16"/><polygon ${F} points="58,44 62,44 60,32"/><rect ${F} x="52" y="56" width="16" height="4"/>`,'p-str'],
  ATL:[`${sky([[6,14,44],[22,12,60],[84,12,66],[98,14,48]])}<rect ${F} x="46" y="30" width="28" height="90"/><polygon ${F} points="46,30 60,14 74,30"/><rect ${F} x="59" y="0" width="2" height="16"/><g fill="#0003"><rect x="50" y="40" width="20" height="2"/><rect x="50" y="56" width="20" height="2"/><rect x="50" y="72" width="20" height="2"/></g>`,'p-dot']
 };
 return M
})();
function thSvg(x,cls){const t=THM[x];if(!t)return'';return`<svg class="thm ${cls||''}" viewBox="0 0 120 120" aria-hidden="true">${t[0]}</svg>`}
const thPat=x=>(THM[x]&&THM[x][1])||'p-str';
/* landmark colour: the team colour that stands out most on the main colour */
function thInk(x){const t=T[x];if(!t||typeof gmLum!=='function')return'#fff';const L1=gmLum(t.c1),cr=c=>{const L=gmLum(c);return(Math.max(L,L1)+.05)/(Math.min(L,L1)+.05)};
 const c3=typeof gmC3==='function'?gmC3(x):'#fff';return[c3,t.c2].find(c=>cr(c)>=2.4)||'#ffffff'}

/* ---- full illustrated scene: sky, stars, glow, two skyline layers with lit windows, the landmark, ground stripes ---- */
const _thC={};
function thRng(x){let h=2166136261;for(const c of x)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%10000)/10000}}
/* the user's illustrated team art (teams/XXX.jpg) is the scene; the drawn skyline stays as fallback */
const TH_IMG=new Set(['ATL','BOS','BKN','CHA','CHI','CLE','DAL','DEN','DET','GSW','HOU','IND','LAC','LAL','MEM','MIA','MIL','MIN','NOP','NYK','OKC','ORL','PHI','PHX','POR','SAC','SAS','TOR','UTA','WAS']);
function thScene(x,v){if(TH_IMG.has(x)&&T[x])return`<div class="thsc thimg ${v||''}" aria-hidden="true"><img src="teams/${x}.jpg" alt="" loading="lazy" decoding="async"></div>`;return thSceneSvg(x,v)}
function thSceneSvg(x,v){const k=x+':'+(v||'');if(_thC[k])return _thC[k];const t=T[x];if(!t||!THM[x])return'';const r=thRng(x),c1=t.c1,c2=t.c2,c3=typeof gmC3==='function'?gmC3(x):'#fff',lm=thInk(x),id='th'+x+(v||'');
 const W=360,H=160,night=typeof gmLum==='function'?gmLum(c1)<.18:true;let s='';
 /* stars */
 for(let i=0;i<26;i++)s+=`<circle class="tw" style="animation-delay:${(r()*4).toFixed(2)}s" cx="${(r()*W).toFixed(0)}" cy="${(r()*70).toFixed(0)}" r="${(r()*1.1+.4).toFixed(1)}" fill="#fff" opacity="${(r()*.5+.25).toFixed(2)}"/>`;
 /* far skyline */
 let far='',xx=-4;while(xx<W){const w=8+r()*18,h=22+r()*46;far+=`<rect x="${xx.toFixed(0)}" y="${(H-14-h).toFixed(0)}" width="${w.toFixed(0)}" height="${(h+14).toFixed(0)}"/>`;if(r()<.25)far+=`<rect x="${(xx+w/2-1).toFixed(0)}" y="${(H-14-h-8).toFixed(0)}" width="2" height="8"/>`;xx+=w+1+r()*3}
 /* near skyline with windows (kept left of the landmark) */
 let near='',win='';xx=-2;while(xx<W*.6){const w=14+r()*22,h=16+r()*36,y=H-12-h;near+=`<rect x="${xx.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${(h+12).toFixed(0)}"/>`;
  for(let wy=y+4;wy<H-16;wy+=6)for(let wx=xx+3;wx<xx+w-3;wx+=5)if(r()<.32)win+=`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="2.2" height="3"/>`;xx+=w+2+r()*4}
 s=`<svg class="thsc ${v||''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}" stop-opacity="1"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}" stop-opacity=".55"/></linearGradient>
  <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
  <radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c2}" stop-opacity=".75"/><stop offset=".5" stop-color="${c2}" stop-opacity=".22"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#${id}s)"/><rect width="${W}" height="${H}" fill="url(#${id}k)"/>
  ${night?s:''}<circle class="thglow" cx="${W-66}" cy="${H-58}" r="70" fill="url(#${id}g)"/>
  <g fill="#000" opacity=".22">${far}</g><g fill="#000" opacity=".38">${near}</g><g fill="${c3}" opacity=".7">${win}</g>
  <g transform="translate(${W-126} ${H-130}) scale(1.0)"><g style="color:#000" opacity=".35" transform="translate(4 3)">${THM[x][0]}</g><g style="color:${lm}">${THM[x][0]}</g></g>
  <rect y="${H-9}" width="${W}" height="9" fill="${c2}"/><rect y="${H-4}" width="${W}" height="4" fill="${c3}"/></svg>`;
 return _thC[k]=s}
(function(){
 /* GM team pick */
 if(typeof scGmSetup==='function'){const _s=scGmSetup;scGmSetup=function(){let h=_s.apply(this,arguments);const m=h.match(/<div class="gthero" style="([^"]*)">/);if(!m)return h;
  const x=TIDS[C.gm.ti|0]||C.gm.team;return h.replace(m[0],`<div class="gthero thsc-on" style="${m[1]};--lm:${thInk(x)}">${thScene(x,'hero')}<i class="thscrim"></i>`)}}
 /* GM header: team texture and landmark behind the name */
 if(typeof scGm==='function'){const _g=scGm;scGm=function(){let h=_g.apply(this,arguments);const x=C.gm.team,t=T[x];
  h=h.replace('<div class="gtop">',`<div class="gtop thtop thsc-on" style="--c1:${t.c1};--c2:${t.c2};--c3:${gmC3(x)}">${thScene(x,'top')}<i class="thscrim"></i>`);
  return h}}
 /* Hoop Builder: season header in your NBA team's theme */
 if(typeof scSeason==='function'){const _ss=scSeason;scSeason=function(){let h=_ss.apply(this,arguments);try{const S=C.S;if(S&&S.k==='nba'&&T[S.team]){const x=S.team,t=T[x];
   h=h.replace('<header class="head" style="',`<header class="head thhead thsc-on" style="--c1:${t.c1};--c2:${t.c2};--c3:${typeof gmC3==='function'?gmC3(x):'#fff'};`).replace(/(<header class="head thhead[^>]*>)/,`$1${thScene(x,'head')}<i class="thscrim"></i>`)}}catch(e){}return h}}
 /* GM save slots: each filled slot shows its team's scene (called by slots.js) */
 window.thSlotDeco=function(h){if(ui.slm!=='gm')return h;let k=0;
  return h.replace(/<div class="sl-card([^"]*)"([^>]*)>/g,(m,cl,rest)=>{const i=k++;let c=null;try{c=store.raw(slotKey('leggenda_gm_v1',i))}catch(e){}const x=c&&c.gm&&c.gm.team&&c.gm.stage!=='setup'?c.gm.team:null;
   return x?`<div class="sl-card thsl thsc-on${cl}"${rest}>${thScene(x,'slot')}<i class="thscrim"></i>`:m})};
})();
