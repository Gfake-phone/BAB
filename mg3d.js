/* Hoop Builder — pseudo-3D court renderer (canvas, no libraries) and the Full-mode minigames */
const G3={raf:0,tok:0,cv:null,ctx:null,W:360,H:240,F:260,cam:null,sc:null,img:{},crowd:null};
const v3s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v3d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 v3x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],v3n=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
 v3l=(a,b,p)=>[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p,a[2]+(b[2]-a[2])*p];
const RIM=[0,3.05,1.575],NEAR=.25;
function camSet(p,t){const f=v3n(v3s(t,p)),r=v3n(v3x(f,[0,1,0])),u=v3x(r,f);G3.cam={p,f,r,u}}
function toC(P){const c=G3.cam,d=v3s(P,c.p);return[v3d(d,c.r),v3d(d,c.u),v3d(d,c.f)]}
function prj(c){return[G3.W/2+c[0]/c[2]*G3.F,G3.H*.5-c[1]/c[2]*G3.F]}
function scr(P){const c=toC(P);return c[2]<NEAR?null:prj(c).concat(c[2])}
function clipN(cs){const o=[];for(let i=0;i<cs.length;i++){const a=cs[i],b=cs[(i+1)%cs.length],ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)o.push(a);
 if(ia!==ib){const k=(NEAR-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,NEAR])}}return o}
function path3(pts,close){const c=G3.ctx;let cs=pts.map(toC);
 if(close){cs=clipN(cs);if(cs.length<3)return false;c.beginPath();cs.forEach((q,i)=>{const s=prj(q);i?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1])});c.closePath();return true}
 c.beginPath();let pen=false,any=false;
 for(let i=0;i<cs.length-1;i++){let a=cs[i],b=cs[i+1];const ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(!ia&&!ib){pen=false;continue}
  if(!ia){const k=(NEAR-a[2])/(b[2]-a[2]);a=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,NEAR];pen=false}
  else if(!ib){const k=(NEAR-a[2])/(b[2]-a[2]);b=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,NEAR]}
  if(!pen){const s=prj(a);c.moveTo(s[0],s[1])}const s2=prj(b);c.lineTo(s2[0],s2[1]);pen=ib;any=true}
 return any}
function fillP(pts,col){if(path3(pts,true)){G3.ctx.fillStyle=col;G3.ctx.fill()}}
function strokeL(pts,col,lw,close){const c=G3.ctx;if(path3(close?pts.concat([pts[0]]):pts,false)){c.strokeStyle=col;c.lineWidth=lw;c.stroke()}}
const arc3=(cx,cz,r,a0,a1,n=28,y=0)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+r*Math.cos(a),y,cz+r*Math.sin(a)]});
const quad=(x0,z0,x1,z1,y=0)=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];
function tw(d,f,done){const tk=G3.tok,t0=performance.now();const st=()=>{if(tk!==G3.tok)return;const p=Math.min(1,(performance.now()-t0)/d);f(p);if(p<1)requestAnimationFrame(st);else if(done)done()};requestAnimationFrame(st)}
const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;

