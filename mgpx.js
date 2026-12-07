/* Hoop Builder — pixel-arena look for the full-screen minigames (low-res render, crisp upscale, scanlines),
   chunkier players, and three more key moments: free throws, crash the glass, fast break. */

Object.assign(I18N.en,{pxL:'LEFT',pxR:'RIGHT',pxKeep:'KEEP',mgHold:'HOLD',pxHold:'HOLD…',pxLetGo:'LET GO IN THE GREEN',pxWatch:'WATCH THE RIM',pxReadRim:'READ THE RIM',pxNotThere:"TAP WHERE HE ISN'T",pxPush:'PUSH IT',pxFt:v=>`FREE THROW ${v.a}/2`,
 mgFtI:'Press and hold, then let go while the bar is in the green. You need both: the second one shakes.',
 mgGlassI:'Watch which side the miss comes off. Tap that side just as the ball passes through the gold ring.',
 mgFastI:'Three on one. If the last defender steps up to you, pass to the open wing. If he drifts to a wing, keep it and finish.',
 km_ft:'Free throws',km_ftD:'Two shots, game on the line.',km_ftb:'Free throws',km_ftbD:'Two shots, game on the line.',
 km_glass:'Crash the glass',km_glassD:'Read the miss and go get it.',km_fast:'Fast break',km_fastD:'Three on one: make the last man choose.',
 mgReadyB:'READY',km_putback:'Putback',mgSimKM:'TURN OFF KEY MOMENTS',mgSimNow:'SIMULATE THIS ONE'});
Object.assign(I18N.it,{pxL:'SINISTRA',pxR:'DESTRA',pxKeep:'TIENI',mgHold:'TIENI',pxHold:'TIENI PREMUTO…',pxLetGo:'RILASCIA NEL VERDE',pxWatch:'GUARDA IL FERRO',pxReadRim:'LEGGI IL FERRO',pxNotThere:'TOCCA DOVE NON C\'È',pxPush:'SPINGI',pxFt:v=>`TIRO LIBERO ${v.a}/2`,
 mgFtI:'Tieni premuto e lascia quando la barra è nel verde. Servono tutti e due: il secondo trema.',
 mgGlassI:'Guarda da che parte esce l\'errore. Tocca quel lato quando il pallone passa nell\'anello dorato.',
 mgFastI:'Tre contro uno. Se l\'ultimo difensore esce su di te, passa all\'ala libera. Se scivola su un\'ala, tienila e chiudi.',
 km_ft:'Tiri liberi',km_ftD:'Due tiri, partita in bilico.',km_ftb:'Tiri liberi',km_ftbD:'Due tiri, partita in bilico.',
 km_glass:'A rimbalzo',km_glassD:'Leggi l\'errore e vai a prenderlo.',km_fast:'Contropiede',km_fastD:'Tre contro uno: costringi l\'ultimo a scegliere.',
 mgReadyB:'PRONTO',mgSimKM:'DISATTIVA I MOMENTI DECISIVI',mgSimNow:'SIMULA QUESTO'});

/* ---------- low-res pipeline ---------- */
const PXW=200,PX={low:null,scan:null};
g3init=function(){const cv=document.getElementById('cv3');if(!cv)return;const w=Math.round(cv.parentNode.clientWidth||360),h=Math.round(w*.9),lw=PXW,lh=Math.round(PXW*h/w);
 /* draw straight into a low-res visible canvas and let the browser upscale it (pixelated): no full-resolution copy every frame */
 cv.width=lw;cv.height=lh;cv.style.width=w+'px';cv.style.height=h+'px';const lc=cv.getContext('2d',{alpha:false});lc.imageSmoothingEnabled=true;lc.imageSmoothingQuality='high';PX.low=cv;
 let sl=cv.parentNode.querySelector('.pxscan');if(!sl){sl=document.createElement('i');sl.className='pxscan';cv.insertAdjacentElement('afterend',sl)}
 const ph=h/lh;sl.style.backgroundSize=`100% ${ph}px`;sl.style.height=h+'px';
 Object.assign(G3,{cv,ctx:lc,W:lw,H:lh,F:lw*.74,d:1});FX.parts=[];FX.prevBall=null;FX.netT=-9;FX.rimT=-9;FX.shake={t:-9,a:0};FX.t0=0;FX.bgKey='';FX.bg=null;FX.ledKey='';FX.ovKey='';if(!G3.raf)g3loop()};
