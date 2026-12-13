/* Hoop Builder — high-quality 2D minigame renderer: illustrated players, textured arena, lighting, reflections,
   ball physics, net, particles and sound. It draws the scene the minigames describe in G3.sc. */

/* ---------- illustrated player sprites (viewBox 200×280, soles at y=268, 230 units = player height) ---------- */
/* pose joints in the FRONT view; R = the player's right arm/leg (screen-left from the front) */
const PZ={
 stand:{dy:0,R:{e:[64,127],h:[66,166],k:[88,206],a:[87,257]},L:{e:[136,127],h:[134,166],k:[112,206],a:[113,257]}},
 guard:{dy:13,R:{e:[45,116],h:[30,90],k:[72,212],a:[66,257]},L:{e:[155,116],h:[170,90],k:[128,212],a:[134,257]}},
 shoot:{dy:3,R:{e:[76,56],h:[86,26],k:[89,204],a:[87,256]},L:{e:[127,60],h:[108,32],k:[111,204],a:[113,256]}},
 jump:{dy:0,air:1,R:{e:[72,47],h:[77,13],k:[86,200],a:[90,244]},L:{e:[128,47],h:[123,13],k:[113,204],a:[110,249]}},
 catch:{dy:7,R:{e:[64,121],h:[87,112],k:[86,208],a:[84,257]},L:{e:[136,121],h:[113,112],k:[114,208],a:[116,257]}},
 run:{dy:6,R:{e:[66,120],h:[84,104],k:[90,190],a:[93,234],lift:1},L:{e:[136,124],h:[140,146],k:[113,208],a:[114,257]}},
 run2:{dy:6,R:{e:[64,124],h:[60,146],k:[87,208],a:[86,257]},L:{e:[134,120],h:[116,104],k:[110,190],a:[107,234],lift:1}},
 dribble:{dy:11,R:{e:[58,136],h:[54,164],k:[78,213],a:[74,257]},L:{e:[138,124],h:[154,126],k:[122,213],a:[126,257]}},
 dribble2:{dy:13,R:{e:[59,141],h:[57,174],k:[78,214],a:[74,257]},L:{e:[138,126],h:[155,128],k:[122,214],a:[126,257]}},
 dunk:{dy:0,air:1,R:{e:[77,44],h:[84,9],k:[92,196],a:[97,236]},L:{e:[150,80],h:[171,64],k:[114,200],a:[124,240]}},
 post:{dy:12,R:{e:[52,112],h:[44,140],k:[74,212],a:[68,257]},L:{e:[148,112],h:[156,140],k:[126,212],a:[132,257]}}};