/* ---------- billboard sprites: front and back views ---------- */
const ARMS={stand:[[23,128],[24,152]],guard:[[38,112],[50,94]],shoot:[[19,74],[9,46]],jump:[[22,72],[24,42]],catch:[[24,120],[9,114]],run:[[27,120],[20,136]]};
function figV(L,cols,pose,view,num,name){L=normLook(L);const sk=SKIN[L.skin]||SKIN[3],hc=HAIRC[L.hc]||HAIRC[0],c1=cols[0],c2=cols[1],sh=L.shoe===5?c2:SHOES[L.shoe]||'#fff',band=bandC(L,c2),front=view==='front';
 const tuck=pose==='jump'||pose==='dunk',wide=pose==='guard';
 const dk=shade(sk,-.25),T=L.tat||noTat(),side=s=>front?(s<0?'r':'l'):(s<0?'l':'r');
 const limb=(pts,w)=>`<polyline points="${pts}" fill="none" stroke="${dk}" stroke-width="${w+1.6}" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pts}" fill="none" stroke="${sk}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const leg=s=>{const hx=60+s*9,ky=tuck?212:220,kx=60+s*(tuck?16:wide?18:10),ax=60+s*(tuck?9:wide?20:11),ay=tuck?236:247,td=T[side(s)+'l'];
  return limb(`${hx},188 ${kx},${ky} ${ax},${ay}`,11)+`<line x1="${kx-s*2.2}" y1="${ky+3}" x2="${ax-s*1.6}" y2="${ay-8}" stroke="#fff" stroke-width="1.6" opacity=".13" stroke-linecap="round"/>`+
   (isSleeve(td)?tatSeg(td,L,hx,192,kx,ky,10,.9):'')+tatSeg(td,L,kx,ky+2,ax,ay-7,10,.8)+
   `<line x1="${ax}" y1="${ay-sockTop(L)}" x2="${ax}" y2="${ay+1}" stroke="${sockCol(L,c2)}" stroke-width="11.6" stroke-linecap="round"/><line x1="${ax-5.5}" y1="${ay-sockTop(L)+2}" x2="${ax+5.5}" y2="${ay-sockTop(L)+2}" stroke="${sockCol(L,c2)===c2?c1:c2}" stroke-width="1.4" opacity=".8"/>${hasAcc(L,'calf')?`<line x1="${kx+(ax-kx)*.18}" y1="${ky+(ay-ky)*.22}" x2="${kx+(ax-kx)*.8}" y2="${ky+(ay-ky)*.72}" stroke="${gcol(L,c2)}" stroke-width="10.4" stroke-linecap="round"/>`:''}${hasAcc(L,'ankle')?`<line x1="${ax-5.6}" y1="${ay-1.4}" x2="${ax+5.6}" y2="${ay-1.4}" stroke="${gcol(L,c2)}" stroke-width="4.4"/><line x1="${ax-5.6}" y1="${ay-1.4}" x2="${ax+5.6}" y2="${ay-1.4}" stroke="#000" stroke-width=".5" opacity=".3"/>`:''}`+
   `<ellipse cx="${ax+s*2}" cy="${ay+5}" rx="9" ry="5.5" fill="${sh}" stroke="#0004"/><path d="M${ax+s*2-8.5} ${ay+7} Q${ax+s*2} ${ay+11.5} ${ax+s*2+8.5} ${ay+7}" stroke="${soleCol(L,c2)}" stroke-width="2" fill="none"/><path d="M${ax+s*2-5} ${ay+3} l${s*4} 2.4 l${s*4} -2" stroke="${sh===c2?c1:c2}" stroke-width="1.4" fill="none" opacity=".85"/>`+
   (hasAcc(L,'knee')?`<circle cx="${kx}" cy="${ky}" r="7.5" fill="${kneeCol(L)}"/>`:'')};
 const arm=s=>{let a=ARMS[pose]||ARMS.stand;if(pose==='dunk')a=s>0?[[21,68],[22,34]]:[[30,122],[34,140]];if(pose==='dribble')a=s>0?[[28,124],[34,146]]:[[24,126],[26,150]];
  const sx=60+s*19,e=[60+s*a[0][0],a[0][1]],h=[60+s*a[1][0],a[1][1]],td=T[side(s)+'a'],tf=T[side(s)+'f'];
  return limb(`${sx},100 ${e[0]},${e[1]} ${h[0]},${h[1]}`,9)+tatSeg(td,L,sx,101,e[0],e[1],8.4,.86)+tatSeg(isSleeve(td)&&tf==='none'?td:tf,L,e[0],e[1],h[0]-(h[0]-e[0])*.14,h[1]-(h[1]-e[1])*.14,7.6,.84)+
   (hasAcc(L,'sleeve')&&s>0?`<line x1="${sx}" y1="100" x2="${e[0]}" y2="${e[1]}" stroke="${gcol(L,c2)}" stroke-width="10" stroke-linecap="round"/>`:'')+
   (hasAcc(L,'wrist')?`<line x1="${e[0]+(h[0]-e[0])*.62}" y1="${e[1]+(h[1]-e[1])*.62}" x2="${e[0]+(h[0]-e[0])*.82}" y2="${e[1]+(h[1]-e[1])*.82}" stroke="${gcol(L,c2)}" stroke-width="10.5"/>`:'')+(s>0&&hasAcc(L,'bracelet')?`<circle cx="${e[0]+(h[0]-e[0])*.7}" cy="${e[1]+(h[1]-e[1])*.7}" r="5.2" fill="none" stroke="${metalOf(L).c}" stroke-width="2"/>`:'')+(s<0&&hasAcc(L,'watch')?`<circle cx="${e[0]+(h[0]-e[0])*.7}" cy="${e[1]+(h[1]-e[1])*.7}" r="5.4" fill="none" stroke="#1d2026" stroke-width="3"/><circle cx="${e[0]+(h[0]-e[0])*.7}" cy="${e[1]+(h[1]-e[1])*.7}" r="2.6" fill="#cfe9ff" stroke="${metalOf(L).c}" stroke-width=".8"/>`:'')+`<circle cx="${h[0]}" cy="${h[1]}" r="5.4" fill="${dk}"/><circle cx="${h[0]}" cy="${h[1]}" r="4.6" fill="${sk}"/>`};
 const hd=headSVG(L,cols,front),hg=x=>x?`<g transform="translate(60 70) scale(.8) translate(-50 -42)">${x}</g>`:'';
 const jers=`<path d="M42 96 Q60 ${front?92:90} 78 96 L80 158 H40 Z" fill="${c1}"/>`+(front?`<path d="M52 93 L60 104 L68 93" stroke="${c2}" stroke-width="2.5" fill="none"/>`:`<path d="M50 93 Q60 98 70 93" stroke="${c2}" stroke-width="2.5" fill="none"/>`)+
  `<path d="M42 96 L44 110 M78 96 L76 110" stroke="${c2}" stroke-width="2"/><path d="M42 97 L40 158 H47 Q45 128 46 104Z M78 97 L80 158 H73 Q75 128 74 104Z" fill="#000" opacity=".12"/><path d="M50 140 Q56 146 54 156 M70 138 Q65 146 67 156" stroke="#000" stroke-width="1" opacity=".1" fill="none"/>`+
  (front?`<text x="60" y="134" text-anchor="middle" font-family="system-ui,sans-serif" font-size="17" font-weight="900" fill="${c2}">${num}</text>`:
   `${name?`<text x="60" y="116" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${name.length>8?7:8.5}" font-weight="800" fill="${c2}" letter-spacing=".4">${esc(name)}</text>`:''}<text x="60" y="146" text-anchor="middle" font-family="system-ui,sans-serif" font-size="27" font-weight="900" fill="${c2}">${num}</text>`);
 const shorts=`<path d="M38 154 H82 L85 200 H64 L60 189 L56 200 H35 Z" fill="${c1}"/><path d="M38 156 L35 200 M82 156 L85 200" stroke="${c2}" stroke-width="2.5"/><rect x="38" y="152" width="44" height="5" fill="${c2}" opacity=".85"/><path d="M38 157 L35 200 H42 Q40 178 42 158Z M82 157 L85 200 H78 Q80 178 78 158Z" fill="#000" opacity=".12"/><path d="M48 170 Q52 182 50 196 M72 170 Q68 182 70 196" stroke="#000" stroke-width="1" opacity=".1" fill="none"/>`;
 const armsUp=['shoot','jump','dunk','guard'].includes(pose);
 const body=leg(-1)+leg(1)+shorts+(armsUp?'':arm(-1)+arm(1))+jers+`<rect x="54" y="80" width="12" height="17" fill="${sk}"/><rect x="54" y="80" width="12" height="7" fill="${shade(sk,-.4)}" opacity=".35"/>`+tatBox(T.neck,L,60,91.3,10,9.6,0,.85)+(hasAcc(L,'chain')&&front?chainSVG(L,60,92,7,6.7,.9):'')+hg(hd.B)+hg(hd.H)+(armsUp?arm(-1)+arm(1):'');
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 260" width="120" height="260">${body}</svg>`}
function sprite(o){const k=[o.view,o.pose,JSON.stringify(o.look),o.cols[0],o.cols[1],o.num,o.name||''].join('|');
 let im=G3.img[k];if(!im){im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(figV(o.look,o.cols,o.pose,o.view,o.num,o.name));G3.img[k]=im}return im}

/* ---------- scene ---------- */
const myH=()=>((typeof C!=='undefined'&&C&&C.height)||198)/100;
const surname=()=>{const n=((typeof C!=='undefined'&&C&&C.name)||'').trim().split(/\s+/);return(n[n.length-1]||'').toUpperCase().slice(0,12)};
const P3=o=>Object.assign({x:0,y:0,z:5,view:'back',pose:'stand',h:2.0,a:1},o);
const ME=o=>P3(Object.assign({me:1,look:MG.me,cols:MG.mc,num:MG.me.num==null?1:MG.me.num,name:surname(),h:myH()},o));
const OPP=o=>P3(Object.assign({look:MG.oL,cols:MG.oc,num:MG.oN,view:'front',h:2.02},o));
function sc3(o){G3.sc=Object.assign({cam:{p:[0,2.6,12],t:[0,1.6,2]},pl:[],ball:{p:[0,1,6],show:true,hold:null,spin:0},cones:[],bands:[],rings:[],rack:[],pole:null,fin:null,tc:MG.mc[0]},o);return G3.sc}
function camBehind(x,z,back=5.2,h=2.6,side=1.3){const dx=x-RIM[0],dz=z+2.5,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
 return{p:[clamp(x+ux*back+uz*side,-9.2,9.2),h,z+uz*back-ux*side],t:[x*.4,1.7,RIM[2]+(z-RIM[2])*.4]}}