function pxBlit(){}
function pxMark(){const m=G3.sc&&G3.sc.mark;if(!m)return;const s=scr(m.p);if(!s)return;const c=G3.ctx,r=Math.max(3,(m.r||.32)*G3.F/s[2]),k=.6+.4*Math.sin(performance.now()/90);
 c.save();c.lineWidth=1.6;c.strokeStyle=m.hot?'#7af0a8':`rgba(255,210,90,${.7+.3*k})`;c.beginPath();c.ellipse(s[0],s[1],r,r*.92,0,0,Math.PI*2);c.stroke();c.globalAlpha=.25;c.lineWidth=3.4;c.stroke();c.restore()}
const _drawLED=drawLED;
drawLED=function(now){const W=G3.W,H=G3.H,cm=G3.cam,k=[cm.p.map(x=>x.toFixed(2)),cm.f.map(x=>x.toFixed(3)),W,H].join();
 if(!FX.led||FX.led.width!==W||FX.led.height!==H){FX.led=cnv(W,H)[0];FX.ledKey=''}
 if(FX.ledKey!==k){const lc=FX.led.getContext('2d'),main=G3.ctx;lc.setTransform(1,0,0,1,0,0);lc.clearRect(0,0,W,H);G3.ctx=lc;try{_drawLED(now)}finally{G3.ctx=main}FX.ledKey=k}
 G3.ctx.drawImage(FX.led,0,0)};
g3render=function(){try{g3render2();pxMark()}catch(e){console.error(e)}pxBlit()};
bgLayer=function(now){const W=G3.W,H=G3.H,cm=G3.cam,hyp=now-FX.hype<2.6,k=[cm.p.map(x=>x.toFixed(3)),cm.f.map(x=>x.toFixed(4)),W,H,hyp?now:0,(G3.sc&&G3.sc.tc)||''].join();
 if(!FX.bg||FX.bg.width!==W||FX.bg.height!==H){FX.bg=cnv(W,H)[0];FX.bgKey=''}
 /* while the camera is moving: rebuild at most ~22 times a second and with a coarser floor mesh; full detail once it settles */
 const nowMs=performance.now(),chg=FX.bgKey!==k,moving=chg&&FX.bgKey&&nowMs-(FX.bgT||0)<300;
 if(chg&&FX.bgKey&&nowMs-(FX.bgT||0)<45){G3.ctx.drawImage(FX.bg,0,0);return}
 if(chg||(FX.bgLod&&nowMs-FX.bgT>140)){const lod=chg&&moving?1:0;FX.bgT=nowMs;FX.bgLod=lod;const bc=FX.bg.getContext('2d'),main=G3.ctx;bc.setTransform(1,0,0,1,0,0);bc.imageSmoothingEnabled=true;G3.ctx=bc;FX.lod=lod;try{drawBg(bc,now)}finally{G3.ctx=main;FX.lod=0}FX.bgKey=k}
 G3.ctx.drawImage(FX.bg,0,0)};