const PZn=(k,v)=>{const p=PZ[k]||PZ.stand;if(v==='front')return p;const m=q=>[200-q[0],q[1]],sd=o=>({e:m(o.e),h:m(o.h),k:m(o.k),a:m(o.a),lift:o.lift});return{dy:p.dy,air:p.air,R:sd(p.R),L:sd(p.L)}};
let FGN=0;
function figV2(L,cols,pose,view,num,name){L=normLook(L);const front=view==='front',P=PZn(pose,view),dy=P.dy,sk=SKIN[L.skin]||SKIN[3],c1=cols[0],c2=cols[1],
 shoe=L.shoe===5?c2:SHOES[L.shoe]||'#ffffff',T=L.tat||noTat(),id='f'+(++FGN)+'_';
 const sd=shade(sk,-.3),sl=shade(sk,.16),rim=mixC(shade(sk,-.18),'#a9c4ff',.35),c1d=shade(c1,-.32),c1l=shade(c1,.14),c2d=shade(c2,-.25),gc_=gcol(L,c2);
 let defs='',gi=0;
 /* a cylinder-like gradient across a segment (light from the upper left of the screen) */
 const grad=(a,b,r,cs)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy2=b[1]-a[1],l=Math.hypot(dx,dy2)||1;let nx=-dy2/l,ny=dx/l;if(nx*-1+ny*-.4<0){nx=-nx;ny=-ny}
  const g=id+'g'+(gi++);defs+=`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${(mx+nx*r).toFixed(1)}" y1="${(my+ny*r).toFixed(1)}" x2="${(mx-nx*r).toFixed(1)}" y2="${(my-ny*r).toFixed(1)}">${cs.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;return`url(#${g})`};
 const skinG=(a,b,r)=>grad(a,b,r,[[0,sd],[.18,sk],[.38,sl],[.62,sk],[.88,sd],[1,rim]]),clothG=(a,b,r,c,cd,cl)=>grad(a,b,r,[[0,cd],[.25,c],[.42,cl],[.7,c],[1,cd]]);
 /* a tapered, muscled limb: from a (radius ra) to b (radius rb), bulging by bu at t along it, on side bs (+1 / -1 / 0 both) */
 const limbD=(a,b,ra,rb,bu=0,t=.4,bs=0)=>{const dx=b[0]-a[0],dy2=b[1]-a[1],l=Math.hypot(dx,dy2)||1,nx=-dy2/l,ny=dx/l,m=[a[0]+dx*t,a[1]+dy2*t],rm=ra+(rb-ra)*t;
  const p=(q,r,s)=>[q[0]+nx*r*s,q[1]+ny*r*s],A1=p(a,ra,1),B1=p(b,rb,1),B2=p(b,rb,-1),A2=p(a,ra,-1),M1=p(m,rm+(bs>=0?bu:0)*2,1),M2=p(m,rm+(bs<=0?bu:0)*2,-1),f=q=>q[0].toFixed(1)+' '+q[1].toFixed(1);
  return`M${f(A1)} Q${f(M1)} ${f(B1)} A${rb} ${rb} 0 0 0 ${f(B2)} Q${f(M2)} ${f(A2)} A${ra} ${ra} 0 0 0 ${f(A1)}Z`};
 const limb=(a,b,ra,rb,bu,t,bs,fill)=>`<path d="${limbD(a,b,ra,rb,bu,t,bs)}" fill="${fill||skinG(a,b,Math.max(ra,rb)+bu)}" stroke="${shade(sk,-.45)}" stroke-width=".7" stroke-opacity=".55"/>`;
 const up=q=>[q[0],q[1]+(q[1]<175?dy:dy*(q[1]-150)/0+0)];
 /* joints with the body lowered by dy (legs bend, feet stay) */
 const shY=84+dy,hpY=150+dy,neck=[100,68+dy];
 const J={};['R','L'].forEach(s=>{const o=P[s],sx=(s==='R')===front?-1:1;J[s]={s:sx,sh:[100+sx*25,shY],hp:[100+sx*12,hpY],e:[o.e[0],o.e[1]+dy*(o.e[1]>150?0:1)],h:[o.h[0],o.h[1]+(o.h[1]>150?dy*.5:dy)],k:o.k,a:o.a,lift:o.lift,tz:(s==='R'?'r':'l')}});
 /* ---- legs ---- */
 const leg=s=>{const j=J[s],tl=T[j.tz+'l'],air=P.air||j.lift;let o='';
  o+=limb(j.hp,j.k,15,10.5,2.2,.35,0);o+=limb(j.k,j.a,10.5,6.5,2.4,.3,0);
  o+=`<ellipse cx="${j.k[0]}" cy="${j.k[1]-1}" rx="7" ry="5.5" fill="${sl}" opacity=".35"/>`;
  if(isSleeve(tl))o+=tatSeg(tl,L,j.hp[0],j.hp[1]+6,j.k[0],j.k[1],20,.9);o+=tatSeg(tl,L,j.k[0],j.k[1]+4,j.a[0],j.a[1]-14,13,.8);
  if(hasAcc(L,'knee'))o+=`<path d="${limbD([j.k[0]+(j.hp[0]-j.k[0])*.18,j.k[1]+(j.hp[1]-j.k[1])*.18],[j.k[0]+(j.a[0]-j.k[0])*.28,j.k[1]+(j.a[1]-j.k[1])*.28],12,11,0)}" fill="${grad(j.k,j.a,12,(L.gc>0&&GEARC[L.gc]?[[0,shade(kneeCol(L),-.45)],[.4,kneeCol(L)],[1,shade(kneeCol(L),-.45)]]:[[0,'#06080c'],[.4,'#2a2f38'],[1,'#06080c']]))}"/>`;
  if(hasAcc(L,'calf')){const p1=[j.k[0]+(j.a[0]-j.k[0])*.2,j.k[1]+(j.a[1]-j.k[1])*.2],p2=[j.k[0]+(j.a[0]-j.k[0])*.86,j.k[1]+(j.a[1]-j.k[1])*.86];o+=`<path d="${limbD(p1,p2,10.4,7.6,0)}" fill="${clothG(p1,p2,11,gc_,shade(gc_,-.25),shade(gc_,.15))}"/>`}
  /* sock */
  const scol=sockCol(L,c2),s0=[j.a[0]+(j.k[0]-j.a[0])*[.38,.22,.58,.48][L.sl||0],j.a[1]+(j.k[1]-j.a[1])*[.38,.22,.58,.48][L.sl||0]];o+=`<path d="${limbD(s0,j.a,8.6,7.4,0)}" fill="${grad(s0,j.a,8.6,[[0,shade(scol,-.2)],[.35,shade(scol,.1)],[1,shade(scol,-.12)]])}"/>`;
  o+=`<path d="${limbD(s0,[s0[0]+(j.a[0]-s0[0])*.14,s0[1]+(j.a[1]-s0[1])*.14],8.8,8.7,0)}" fill="${scol===c2?c1:c2}"/>`;
  if(hasAcc(L,'ankle')){const p1=[j.a[0]+(j.k[0]-j.a[0])*.2,j.a[1]+(j.k[1]-j.a[1])*.2],p2=[j.a[0]+(j.k[0]-j.a[0])*.04,j.a[1]+(j.k[1]-j.a[1])*.04];o+=`<path d="${limbD(p1,p2,8.7,8.2,0)}" fill="${clothG(p1,p2,9,gc_,shade(gc_,-.25),shade(gc_,.15))}" stroke="#0004" stroke-width=".5"/>`}
  /* shoe */
  const ax=j.a[0],ay=j.a[1],w=air?12:13.5,hh=air?9:10.5,sole=soleCol(L,c2),acc=shoe===c2?c1:c2;
  if(front){o+=`<path d="M${ax-w} ${ay+4} Q${ax-w} ${ay-hh+3} ${ax-w*.45} ${ay-hh} Q${ax} ${ay-hh-2} ${ax+w*.45} ${ay-hh} Q${ax+w} ${ay-hh+3} ${ax+w} ${ay+4} Z" fill="${grad([ax,ay-hh],[ax,ay+4],w,[[0,shade(shoe,-.28)],[.4,shoe],[.6,shade(shoe,.12)],[1,shade(shoe,-.3)]])}" stroke="#0007" stroke-width=".7"/>`+
   `<path d="M${ax-w*.36} ${ay-hh+2.5} L${ax+w*.36} ${ay-hh+2.5} M${ax-w*.32} ${ay-hh+5} L${ax+w*.32} ${ay-hh+5}" stroke="${shade(shoe,-.4)}" stroke-width="1" opacity=".7"/>`+
   `<path d="M${ax-w*.85} ${ay} Q${ax} ${ay-4} ${ax+w*.85} ${ay-1}" stroke="${acc}" stroke-width="1.8" fill="none" opacity=".9"/>`}
  else o+=`<path d="M${ax-w*.9} ${ay+4} Q${ax-w*.95} ${ay-hh} ${ax} ${ay-hh-1} Q${ax+w*.95} ${ay-hh} ${ax+w*.9} ${ay+4} Z" fill="${grad([ax,ay-hh],[ax,ay+4],w,[[0,shade(shoe,-.3)],[.45,shoe],[1,shade(shoe,-.3)]])}" stroke="#0007" stroke-width=".7"/><rect x="${ax-2.2}" y="${ay-hh-3}" width="4.4" height="7" rx="1.5" fill="${acc}"/>`;
  o+=`<path d="M${ax-w-.6} ${ay+3} Q${ax} ${ay+(air?6.5:7.5)} ${ax+w+.6} ${ay+3} L${ax+w+.6} ${ay+5.5} Q${ax} ${ay+(air?9.5:10.5)} ${ax-w-.6} ${ay+5.5}Z" fill="${sole}" stroke="#0005" stroke-width=".6"/>`;
  return o};
 /* ---- shorts: waist block + two leg tubes over the thighs ---- */
 const shorts=()=>{const R=J.R,Lj=J.L,tube=j=>{const e=[j.hp[0]+(j.k[0]-j.hp[0])*.74,j.hp[1]+(j.k[1]-j.hp[1])*.74];return limbD([j.hp[0]+j.s*1,j.hp[1]-6],e,19,16.5,0)};
  const g=clothG([70,hpY],[130,hpY],34,c1,c1d,c1l);let o=`<g transform="translate(100 0) scale(.88 1) translate(-100 0)"><path d="M${100-31} ${hpY-14} L${100+31} ${hpY-14} L${100+33} ${hpY+8} L100 ${hpY+16} L${100-33} ${hpY+8}Z" fill="${g}"/>`;
  [R,Lj].forEach(j=>{o+=`<path d="${tube(j)}" fill="${clothG(j.hp,j.k,19,c1,c1d,c1l)}"/>`;
   const e=[j.hp[0]+(j.k[0]-j.hp[0])*.74,j.hp[1]+(j.k[1]-j.hp[1])*.74],ox=j.s*17.5;o+=`<path d="M${j.hp[0]+ox} ${hpY-8} L${e[0]+j.s*15.5} ${e[1]-2}" stroke="${c2}" stroke-width="3.2" stroke-linecap="round"/>`;
   o+=`<path d="M${e[0]-15} ${e[1]+1} Q${e[0]} ${e[1]+4} ${e[0]+15} ${e[1]+1}" stroke="${c2}" stroke-width="1.6" fill="none" opacity=".8"/>`;
   o+=`<path d="M${j.hp[0]-j.s*3} ${hpY+6} Q${(j.hp[0]+e[0])/2-j.s*6} ${(hpY+e[1])/2} ${e[0]-j.s*4} ${e[1]-6}" stroke="#000" stroke-width="1.1" opacity=".13" fill="none"/>`});
  o+=`<path d="M${100-31} ${hpY-15} L${100+31} ${hpY-15} L${100+31.5} ${hpY-9} L${100-31.5} ${hpY-9}Z" fill="${c2}"/><path d="M${100-31} ${hpY-9} L${100+31} ${hpY-9}" stroke="#000" stroke-width="1.2" opacity=".2"/></g>`;
  return o};
 /* ---- arms ---- */
 const arm=s=>{const j=J[s],ta=T[j.tz+'a'],tf=T[j.tz+'f'];let o='';o+=limb(j.sh,j.e,10.5,7.5,2.1,.3,0);o+=limb(j.e,j.h,7.6,5.2,1.6,.25,0);
  o+=tatSeg(ta,L,j.sh[0],j.sh[1]+4,j.e[0],j.e[1],15,.85);o+=tatSeg(isSleeve(ta)&&tf==='none'?ta:tf,L,j.e[0],j.e[1],j.h[0],j.h[1],12,.8);
  if(hasAcc(L,'sleeve')&&s==='R')o+=`<path d="${limbD([j.sh[0]+(j.e[0]-j.sh[0])*.1,j.sh[1]+(j.e[1]-j.sh[1])*.1],j.e,10.6,7.9,1.6)}" fill="${clothG(j.sh,j.e,12,gc_,shade(gc_,-.25),shade(gc_,.15))}"/><path d="${limbD(j.e,[j.e[0]+(j.h[0]-j.e[0])*.8,j.e[1]+(j.h[1]-j.e[1])*.8],7.9,5.8,1)}" fill="${clothG(j.e,j.h,9,gc_,shade(gc_,-.25),shade(gc_,.15))}"/>`;
  if(hasAcc(L,'wrist')){const w0=[j.e[0]+(j.h[0]-j.e[0])*.72,j.e[1]+(j.h[1]-j.e[1])*.72],w1=[j.e[0]+(j.h[0]-j.e[0])*.88,j.e[1]+(j.h[1]-j.e[1])*.88];o+=`<path d="${limbD(w0,w1,6.4,6,0)}" fill="${clothG(w0,w1,7,gc_,shade(gc_,-.25),shade(gc_,.15))}"/>`}
  {const wc=[j.e[0]+(j.h[0]-j.e[0])*.66,j.e[1]+(j.h[1]-j.e[1])*.66];if(j.s>0&&hasAcc(L,'bracelet'))o+=`<ellipse cx="${wc[0]}" cy="${wc[1]}" rx="4.2" ry="2.2" fill="none" stroke="${metalOf(L).e}" stroke-width="2.6"/><ellipse cx="${wc[0]}" cy="${wc[1]}" rx="4.2" ry="2.2" fill="none" stroke="${metalOf(L).c}" stroke-width="1.6"/>`;if(j.s<0&&hasAcc(L,'watch'))o+=`<ellipse cx="${wc[0]}" cy="${wc[1]}" rx="4.4" ry="2.4" fill="none" stroke="#1d2026" stroke-width="3.2"/><circle cx="${wc[0]+j.s*-1}" cy="${wc[1]-1.4}" r="2.1" fill="#cfe9ff" stroke="${metalOf(L).c}" stroke-width=".8"/>`}
  /* hand: palm + thumb, along the forearm */
  const dx=j.h[0]-j.e[0],dy2=j.h[1]-j.e[1],l=Math.hypot(dx,dy2)||1,ux=dx/l,uy=dy2/l,ang=Math.atan2(uy,ux)*180/Math.PI,hx=j.h[0]+ux*5,hy=j.h[1]+uy*5;
  o+=`<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${ang.toFixed(1)})"><ellipse cx="2" cy="0" rx="9.2" ry="6.4" fill="${grad([-7,0],[11,0],6.4,[[0,sd],[.35,sk],[.55,sl],[1,sd]])}" stroke="${shade(sk,-.45)}" stroke-width=".6" stroke-opacity=".6"/>`+
   `<ellipse cx="-1" cy="${-j.s*5.2*(front?1:-1)}" rx="4.6" ry="2.4" transform="rotate(${-j.s*25} -1 0)" fill="${sk}" stroke="${shade(sk,-.45)}" stroke-width=".5" stroke-opacity=".5"/><path d="M8 -3 L10.5 -3 M8.6 0 L11.2 0 M8 3 L10.5 3" stroke="${sd}" stroke-width=".6" opacity=".7"/></g>`;
  return o};
 /* ---- torso: skin shoulders, jersey (tank top), neck ---- */
 const torso=()=>{const y=shY,g=clothG([66,y+40],[134,y+40],36,c1,c1d,c1l),SX=`<g transform="translate(100 0) scale(.86 1) translate(-100 0)">`;let o=SX;
  o+=`<path d="M${100-12} ${y-12} Q${100-20} ${y-8} ${100-30} ${y-4} Q${100-40} ${y+2} ${100-38} ${y+16} L${100+38} ${y+16} Q${100+40} ${y+2} ${100+30} ${y-4} Q${100+20} ${y-8} ${100+12} ${y-12}Z" fill="${grad([100,y-12],[100,y+16],40,[[0,sl],[.5,sk],[1,sd]])}" stroke="${shade(sk,-.45)}" stroke-width=".6" stroke-opacity=".5"/>`;
  o+='</g>';['R','L'].forEach(s=>{const j=J[s];o+=`<ellipse cx="${j.sh[0]+j.s*1}" cy="${j.sh[1]+3}" rx="10.5" ry="12" fill="${skinG([j.sh[0],j.sh[1]-10],[j.sh[0],j.sh[1]+14],12)}" stroke="${shade(sk,-.45)}" stroke-width=".6" stroke-opacity=".5"/>`});o+=SX;
  const nk=front?`Q100 ${y+12} ${100+11} ${y-6}`:`Q100 ${y-1} ${100+11} ${y-6}`;
  o+=`<path d="M${100-19} ${y-7} L${100-11} ${y-6} ${nk} L${100+19} ${y-7} Q${100+24} ${y+10} ${100+31} ${y+20} Q${100+33} ${y+52} ${100+30} ${hpY-8} L${100-30} ${hpY-8} Q${100-33} ${y+52} ${100-31} ${y+20} Q${100-24} ${y+10} ${100-19} ${y-7}Z" fill="${g}"/>`;
  o+=`<path d="M${100-19} ${y-7} Q${100-24} ${y+10} ${100-31} ${y+20} M${100+19} ${y-7} Q${100+24} ${y+10} ${100+31} ${y+20}" stroke="${c2}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  o+=`<path d="M${100-11} ${y-6} ${nk}" stroke="${c2}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  o+=`<path d="M${100-29} ${y+24} Q${100-31} ${y+50} ${100-28} ${hpY-9} M${100+29} ${y+24} Q${100+31} ${y+50} ${100+28} ${hpY-9}" stroke="${c2}" stroke-width="2.2" fill="none" opacity=".85"/>`;
  o+=`<path d="M${100-22} ${y+58} Q${100-12} ${y+64} ${100-16} ${hpY-9} M${100+20} ${y+54} Q${100+12} ${y+62} ${100+15} ${hpY-9}" stroke="#000" stroke-width="1" opacity=".12" fill="none"/>`;
  o+=`<rect x="${100-31}" y="${y-8}" width="62" height="${hpY-y}" fill="url(#${id}mesh)" opacity=".5"/>`;
  const fs=front?26:34,ny=front?y+42:y+50,stk=shade(c1,-.45);
  o+=`<text x="100" y="${ny}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="${fs}" font-weight="900" fill="${c2}" stroke="${stk}" stroke-width="2" paint-order="stroke">${num}</text>`;
  if(!front&&name)o+=`<text x="100" y="${y+15}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="${name.length>8?8:9.5}" font-weight="800" letter-spacing=".6" fill="${c2}" stroke="${stk}" stroke-width="1" paint-order="stroke">${esc(name)}</text>`;
  o+='</g>';if(hasAcc(L,'chain')&&front)o+=chainSVG(L,100,y-5,10,12.7,1);
  return o};
 const neckS=`<path d="M${100-7.5} ${56+dy} L${100-8} ${shY-6} Q100 ${shY+2} ${100+8} ${shY-6} L${100+7.5} ${56+dy}Z" fill="${grad([92,70],[108,70],8,[[0,sd],[.3,sk],[.5,sl],[1,sd]])}"/>`+
  `<path d="M${100-7.5} ${64+dy} Q100 ${70+dy} ${100+7.5} ${64+dy}" stroke="${sd}" stroke-width="2.2" fill="none" opacity=".45"/>`+tatBox(T.neck,L,100,70.8+dy,12,13,0,.85);
 const hd=headSVG(L,cols,front),hg=x=>x?`<g transform="translate(100 ${49+dy}) scale(.84) translate(-50 -44)">${x}</g>`:'';
 const armsUp=J.R.h[1]<shY+4||J.L.h[1]<shY+4;
 defs+=`<pattern id="${id}mesh" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".55" fill="#000" opacity=".25"/></pattern>`;
 let body=leg('R')+leg('L')+shorts();const head=neckS+hg(hd.B)+hg(hd.H);
 if(!armsUp)body+=torso()+head+arm('R')+arm('L');
 else body+=(front?torso()+head+arm('R')+arm('L'):arm('R')+arm('L')+torso()+head);
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280" width="200" height="280"><defs>${defs}</defs>${body}</svg>`}
/* ---------- shared effects state, matrices ---------- */
const FX={parts:[],shake:{t:-9,a:0},netT:-9,rimT:-9,rimA:0,hype:-9,clT:-9,bdT:-9,flT:-9,prevB:null,prevBall:null,pvy:0,ballR:null,bPrev:null,lastF:0,tex:{},bg:null,bgKey:'',vs:new WeakMap(),spr:new Map()};
const M4={
 id:()=>{const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m},
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 T(x,y,z){const m=M4.id();m[12]=x;m[13]=y;m[14]=z;return m},
 S(x,y,z){const m=M4.id();m[0]=x;m[5]=y==null?x:y;m[10]=z==null?x:z;return m},
 RX(a){const m=M4.id(),c=Math.cos(a),s=Math.sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},
 RY(a){const m=M4.id(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m},
 RZ(a){const m=M4.id(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m},
 ch(...ms){return ms.reduce((a,b)=>M4.mul(a,b))},
 pt(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]},
 persp(fy,as,n,f){const m=new Float32Array(16),t=1/Math.tan(fy/2);m[0]=t/as;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m},
 look(e,c,u){const f=v3n(v3s(c,e)),s=v3n(v3x(f,u)),uu=v3x(s,f),m=M4.id();
  m[0]=s[0];m[4]=s[1];m[8]=s[2];m[1]=uu[0];m[5]=uu[1];m[9]=uu[2];m[2]=-f[0];m[6]=-f[1];m[10]=-f[2];
  m[12]=-v3d(s,e);m[13]=-v3d(uu,e);m[14]=v3d(f,e);return m},
 /* align the -y axis with the segment a→b (for limbs), length scaled */
 seg(a,b,rx,rz){const d=v3s(b,a),L=Math.hypot(d[0],d[1],d[2])||1e-6,y=[-d[0]/L,-d[1]/L,-d[2]/L];let x=Math.abs(y[1])<.95?v3n(v3x([0,1,0],y)):v3n(v3x([1,0,0],y));const z=v3x(x,y);
  const m=M4.id();m[0]=x[0]*rx;m[1]=x[1]*rx;m[2]=x[2]*rx;m[4]=y[0]*L;m[5]=y[1]*L;m[6]=y[2]*L;m[8]=z[0]*rz;m[9]=z[1]*rz;m[10]=z[2]*rz;m[12]=a[0];m[13]=a[1];m[14]=a[2];return m},
 nrm(m){const a=m[0],b=m[1],c=m[2],d=m[4],e=m[5],f=m[6],g=m[8],h=m[9],i=m[10],A=e*i-f*h,B=-(d*i-f*g),Cc=d*h-e*g,det=a*A+b*B+c*Cc||1e-9;
  return new Float32Array([A/det,B/det,Cc/det,-(b*i-c*h)/det,(a*i-c*g)/det,-(a*h-b*g)/det,(b*f-c*e)/det,-(a*f-c*d)/det,(a*e-b*d)/det])}};
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
function rndS(seed){let k=seed||7;return()=>(k=(k*16807)%2147483647)/2147483647}
function burst(p,n,kind){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,u=Math.random(),sp=kind==='conf'?1+Math.random()*2:1.5+Math.random()*3.5;
 FX.parts.push({p:p.slice(),v:kind==='conf'?[Math.cos(a)*sp,Math.random()*1.5,Math.sin(a)*sp]:[Math.cos(a)*sp*(1-u*.5),1+u*3,Math.sin(a)*sp*(1-u*.5)],
  t:0,L:kind==='conf'?3+Math.random()*1.5:.6+Math.random()*.6,k:kind,c:kind==='conf'?pick(['#ff4d6d','#ffd277','#3ddc84','#4da3ff','#ffffff','#b06bff']):pick(['#fff3c4','#ffd277','#ffb347','#ffffff']),
  s:kind==='conf'?.07+Math.random()*.05:.06+Math.random()*.08,r:Math.random()*6,w:(Math.random()-.5)*14})}if(FX.parts.length>700)FX.parts.splice(0,FX.parts.length-700)}
function partsUpdate(dt){FX.parts=FX.parts.filter(q=>{q.t+=dt;if(q.t>q.L)return false;const g=q.k==='conf'?1.6:7;q.v[1]-=g*dt;if(q.k==='conf'){q.v[0]*=.985;q.v[2]*=.985;if(q.v[1]<-1.2)q.v[1]=-1.2}
 q.p[0]+=q.v[0]*dt;q.p[1]+=q.v[1]*dt;q.p[2]+=q.v[2]*dt;q.r+=q.w*dt;if(q.p[1]<.02){q.p[1]=.02;q.v=[0,0,0];q.w=0}return true})}
function ballSpin(b,dt){const pv=FX.bPrev;FX.bPrev=b.p.slice();if(!FX.ballR)FX.ballR=M4.id();if(!pv)return;const d=v3s(b.p,pv),l=Math.hypot(d[0],d[2]);
 if(l>1e-4&&l<1.5){const ax=[d[2],0,-d[0]],k=b.hold==null&&b.p[1]>.3?-.6:1;FX.ballR=M4.mul(M4.rot(ax,l/.12*k),FX.ballR)}
 else if(b.hold==null&&Math.abs(d[1])>1e-3)FX.ballR=M4.mul(M4.rot([1,0,0],-Math.abs(d[1])/.12*.4),FX.ballR)}

/* ---------- sound (synthesised, no files) ---------- */
const SND={ctx:null,nb:null,amb:null,last:0};
function sndInit(){if(SND.ctx)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;SND.ctx=new A();const n=SND.ctx.sampleRate*2,b=SND.ctx.createBuffer(1,n,SND.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;SND.nb=b}catch(e){SND.ctx=null}}
document.addEventListener('pointerdown',()=>{sndInit();if(SND.ctx&&SND.ctx.state==='suspended')SND.ctx.resume()},{capture:true,passive:true});
const sndOn=()=>(typeof P==='undefined'||P.snd!==0)&&SND.ctx&&SND.ctx.state==='running';
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function tone(type,f0,f1,dur,peak,t,dest){const c=SND.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);env(g,t,.004,peak,dur);o.connect(g);g.connect(dest||c.destination);o.start(t);o.stop(t+dur+.05)}
function noise(ft,f0,f1,q,dur,peak,t,att=.004){const c=SND.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.nb;s.loop=true;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 env(g,t,att,peak,dur);s.connect(f);f.connect(g);g.connect(c.destination);s.start(t,Math.random()*1.5);s.stop(t+att+dur+.05)}
function snd(k,v=1){if(!sndOn())return;const c=SND.ctx,t=c.currentTime+.005;
 if(k==='bounce'){tone('sine',150,52,.13,.55*v,t);noise('lowpass',900,300,.7,.05,.25*v,t)}
 else if(k==='clank'){[[640,.3],[1510,.2],[2470,.14],[3330,.08]].forEach(([f,d])=>tone('sine',f,f*.985,d,.12*v,t));noise('highpass',3000,2000,.7,.03,.2*v,t)}
 else if(k==='board'){tone('triangle',230,110,.14,.35*v,t);noise('bandpass',1100,600,1.2,.09,.3*v,t)}
 else if(k==='swish'){noise('bandpass',2200,5200,1.4,.26,.32*v,t,.03);noise('highpass',5000,7000,.7,.12,.08*v,t+.05,.02)}
 else if(k==='dunk'){tone('sine',85,34,.45,.9*v,t);snd('clank',1.4);noise('lowpass',600,200,.7,.25,.4*v,t)}
 else if(k==='whoosh'){noise('bandpass',350,1500,2,.28,.16*v,t,.08)}
 else if(k==='cheer'){[[900,1300,.6],[1800,2400,.35],[500,700,.5]].forEach(([a,b,p])=>noise('bandpass',a,b,.9,1.9*v,.2*p*v,t,.22));for(let i=0;i<6;i++)tone('sawtooth',1800+Math.random()*1200,2600,.08,.012*v,t+.1+Math.random()*.9)}
 else if(k==='groan'){noise('bandpass',620,260,2.2,1.1,.2*v,t,.15);noise('bandpass',380,200,2,1.0,.14*v,t+.05,.2)}}
function ambience(on){if(!SND.ctx)return;const c=SND.ctx;
 if(on&&!SND.amb&&sndOn()){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.nb;s.loop=true;f.type='bandpass';f.frequency.value=650;f.Q.value=.6;g.gain.setValueAtTime(0.0001,c.currentTime);g.gain.linearRampToValueAtTime(.05,c.currentTime+.6);
  s.connect(f);f.connect(g);g.connect(c.destination);s.start();SND.amb={s,g}}
 else if((!on||!sndOn())&&SND.amb){const a=SND.amb;SND.amb=null;try{a.g.gain.cancelScheduledValues(c.currentTime);a.g.gain.setValueAtTime(a.g.gain.value,c.currentTime);a.g.gain.linearRampToValueAtTime(0.0001,c.currentTime+.4);a.s.stop(c.currentTime+.5)}catch(e){}}}
setInterval(()=>ambience(!!G3.cv&&document.body.contains(G3.cv)&&performance.now()-(FX.lastF||0)<400),300);
const FB_UP=['mgSwish','mgMake','mgSlam','mgFinish','mgDime','mgRej','mgGrab2','mgOk'],FB_DN=['mgClank','mgRimOut','mgFail'];
function fbHook(k){if(FB_UP.includes(k)){FX.hype=performance.now()/1000;snd('cheer',k==='mgSlam'?1.3:1)}else if(FB_DN.includes(k))snd('groan');else if(k==='mgAir')snd('whoosh',1.2)}

/* ---------- generic ball events: through the net, rim, glass, floor ---------- */
function ballEvents(sc,now,dt){const b=sc.ball,pv=FX.prevB;if(!b.show||FX.prevBall!==b){FX.prevBall=b;FX.prevB=b.show?b.p.slice():null;FX.pvy=0;return}
 FX.prevB=b.p.slice();if(!pv)return;const h=Math.hypot(b.p[0]-RIM[0],b.p[2]-RIM[2]),vy=b.p[1]-pv[1];
 if(pv[1]>2.98&&b.p[1]<=2.98&&h<.21&&now-FX.netT>.6){FX.netT=now;const dk=sc.pl.find(p=>p.pose==='dunk'&&p.y>.4);
  if(dk){FX.rimT=now;FX.rimA=.07;FX.shake={t:now,a:.09};snd('dunk');burst([RIM[0],3.0,RIM[2]],70,'spark');burst([RIM[0],6,RIM[2]+2],170,'conf');FX.hype=now}
  else{snd('swish');burst([RIM[0],2.95,RIM[2]],26,'spark')}}
 if(Math.hypot(h-.2286,b.p[1]-3.05)<.145&&now-FX.clT>.2){FX.clT=now;if(now-FX.rimT>.3){FX.rimT=now;FX.rimA=.014}snd('clank',.9)}
 if(b.p[2]<1.37&&b.p[2]>1.2&&pv[2]>b.p[2]&&Math.abs(b.p[0])<.95&&b.p[1]>2.85&&b.p[1]<4&&now-FX.bdT>.3){FX.bdT=now;snd('board')}
 if(b.p[1]<.3&&((FX.pvy<-1e-4&&vy>=0)||(pv[1]>.125&&b.p[1]<=.125))&&now-FX.flT>.1){FX.flT=now;snd('bounce',b.hold!=null?.55:Math.min(1,-FX.pvy/dt/5+.25))}
 FX.pvy=vy}

/* ---------- real ball physics for jump shots ---------- */
function simShot(a,T,H){const g=9.8,br=.12,R=.2286,tr=.011,dt=1/240,vy0=Math.sqrt(2*g*Math.max(.3,H-a[1])),t=vy0/g+Math.sqrt(2*Math.max(.05,H-T[1])/g);
 let p=a.slice(),v=[(T[0]-a[0])/t,vy0,(T[2]-a[2])/t];const F=[p.slice()];let made=false,rim=false,fl=0,firstFl=-1;
 for(let i=1;i<240*3.4;i++){v[1]-=g*dt;p=[p[0]+v[0]*dt,p[1]+v[1]*dt,p[2]+v[2]*dt];
  const dx=p[0]-RIM[0],dz=p[2]-RIM[2],h=Math.hypot(dx,dz)||1e-6,q=[RIM[0]+dx/h*R,RIM[1],RIM[2]+dz/h*R],n=v3s(p,q),d=Math.hypot(n[0],n[1],n[2]);
  if(d<br+tr){const u=n.map(x=>x/d);p=[q[0]+u[0]*(br+tr),q[1]+u[1]*(br+tr),q[2]+u[2]*(br+tr)];const vn=v3d(v,u);if(vn<0){v=v.map((x,k)=>(x-1.55*vn*u[k])*.9)}rim=true}
  if(p[2]-br<1.235&&p[2]>1.0&&v[2]<0&&Math.abs(p[0])<.915&&p[1]>2.9&&p[1]<3.97){p[2]=1.235+br;v[2]=-v[2]*.6;v[0]*=.9;v[1]*=.9}
  if(h<.2&&p[1]<3.02&&p[1]>2.55){v=v.map(x=>x*.985);v[0]-=dx*3*dt;v[2]-=dz*3*dt}
  if(!made&&F.length&&p[1]<=2.95&&p[1]+v[1]*-dt>2.95&&h<.2)made=true;
  if(p[1]<br){p[1]=br;v[1]=-v[1]*.7;v[0]*=.86;v[2]*=.86;fl++;if(firstFl<0)firstFl=F.length}
  if(p[2]<-.8&&v[2]<0){v[2]=-v[2]*.4}if(Math.abs(p[0])>9.5)v[0]=-v[0]*.5;
  if(i%4===0)F.push(p.slice());if(fl>=4)break}
 return{F,made,rim,firstFl}}
function shotPhys(me,hit,per,done){const sc=G3.sc,b=sc.ball,u=towardRim(me.x,me.z),dist=Math.hypot(me.x-RIM[0],me.z-RIM[2]);
 b.hold=sc.pl.indexOf(me);b.mode='up';me.pose='shoot';tw(560,p=>{me.y=Math.sin(p*Math.PI)*.42});
 later(()=>{if(sc.ball!==b)return;const a=b.p.slice();let res=null;
  for(let k=0;k<90&&!res;k++){const r=hit?(per?Math.random()*.035:.02+Math.random()*.1):.13+Math.random()*.2,an=hit?Math.random()*Math.PI*2:Math.atan2(u[1],u[0])+(Math.random()<.5?0:Math.PI)+(Math.random()-.5)*1.6,
    H=Math.max(a[1],3.05)+.95+dist*.075+(Math.random()-.5)*.3,s=simShot(a,[RIM[0]+Math.cos(an)*r,3.05+.03,RIM[2]+Math.sin(an)*r],H);
   if(s.made===hit&&(!per||!s.rim)&&s.firstFl>0)res=s}
  if(!res){b.hold=null;return _shotFlight2(me,hit,done)}
  b.hold=null;snd('whoosh',.5);const F=res.F,dur=F.length/60*1000/1.1,cut=Math.min(F.length-1,res.firstFl+9),tCut=cut/F.length*dur,t0=performance.now(),tk=G3.tok;let called=false;
  const st=()=>{if(tk!==G3.tok||sc.ball!==b||G3.sc!==sc)return;const e=performance.now()-t0,f=Math.min(F.length-1,e/dur*F.length),i=Math.floor(f),k=f-i,A=F[i],B=F[Math.min(F.length-1,i+1)];
   b.p=[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k];if(!called&&e>=tCut){called=true;done(hit)}if(i<F.length-1)requestAnimationFrame(st);else if(!called){called=true;done(hit)}};requestAnimationFrame(st);
  later(()=>{if(me.pose==='shoot')me.pose='stand'},500)},170)}
/* the old scripted flight (used only if no physical shot matches the outcome) */
function _shotFlight2(me,hit,done){const sc=G3.sc,b=sc.ball,u=towardRim(me.x,me.z),dist=Math.hypot(me.x-RIM[0],me.z-RIM[2]),a=b.p.slice(),apex=Math.max(a[1],3.05)+.9+dist*.07,d=520+dist*42;
 if(hit)fly(a,[RIM[0]-u[0]*.02,3.14,RIM[2]-u[1]*.02],apex,d,()=>{tw(220,p=>b.p=[RIM[0],3.14-.6*p,RIM[2]],()=>fly(b.p.slice(),[RIM[0]-u[0]*.7,.12,RIM[2]-u[1]*.7],2.5,380,()=>done(true)))});
 else{const side=(R()-.5)*.3,e=[RIM[0]-u[0]*.24-u[1]*side,3.12,RIM[2]-u[1]*.24+u[0]*side];fly(a,e,apex,d,()=>fly(e,[RIM[0]-u[0]*2.6+(R()-.5)*2.4,.12,RIM[2]-u[1]*2.6+(R()-.5)*1.5],3.9,560,()=>done(false)))}
 later(()=>{if(me.pose==='shoot')me.pose='stand'},500)}

function sndToggle(){P.snd=P.snd===0?1:0;try{store.set(PK,P)}catch(e){}sndInit();if(SND.ctx&&SND.ctx.state==='suspended')SND.ctx.resume();sndIcon();if(P.snd)snd('swish')}
function sndIcon(){const b=document.getElementById('mgsnd');if(b)b.textContent=typeof P!=='undefined'&&P.snd===0?'🔇':'🔊'}
document.addEventListener('DOMContentLoaded',sndIcon);
/* ---------- arena textures (drawn once) ---------- */
const FU=x=>(x+11)/22*1024,FV=z=>(z+4)/24*1024;
function buildTex2(){const T=FX.tex;if(T.floor)return;
 {const[c,x]=cnv(1024,1024),r=rndS(11);x.fillStyle='#4a2f20';x.fillRect(0,0,1024,1024);
  const pl=(x0,x1,z0,z1,light)=>{const X0=FU(x0),X1=FU(x1),Z0=FV(z0),Z1=FV(z1),w=6;for(let px=X0;px<X1;px+=w){let y=Z0-r()*120;while(y<Z1){const L=60+r()*120,y0=Math.max(y,Z0),y1=Math.min(y+L,Z1);
   x.fillStyle=light?`hsl(${28+r()*7},${46+r()*14}%,${55+r()*13}%)`:`hsl(${20+r()*6},${38+r()*10}%,${22+r()*8}%)`;x.fillRect(px,y0,Math.min(w,X1-px)-.6,y1-y0);
   x.fillStyle=light?'rgba(80,45,15,.10)':'rgba(0,0,0,.25)';for(let g=0;g<2;g++)x.fillRect(px+1+r()*(w-2),y0,.7,y1-y0);
   x.fillStyle='rgba(50,25,8,.32)';if(y1<Z1)x.fillRect(px,y1-1,w,1);y+=L}}};
  pl(-11,11,-4,20,false);pl(-7.6,7.6,-.1,14.4,true);
  const g=x.createRadialGradient(512,FV(6),60,512,FV(6),640);g.addColorStop(0,'rgba(255,240,215,.10)');g.addColorStop(1,'rgba(0,0,0,.18)');x.fillStyle=g;x.fillRect(0,0,1024,1024);T.floor=c}
 {const[c,x]=cnv(1024,512),r=rndS(5),cols=['#d93a3a','#2f6fe0','#f2c230','#e9e9e9','#1d2533','#3ddc84','#8e44ad','#e67e22','#7f8c8d','#c0392b','#2a9d8f'],skin=['#f1c7a0','#d9a273','#a8693f','#6e4127','#4a2c1b'],hair=['#1b1410','#3b2416','#8a5a2b','#d9b26a','#2a2a2a'];
  x.fillStyle='#0d1018';x.fillRect(0,0,1024,512);
  for(let row=0;row<8;row++){const y0=row*64,dk=.55+row/8*.45;x.fillStyle='#1a2030';x.fillRect(0,y0+48,1024,16);x.fillStyle='#252d40';x.fillRect(0,y0+48,1024,3);
   for(let i=0;i<35;i++){const cx=i*29.3+14+(row%2?14:0)+(r()-.5)*5;if(r()<.07)continue;const sh=cols[Math.floor(r()*cols.length)],sk=skin[Math.floor(r()*skin.length)],up=r()<.14;
    x.fillStyle=sh;x.beginPath();x.ellipse(cx,y0+52,11.5,15,0,Math.PI,0);x.fill();x.fillRect(cx-11.5,y0+52,23,12);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(cx+3,y0+40,8.5,24);
    if(up){x.fillStyle=sk;x.save();x.translate(cx-12,y0+40);x.rotate(-.35);x.fillRect(-2,-24,5,26);x.restore();x.save();x.translate(cx+12,y0+40);x.rotate(.35);x.fillRect(-3,-24,5,26);x.restore()}
    x.fillStyle=sk;x.beginPath();x.ellipse(cx,y0+27,7.5,8.6,0,0,Math.PI*2);x.fill();x.fillStyle=hair[Math.floor(r()*hair.length)];x.beginPath();x.ellipse(cx,y0+22.5,8,5,0,Math.PI,0);x.fill();
    if(r()<.1){x.fillStyle=r()<.5?'#fff':'#ffd277';x.fillRect(cx-14,y0+3,28,15);x.fillStyle=pick(['#d93a3a','#2f6fe0','#1d2533']);x.fillRect(cx-10,y0+8,20,3);x.fillRect(cx-10,y0+12,14,2)}
    if(r()<.04){x.fillStyle='#fff';x.fillRect(cx+6,y0+30,4,5)}}
   x.fillStyle=`rgba(0,0,0,${(1-dk).toFixed(2)})`;x.fillRect(0,y0,1024,64)}
  T.crowd=c}
 {const[c,x]=cnv(2048,64);x.fillStyle='#04060b';x.fillRect(0,0,2048,64);const g=x.createLinearGradient(0,0,512,0);g.addColorStop(0,'#ff7a1a');g.addColorStop(.5,'#ffd277');g.addColorStop(1,'#ff7a1a');
  x.font='900 40px system-ui,-apple-system,sans-serif';x.textBaseline='middle';for(let i=0;i<6;i++){x.fillStyle=g;x.save();x.translate(i*341.33,0);x.fillText('HOOP BUILDER',12,34);x.fillStyle='#3ddc84';x.fillText('●',300,34);x.restore()}
  x.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<64;y+=3)x.fillRect(0,y,2048,1);T.led=c}}