function camTo(cm,d=380){const sc=G3.sc,p0=sc.cam.p.slice(),t0=sc.cam.t.slice();tw(d,p=>{const e=ease(p);sc.cam={p:v3l(p0,cm.p,e),t:v3l(t0,cm.t,e)}})}
function movePl(pl,to,d,done){const f={x:pl.x,y:pl.y,z:pl.z};tw(d,p=>{const e=ease(p);for(const k in to)pl[k]=f[k]+(to[k]-f[k])*e},done)}
function fly(a,b,apex,d,done){const sc=G3.sc,yC=2*apex-(a[1]+b[1])/2;sc.ball.hold=null;tw(d,p=>{sc.ball.p=[a[0]+(b[0]-a[0])*p,qb(a[1],yC,b[1],p),a[2]+(b[2]-a[2])*p];sc.ball.spin+=.25},done)}
function holdBall(){const sc=G3.sc,b=sc.ball;if(b.hold==null)return;const p=sc.pl[b.hold];if(!p)return;const c=G3.cam,rx=c.r[0],rz=c.r[2],fx=c.f[0],fz=c.f[2],now=performance.now()/1000,m=b.mode||'hip';
 if(m==='hip')b.p=[p.x+rx*.32,p.y+.98,p.z+rz*.32];
 else if(m==='dribble'){const k=Math.abs(Math.sin(now*6.5));b.p=[p.x+rx*.36-fx*.18,p.y+.13+k*.82,p.z+rz*.36-fz*.18]}
 else if(m==='up')b.p=[p.x+fx*.12,p.y+p.h*1.08+.1,p.z+fz*.12];
 else if(m==='chest')b.p=[p.x-fx*.3,p.y+p.h*.62,p.z-fz*.3];
 else if(m==='dunk')b.p=[p.x+rx*.12+fx*.15,p.y+p.h*1.12+.1,p.z+rz*.12+fz*.15]}

/* ---------- renderer ---------- */
function g3frame(kick,mid,bottom){$mg.innerHTML=frame(kick,mid,bottom);document.getElementById('scn').innerHTML='<div class="cv3"><canvas id="cv3"></canvas><div id="ov3" class="ov3"></div></div>';g3init()}
function g3init(){const cv=document.getElementById('cv3');if(!cv)return;const w=Math.round(cv.parentNode.clientWidth||360),h=Math.round(w*.68),d=Math.min(2,window.devicePixelRatio||1);
 cv.width=w*d;cv.height=h*d;cv.style.width=w+'px';cv.style.height=h+'px';const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);
 Object.assign(G3,{cv,ctx:c,W:w,H:h,F:w*.74});if(!G3.raf)g3loop()}
function g3loop(){const f=()=>{if(!G3.cv||!document.body.contains(G3.cv)){G3.raf=0;return}try{g3render()}catch(e){console.error(e)}G3.raf=requestAnimationFrame(f)};G3.raf=requestAnimationFrame(f)}
function g3stop(){cancelAnimationFrame(G3.raf);G3.raf=0;G3.tok++}
const CRC=['#3a4660','#5b3f45','#2f4a48','#58506a','#6b5a3a','#41506e'];
function mkCrowd(){const L=[];let k=7;const rnd=()=>(k=(k*16807)%2147483647)/2147483647;
 for(let y=1.1;y<7;y+=.55)for(let x=-12;x<=12;x+=.55)L.push([x+rnd()*.2,y+rnd()*.15,-3.2,Math.floor(rnd()*CRC.length)]);
 for(const s of[-1,1])for(let y=1.1;y<7;y+=.55)for(let z=-3;z<=19;z+=.6)L.push([s*10.8,y+rnd()*.15,z+rnd()*.2,Math.floor(rnd()*CRC.length)]);
 G3.crowd=L}