/* ---------- arena: flat maple, dark stands, gold ribbon boards, banners, one spotlight ---------- */
const PXFONT='"DIN Condensed","Avenir Next Condensed","Roboto Condensed","Arial Narrow",Impact,sans-serif';
const _bt2=buildTex2;
buildTex2=function(){const T=FX.tex;if(T.px)return;_bt2();T.px=1;
 {const[c,x]=cnv(1024,1024),r=rndS(23),cx0=FU(-7.6),cx1=FU(7.6),cz0=FV(-.1),cz1=FV(14.4),rh=8;
  for(let y=0;y<1024;y+=rh){let px=-r()*180;while(px<1024){const L=70+r()*170,a=px,b=px+L,mid=(a+b)/2,inC=y>=cz0&&y<cz1;
    const seg=(u0,u1,light)=>{if(u1<=u0)return;x.fillStyle=light?`hsl(${26+r()*5},${50+r()*7}%,${57+r()*8}%)`:`hsl(${21+r()*4},${34+r()*6}%,${22+r()*5}%)`;x.fillRect(u0,y,u1-u0,rh-1)};
    if(inC){seg(Math.max(a,0),Math.min(b,cx0),false);seg(Math.max(a,cx0),Math.min(b,cx1),true);seg(Math.max(a,cx1),Math.min(b,1024),false)}else seg(Math.max(a,0),Math.min(b,1024),false);
    x.fillStyle='rgba(60,28,6,.38)';x.fillRect(b-1,y,1.4,rh-1);px=b}
   x.fillStyle='rgba(50,24,6,.34)';x.fillRect(0,y+rh-1,1024,1)}
  const g=x.createRadialGradient(512,FV(4),40,512,FV(6),700);g.addColorStop(0,'rgba(255,236,205,.08)');g.addColorStop(1,'rgba(0,0,0,.22)');x.fillStyle=g;x.fillRect(0,0,1024,1024);T.floor=c}
 {const c=T.crowd,x=c.getContext('2d');x.fillStyle='rgba(8,12,26,.58)';x.fillRect(0,0,c.width,c.height)}
 {const[c,x]=cnv(2048,64);x.fillStyle='#07090f';x.fillRect(0,0,2048,64);x.font=`700 46px ${PXFONT}`;x.textBaseline='middle';
  {const tw0=x.measureText('HOOP BUILDER').width,sx=Math.min(1,290/tw0);for(let i=0;i<6;i++){x.save();x.translate(i*341.33+20,36);x.scale(sx,1);x.fillStyle='#d9b54b';x.fillText('HOOP BUILDER',0,0);x.restore();x.fillStyle='#8a6d22';x.fillRect(i*341.33+322,31,9,9)}}
  x.fillStyle='rgba(0,0,0,.3)';for(let y=0;y<64;y+=4)x.fillRect(0,y,2048,1);T.led=c}};
const _dbg2=drawBg;
drawBg=function(c,now){_dbg2(c,now);const tc=(G3.sc&&G3.sc.tc)||'#2f5d50',wv=v=>[.95+7.55*v,-3.7-5.9*v];
 /* mezzanine ribbon with gold strips */
 {const[y0,z0]=wv(.47),[y1,z1]=wv(.505);fillP([[-14,y0,z0],[14,y0,z0],[14,y1,z1],[-14,y1,z1]],'#0a0d16');
  for(const xm of[-10,-5,0,5,10])fillP([[xm-1.1,y0+.07,z0-.11],[xm+1.1,y0+.07,z0-.11],[xm+1.1,y1-.07,z1-.11],[xm-1.1,y1-.07,z1-.11]],'#caa441')}
 /* championship banners */
 for(let i=0;i<3;i++){const x0=-9.4+i*1.25,y0=9.2,z=-8.2,w=.95,hh=1.6;fillP([[x0,y0,z],[x0+w,y0,z],[x0+w,y0-hh,z],[x0+w/2,y0-hh-.3,z],[x0,y0-hh,z]],shade(tc,-.35));
  fillP([[x0+.12,y0-.35,z+.01],[x0+w-.12,y0-.35,z+.01],[x0+w-.12,y0-.5,z+.01],[x0+.12,y0-.5,z+.01]],'#d9b54b');
  fillP([[x0+.3,y0-.75,z+.01],[x0+w-.3,y0-.75,z+.01],[x0+w-.3,y0-1.05,z+.01],[x0+.3,y0-1.05,z+.01]],'#e9cf72');
  fillP([[x0+.12,y0-1.3,z+.01],[x0+w-.12,y0-1.3,z+.01],[x0+w-.12,y0-1.42,z+.01],[x0+.12,y0-1.42,z+.01]],'#d9b54b')}
 /* a cone of light over the basket */
 const a=scr([0,13,1.2]),b=scr([-3.2,0,2.4]),d=scr([3.2,0,2.4]);if(a&&b&&d){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(a[0],a[1],a[0],b[1]);g.addColorStop(0,'rgba(200,215,255,.10)');g.addColorStop(1,'rgba(200,215,255,0)');
  c.fillStyle=g;c.beginPath();c.moveTo(a[0]-G3.W*.02,a[1]);c.lineTo(a[0]+G3.W*.02,a[1]);c.lineTo(d[0],d[1]);c.lineTo(b[0],b[1]);c.closePath();c.fill();c.restore()}};