/* ---------- textured planes in perspective (affine triangles, clipped to the near plane) ---------- */
function texTri(c,img,P,Tt){const[x0,y0]=P[0],[x1,y1]=P[1],[x2,y2]=P[2],[u0,v0]=Tt[0],[u1,v1]=Tt[1],[u2,v2]=Tt[2],det=(u1-u0)*(v2-v0)-(u2-u0)*(v1-v0);if(Math.abs(det)<1e-6)return;
 const a=((x1-x0)*(v2-v0)-(x2-x0)*(v1-v0))/det,b=((y1-y0)*(v2-v0)-(y2-y0)*(v1-v0))/det,cc=((x2-x0)*(u1-u0)-(x1-x0)*(u2-u0))/det,d=((y2-y0)*(u1-u0)-(y1-y0)*(u2-u0))/det;
 const mx=(x0+x1+x2)/3,my=(y0+y1+y2)/3,ex=q=>{const dx=q[0]-mx,dy=q[1]-my,l=Math.hypot(dx,dy)||1;return[q[0]+dx/l*.7,q[1]+dy/l*.7]};
 c.save();c.beginPath();const A=ex(P[0]),B=ex(P[1]),Cq=ex(P[2]);c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(Cq[0],Cq[1]);c.closePath();c.clip();
 c.transform(a,b,cc,d,x0-a*u0-cc*v0,y0-b*u0-d*v0);c.drawImage(img,0,0);c.restore()}
