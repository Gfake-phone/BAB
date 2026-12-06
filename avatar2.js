/* avatar2.js — round 2: more hair, hairline, highlights, gear colours/styles */
const HAIR2N=['crew','taper','lowfade','highfade','burst','quiff','sidepart','coils','puff','boxbraids','locsbun','lob','wavylong','manbun','halfup','pigtails','zigzag'];
HAIR2N.forEach(h=>{if(!HAIRS.includes(h))HAIRS.push(h)});
/* groups for the editor */
const HAIRG=[['short',['bald','buzz','short','crew','caesar','flat','spiky','slick','sidepart','quiff','pompadour','zigzag','waves']],
 ['fade',['fade','taper','lowfade','highfade','burst','undercut','curlyfade','hightop','fauxhawk','mohawk']],
 ['curly',['curly','coils','afro','puff','bantu','twists']],
 ['braid',['cornrows','braids','boxbraids','dreads','locsbun']],
 ['long',['long','wavylong','bob','lob','ponytail','pigtails','bun','manbun','halfup']]];
const HLM=['none','streak','tips','dip','half'],HLN=['none','peak','low','recede','edge'];
const BSTYLES=['band','thin','double','sweat','bandana','wrap','durag'];
const GEARC=[null,'#e23b3b','#2f6fe0','#f2c230','#111111','#ffffff','#2f8a52','#7b3fb0','#e8762b','#d63b78','#9aa0aa','#7a2a1e'];
const SOCKC=['#ffffff','#111111','team','#e23b3b','#2f6fe0','#f2c230','#9aa0aa','#2f8a52'];
const SOCKL=['mid','low','high','crew'],SOCKT=[7,3.5,13,10.5];
const SOLEC=['#f2f2f2','#15181e','#c9a36a','#e23b3b','#2f6fe0','team'];
const METAL=[{c:'#ffd56a',e:'#a87a1a'},{c:'#e6e9ee',e:'#8a919c'},{c:'#e8a98a',e:'#a8604a'},{c:'#3a3d44',e:'#0d0e10'}];
const PEND=['ball','cross','bar','hoop','none'],CHSTY=['thin','rope','cuban'];
['#7a2a1e','#2f8a52','#7b3fb0','#e8762b','#9aa0aa','#d63b78'].forEach(c=>{if(!SHOES.includes(c))SHOES.push(c)});
['ankle','calf','bracelet','watch'].forEach(a=>{if(!ACCS.includes(a))ACCS.push(a)});
const gcol=(L,c2)=>L.gc>0&&GEARC[L.gc]?GEARC[L.gc]:c2;
const kneeCol=L=>L.gc>0&&GEARC[L.gc]?GEARC[L.gc]:'#15181e';
const sockCol=(L,c2)=>{const v=SOCKC[L.sk||0]||'#ffffff';return v==='team'?c2:v};
const sockTop=L=>SOCKT[L.sl||0]||7;
const soleCol=(L,c2)=>{const v=SOLEC[L.so||0]||'#f2f2f2';return v==='team'?c2:v};
const metalOf=L=>METAL[L.cs||0]||METAL[0];
/* chain + pendant, drawn around a neck: (cx, y0 neckline start y, half-width, drop) */
function chainSVG(L,cx,y0,hw,drop,k){k=k||1;const m=metalOf(L),st=L.cst||0,w=[1.5,3,2.2][st]*k,p=PEND[L.cp==null?0:L.cp]||'ball',py=y0+drop*.75,
  d=`M${cx-hw} ${y0} Q${cx} ${y0+drop*1.5} ${cx+hw} ${y0}`;
 let o=`<path d="${d}" stroke="${m.e}" stroke-width="${w+.7*k}" fill="none"/><path d="${d}" stroke="${m.c}" stroke-width="${w}" fill="none"${st===2?` stroke-dasharray="${2.2*k} ${.8*k}"`:''}${st===1?'':''}/>`;
 const q=py-.6*k,r=2.3*k;
 if(p==='ball')o+=`<circle cx="${cx}" cy="${q+r*.6}" r="${r}" fill="${m.c}" stroke="${m.e}" stroke-width=".5"/>`;
 else if(p==='cross')o+=`<path d="M${cx} ${q-r*.6}V${q+r*2.6}M${cx-r*1.1} ${q+r*.4}H${cx+r*1.1}" stroke="${m.e}" stroke-width="${2.1*k}" stroke-linecap="round"/><path d="M${cx} ${q-r*.6}V${q+r*2.6}M${cx-r*1.1} ${q+r*.4}H${cx+r*1.1}" stroke="${m.c}" stroke-width="${1.2*k}" stroke-linecap="round"/>`;
 else if(p==='bar')o+=`<rect x="${cx-r*1.5}" y="${q}" width="${r*3}" height="${r*1.5}" rx=".5" fill="${m.c}" stroke="${m.e}" stroke-width=".5"/>`;
 else if(p==='hoop')o+=`<circle cx="${cx}" cy="${q+r*.8}" r="${r*1.25}" fill="#e8762b" stroke="${m.e}" stroke-width=".5"/><path d="M${cx-r*1.25} ${q+r*.8}H${cx+r*1.25}M${cx} ${q-r*.45}V${q+r*2.05}" stroke="#2a1608" stroke-width=".45"/>`;
 return o}