function g3render(){const sc=G3.sc,c=G3.ctx,W=G3.W,H=G3.H;if(!sc||!c)return;camSet(sc.cam.p,sc.cam.t);holdBall();
 const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0a0e18');bg.addColorStop(1,'#1c2434');c.fillStyle=bg;c.fillRect(0,0,W,H);
 fillP([[-13,0,-3.3],[13,0,-3.3],[13,7.5,-3.3],[-13,7.5,-3.3]],'#141a27');
 for(const s of[-1,1])fillP([[s*10.9,0,-3.3],[s*10.9,0,20],[s*10.9,7.5,20],[s*10.9,7.5,-3.3]],'#121825');
 if(!G3.crowd)mkCrowd();
 const grp=CRC.map(()=>[]);for(const q of G3.crowd){const cc=toC(q);if(cc[2]<NEAR)continue;const s=prj(cc),r=.2*G3.F/cc[2];if(r>16||s[0]<-5||s[0]>W+5||s[1]<-5||s[1]>H+5)continue;grp[q[3]].push([s[0],s[1],r])}
 grp.forEach((g,i)=>{c.fillStyle=CRC[i];c.beginPath();g.forEach(d=>c.rect(d[0]-d[2]/2,d[1]-d[2],d[2],d[2]*1.25));c.fill()});
 fillP(quad(-10.9,-3.3,10.9,20),'#3a2c24');
 fillP(quad(-7.6,-.1,7.6,14.4),'#d6a468');
 for(let x=-7.2;x<7.6;x+=.6)strokeL([[x,0,0],[x,0,14.3]],'rgba(120,70,30,.16)',.8);
 c.globalAlpha=.78;fillP(quad(-2.45,0,2.45,5.8),sc.tc||'#2f5d50');c.globalAlpha=1;
 const LN='rgba(255,250,240,.92)',lw=1.6;
 strokeL(quad(-7.5,0,7.5,14.3),LN,lw,true);strokeL(quad(-2.45,0,2.45,5.8),LN,lw,true);
 strokeL(arc3(0,5.8,1.8,0,Math.PI*2,32),LN,lw);strokeL(arc3(0,1.575,1.25,0,Math.PI,18),LN,lw);
 const a0=Math.atan2(4.55-1.575,6.6);strokeL([[6.6,0,0],[6.6,0,4.55]].concat(arc3(0,1.575,7.24,a0,Math.PI-a0,40)).concat([[-6.6,0,4.55],[-6.6,0,0]]),LN,lw);
 strokeL(arc3(0,14.3,1.8,Math.PI,Math.PI*2,20),LN,lw);
 if(sc.fin!=null){c.setLineDash([8,6]);strokeL([[-7.5,.01,sc.fin],[7.5,.01,sc.fin]],'#ffffff',3);c.setLineDash([])}
 sc.rings.forEach(r=>strokeL(arc3(r.x,r.z,r.r||.55,0,Math.PI*2,24,.02),r.col||'#7af0a8',3));
 const shad=(x,z,r,a)=>{c.globalAlpha=a;fillP(arc3(x,z,r,0,Math.PI*2,14,.01),'#000');c.globalAlpha=1};
 sc.pl.forEach(p=>{if(p.hide)return;shad(p.x,p.z,.38,.3*p.a*Math.max(.3,1-p.y/1.8))});
 const b=sc.ball;if(b.show)shad(b.p[0],b.p[2],.13,.35*Math.max(.15,1-b.p[1]/4));
 const O=[],dep=P=>toC(P)[2];
 const bIn=b.show&&Math.hypot(b.p[0]-RIM[0],b.p[2]-RIM[2])<.42&&b.p[1]>2.3&&b.p[1]<3.4;
 O.push({d:dep([0,3.3,1.3]),f:()=>drawHoop(bIn)});
 sc.pl.forEach(p=>{if(!p.hide)O.push({d:dep([p.x,p.y+1,p.z]),f:()=>drawPl(p)})});
 if(b.show&&!bIn)O.push({d:dep(b.p),f:()=>drawBall(b.p,b.money)});
 sc.rack.forEach(r=>O.push({d:dep(r.p),f:()=>drawBall(r.p,r.money)}));
 sc.cones.forEach(k=>O.push({d:dep([k.x,.2,k.z]),f:()=>drawCone(k)}));
 sc.bands.forEach(k=>O.push({d:dep(k.c),f:()=>{c.globalAlpha=.9;fillP(k.pts,'rgba(61,220,132,.3)');strokeL(k.pts,'rgba(61,220,132,.9)',1.5,true);c.globalAlpha=1}}));
 if(sc.pole){const q=sc.pole;O.push({d:dep([q.x,2,q.z]),f:()=>{strokeL([[q.x,0,q.z],[q.x,q.top,q.z]],'#e8ecf2',3);for(let y=q.y0;y<=q.top+.001;y+=.1)strokeL([[q.x-.08,y,q.z],[q.x+.08,y,q.z]],'#e8ecf2aa',1);
  strokeL([[q.x-.25,q.tgt,q.z],[q.x+.25,q.tgt,q.z]],'#3ddc84',4);strokeL([[q.x-.18,q.cur,q.z],[q.x+.18,q.cur,q.z]],'#ffd277',3)}})}
 O.sort((a,b)=>b.d-a.d).forEach(o=>{if(o.d>NEAR)o.f()});
 const vg=c.createRadialGradient(W/2,H*.45,H*.35,W/2,H*.5,W*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=vg;c.fillRect(0,0,W,H)}
function drawPl(p){const cc=toC([p.x,p.y,p.z]);if(cc[2]<NEAR)return;const im=sprite(p);if(!im.complete||!im.naturalWidth)return;
 const s=prj(cc),ppu=p.h/200*G3.F/cc[2],w=120*ppu,h=260*ppu,c=G3.ctx;c.save();c.globalAlpha=p.a;
 if(p.flip){c.translate(s[0],0);c.scale(-1,1);c.drawImage(im,-w/2,s[1]-255*ppu,w,h)}else c.drawImage(im,s[0]-w/2,s[1]-255*ppu,w,h);
 if(p.rot){}c.restore()}
function drawBall(P,money){const cc=toC(P);if(cc[2]<NEAR)return;const s=prj(cc),r=Math.max(1.6,.12*G3.F/cc[2]),c=G3.ctx;
 const g=c.createRadialGradient(s[0]-r*.35,s[1]-r*.4,r*.1,s[0],s[1],r);
 if(money){g.addColorStop(0,'#ffffff');g.addColorStop(1,'#b9c6f5')}else{g.addColorStop(0,'#ffb067');g.addColorStop(1,'#c4561a')}
 c.fillStyle=g;c.beginPath();c.arc(s[0],s[1],r,0,Math.PI*2);c.fill();
 if(r>3){const sp=G3.sc.ball.spin||0;c.strokeStyle=money?'#d9233b':'rgba(70,28,6,.75)';c.lineWidth=Math.max(.6,r*.12);c.beginPath();c.ellipse(s[0],s[1],r,r*Math.abs(Math.cos(sp)),0,0,Math.PI*2);c.stroke();
  c.beginPath();c.moveTo(s[0]+Math.sin(sp)*r*.2,s[1]-r);c.lineTo(s[0]-Math.sin(sp)*r*.2,s[1]+r);c.stroke()}}
function drawCone(k){const a=scr([k.x,0,k.z]);if(!a)return;const r=.2*G3.F/a[2],h=.45*G3.F/a[2],c=G3.ctx;c.globalAlpha=k.dim?.35:1;c.fillStyle='#ff7a1a';
 c.beginPath();c.moveTo(a[0]-r,a[1]);c.lineTo(a[0],a[1]-h);c.lineTo(a[0]+r,a[1]);c.closePath();c.fill();c.fillStyle='#fff';c.fillRect(a[0]-r*.45,a[1]-h*.55,r*.9,h*.12);c.globalAlpha=1}
function drawHoop(bIn){const c=G3.ctx,dp=toC(RIM)[2],F=G3.F;
 strokeL([[0,3.55,1.2],[0,3.55,-.95],[0,0,-.95]],'#3c424e',Math.max(2,.16*F/Math.max(1,dp+2)));
 const bb=[[-.915,2.9,1.22],[.915,2.9,1.22],[.915,3.97,1.22],[-.915,3.97,1.22]];fillP(bb,'rgba(225,238,255,.26)');strokeL(bb,'#f4f7fb',2.2,true);
 strokeL([[-.295,3.05,1.22],[.295,3.05,1.22],[.295,3.5,1.22],[-.295,3.5,1.22]],'#f4f7fb',1.6,true);
 const ring=arc3(0,1.575,.23,0,Math.PI*2,24,3.05),low=arc3(0,1.575,.14,0,Math.PI*2,24,2.6),rimW=Math.max(1.6,.045*F/dp);
 const seg=(front)=>{for(let i=0;i<24;i++){const m=toC([(ring[i][0]+ring[i+1][0])/2,3.05,(ring[i][2]+ring[i+1][2])/2])[2];if((m<dp)!==front)continue;
  strokeL([ring[i],low[i]],'rgba(255,255,255,.75)',1);strokeL([ring[i],low[i+1]],'rgba(255,255,255,.45)',.8);strokeL([low[i],low[i+1]],'rgba(255,255,255,.7)',1);strokeL([ring[i],ring[i+1]],'#ff5a1f',rimW)}};
 strokeL([[0,3.05,1.22],[0,3.05,1.345]],'#ff5a1f',rimW);seg(false);if(bIn)drawBall(G3.sc.ball.p,G3.sc.ball.money);seg(true)}

/* ---------- shared pieces ---------- */
const meterH=(c,w)=>`<div class="meter"><div class="mz" style="left:${(c-w/2)*100}%;width:${w*100}%"></div><div class="mzp" style="left:${(c-w/6)*100}%;width:${w/3*100}%"></div><div class="mk" id="mk"></div></div>`;
function meterSet(c,w){const m=document.querySelector('#mg .meter');if(m)m.outerHTML=meterH(c,w)}
function towardRim(x,z){const dx=RIM[0]-x,dz=RIM[2]-z,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]}
function shotFlight(me,hit,per,done){const sc=G3.sc,b=sc.ball,u=towardRim(me.x,me.z),dist=Math.hypot(me.x-RIM[0],me.z-RIM[2]);
 b.hold=sc.pl.indexOf(me);b.mode='up';me.pose='shoot';tw(560,p=>{me.y=Math.sin(p*Math.PI)*.42});
 later(()=>{const a=b.p.slice(),apex=Math.max(a[1],3.05)+.9+dist*.07,d=520+dist*42;
  if(hit)fly(a,[RIM[0]-u[0]*.02,3.14,RIM[2]-u[1]*.02],apex,d,()=>{sc.net=performance.now();tw(220,p=>b.p=[RIM[0],3.14-.6*p,RIM[2]],()=>fly(b.p.slice(),[RIM[0]-u[0]*.7,.12,RIM[2]-u[1]*.7],2.5,380,()=>done(true)))});
  else{const side=(R()-.5)*.3,e=[RIM[0]-u[0]*.24-u[1]*side,3.12,RIM[2]-u[1]*.24+u[0]*side];
   fly(a,e,apex,d,()=>fly(e,[RIM[0]-u[0]*2.6+(R()-.5)*2.4,.12,RIM[2]-u[1]*2.6+(R()-.5)*1.5],3.9,560,()=>done(false)))}
  later(()=>{if(me.pose==='shoot')me.pose='stand'},500)},170)}