function texPoly(c,img,W,Tt){let cs=W.map((P,i)=>({c:toC(P),t:Tt[i]}));const o=[];
 for(let i=0;i<cs.length;i++){const a=cs[i],b=cs[(i+1)%cs.length],ia=a.c[2]>=NEAR,ib=b.c[2]>=NEAR;if(ia)o.push(a);
  if(ia!==ib){const k=(NEAR-a.c[2])/(b.c[2]-a.c[2]);o.push({c:[a.c[0]+(b.c[0]-a.c[0])*k,a.c[1]+(b.c[1]-a.c[1])*k,NEAR],t:[a.t[0]+(b.t[0]-a.t[0])*k,a.t[1]+(b.t[1]-a.t[1])*k]})}}
 if(o.length<3)return;const S=o.map(q=>prj(q.c));const W2=G3.W,H2=G3.H;if(S.every(s=>s[0]<-2)||S.every(s=>s[0]>W2+2)||S.every(s=>s[1]<-2)||S.every(s=>s[1]>H2+2))return;
 for(let i=1;i<o.length-1;i++)texTri(c,img,[S[0],S[i],S[i+1]],[o[0].t,o[i].t,o[i+1].t])}
/* a plane P0 + u*Pu + v*Pv, nu×nv cells, the texture tiled tu×tv times (cells never cross a tile edge) */
function texGrid(c,img,P0,Pu,Pv,nu,nv,tu=1,tv=1,ou=0,ov=0){const iw=img.width/(tu===1&&img.width===2048?2:1),ih=img.height,W=(u,v)=>[P0[0]+Pu[0]*u+Pv[0]*v,P0[1]+Pu[1]*u+Pv[1]*v,P0[2]+Pu[2]*u+Pv[2]*v];
 const cell=(u0,u1,v0,v1,fu,fv,lev)=>{const Q=[W(u0,v0),W(u1,v0),W(u1,v1),W(u0,v1)],z=Q.map(q=>toC(q)[2]);
  if(z.every(d=>d<NEAR))return;const zn=Math.max(NEAR,Math.min(...z)),zf=Math.max(...z);
  if(lev<(FX.lod?2:4)&&zf/zn>(FX.lod?1.4:1.18)){const um=(u0+u1)/2,vm=(v0+v1)/2;cell(u0,um,v0,vm,fu,fv,lev+1);cell(um,u1,v0,vm,fu,fv,lev+1);cell(u0,um,vm,v1,fu,fv,lev+1);cell(um,u1,vm,v1,fu,fv,lev+1);return}
  const tx=u=>(u*tu-fu)*iw+ou,ty=v=>(v*tv-fv)*ih+ov;texPoly(c,img,Q,[[tx(u0),ty(v0)],[tx(u1),ty(v0)],[tx(u1),ty(v1)],[tx(u0),ty(v1)]])};
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u0=i/nu,v0=j/nv;cell(u0,(i+1)/nu,v0,(j+1)/nv,Math.floor(u0*tu+1e-6),Math.floor(v0*tv+1e-6),0)}}
M4.rot=(ax,an)=>{const[x,y,z]=v3n(ax),c=Math.cos(an),s=Math.sin(an),t=1-c,m=M4.id();
 m[0]=t*x*x+c;m[1]=t*x*y+s*z;m[2]=t*x*z-s*y;m[4]=t*x*y-s*z;m[5]=t*y*y+c;m[6]=t*y*z+s*x;m[8]=t*x*z+s*y;m[9]=t*y*z-s*x;m[10]=t*z*z+c;return m};