/* headband styles (front/back) */
function bandSVG(L,band,wT,c2){if(!band)return'';const s=L.bs||'band',x=50-wT-1.2,w=2*wT+2.4,dk='#000';
 if(s==='thin')return`<rect x="${x}" y="28.4" width="${w}" height="3" rx="1.2" fill="${band}"/>`;
 if(s==='double')return`<rect x="${x}" y="25.4" width="${w}" height="3" rx="1.2" fill="${band}"/><rect x="${x}" y="30.4" width="${w}" height="3" rx="1.2" fill="${c2===band?'#ffffff':c2}"/>`;
 if(s==='sweat')return`<rect x="${x}" y="25" width="${w}" height="9" rx="3" fill="${band}"/><path d="M${x+2} 27.6H${x+w-2}M${x+2} 31.4H${x+w-2}" stroke="${dk}" stroke-width=".5" opacity=".18" stroke-dasharray="1.2 1.2"/><rect x="${x}" y="32" width="${w}" height="1.6" rx=".8" fill="${dk}" opacity=".14"/>`;
 if(s==='bandana')return`<path d="M${x} 24.6Q50 20 ${x+w} 24.6L${x+w} 32Q50 29 ${x} 32Z" fill="${band}"/><g fill="#fff" opacity=".5">${[0,1,2,3,4,5].map(i=>`<circle cx="${x+4+i*(w-8)/5}" cy="${27.4+(i%2?.6:0)}" r=".7"/>`).join('')}</g><path d="M${x+w-3} 29l5.4-2.8 1 3.4-3.2 .8 3.8 3.6-3.8 1-1.6-3Z" fill="${band}" stroke="${dk}" stroke-opacity=".2" stroke-width=".3"/>`;
 if(s==='wrap')return`<rect x="${x}" y="27" width="${w}" height="6" rx="2" fill="${band}"/><path d="M${x+w-2} 28.4l5.4-3 .9 3.6-2.8.7 3.6 3.6-3.6 1.4-1.9-3Z" fill="${band}" stroke="${dk}" stroke-opacity=".22" stroke-width=".3"/><circle cx="${x+w-1.4}" cy="30.2" r="1.7" fill="${band}" stroke="${dk}" stroke-opacity=".25" stroke-width=".3"/>`;
 if(s==='durag')return`<path d="M${50-wT-.6} 37Q${50-wT-2} 10 50 9.6Q${50+wT+2} 10 ${50+wT+.6} 37Q50 26 ${50-wT-.6} 37Z" fill="${band}"/><path d="M50 10Q47.6 19 50 28" stroke="${dk}" stroke-width=".7" opacity=".22" fill="none"/><path d="M${50-wT-.6} 37Q50 27.4 ${50+wT+.6} 37" stroke="${dk}" stroke-width="1" opacity=".18" fill="none"/><ellipse cx="42" cy="17" rx="5" ry="2.2" fill="#fff" opacity=".18" transform="rotate(-18 42 17)"/>`;
 return`<rect x="${x}" y="27" width="${w}" height="6" rx="2" fill="${band}"/><rect x="${x}" y="31.6" width="${w}" height="1.4" rx=".7" fill="${dk}" opacity=".12"/>`}