/* ---------- sprites: dark outline so they read at pixel size ---------- */
spr2=function(o,pose,view){const k=[view,pose,JSON.stringify(o.look),o.cols[0],o.cols[1],o.num,o.name||''].join('|'),M=FX.spr;let e=M.get(k);
 if(e){M.delete(k);M.set(k,e);return e.c}e={c:null};M.set(k,e);if(M.size>70)M.delete(M.keys().next().value);
 const im=new Image();im.onload=()=>{const W=Math.round(200*SPK),H=Math.round(280*SPK),[sil,sx]=cnv(W,H),[c,x]=cnv(W,H),k=9;sx.drawImage(im,0,0,W,H);sx.globalCompositeOperation='source-in';sx.fillStyle='#120c0a';sx.fillRect(0,0,W,H);
  for(let a=0;a<8;a++)x.drawImage(sil,Math.round(Math.cos(a*Math.PI/4)*k),Math.round(Math.sin(a*Math.PI/4)*k));x.drawImage(im,0,0,W,H);e.c=c};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(figV2(o.look,o.cols,pose,view,o.num,o.name));return null};

/* ---------- frame: prompt bar on top of the scene, caption pill and result text over it ---------- */
const _g3f=g3frame;
g3frame=function(kick,mid,bottom){_g3f(kick,mid,bottom);const w=document.querySelector('#mg .cv3');if(!w)return;
 w.insertAdjacentHTML('afterbegin',`<div class="pxt" id="pxt"></div>`);w.insertAdjacentHTML('beforeend',`<div class="pxc" id="pxc" hidden></div>`);
 const f=document.getElementById('fb');if(f)w.appendChild(f);const k=document.querySelector('#mg .mgk');if(k)document.getElementById('pxt').appendChild(k)};
function pxTop(s){const e=document.querySelector('#pxt .mgk');if(e)e.innerHTML=s}
function pxCap(s){const e=document.getElementById('pxc');if(!e)return;e.hidden=!s;e.textContent=s||''}
const pxBtns=labs=>`<div class="pxbtns n${labs.length}">${labs.map((l,j)=>`<button class="btn pxb" id="pd${j}" onpointerdown="MG.tap&&MG.tap(${j})">${l}</button>`).join('')}</div>`;
const mate=o=>P3(Object.assign({look:randLook(),cols:MG.mc,num:ri(0,55),view:'back',h:1.98+R()*.1},o));

/* ---------- free throws: hold, let go in the green; the second one shakes ---------- */
function mgFT3(){const s=MG.spec,q=s.q,w=.085+.12*q,T=1150;let i=0,hits=0,lk=true,hold=false,t0=0,f=0,g0=.6,me,used=0;
 g3frame(`<span id="k3">${t('pxFt',{a:1})}</span>`,'',`<button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap(1)" onpointerup="MG.tap&&MG.tap(0)" onpointercancel="MG.tap&&MG.tap(0)" oncontextmenu="return false">${t('mgHold')}</button>`);
 const w3=document.querySelector('#mg .cv3');w3.insertAdjacentHTML('beforeend',`<div class="vmeter" id="vm"><i class="vz" id="vz"></i><i class="vf" id="vf"></i><i class="vt"></i></div>`);
 const sc=sc3({});me=ME({x:0,z:5.8,pose:'stand'});
 const lane=[[-2.75,2.1,1],[-2.75,3.0,0],[-2.75,3.9,1],[2.75,2.1,1],[2.75,3.0,0],[2.75,3.9,1]].map(([x,z,op])=>op?OPP({x,z,view:'back',pose:'guard',look:randLook(),num:ri(0,55)}):mate({x,z,pose:'guard'}));
 const back=[mate({x:-2.3,z:8.4,pose:'stand'}),mate({x:2.3,z:8.4,pose:'stand'})];
 sc.pl=[me,...lane,...back];sc.cam={p:[0,4.3,11.4],t:[0,1.7,2.9]};
 const setMeter=()=>{const z=document.getElementById('vz');if(z){z.style.bottom=(g0*100)+'%';z.style.height=(w*100)+'%'}};
 const show=()=>{const e=document.getElementById('vf');if(e)e.style.height=(clamp(f,0,1)*100)+'%'};
 const setup=()=>{lk=false;hold=false;f=0;used=0;g0=.5+R()*(.4-w);me.pose='stand';me.y=0;sc.ball={p:[0,1,5.8],show:true,hold:0,mode:'hip',spin:0};
  setMeter();show();const k=document.getElementById('k3');if(k)k.textContent=t('pxFt',{a:i+1});pxCap(t('pxLetGo'));fb('',true);const e=document.getElementById('fb');if(e)e.innerHTML='&nbsp;'};
 const loop=()=>{const now=performance.now(),v=(now-t0)/T,sh=i===1?.045*Math.sin(now/43)+.025*Math.sin(now/19):0;f=v+sh*Math.min(1,v*3);show();
  if(v>=1.04){release();return}MG.raf=requestAnimationFrame(loop)};
 const release=()=>{if(!hold)return;hold=false;lk=true;cancelAnimationFrame(MG.raf);pxCap('');const hit=f>=g0&&f<=g0+w,per=Math.abs(f-(g0+w/2))<=w/6;if(hit)hits++;
  sc.ball.mode='up';shotFlight(me,hit,per,ok=>{fb(ok?(per?'mgSwish':'mgMake'):'mgClank',ok);i++;later(()=>{if(i<2)setup();else mgEnd({ok:hits===2,score:hits/2})},700)})};
 MG.tap=down=>{if(lk)return;if(down&&!hold&&!used){used=1;hold=true;t0=performance.now();me.pose='catch';sc.ball.mode='chest';pxTop(t('pxHold'));loop();return}
  if(hold){pxTop(`<span id="k3">${t('pxFt',{a:i+1})}</span>`);release()}};
 setup()}