/* ---------- player sprites: rasterised once at high resolution ---------- */
const SPK=1.7;
function spr2(o,pose,view){const k=[view,pose,JSON.stringify(o.look),o.cols[0],o.cols[1],o.num,o.name||''].join('|'),M=FX.spr;let e=M.get(k);
 if(e){M.delete(k);M.set(k,e);return e.c}e={c:null};M.set(k,e);if(M.size>70)M.delete(M.keys().next().value);
 const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=Math.round(200*SPK);c.height=Math.round(280*SPK);c.getContext('2d').drawImage(im,0,0,c.width,c.height);e.c=c};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(figV2(o.look,o.cols,pose,view,o.num,o.name));return null}
/* which drawing to use this frame: running and dribbling frames, spins when the view flips */
function pstate(p,now){let s=FX.vs.get(p);if(!s){s={view:p.view,pv:p.view,vt:-9,x:p.x,z:p.z,sp:0,t:now,ph:Math.random()*6};FX.vs.set(p,s)}
 if(s.t!==now){const dt=Math.max(1e-3,now-s.t),v=Math.hypot(p.x-s.x,p.z-s.z)/dt;s.sp+=(Math.min(v,10)-s.sp)*Math.min(1,dt*10);s.x=p.x;s.z=p.z;s.t=now;s.ph+=dt*(6+s.sp*1.2)}
 if(p.view!==s.view){s.pv=s.view;s.view=p.view;s.vt=now}
 const b=G3.sc.ball,hasB=b.hold!=null&&G3.sc.pl[b.hold]===p;let v=p.pose;
 if(p.y<.05&&(v==='run'||(s.sp>.9&&['stand','dribble','catch'].includes(v))))v=Math.sin(s.ph)>0?'run':'run2';
 else if(v==='dribble'||(hasB&&b.mode==='dribble'&&v==='stand'))v=Math.abs(Math.sin(now*6.5))>.62?'dribble2':'dribble';
 const e=(now-s.vt)/.2;let view=p.view,sx=1;if(e<1){if(e<.5){view=s.pv;sx=1-e*2}else sx=e*2-1;sx=Math.max(.06,sx)}
 return{v,view,sx,s}}