/* new hair: each returns [B, F, K(back extra), coverOpacity] */
const _ring=(pts,r,hc)=>pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${hc}"/>`).join('');
const _str=(xs,len,w,hc,dash)=>xs.map(x=>`<path d="M${x} 38 Q${x+(x<50?-3:3)} ${38+len*.6} ${x+(x<50?-1:1)} ${38+len}" stroke="${hc}" stroke-width="${w}" stroke-linecap="round" fill="none"${dash?` stroke-dasharray="${dash}"`:''}/>`).join('');
const HAIR2={
 crew:(f,hc,sk)=>['',f(`M33.5 39L33 22Q33 17 40 16.5L60 16.5Q67 17 67 22L66.5 39Q62 30 50 29.5Q38 30 33.5 39Z`)+`<path d="M38 20H62" stroke="#fff" stroke-width=".8" opacity=".15"/>`,'',1],
 taper:(f,hc,sk)=>['',f(`M34 38Q32 19 50 18.5Q68 19 66 38Q62 28 50 27.5Q38 28 34 38Z`)+f(`M33 45Q31.5 34 34.6 30L36 42Z M67 45Q68.5 34 65.4 30L64 42Z`,' opacity=".28"')+`<path d="M36 31Q50 25.6 64 31" stroke="#000" stroke-width=".6" opacity=".22" fill="none"/>`,'',.85],
 lowfade:(f,hc,sk)=>['',f(`M33.6 40Q31.6 20 50 18.6Q68.4 20 66.4 40Q62 30 50 29Q38 30 33.6 40Z`)+f(`M32.6 46Q31 36 34 32L35.6 44Z M67.4 46Q69 36 66 32L64.4 44Z`,' opacity=".22"'),'',.8],
 highfade:(f,hc,sk)=>['',f(`M37 34Q35 16.6 50 15.6Q65 16.6 63 34Q59 26.6 50 26.6Q41 26.6 37 34Z`)+f(`M33 44Q31.5 32 35 28L36.6 41Z M67 44Q68.5 32 65 28L63.4 41Z`,' opacity=".18"'),'',.55],
 burst:(f,hc,sk)=>['',f(`M34.6 36Q33.6 22 50 21.4Q66.4 22 65.4 36Q61 28 50 28Q39 28 34.6 36Z`)+_ring([[39,24],[44,19.5],[50,17.6],[56,18.6],[61,21.5],[64,27]],4.3,hc)+f(`M33 46Q31 36 34.6 31Q38 32 39 38Q36.4 40 36 46Z M67 46Q69 36 65.4 31Q62 32 61 38Q63.6 40 64 46Z`,' opacity=".3"'),'',.7],
 quiff:(f,hc,sk)=>['',f(`M33 38Q30 17 46 11Q64 6 68 24Q69 32 67 38Q62 27 50 27Q38 27 33 38Z`)+`<path d="M38 20Q48 10.6 63 14M36 26Q50 16 66 20" stroke="#fff" stroke-width=".9" opacity=".2" fill="none" stroke-linecap="round"/>`,f(`M33 38Q30 17 46 11Q64 6 68 24Q69 32 67 38Z`),1],
 sidepart:(f,hc,sk)=>['',f(`M32.5 42Q30 16 50 16.5Q70 16 67.5 42Q65 28 56 26Q44 27 38 24Q34 30 32.5 42Z`)+`<path d="M40 17.6Q39 22 38 25" stroke="${sk}" stroke-width=".9" opacity=".55" fill="none"/>`,'',1],
 coils:(f,hc,sk)=>['',f(`M33 40Q31 20 50 19.4Q69 20 67 40Q62 30 50 29.4Q38 30 33 40Z`)+_ring([[36,33],[38.5,27],[42,23],[46,20.6],[50,19.8],[54,20.6],[58,23],[61.5,27],[64,33],[40,30],[45,25],[50,24],[55,25],[60,30]],2.5,hc),'',1],
 puff:(f,hc,sk)=>[`<circle cx="50" cy="11.4" r="10.6" fill="${hc}"/>`,f(CAP)+`<rect x="40" y="19" width="20" height="3" rx="1.5" fill="#e23b3b" opacity=".9"/>`,`<circle cx="50" cy="11.4" r="10.6" fill="${hc}"/>`,1],
 boxbraids:(f,hc,sk)=>[_str([31,34.6,38,62,65.4,69],52,4.6,hc,'3.2 1.1'),f(`M32 42Q30 17 50 17Q70 17 68 42Q66 28 50 27Q35 28 32 42Z`)+`<path d="M38 19.6V30M43.4 17.6V28M50 17V27.4M56.6 17.6V28M62 19.6V30M34.6 24Q36 28 36.6 32M65.4 24Q64 28 63.4 32" stroke="${sk}" stroke-width=".9" opacity=".5"/>`,_str([33,37,41,45,49,53,57,61,65,67],52,4.4,hc,'3.2 1.1'),1],
 locsbun:(f,hc,sk)=>['',f(`M32 40Q31 18 50 18Q69 18 68 40Q64 28 50 28Q36 28 32 40Z`)+`<circle cx="50" cy="11.4" r="8" fill="${hc}"/><path d="M44 8Q50 4 56 8M43 12Q50 8 57 12M44.4 16Q50 12.4 55.6 16" stroke="${sk}" stroke-width=".7" opacity=".4" fill="none"/>`+_str([32,35.6,64.4,68],30,5,hc),`<circle cx="50" cy="11.4" r="8" fill="${hc}"/>`+_str([34,40,46,54,60,66],34,4.6,hc),1],
 lob:(f,hc,sk)=>[f(`M30 36Q25.6 62 31 78Q38 80 42 74L40 40Z M70 36Q74.4 62 69 78Q62 80 58 74L60 40Z`),f(`M32 44Q29 15 50 16Q71 15 68 44Q66 28 54 26Q50 33 46 26Q34 28 32 44Z`),f(`M30.6 36Q25.6 62 31 78H69Q74.4 62 69.4 36Z`),1],
 wavylong:(f,hc,sk)=>[f(`M31 38Q24 54 31 66Q38 78 30 90L42 90Q46 78 39 66Q34 54 38 42Z M69 38Q76 54 69 66Q62 78 70 90L58 90Q54 78 61 66Q66 54 62 42Z`),f(`M32 44Q28 15 50 16Q72 15 68 44Q66 27 52 25Q50 30 46 26Q35 28 32 44Z`),f(`M31 30Q24 56 31 66Q38 80 30 92H70Q62 80 69 66Q76 56 69 30Z`),1],
 manbun:(f,hc,sk)=>['',f(`M33 40Q31.6 19 50 18Q68.4 19 67 40Q62 30 50 29Q38 30 33 40Z`)+f(`M33 46Q31 36 34.6 31L36 43Z M67 46Q69 36 65.4 31L64 43Z`,' opacity=".28"')+`<circle cx="50" cy="12.6" r="6.4" fill="${hc}"/><rect x="45" y="16.6" width="10" height="2.2" rx="1" fill="#000" opacity=".28"/>`,`<circle cx="50" cy="12.6" r="6.4" fill="${hc}"/>`,.9],
 halfup:(f,hc,sk)=>[f(`M31 38Q27 68 31 84L41 84Q36 66 37 44Z M69 38Q73 68 69 84L59 84Q64 66 63 44Z`),f(CAP)+`<circle cx="50" cy="11" r="5.8" fill="${hc}"/><rect x="45.4" y="15" width="9.2" height="2.2" rx="1" fill="#e23b3b"/>`,f(`M31 30Q27 68 31 86H69Q73 68 69 30Z`)+`<circle cx="50" cy="11" r="5.8" fill="${hc}"/>`,1],
 pigtails:(f,hc,sk)=>[f(`M30 30Q16 40 20 60Q22 72 28 78Q26 64 32 46Z M70 30Q84 40 80 60Q78 72 72 78Q74 64 68 46Z`),f(CAP)+`<ellipse cx="32" cy="31" rx="2.4" ry="3.2" fill="#e23b3b"/><ellipse cx="68" cy="31" rx="2.4" ry="3.2" fill="#e23b3b"/>`,f(`M30 30Q16 40 20 60Q22 72 28 78Q26 64 32 46Z M70 30Q84 40 80 60Q78 72 72 78Q74 64 68 46Z`),1],
 zigzag:(f,hc,sk)=>['',f(CAP)+`<path d="M50 17L47 21L52 24L47.4 27.6" stroke="${sk}" stroke-width="1.1" opacity=".6" fill="none" stroke-linejoin="round"/>`,'',1]};