/* 1. Shot (and the 3-Point Contest racks) */
const SPOT3={corner:[6.5,1.25],three:[5.3,6.95],top:[0,9.0],mid:[3.4,5.1],ft:[0,5.8],hook:[1.25,3.0]};
const RACKS=[[-6.5,1.25],[-5.3,6.95],[0,9.0],[5.3,6.95],[6.5,1.25]];
function mgShot3(){const s=MG.spec,q=s.q,tpc=s.k==='tpc',n=tpc?15:(s.shots||1),w=tpc?.07+.17*q:.07+.2*q,spd=(tpc?1:.85)+(1-q)*.75;
 let i=0,hits=0,pts=0,c=.5,t0=0,x=0,lk=true,me,def=null;
 const spots=n>1&&!tpc?['corner','three','mid','three','corner']:[s.spot||'three'];
 const kick=()=>tpc?`${t('rackN',{a:Math.floor(i/3)+1})} · ${i%3===2?`<b class="mny">${t('moneyL')}</b>`:`${i%3+1}/3`} · <b id="tps">${pts}</b> ${t('ptsL')}`:n>1?t('shotN',{a:i+1,b:n}):esc(s.title);
 g3frame(`<span id="k3">${kick()}</span>`,meterH(.5,w),`<button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap()">${t(s.lab||'mgShoot')}</button>`);
 sc3({});const sc=G3.sc;
 const loop=()=>{const e=(performance.now()-t0)/1000*spd,ph=e%2;x=ph<1?ph:2-ph;const el=document.getElementById('mk');if(el)el.style.left=(x*100)+'%';MG.raf=requestAnimationFrame(loop)};
 const place=(first)=>{let pos;if(tpc)pos=RACKS[Math.floor(i/3)];else{const sp=SPOT3[spots[i%spots.length]];pos=[sp[0]*(R()<.5?-1:1),sp[1]]}
  const u=towardRim(pos[0],pos[1]);me=ME({x:pos[0],z:pos[1],pose:'stand'});sc.pl=[me];sc.ball={p:[pos[0],1,pos[1]],show:true,hold:0,mode:'hip',spin:0,money:tpc&&i%3===2};
  if(s.def&&!tpc){def=OPP({x:pos[0]+u[0]*1.05,z:pos[1]+u[1]*1.05,pose:'guard'});sc.pl.push(def)}
  if(tpc){const left=2-i%3;sc.rack=Array.from({length:left},(_,j)=>({p:[pos[0]-u[1]*.75+u[0]*-.1*j,.95,pos[1]+u[0]*.75+u[1]*-.1*j+j*.25],money:j===left-1}))}
  const cm=camBehind(pos[0],pos[1]);if(first)sc.cam=cm;else camTo(cm,320)};
 const setup=first=>{c=.15+R()*.7;lk=false;place(first);meterSet(c,w);const k=document.getElementById('k3');if(k)k.innerHTML=kick();t0=performance.now();cancelAnimationFrame(MG.raf);loop()};
 MG.tap=()=>{if(lk)return;lk=true;cancelAnimationFrame(MG.raf);const d=Math.abs(x-c),hit=d<=w/2,per=d<=w/6;if(hit){hits++;pts+=sc.ball.money?2:1}
  if(def){def.pose='jump';tw(500,p=>def.y=Math.sin(p*Math.PI)*.35)}
  shotFlight(me,hit,per,ok=>{fb(ok?(per?'mgSwish':'mgMake'):'mgClank',ok);const e=document.getElementById('tps');if(e)e.textContent=pts;next()})};
 const next=()=>{i++;later(()=>{if(i<n)setup(false);else mgEnd(tpc?{ok:pts>=11,score:pts/20,pts}:{ok:n===1?hits===1:hits/n>=.6,score:hits/n})},tpc?260:520)};
 setup(true)}