function handW(p,st,which){const P=PZn(st.v,st.view),j=P[which],dy=P.dy,h=[j.h[0],j.h[1]+(j.h[1]>150?dy*.5:dy)],u=p.h/230,c=G3.cam,dx=(h[0]-100)*u*st.sx;
 return[p.x+c.r[0]*dx,p.y+(268-h[1])*u,p.z+c.r[2]*dx]}
function holdBall2(now){const sc=G3.sc,b=sc.ball;if(b.hold==null)return;const p=sc.pl[b.hold];if(!p)return;const st=pstate(p,now),c=G3.cam,m=b.mode||'hip',
 R=handW(p,st,'R'),L=handW(p,st,'L'),mid=[(R[0]+L[0])/2,(R[1]+L[1])/2,(R[2]+L[2])/2],tw=st.view==='front'?-1:1,fx=c.f[0]*tw,fz=c.f[2]*tw,side=(st.view==='front'?-1:1);
 if(m==='hip')b.p=[R[0]+c.r[0]*.08*side+fx*.06,R[1]+.02,R[2]+c.r[2]*.08*side+fz*.06];
 else if(m==='dribble'){const k=Math.abs(Math.sin(now*6.5)),top=R[1]-.16;b.p=[R[0]+fx*.1,.12+(top-.12)*k,R[2]+fz*.1]}
 else if(m==='up')b.p=[mid[0]+fx*.08,Math.max(R[1],L[1])+.1,mid[2]+fz*.08];
 else if(m==='chest')b.p=[mid[0]-c.f[0]*.22,mid[1]+.01,mid[2]-c.f[2]*.22];
 else if(m==='dunk')b.p=[R[0]+fx*.05,R[1]+.13,R[2]+fz*.05]}
function drawPl2(p,now,refl){const st=pstate(p,now),cc=toC([p.x,refl?-p.y:p.y,p.z]);if(cc[2]<NEAR)return;const im=spr2(p,st.v,st.view);if(!im)return;
 const s=prj(cc),ppu=p.h/230*G3.F/cc[2],c=G3.ctx,br=1+.006*Math.sin(now*2.2+p.x*3);c.save();c.globalAlpha=(p.a==null?1:p.a)*(refl?.16:1);
 c.translate(s[0],s[1]);c.scale(ppu*st.sx*(p.flip?-1:1),ppu*br*(refl?-.92:1));c.drawImage(im,-100,-268,200,280);c.restore()}

/* ---------- 3D-ish primitives on the 2D canvas ---------- */
const LDIR=v3n([.3,1,.45]);
function box3(cx,cy,cz,sx,sy,sz,col){const c=G3.ctx,h=[sx/2,sy/2,sz/2],cam=G3.cam.p;
 [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach(n=>{const fc=[cx+n[0]*h[0],cy+n[1]*h[1],cz+n[2]*h[2]];if(v3d(n,v3s(cam,fc))<=0)return;
  const a=n[0]?[0,1,0]:[1,0,0],b=n[2]?[0,1,0]:n[1]?[0,0,1]:[0,0,1],A=a.map((x,i)=>x*h[i]),B=b.map((x,i)=>x*h[i]);
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[fc[0]+A[0]*u+B[0]*v,fc[1]+A[1]*u+B[1]*v,fc[2]+A[2]*u+B[2]*v]);
  fillP(pts,shade(col,-.42+.5*Math.max(0,v3d(n,LDIR))))})}