const _hair1=hairSVG;
hairSVG=function(L,sk,hc,back){const h=L.hair,dur=L.bs==='durag';let r;
 if(dur)r={B:'',F:''};
 else if(HAIR2[h]){const f=(d,o='')=>`<path d="${d}" fill="${hc}"${o}/>`,[B,F,K,op]=HAIR2[h](f,hc,sk);
  if(back){const cover=`<path d="${headPath(L.face)}" fill="${hc}"${op<1?` opacity="${op}"`:''}/>`;r={B:'',F:cover+K}}else r={B,F}}
 else r=_hair1(L,sk,hc,back);
 if(hc==='#000'||h==='bald'||dur)return r;
 let F=r.F,B=r.B;
 /* hairline */
 if(!back&&L.hl&&L.hl!=='none'){const hl=L.hl;
  F+=hl==='peak'?`<path d="M43 28.4Q50 38 57 28.4Q50 29.8 43 28.4Z" fill="${hc}"/>`:hl==='low'?`<path d="M34.4 33Q50 26.4 65.6 33L65.6 36Q50 30 34.4 36Z" fill="${hc}"/>`:
   hl==='recede'?`<path d="M34 29Q39 27 42.6 34.4Q38 36 34.6 39Z M66 29Q61 27 57.4 34.4Q62 36 65.4 39Z" fill="${sk}"/>`:
   `<path d="M35.4 33.4Q50 27.2 64.6 33.4" stroke="#000" stroke-width=".55" opacity=".3" fill="none"/>`}
 /* highlights */
 const hm=L.hm,h2=HAIRC[L.hc2];
 if(hm&&hm!=='none'&&h2){const id='hlc'+(++AVN),id2='hlb'+(++AVN);
  const ov=hm==='streak'?`<path d="M38 12L50 40M46 8L58 40M56 10L66 38" stroke="${h2}" stroke-width="3.2" stroke-linecap="round"/>`:
   hm==='tips'?`<rect x="0" y="0" width="100" height="21.5" fill="${h2}"/>`:
   hm==='half'?`<rect x="50" y="0" width="60" height="120" fill="${h2}"/>`:hm==='dip'?`<rect x="0" y="29" width="100" height="40" fill="${h2}"/>`:'';
  if(ov&&!back)F+=`<clipPath id="${id}">${F.replace(/ fill="[^"]*"/g,'').replace(/ opacity="[^"]*"/g,'')}</clipPath><g clip-path="url(#${id})" opacity=".92">${ov}</g>`;
  if(B&&(hm==='dip'||hm==='half')){const ob=hm==='dip'?`<rect x="0" y="52" width="100" height="60" fill="${h2}"/>`:`<rect x="50" y="0" width="60" height="120" fill="${h2}"/>`;
   B+=`<clipPath id="${id2}">${B.replace(/ fill="[^"]*"/g,'').replace(/ stroke="[^"]*"/g,' stroke="#000"')}</clipPath><g clip-path="url(#${id2})">${ob}</g>`}
}
 return{B,F}};
const _rl=randLook;
randLook=function(){const L=_rl();
 if(R()<.2)L.hl=pick(HLN.slice(1));
 if(L.hair!=='bald'&&R()<.14){L.hm=pick(HLM.slice(1));L.hc2=ri(1,HAIRC.length-1)}
 if(L.band!=='none'&&R()<.5)L.bs=pick(BSTYLES.slice(0,6));
 if(R()<.35)L.gc=ri(0,GEARC.length-1);
 L.sk=R()<.6?0:ri(0,SOCKC.length-1);L.sl=pick([0,0,1,2,3]);L.so=R()<.6?0:ri(0,SOLEC.length-1);
 L.cs=ri(0,3);L.cp=ri(0,4);L.cst=ri(0,2);L.ta=pick([0,0,0,1,2]);
 if(R()<.12)L.accs=L.accs.concat(['ankle','calf','bracelet','watch'].filter(()=>R()<.4));
 return L};