/* ---------- crash the glass: read the miss, tap that side as it passes the gold ring ---------- */
function mgGlass3(){const s=MG.spec,q=s.q,n=3,hw=70+150*q;let i=0,hits=0,lk=true,side=0,t0=0,phase=0,me,op,done=false;
 g3frame(`<span id="k3">${t('pxWatch')}</span>`,'',pxBtns([t('pxL'),t('pxR')])+'<i id="arw" data-w="-1" hidden></i>');const aw=v=>{const e=document.getElementById('arw');if(e)e.dataset.w=v};
 const sc=sc3({});me=ME({x:-.55,z:3.5,pose:'guard'});op=OPP({x:.6,z:3.25,view:'back',pose:'guard'});sc.pl=[me,op];sc.cam={p:[0,3.1,10.6],t:[0,2.35,1.4]};
 const T1=760,T2=430,T3=460;let S,E,A,F;
 const pos=el=>{if(el<T1){const k=el/T1,yC=2*4.7-(S[1]+E[1])/2;return[S[0]+(E[0]-S[0])*k,qb(S[1],yC,E[1],k),S[2]+(E[2]-S[2])*k]}
  if(el<T1+T2){const k=(el-T1)/T2;return[E[0]+(A[0]-E[0])*k,E[1]+(A[1]-E[1])*(1-(1-k)*(1-k)),E[2]+(A[2]-E[2])*k]}
  const k=Math.min(1,(el-T1-T2)/T3);return[A[0]+(F[0]-A[0])*k,A[1]-(A[1]-F[1])*k*k,A[2]+(F[2]-A[2])*k]};
 const setup=()=>{lk=false;done=false;side=R()<.5?0:1;const sx=side?1:-1;S=[-sx*5.4,2.4,9.5];E=[RIM[0]+sx*.16,3.12,RIM[2]+.12];A=[sx*1.45,3.75,2.95];F=[sx*2.7,.12,4.7];
  me.x=-.55;me.z=3.5;me.y=0;me.pose='guard';op.x=.6;op.z=3.25;op.y=0;op.pose='guard';sc.ball={p:S.slice(),show:true,hold:null,spin:0};sc.mark=null;
  pxTop(`<span id="k3">${t('pxWatch')}</span>`);pxCap(t('pxReadRim'));const e=document.getElementById('fb');if(e)e.innerHTML='&nbsp;';t0=performance.now();loop()};
 const loop=()=>{const el=performance.now()-t0;if(done)return;sc.ball.p=pos(el);sc.ball.spin+=.2;
  if(el>=T1&&!phase){phase=1;FX.rimT=performance.now()/1000;FX.rimA=.03;sc.mark={p:A,r:.34}}
  aw(!lk&&Math.abs(el-T1-T2)<=hw*.5?side:-1);if(el>T1+T2+hw&&!lk){grab(false,'mgLate');return}
  if(el<T1+T2+T3)MG.raf=requestAnimationFrame(loop);else if(!lk)grab(false,'mgLate')};
 const grab=(ok,k)=>{lk=true;aw(-1);done=true;cancelAnimationFrame(MG.raf);sc.mark=null;pxCap('');phase=0;const who=ok?me:op,j=ok?0:1,bp=sc.ball.p.slice();if(ok)hits++;
  who.pose='jump';movePl(who,{x:A[0]*.7,z:A[2]+.35},220);tw(520,p=>who.y=Math.sin(p*Math.PI)*.6);sc.ball.hold=j;sc.ball.mode='up';fb(k,ok);
  i++;later(()=>{who.pose='stand';if(i<n)setup();else mgEnd({ok:hits>=2,score:hits/n})},950)};
 MG.tap=j=>{if(lk)return;const el=performance.now()-t0,tr=T1+T2;
  if(el<T1){grab(false,'mgEarly');return}
  if(j!==side){grab(false,'mgWrong');return}
  if(Math.abs(el-tr)<=hw){if(sc.mark)sc.mark.hot=1;grab(true,'mgGrab2')}else grab(false,el<tr?'mgEarly':'mgLate')};
 later(setup,350)}