/* 2. Drive: beat your defender (or the cones), then finish at the rim */
function mgDrive3(){const s=MG.spec,n=4,win=Math.round(750+900*s.q),cones=!!s.cones;let i=0,ok=0,want=0,lk=true,to=0;
 g3frame(esc(s.title),`<div class="arw" id="arw" data-w="0">·</div><div class="tbar"><i id="tb"></i></div>`,`<div class="pad">${ARW.map((a,j)=>`<button class="btn padb" id="pd${j}" onpointerdown="MG.tap&&MG.tap(${j})">${a}</button>`).join('')}</div>`);
 const sc=sc3({}),me=ME({x:0,z:8.8,pose:'dribble'});sc.pl=[me];sc.ball={p:[0,1,8.8],show:true,hold:0,mode:'dribble',spin:0};
 let def=null;if(cones)sc.cones=[7.4,6.1,4.8,3.5].map((z,j)=>({x:j%2?-.85:.85,z}));else{def=OPP({x:0,z:7.6,pose:'guard'});sc.pl.push(def)}
 const cam=()=>({p:[me.x*.5+1.1,2.5,me.z+4.6],t:[me.x*.3,1.4,me.z-5]});sc.cam=cam();
 const step=()=>{want=ri(0,3);lk=false;const a=document.getElementById('arw');a.textContent=ARW[want];a.dataset.w=want;resetBar(win);to=later(()=>res(false),win);
  if(def&&def.pose!=='guard'){def.pose='guard';movePl(def,{x:me.x,z:me.z-1.15},220)}};
 const res=hit=>{if(lk)return;lk=true;clearTimeout(to);i++;
  if(hit){ok++;const nx=i%2?-.85:.85,nz=me.z-1.3;movePl(me,{x:nx,z:nz},260);camTo({p:[nx*.5+1.1,2.5,nz+4.6],t:[nx*.3,1.4,nz-5]},260);
   if(def){def.pose='stand';movePl(def,{x:nx+(nx>0?-.9:.9),z:nz+.55},260)}if(cones&&sc.cones[i-1])sc.cones[i-1].dim=1;fb('mgBeat',true)}
  else{if(def){def.pose='guard';movePl(def,{x:me.x,z:me.z-.75},180)}fb('mgStuck',false)}
  later(()=>{if(i<n)step();else finish()},430)};
 const finish=()=>{MG.nd=1;const good=ok>=3;document.getElementById('arw').textContent='';
  if(!good){fb('mgStuck',false);later(()=>mgEnd({ok:false,score:ok/n}),700);return}
  sc.ball.mode='hip';movePl(me,{x:.15,z:2.35},480,()=>{me.pose='dunk';sc.ball.mode='dunk';
   tw(300,p=>{me.y=p*.95;me.z=2.35-p*.45},()=>{fly(sc.ball.p.slice(),[RIM[0],3.15,RIM[2]],3.3,160,()=>{tw(200,p=>sc.ball.p=[RIM[0],3.15-.6*p,RIM[2]],()=>{fly(sc.ball.p.slice(),[.3,.12,2.2],2.5,300);fb('mgFinish',true);
    tw(380,p=>me.y=.95*(1-p),()=>{me.pose='stand';later(()=>mgEnd({ok:true,score:ok/n}),420)})})})})});camTo({p:[1.6,2.3,6.6],t:[0,2.2,1.8]},480)};
 MG.tap=j=>res(j===want);later(step,350)}

/* 3. Read the defense: pick the right play */
function mgRead3(){const s=MG.spec,set=READS[s.set||'pnr'],n=3,win=Math.round(2300+1700*s.q);let i=0,ok=0,cur=null,lk=true,to=0,prev=-1;const mate=randLook(),big=randLook(),help=randLook();
 g3frame(esc(s.title),`<p class="rsit" id="rsit"></p><div class="tbar"><i id="tb"></i></div>`,`<div class="ropts" id="ropts"></div>`);
 const sc=sc3({});
 const scene=k=>{const me=ME({}),o=MG.oL,oc=MG.oc,mk=(L,x,z,pose,y=0)=>OPP({look:L,x,z,pose,y,num:ri(0,55)});sc.rings=[];
  if(k.startsWith('pnr')){me.x=-.7;me.z=8.4;me.pose='dribble';sc.pl=[me,P3({look:mate,cols:MG.mc,num:ri(0,55),name:'',x:.15,z:7.5}),mk(o,-.7,7.4,'guard')];
   sc.pl.push(k==='pnr_hedge'?mk(big,.15,7.9,'guard'):k==='pnr_drop'?mk(big,0,4.3,'guard'):mk(big,-.5,7.3,'guard'));if(k==='pnr_switch')sc.pl[2].x=.6;
   sc.ball={p:[0,1,8],show:true,hold:0,mode:'dribble',spin:0};sc.cam={p:[1.3,3.1,13.8],t:[-.2,1.3,4.8]}}
  else if(k.startsWith('co')){me.x=-5.2;me.z=6.9;me.pose='catch';sc.pl=[me,P3({look:mate,cols:MG.mc,num:ri(0,55),name:'',x:6.2,z:1.5})];
   if(k==='co_fly')sc.pl.push(mk(o,-4.75,6.2,'jump',.35));else if(k==='co_sag')sc.pl.push(mk(o,-3.7,4.7,'stand'));else sc.pl.push(mk(o,-4.85,6.25,'guard'),mk(help,-2.5,4.4,'guard'));
   sc.ball={p:[-5,1.3,6.9],show:true,hold:0,mode:'up',spin:0};sc.cam={p:[-2.6,2.9,12.8],t:[-3.2,1.3,4.2]}}
  else{me.x=-1.9;me.z=2.75;me.view='front';me.pose='catch';const dx=k==='ps_left'?-2.55:k==='ps_right'?-1.25:-1.9;
   sc.pl=[me,mk(o,dx,2.05,k==='ps_bite'?'jump':'guard',k==='ps_bite'?.5:0)];sc.ball={p:[-1.9,1.2,3],show:true,hold:0,mode:'chest',spin:0};sc.cam={p:[-.6,2.5,8.6],t:[-1.8,1.3,2.4]}}};
 const step=()=>{let j;do{j=ri(0,set.length-1)}while(j===prev&&set.length>1);prev=j;cur=set[j];lk=false;scene(cur[0]);
  document.getElementById('rsit').textContent=t(cur[0]);
  document.getElementById('ropts').innerHTML=shuffle(set.map(x=>x[1])).map(o=>`<button class="btn ropt" ${o===cur[1]?'data-c="1"':''} onpointerdown="MG.tap&&MG.tap('${o}')">${esc(t(o))}</button>`).join('');
  resetBar(win);to=later(()=>res(false),win)};
 const res=hit=>{if(lk)return;lk=true;clearTimeout(to);if(hit)ok++;fb(hit?'mgRight':'mgWrong',hit);i++;
  const me=sc.pl[0];if(hit&&cur[0].startsWith('co')&&cur[1]!=='o_swing')shotFlight(me,true,false,()=>{});else if(hit&&cur[1]==='o_pass'){fly(sc.ball.p.slice(),[.15,1.4,7.4],1.6,300)}
  later(()=>i<n?step():mgEnd({ok:ok>=2,score:ok/n}),hit?1100:650)};
 MG.tap=o=>res(o===cur[1]);scene(set[0][0]);later(step,250)}