function blob(x,z,r,a,y=0){const c=G3.ctx,P=[x,y,z],s=scr(P);if(!s||a<=.01)return;const h=v3n([G3.cam.f[0],0,G3.cam.f[2]]),sr=scr([x+G3.cam.r[0]*r,y,z+G3.cam.r[2]*r]),sf=scr([x+h[0]*r,y,z+h[2]*r]);if(!sr||!sf)return;
 const rx=Math.hypot(sr[0]-s[0],sr[1]-s[1]),ry=Math.max(1,Math.hypot(sf[0]-s[0],sf[1]-s[1]));c.save();c.translate(s[0],s[1]);c.scale(rx,ry);
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.55,`rgba(0,0,0,${a*.45})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.fill();c.restore()}
/* basketball with real rotating seams */
const SEAMS=(()=>{const L=[],ring=f=>{const a=[];for(let i=0;i<=40;i++)a.push(f(i/40*Math.PI*2));return a};
 L.push(ring(t=>[Math.cos(t),0,Math.sin(t)]),ring(t=>[0,Math.cos(t),Math.sin(t)]));[-1,1].forEach(s=>L.push(ring(t=>[s*.62,Math.cos(t)*.785,Math.sin(t)*.785])));return L})();
function drawBall2(P,money,refl){const cc=toC(refl?[P[0],-P[1],P[2]]:P);if(cc[2]<NEAR)return;const s=prj(cc),r=Math.max(1.6,.12*G3.F/cc[2]),c=G3.ctx,cam=G3.cam;
 c.save();if(refl)c.globalAlpha=.16;const g=c.createRadialGradient(s[0]-r*.38,s[1]-r*.42,r*.08,s[0],s[1],r*1.02);
 if(money){g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#dfe6ff');g.addColorStop(1,'#7c8fd8')}else{g.addColorStop(0,'#ffb46e');g.addColorStop(.55,'#df6a22');g.addColorStop(1,'#7c3410')}
 c.fillStyle=g;c.beginPath();c.arc(s[0],s[1],r,0,Math.PI*2);c.fill();
 if(r>2.6&&!refl){const R=FX.ballR||M4.id(),V=v3n(v3s(cam.p,P));c.lineWidth=Math.max(.5,r*.075);c.lineCap='round';
  SEAMS.forEach((sm,k)=>{c.strokeStyle=money?(k<2?'#d9233b':'#2346b8'):'rgba(45,18,4,.85)';c.beginPath();let pen=false;
   sm.forEach(q=>{const w=M4.pt(R,q),vis=v3d(w,V)>0.02;if(!vis){pen=false;return}const x=s[0]+v3d(w,cam.r)*r,y=s[1]-v3d(w,cam.u)*r;pen?c.lineTo(x,y):c.moveTo(x,y);pen=true});c.stroke()});
  const h=c.createRadialGradient(s[0]-r*.4,s[1]-r*.45,0,s[0]-r*.4,s[1]-r*.45,r*.5);h.addColorStop(0,'rgba(255,255,255,.45)');h.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=h;c.beginPath();c.arc(s[0],s[1],r,0,Math.PI*2);c.fill()}
 c.restore()}

/* ---------- court lines as real painted strips ---------- */
let CLQ=null;
function courtQuads(){if(CLQ)return CLQ;const a0=Math.atan2(4.55-1.575,6.6),cl=pts=>pts.concat([pts[0]]),w=.05,Q=[];
 [cl(quad(-7.5,0,7.5,14.3)),cl(quad(-2.45,0,2.45,5.8)),arc3(0,5.8,1.8,0,Math.PI*2,40),arc3(0,1.575,1.25,0,Math.PI,22),
  [[6.6,0,0],[6.6,0,4.55]].concat(arc3(0,1.575,7.24,a0,Math.PI-a0,56)).concat([[-6.6,0,4.55],[-6.6,0,0]]),arc3(0,14.3,1.8,Math.PI,Math.PI*2,24),arc3(0,14.3,.6,Math.PI,Math.PI*2,14),
  [[-.9,0,1.2],[.9,0,1.2]],...[2.1,3.0,3.9,4.8].flatMap(z=>[[[2.45,0,z],[2.68,0,z]],[[-2.45,0,z],[-2.68,0,z]]])].forEach(pl=>{for(let i=0;i<pl.length-1;i++){const a=pl[i],b=pl[i+1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2,ex=dx/l*w/2,ez=dz/l*w/2;
  Q.push([[a[0]+nx-ex,.002,a[2]+nz-ez],[a[0]-nx-ex,.002,a[2]-nz-ez],[b[0]-nx+ex,.002,b[2]-nz+ez],[b[0]+nx+ex,.002,b[2]+nz+ez]])}});return CLQ=Q}
function fillMany(polys,style,alpha=1){const c=G3.ctx;c.beginPath();polys.forEach(P=>{const cs=clipN(P.map(toC));if(cs.length<3)return;cs.forEach((q,i)=>{const s=prj(q);i?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1])});c.closePath()});c.globalAlpha=alpha;c.fillStyle=style;c.fill();c.globalAlpha=1}

/* ---------- static background (stands + floor), cached while the camera holds still ---------- */
function drawBg(c,now){const T=FX.tex,hy=now-FX.hype<2.6?Math.round(Math.abs(Math.sin(now*9))*5*(1-(now-FX.hype)/2.6)):0;
 const sky=c.createLinearGradient(0,0,0,G3.H);sky.addColorStop(0,'#05070d');sky.addColorStop(1,'#141b2a');c.fillStyle=sky;c.fillRect(0,0,G3.W,G3.H);
 texGrid(c,T.crowd,[-14,.95,-3.7],[28,0,0],[0,7.55,-5.9],4,2,2,1,0,hy);
 for(const s of[-1,1]){texGrid(c,T.crowd,[s*11,.95,-3.7],[0,0,24.7],[s*5.8,7.55,0],4,2,2,1,0,hy);fillP([[s*10.95,0,-3.7],[s*10.95,0,21],[s*10.95,.95,21],[s*10.95,.95,-3.7]],'#0b0e16')}
 fillP([[-14,0,-3.72],[14,0,-3.72],[14,.95,-3.72],[-14,.95,-3.72]],'#0b0e16');
 texGrid(c,T.floor,[-11,0,-4],[22,0,0],[0,0,24],8,12)}
function bgLayer(now){const W=G3.W,H=G3.H,d=G3.d||1,cm=G3.cam,hyp=now-FX.hype<2.6,k=[cm.p.map(x=>x.toFixed(3)),cm.f.map(x=>x.toFixed(4)),W,H,hyp&&!FX.lo?now:0].join();
 if(!FX.bg||FX.bg.width!==G3.cv.width||FX.bg.height!==G3.cv.height){FX.bg=document.createElement('canvas');FX.bg.width=G3.cv.width;FX.bg.height=G3.cv.height;FX.bgKey=''}
 if(FX.bgKey!==k){const bc=FX.bg.getContext('2d'),main=G3.ctx;bc.setTransform(d,0,0,d,0,0);G3.ctx=bc;try{drawBg(bc,now)}finally{G3.ctx=main}FX.bgKey=k}
 const c=G3.ctx;c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(FX.bg,0,0);c.restore()}
function drawLED(now){const c=G3.ctx,T=FX.tex,o=(now*70)%1024;box3(0,.41,-2.52,17.1,.86,.1,'#090b10');
 texGrid(c,T.led,[-8.5,.82,-2.45],[17,0,0],[0,-.78,0],6,1,1,1,o,0);
 for(const s of[-1,1])texGrid(c,T.led,[s*9.55,.82,s>0?-1:15],[0,0,s>0?16:-16],[0,-.78,0],5,1,1,1,o,0)}
/* glossy floor: soft reflections of the ceiling lights */
const LIGHTS=[[-5,11,2],[5,11,2],[-5,11,9],[5,11,9],[0,11,5.5],[0,11,13]];
function floorGloss(){const c=G3.ctx,cp=G3.cam.p;c.save();c.globalCompositeOperation='lighter';
 LIGHTS.forEach(L=>{const t=cp[1]/(cp[1]+L[1]),P=[cp[0]+(L[0]-cp[0])*t,0,cp[2]+(L[2]-cp[2])*t];if(Math.abs(P[0])>7.4||P[2]<0||P[2]>14.2)return;const s=scr(P);if(!s)return;
  const r=Math.min(90,.9*G3.F/s[2]*1.6);c.save();c.translate(s[0],s[1]);c.scale(1,2.2);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(255,244,220,.20)');g.addColorStop(1,'rgba(255,244,220,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.restore()});
 c.restore()}

/* ---------- the hoop ---------- */
let NSEG=null;
function netPts(now){const n=16,rows=5,b=G3.sc.ball,sh=FX.rimDy||0,tN=now-FX.netT,wob=tN<1.4?Math.exp(-tN*3.2):0,pts=[];
 for(let j=0;j<=rows;j++){const t=j/rows;for(let i=0;i<n;i++){const an=(i+(j%2)*.5)/n*Math.PI*2;let r=.2286-t*.095+(j?wob*.05*Math.sin(tN*22+j)*t:0),y=3.05-t*.43+sh-(j?wob*.09*t*Math.sin(tN*14+i*.3):0);
  let p=[RIM[0]+Math.cos(an)*r,y,RIM[2]+Math.sin(an)*r];if(b&&b.show&&j){const d=v3s(p,b.p),l=Math.hypot(d[0],d[1],d[2]);if(l<.155){const k=.155/(l||1e-3);p=[b.p[0]+d[0]*k,b.p[1]+d[1]*k,b.p[2]+d[2]*k]}}pts.push(p)}}
 if(!NSEG){NSEG=[];for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=j*n+i;NSEG.push([a,(j+1)*n+(i+(j%2?1:0))%n],[a,(j+1)*n+(i+n-(j%2?0:1))%n])}for(let i=0;i<n;i++)NSEG.push([rows*n+i,rows*n+(i+1)%n])}
 return pts}
function drawHoop2(bIn,now){const c=G3.ctx,sc=G3.sc,tc=sc.tc||'#2f5d50',dy=FX.rimDy||0,by=dy*.35,dp=toC(RIM)[2],F=G3.F;
 box3(0,.45,-1.6,1.25,.9,1.7,'#232b3b');box3(0,.95,-1.6,1.27,.08,1.72,tc);box3(0,1.75,-1.05,.24,1.7,.24,tc);box3(0,3.05,-1.05,.16,1.1,.16,'#5d6573');
 box3(0,3.62+by,.05,.14,.14,2.2,'#5d6573');strokeL([[0,2.75,-1.05],[0,3.58+by,.85]],'#4b525e',Math.max(1.5,.08*F/Math.max(1,dp)));box3(0,3.3+by,1.15,.62,.5,.05,'#3b414c');
 const bb=[[-.915,2.9+by,1.22],[.915,2.9+by,1.22],[.915,3.97+by,1.22],[-.915,3.97+by,1.22]],s0=scr(bb[3]),s1=scr(bb[1]);
 if(s0&&s1){const g=c.createLinearGradient(s0[0],s0[1],s1[0],s1[1]);g.addColorStop(0,'rgba(225,238,255,.34)');g.addColorStop(.42,'rgba(225,238,255,.10)');g.addColorStop(.5,'rgba(255,255,255,.30)');g.addColorStop(.58,'rgba(225,238,255,.10)');g.addColorStop(1,'rgba(225,238,255,.22)');fillP(bb,g)}
 const fw=Math.max(1.6,.05*F/dp);strokeL(bb,'#f4f7fb',fw,true);box3(0,2.86+by,1.22,1.9,.07,.1,tc);
 strokeL([[-.295,3.05+by,1.225],[.295,3.05+by,1.225],[.295,3.5+by,1.225],[-.295,3.5+by,1.225]],'#ffffff',Math.max(1.2,.04*F/dp),true);
 box3(0,3.05+dy,1.29,.12,.04,.14,'#e84f18');
 const ring=arc3(0,1.575,.2286,0,Math.PI*2,36,3.05+dy),pts=netPts(now),rimW=Math.max(1.8,.026*F/dp);
 const netSide=front=>{c.lineWidth=Math.max(.7,.012*F/dp);c.strokeStyle='rgba(255,255,255,.88)';c.beginPath();NSEG.forEach(([a,b])=>{const m=toC([(pts[a][0]+pts[b][0])/2,0,(pts[a][2]+pts[b][2])/2])[2];if((m<dp)!==front)return;const A=scr(pts[a]),B=scr(pts[b]);if(!A||!B)return;c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1])});c.stroke()};
 const rimSide=front=>{for(let i=0;i<36;i++){const m=toC(v3l(ring[i],ring[i+1],.5))[2];if((m<dp)!==front)continue;strokeL([ring[i],ring[i+1]],'#c8410f',rimW+1);strokeL([ring[i],ring[i+1]],'#ff5a1f',rimW);
  strokeL([[ring[i][0],ring[i][1]+.008,ring[i][2]],[ring[i+1][0],ring[i+1][1]+.008,ring[i+1][2]]],'rgba(255,190,150,.8)',rimW*.35)}};
 netSide(false);rimSide(false);if(bIn)drawBall2(sc.ball.p,sc.ball.money);netSide(true);rimSide(true)}
function drawCone2(k){const s=scr([k.x,0,k.z]);if(!s)return;const r=.2*G3.F/s[2],h=.46*G3.F/s[2],c=G3.ctx;c.save();c.globalAlpha=k.dim?.35:1;
 c.fillStyle='#e8661a';c.fillRect(s[0]-r*1.15,s[1]-h*.06,r*2.3,h*.08);const g=c.createLinearGradient(s[0]-r,0,s[0]+r,0);g.addColorStop(0,'#c24d0d');g.addColorStop(.35,'#ffa04d');g.addColorStop(1,'#b8470c');
 c.fillStyle=g;c.beginPath();c.moveTo(s[0]-r,s[1]-h*.04);c.lineTo(s[0]-r*.08,s[1]-h);c.lineTo(s[0]+r*.08,s[1]-h);c.lineTo(s[0]+r,s[1]-h*.04);c.closePath();c.fill();
 c.fillStyle='#f6f6f6';c.beginPath();c.moveTo(s[0]-r*.62,s[1]-h*.38);c.lineTo(s[0]-r*.42,s[1]-h*.58);c.lineTo(s[0]+r*.42,s[1]-h*.58);c.lineTo(s[0]+r*.62,s[1]-h*.38);c.fill();c.restore()}

/* ---------- particles ---------- */
function drawParts2(){const c=G3.ctx;if(!FX.parts.length)return;c.save();
 FX.parts.forEach(q=>{if(q.k!=='conf')return;const s=scr(q.p);if(!s)return;const z=q.s*G3.F/s[2],f=1-q.t/q.L;c.globalAlpha=Math.min(1,f*3);c.fillStyle=q.c;c.save();c.translate(s[0],s[1]);c.rotate(q.r);c.scale(1,Math.abs(Math.cos(q.r*1.7))+.15);c.fillRect(-z/2,-z*.3,z,z*.6);c.restore()});
 c.globalCompositeOperation='lighter';FX.parts.forEach(q=>{if(q.k==='conf')return;const s=scr(q.p);if(!s)return;const f=1-q.t/q.L,z=q.s*(.6+f)*G3.F/s[2]*1.6;
  c.globalAlpha=f;c.drawImage(glowSpr(q.c),s[0]-z,s[1]-z,z*2,z*2)});c.restore()}

/* ---------- the frame ---------- */
function g3render2(){const sc=G3.sc,c=G3.ctx,W=G3.W,H=G3.H;if(!sc||!c)return;buildTex2();
 const now=performance.now()/1000,dt=clamp(now-(FX.t0||now),1/240,.05);FX.t0=now;FX.lastF=performance.now();
 let cp=sc.cam.p,ct=sc.cam.t;const sk=FX.shake,st=now-sk.t;if(st<.6){const k=sk.a*(1-st/.6);cp=cp.map(x=>x+(Math.random()-.5)*k);ct=ct.map(x=>x+(Math.random()-.5)*k*.6)}
 camSet(cp,ct);holdBall2(now);const b=sc.ball;ballSpin(b,dt);ballEvents(sc,now,dt);partsUpdate(dt);
 const rt=now-FX.rimT;FX.rimDy=rt<1.2?-(FX.rimA||0)*Math.exp(-rt*5)*Math.cos(rt*38):0;
 bgLayer(now);drawLED(now);
 const tc=sc.tc||'#2f5d50';fillP(quad(-2.45,.001,2.45,5.8),tc);c.globalAlpha=.55;fillP(arc3(0,14.3,1.8,Math.PI,Math.PI*2,24,.001),tc);c.globalAlpha=1;
 fillMany(courtQuads(),'#fbf6ec',.93);
 if(sc.fin!=null){c.setLineDash([10,7]);strokeL([[-7.5,.01,sc.fin],[7.5,.01,sc.fin]],'#ffffff',3);c.setLineDash([])}
 const vis=sc.pl.filter(p=>!p.hide);
 /* mirror images on the glossy floor */
 if(!FX.lo2){vis.forEach(p=>drawPl2(p,now,true));if(b.show&&b.p[1]<2.2)drawBall2(b.p,b.money,true)}
 if(!FX.lo)floorGloss();
 sc.rings.forEach(r=>{const k=.6+.4*Math.sin(now*7);c.save();c.shadowColor=r.col||'#7af0a8';c.shadowBlur=10;strokeL(arc3(r.x,r.z,r.r||.55,0,Math.PI*2,28,.02),r.col||'#7af0a8',3+k);c.restore()});
 /* shadows */
 vis.forEach(p=>{const k=Math.max(.25,1-p.y/1.8),a=(p.a==null?1:p.a);blob(p.x,p.z,.5,.42*k*a);if(p.y<.15){const st=pstate(p,now),u=p.h/230,P=PZn(st.v,st.view);
  ['R','L'].forEach(s=>{const dx=(P[s].a[0]-100)*u*st.sx;blob(p.x+G3.cam.r[0]*dx,p.z+G3.cam.r[2]*dx,.16,.5*a)})}});
 if(b.show)blob(b.p[0],b.p[2],.17+b.p[1]*.03,.55*Math.max(.12,1-b.p[1]/4));sc.rack.forEach(r=>blob(r.p[0],r.p[2],.2,.4));
 /* the scene, far to near */
 const O=[],dep=P=>toC(P)[2],bIn=b.show&&Math.hypot(b.p[0]-RIM[0],b.p[2]-RIM[2])<.42&&b.p[1]>2.3&&b.p[1]<3.4;
 O.push({d:dep([0,3.3,1.3]),f:()=>drawHoop2(bIn,now)});
 vis.forEach(p=>O.push({d:dep([p.x,p.y+1,p.z]),f:()=>drawPl2(p,now)}));
 if(b.show&&!bIn)O.push({d:dep(b.p),f:()=>drawBall2(b.p,b.money)});
 sc.rack.forEach(r=>O.push({d:dep(r.p),f:()=>{box3(r.p[0],.42,r.p[2],.06,.84,.06,'#8a919c');box3(r.p[0],.84,r.p[2],.3,.04,.3,'#8a919c');drawBall2(r.p,r.money)}}));
 sc.cones.forEach(k=>O.push({d:dep([k.x,.2,k.z]),f:()=>drawCone2(k)}));
 sc.bands.forEach(k=>O.push({d:dep(k.c),f:()=>{c.save();c.globalAlpha=.32+.1*Math.sin(now*8);fillP(k.pts,'#3ddc84');c.globalAlpha=1;c.shadowColor='#3ddc84';c.shadowBlur=8;strokeL(k.pts,'rgba(120,255,170,.95)',1.6,true);c.restore()}}));
 if(sc.pole){const q=sc.pole;O.push({d:dep([q.x,2,q.z]),f:()=>{strokeL([[q.x,0,q.z],[q.x,q.top+.05,q.z]],'#e8ecf2',3);for(let y=q.y0;y<=q.top+.001;y+=.1)strokeL([[q.x-.07,y,q.z],[q.x+.07,y,q.z]],'#e8ecf2aa',1);
  c.save();c.shadowColor='#3ddc84';c.shadowBlur=10;strokeL([[q.x-.25,q.tgt,q.z],[q.x+.25,q.tgt,q.z]],'#3ddc84',4);c.shadowColor='#ffd277';strokeL([[q.x-.18,q.cur,q.z],[q.x+.18,q.cur,q.z]],'#ffd277',3);c.restore()}})}
 O.sort((a,b)=>b.d-a.d).forEach(o=>{if(o.d>NEAR)o.f()});
 drawParts2();
 /* lighting and lens */
 /* top shade + vignette are fixed: cached once per size; the warm spot follows the camera */
 if(!FX.ov||FX.ov.width!==W||FX.ov.height!==H){FX.ov=document.createElement('canvas');FX.ov.width=W;FX.ov.height=H;const o=FX.ov.getContext('2d');
  const top=o.createLinearGradient(0,0,0,H*.5);top.addColorStop(0,'rgba(0,0,0,.35)');top.addColorStop(1,'rgba(0,0,0,0)');o.fillStyle=top;o.fillRect(0,0,W,H*.5);
  const vg=o.createRadialGradient(W/2,H*.48,H*.3,W/2,H*.5,W*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.42)');o.fillStyle=vg;o.fillRect(0,0,W,H)}
 if(!FX.lo){c.save();c.globalCompositeOperation='lighter';const sp=scr([0,0,5.5]);if(sp){const g=c.createRadialGradient(sp[0],sp[1],0,sp[0],sp[1],W*.7);g.addColorStop(0,'rgba(255,236,200,.07)');g.addColorStop(1,'rgba(255,236,200,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}c.restore()}
 c.drawImage(FX.ov,0,0)}

/* ---------- hooks into the minigames ---------- */
const _shotFlight=shotFlight;
g3init=function(){const cv=document.getElementById('cv3');if(!cv)return;const w=Math.round(cv.parentNode.clientWidth||360),h=Math.round(w*.68),d=Math.min(2,window.devicePixelRatio||1);
 cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px';const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.imageSmoothingQuality='high';
 Object.assign(G3,{cv,ctx:c,W:w,H:h,F:w*.74,d});FX.parts=[];FX.prevBall=null;FX.netT=-9;FX.rimT=-9;FX.shake={t:-9,a:0};FX.t0=0;FX.bgKey='';if(!G3.raf)g3loop()};
g3render=function(){try{g3render2()}catch(e){console.error(e)}};
shotFlight=function(me,hit,per,done){return shotPhys(me,hit,per,done)};

/* ---------- performance: glow sprites + automatic quality governor ---------- */
function glowSpr(col){let k=FX.spr.get(col);if(k)return k;k=document.createElement('canvas');k.width=k.height=64;const o=k.getContext('2d'),g=o.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,col);g.addColorStop(1,'rgba(255,200,120,0)');o.fillStyle=g;o.fillRect(0,0,64,64);FX.spr.set(col,k);return k}