/* ---------- fast break: three on one, make the last man choose ---------- */
function mgFast3(){const s=MG.spec,q=s.q,n=3,win=Math.round(1300+1000*q);let i=0,hits=0,lk=true,want=1,to=0,me,wl,wr,lm,ch,cov=0;
 g3frame(`<span id="k3">${t('pxPush')}</span>`,`<div class="tbar"><i id="tb"></i></div>`,pxBtns([t('pxL'),t('pxKeep'),t('pxR')])+'<i id="arw" data-w="-1" hidden></i>');const aw=v=>{const e=document.getElementById('arw');if(e)e.dataset.w=v};
 const sc=sc3({});
 const cam=()=>({p:[me.x*.3,4.4,me.z+6.6],t:[0,1.2,me.z-6.5]});
 const setup=()=>{lk=true;cov=R()<.5?0:1;me=ME({x:0,z:13.2,pose:'dribble'});wl=mate({x:-4.5,z:12.4,pose:'run'});wr=mate({x:4.5,z:12.4,pose:'run'});
  lm=OPP({x:0,z:6.4,pose:'guard'});const cw=cov?wr:wl;ch=OPP({x:cw.x*.82,z:cw.z+1.5,view:'back',pose:'run',look:randLook(),num:ri(0,55)});
  sc.pl=[me,wl,wr,lm,ch];sc.ball={p:[0,1,13.2],show:true,hold:0,mode:'dribble',spin:0};sc.cam=cam();pxTop(`<span id="k3">${t('pxPush')}</span>`);pxCap('');
  const e=document.getElementById('fb');if(e)e.innerHTML='&nbsp;';
  const dz=3.4;[me,wl,wr,ch].forEach(p=>movePl(p,{z:p.z-dz},900));tw(900,()=>sc.cam=cam(),()=>commit())};
 const commit=()=>{const onBall=R()<.5,open=cov?wl:wr;wl.pose=wr.pose='catch';ch.pose='run';me.pose='dribble';
  if(onBall){movePl(lm,{x:0,z:me.z-1.15},300);want=cov?0:2}else{movePl(lm,{x:open.x*.72,z:open.z-1.0},300);want=1}
  movePl(ch,{x:(cov?wr:wl).x*.9,z:(cov?wr:wl).z+.55},300);lm.pose='guard';
  pxTop(`<span id="k3">${t('pxNotThere')}</span>`);lk=false;resetBar(win);later(()=>{if(!lk)aw(want)},350);to=later(()=>res(-1),win)};
 const layup=(p,done)=>{sc.ball.hold=sc.pl.indexOf(p);sc.ball.mode='hip';movePl(p,{x:p.x*.2+.15,z:2.4},420,()=>{p.pose='dunk';sc.ball.mode='up';tw(260,k=>p.y=Math.sin(k*Math.PI/2)*.7);
  later(()=>{fly(sc.ball.p.slice(),[RIM[0],3.15,RIM[2]],3.6,240,()=>{FX.netT=performance.now()/1000;tw(200,k=>sc.ball.p=[RIM[0],3.15-.6*k,RIM[2]],()=>fly(sc.ball.p.slice(),[.3,.12,2.2],2.4,300));tw(300,k=>p.y=.7*(1-k),()=>p.pose='stand');done()})},120)});
  camTo({p:[p.x*.3,3.6,6.8],t:[0,2.0,1.5]},460)};
 const res=j=>{if(lk)return;lk=true;aw(-1);clearTimeout(to);const ok=j===want;i++;if(ok)hits++;
  const after=()=>later(()=>{if(i<n)setup();else mgEnd({ok:hits>=2,score:hits/n})},850);
  if(j===1){if(ok)layup(me,()=>{fb('mgFinish',true);after()});else{fb('mgRej',false);lm.pose='jump';tw(480,k=>lm.y=Math.sin(k*Math.PI)*.5);fly(sc.ball.p.slice(),[me.x+2.2,.12,me.z+.8],2.2,420,after)}}
  else if(j===0||j===2){const tg=j===0?wl:wr;if(ok){me.pose='stand';fly(sc.ball.p.slice(),[tg.x,1.25,tg.z],1.6,320,()=>{tg.pose='dribble';layup(tg,()=>{fb('mgDime',true);after()})})}
   else{const thief=tg===(cov?wr:wl)?ch:lm;fly(sc.ball.p.slice(),[thief.x,1.25,thief.z],1.6,320,()=>{sc.ball.hold=sc.pl.indexOf(thief);sc.ball.mode='hip';fb('mgPick',false);after()})}}
  else{fb('mgLate',false);lm.pose='guard';movePl(lm,{x:me.x,z:me.z-.6},220);after()}};
 MG.tap=j=>res(j);later(setup,300)}