/* 4. Pass: find the teammate whose defender leaves */
const TM3=[[-6.3,1.4],[-5.1,6.7],[5.1,6.7],[1.9,4.4]];
function mgPass3(){const s=MG.spec,n=3,win=Math.round(700+800*s.q),lb=t('passL'),nums=shuffle([...Array(60).keys()]).slice(0,4);let i=0,ok=0,open=-1,lk=true,to=0,rnd=0;
 g3frame(esc(s.title),'',`<div class="tbar"><i id="tb"></i></div>`);
 const sc=sc3({cam:{p:[0,5.6,14.2],t:[0,0,4.3]}}),me=ME({x:0,z:9.2,pose:'dribble'}),mates=TM3.map((p,j)=>P3({look:randLook(),cols:MG.mc,num:nums[j],name:'',view:'front',x:p[0],z:p[1]})),
  defs=TM3.map(p=>OPP({look:randLook(),num:ri(0,55),view:'back',pose:'guard',x:p[0],z:p[1]}));
 sc.pl=[me].concat(mates,defs);sc.ball={p:[0,1,9],show:true,hold:0,mode:'dribble',spin:0};camSet(sc.cam.p,sc.cam.t);
 const ov=document.getElementById('ov3');ov.innerHTML=TM3.map((p,j)=>{const a=scr([p[0],2.25,p[1]])||[0,0];return`<button class="tm tm3" id="tm${j}" style="left:${a[0]/G3.W*100}%;top:${a[1]/G3.H*100}%" onpointerdown="MG.tap&&MG.tap(${j})"><b>${nums[j]}</b><small>${esc(lb[j])}</small></button>`}).join('');
 const home=j=>{const u=towardRim(TM3[j][0],TM3[j][1]);return{x:TM3[j][0]+u[0]*.95,z:TM3[j][1]+u[1]*.95}};
 const step=()=>{open=-1;lk=false;const my=++rnd;sc.rings=[];document.querySelectorAll('.tm3').forEach(e=>e.classList.remove('open'));
  defs.forEach((d,j)=>{Object.assign(d,home(j));d.pose='guard'});sc.ball.hold=0;sc.ball.mode='dribble';
  later(()=>{if(my!==rnd||lk)return;open=ri(0,3);const d=defs[open];d.pose='stand';movePl(d,{x:TM3[open][0]*.35+(R()-.5)*.8,z:7.9},340,()=>{const g=document.getElementById('tm'+open);if(g)g.classList.add('open');sc.rings=[{x:TM3[open][0],z:TM3[open][1]}]});
   resetBar(win);to=later(()=>res(-1),win)},700+R()*1100)};
 const res=j=>{if(lk)return;lk=true;clearTimeout(to);const hit=j>=0&&j===open&&open>=0;if(hit)ok++;
  if(j>=0){const tg=hit||open<0?TM3[j]:[home(j).x,home(j).z],a=sc.ball.p.slice();sc.ball.mode='chest';fly(a,[tg[0],1.35,tg[1]],Math.max(a[1],1.4)+.5,380)}
  fb(hit?'mgDime':j<0?'mgLate':'mgPick',hit);i++;later(()=>i<n?step():mgEnd({ok:ok>=2,score:ok/n}),760)};
 MG.tap=j=>res(j);step()}

/* 5. Timing: rebound or block, tap when the ball crosses the green zone */
function mgTiming3(){const s=MG.spec,reb=s.kind==='reb',q=s.q,T0=reb?1600:1300;let t0=0,lk=false,p=0;
 g3frame(esc(s.title),'',`<button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap()">${t(reb?'mgGrab':'mgJump')}</button>`);
 const sc=sc3({}),me=ME(reb?{x:1.1,z:3.5,pose:'guard'}:{x:.25,z:2.55,view:'front',pose:'guard'}),sh=OPP(reb?{x:-4.8,z:6.1,view:'back',pose:'shoot'}:{x:.05,z:4.2,view:'back',pose:'shoot'});
 sc.pl=[me,sh];sc.ball={p:[0,2.5,6],show:true,hold:null,spin:0};sc.cam=reb?{p:[2.3,2.9,11.4],t:[-.2,2.1,2.8]}:{p:[-2.6,2.4,10.2],t:[.1,2.3,2.6]};
 const A=reb?[-4.75,2.55,6.0]:[.05,2.75,3.95],E=[RIM[0]+(reb?-.18:0),3.12,RIM[2]+(reb?.2:.05)],D=[1.1,1.1,3.6];
 const pos=pp=>{if(reb){if(pp<.5){const k=pp/.5,yC=2*4.4-(A[1]+E[1])/2;return[A[0]+(E[0]-A[0])*k,qb(A[1],yC,E[1],k),A[2]+(E[2]-A[2])*k]}
   const k=(pp-.5)/.5,yC=2*4.1-(E[1]+D[1])/2;return[E[0]+(D[0]-E[0])*k,qb(E[1],yC,D[1],k),E[2]+(D[2]-E[2])*k]}
  const yC=2*4.0-(A[1]+E[1])/2;return[A[0]+(E[0]-A[0])*pp,qb(A[1],yC,E[1],pp),A[2]+(E[2]-A[2])*pp]};
 const lo=reb?.62:.2,hi=lo+(reb?.1+.17*q:.1+.18*q);
 {const a=pos(lo),b=pos(hi),c_=pos((lo+hi)/2),hw=.28;sc.bands=[{c:c_,pts:[[a[0],a[1]-hw,a[2]],[b[0],b[1]-hw,b[2]],[b[0],b[1]+hw,b[2]],[a[0],a[1]+hw,a[2]]]}]}
 sc.ball.p=pos(0);if(!reb)tw(400,pp=>sh.y=Math.sin(Math.min(1,pp)*Math.PI/2)*.5);
 const loop=()=>{p=Math.min(1,(performance.now()-t0)/T0);sc.ball.p=pos(p);sc.ball.spin+=.2;if(p<1)MG.raf=requestAnimationFrame(loop);else if(!lk)done(false,'mgLate')};
 const done=(hit,k)=>{lk=true;cancelAnimationFrame(MG.raf);fb(k,hit);me.pose='jump';tw(480,pp=>me.y=Math.sin(pp*Math.PI)*.55);
  if(hit){if(reb){sc.ball.hold=0;sc.ball.mode='up'}else{const a=sc.ball.p.slice();fly(a,[a[0]-2.8,.12,a[2]+1.8],a[1]+.3,420)}}
  else if(p<1){const a=sc.ball.p.slice(),rest=[];tw(Math.max(200,(1-p)*T0),pp=>{sc.ball.p=pos(p+(1-p)*pp)})}
  if(!reb)tw(500,pp=>sh.y=.5*(1-pp));
  later(()=>mgEnd({ok:hit,score:hit?1:0}),900)};
 MG.tap=()=>{if(lk||!t0)return;const hit=p>=lo&&p<=hi;done(hit,hit?(reb?'mgGrab2':'mgRej'):(p<lo?'mgEarly':'mgLate'))};
 later(()=>{t0=performance.now();loop()},500)}