/* ---------- wire the new games in ---------- */
addEventListener('DOMContentLoaded',()=>{if(typeof KMS==='undefined'||KMS.ft)return;Object.assign(KMS,{ft:{k:'ft',tr:[0,9]},ftb:{k:'ft',tr:[0,9]},glass:{k:'glass',tr:[7,6,8]},fast:{k:'fast',tr:[5,3,2]}});
 KMT.E.push('ft','fast');KMT.L.push('ftb','glass')});
Object.assign(MGI,{ft:'mgFtI',glass:'mgGlassI',fast:'mgFastI'});
const PX3={ft:()=>mgFT3(),glass:()=>mgGlass3(),fast:()=>mgFast3()};

const _mgRun=mgRun;
mgRun=function(){const f=MG.spec&&PX3[MG.spec.k];if(f){MG.started=1;f();return}_mgRun()};

/* ---------- intro card: gold title, skill tags, ready / switch off ---------- */
const _mgOpen=mgOpen;
mgOpen=function(spec,cb){_mgOpen(spec,cb);if(!document.getElementById('mgGo'))return;const s=MG.spec,lx=LX(),tr=(s.tr||[]).map(i=>lx.tr&&C&&C.pos?lx.tr[C.pos][i]:'').filter(Boolean),
 g=GR[clamp(Math.round(s.q*11),0,11)],camp=s.kicker&&s.kicker===t('campT'),ins=document.querySelector('#mg .mgi'),insH=ins?ins.innerHTML:'';
 $mg.innerHTML=`<div class="mgp pxi"><div class="pxih"><div class="mgk">${esc(s.kicker||t('kmT'))}</div><div class="pxtags">${tr.length?`<span class="pxtag">${esc(tr.join(' · '))} · ${g}</span>`:''}${camp?`<span class="pxtag hot">${esc(t('pxTough'))}</span>`:''}</div></div>
 <h2 class="pxh">${esc(s.title)}</h2>${s.desc?`<p class="pxd">${esc(s.desc)}</p>`:''}<p class="mgi">${insH}</p>
 <button class="btn pri big pxgo" id="mgGo" onclick="mgRun()">${t('mgReadyB')}</button>${s.contest?'':`<button class="btn pxoff" onclick="pxSkip(1)">${t('mgSimKM')}</button>`}</div>`};
function pxSkip(off){if(off){P.mg='off';store.set(PK,P)}const s=MG.spec,p=clamp(.3+.6*s.q,.12,.92),ok=R()<p;mgClear();MG.res={ok,score:ok?.62+R()*.38:R()*.55};mgClose()}
Object.assign(I18N.en,{pxTough:'CAMP · TOUGHER'});Object.assign(I18N.it,{pxTough:'RITIRO · PIÙ DURO'});