/* 6. Mash: sprint the floor or max vertical */
function mgMash3(){const s=MG.spec,jump=s.mode==='jump',dur=3000,target=Math.round(20-8*s.q);let c=0,on=true;
 g3frame(esc(s.title),`<div class="mash"><b id="mc">0</b><small>/ ${target}</small></div><div class="tbar"><i id="tb"></i></div>`,`<button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap()">${t('mgTap')}</button>`);
 const sc=sc3({}),me=ME(jump?{x:0,z:2.7,view:'front',pose:'stand'}:{x:-.5,z:13.6,pose:'run'});sc.pl=[me];sc.ball.show=false;
 const base=me.h*1.3;
 if(jump){sc.pole={x:.85,z:2.7,y0:base,top:base+1.05,tgt:base+.9*.95,cur:base};sc.cam={p:[1.4,2.1,8],t:[.2,2.3,2.4]}}
 else{sc.fin=2.4;sc.cam={p:[.6,2.3,18],t:[-.3,1.2,8]}}
 resetBar(dur);
 MG.tap=()=>{if(!on)return;c++;const e=document.getElementById('mc');if(e)e.textContent=c;const f=clamp(c/target,0,1.15);
  if(jump){me.pose='jump';me.y=f*.85;sc.pole.cur=base+f*.82}
  else{me.pose=c%2?'run':'dribble';const z=13.6-f*11.2;movePl(me,{z},120);camTo({p:[.6,2.3,z+4.4],t:[-.3,1.2,z-5.6]},120)}};
 later(()=>{on=false;if(jump)tw(300,pp=>me.y*=.8,()=>{me.y=0;me.pose='stand'});fb(c>=target?'mgOk':'mgFail',c>=target);later(()=>mgEnd({ok:c>=target,score:clamp(c/(target*1.15),0,1)}),550)},dur)}

/* 7. Slam Dunk Contest attempt: run-up and take-off timing, then the moves in the air */
function mgDunk3(){const s=MG.spec,q=s.q,d=s.diff||1,ftl=d===5,toff=ftl?5.8:3.1,w=clamp(.17+.12*q-.016*d,.08,.3),c=.86,Tr=1500,win=Math.round(1100+600*q-60*d);
 let lk=false,x=0,t0=0,i=0,okm=0,want=0,to=0,tq=0,sp=0,phase='run';
 g3frame(`<span id="k3">${esc(s.title)} · ${'★'.repeat(d)}</span>`,meterH(c,w)+`<div class="arw" id="arw" data-w="-1">&nbsp;</div><div class="tbar"><i id="tb"></i></div>`,
  `<button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap()">${t('mgTakeoff')}</button><div class="pad" id="dpad" style="display:none">${ARW.map((a,j)=>`<button class="btn padb" id="pd${j}" onpointerdown="MG.pad&&MG.pad(${j})">${a}</button>`).join('')}</div>`);
 const sc=sc3({}),me=ME({x:0,z:11.5,pose:'dribble'});sc.pl=[me];sc.ball={p:[0,1,11],show:true,hold:0,mode:'dribble',spin:0};
 const rc=()=>({p:[3.4,2.5,me.z+4.8],t:[0,1.9,me.z-6]});sc.cam=rc();fb('mgRun2',true);
 const z0=11.5,zAt=p=>z0-(z0-toff)*p/c;
 const loop=()=>{x=Math.min(1.12,(performance.now()-t0)/Tr);const el=document.getElementById('mk');if(el)el.style.left=(Math.min(1,x)*100)+'%';me.z=zAt(x);me.pose=Math.floor(x*10)%2?'run':'dribble';sc.cam=rc();
  if(x>=1.12){if(!lk)takeoff(false,'mgLate');return}MG.raf=requestAnimationFrame(loop)};
 const takeoff=(good,k)=>{lk=true;cancelAnimationFrame(MG.raf);const mt=document.querySelector('#mg .meter');if(mt)mt.style.visibility='hidden';document.getElementById('mgTap').style.display='none';sc.ball.mode='hip';
  camTo({p:[4.4,2.5,me.z+1.5],t:[0,2.3,2.4]},400);
  if(!good){fb(k,false);me.pose='jump';const z1=me.z;tw(520,p=>{me.y=Math.sin(p*Math.PI)*.45;me.z=z1-p*Math.min(1.2,z1-2.2)});
   later(()=>{me.pose='stand';const a=[0,2.1,me.z-.3],e=[0,3.1,RIM[2]+.25];fly(a,e,3.6,320,()=>fly(e,[1.4,.12,4.2],3.8,500,()=>{fb('mgRimOut',false);later(()=>mgEnd({ok:false,score:tq*.4}),650)}))},260);return}
  fb('mgAir',true);me.pose='jump';sc.ball.mode='up';const z1=me.z,zr=RIM[2]+.55;
  tw(ftl?620:420,p=>{me.y=Math.sin(p*Math.PI/2)*1.05;me.z=z1+(zr-z1)*p*.82},()=>{document.getElementById('dpad').style.display='';camTo({p:[3.4,2.6,6.2],t:[0,2.6,2.2]},300);air()})};
 const air=()=>{if(i>=d){slam(true);return}want=ri(0,3);const a=document.getElementById('arw');a.textContent=ARW[want];a.dataset.w=want;resetBar(win);sp=performance.now();to=later(()=>slam(false),win)};
 MG.pad=j=>{if(!to)return;clearTimeout(to);to=0;
  if(j!==want){slam(false);return}okm+=1-(performance.now()-sp)/win*.6;i++;me.view=me.view==='back'?'front':'back';me.pose=i%2?'dunk':'jump';sc.ball.mode=i%2?'dunk':'up';fb('mgRight',true);later(air,140)};
 const slam=good=>{to=0;MG.pad=null;const a=document.getElementById('arw');if(a){a.textContent='';a.dataset.w=-1}document.getElementById('dpad').style.display='none';
  me.view='back';me.pose='dunk';sc.ball.mode='dunk';const z1=me.z;
  tw(220,p=>{me.z=z1+(RIM[2]+.35-z1)*p},()=>{
   if(good){fly(sc.ball.p.slice(),[RIM[0],3.16,RIM[2]],3.35,140,()=>{tw(200,p=>sc.ball.p=[RIM[0],3.16-.62*p,RIM[2]],()=>fly(sc.ball.p.slice(),[.2,.12,2.4],2.5,320));fb('mgSlam',true);
     tw(520,p=>me.y=1.05*(1-p*p),()=>{me.pose='stand';later(()=>mgEnd({ok:true,score:clamp(.5*tq+.5*okm/d,0,1)}),450)})})}
   else{const e=[0,3.12,RIM[2]+.24];fly(sc.ball.p.slice(),e,3.4,150,()=>fly(e,[-1.2,.12,4.6],4.0,520));fb('mgRimOut',false);
    tw(520,p=>me.y=1.05*(1-p*p),()=>{me.pose='stand';later(()=>mgEnd({ok:false,score:.3*tq}),550)})}})};
 MG.tap=()=>{if(lk||!t0)return;const dd=Math.abs(x-c),good=dd<=w/2;tq=good?1-dd/(w/2)*.7:0;phase='air';takeoff(good,x<c?'mgEarly':'mgLate')};
 later(()=>{t0=performance.now();loop()},600)}
