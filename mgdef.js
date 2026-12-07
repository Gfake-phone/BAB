/* Hoop Builder — defensive key moments (steal, stay in front, contest the shot, take the charge).
   They replace the old word-choice "read the play" moments. Camera sits behind the attacker, so you see your own player facing you. */

Object.assign(I18N.en,{dfWatch:'WATCH THE BALL',dfPoke:'POKE',dfJump:'JUMP',dfPlant:'PLANT',dfStay:'STAY IN FRONT',dfNoBite:"DON'T BITE ON THE FAKE",dfCross:'WAIT FOR THE CROSSOVER',dfRise:'WAIT FOR HIM TO LEAVE THE FLOOR',dfRing:'PLANT IN THE GOLD CIRCLE',
 dfSteal:'Ripped him!',dfFoul:'Foul!',dfBit:'Bit on the fake',dfWall:'Walled off!',dfContest:'Hand in his face!',dfFly:'Flew by on the pump fake',dfCharge:'Charge!',dfSwerve:'He went around you',
 mgStealI:'He dribbles in front of you. Tap POKE only while the ball crosses over through the gold circle. Reach in early and it is a foul.',
 mgSlideI:'He jab-steps to fake you. Only slide when he really goes: a big first step. Tap that side before the bar runs out.',
 mgContestI:'He may pump fake first. Tap JUMP only once he leaves the floor, when the ball reaches the gold circle.',
 mgChargeI:'He comes downhill at you. Tap PLANT when he steps into the gold circle. Too early and he goes around, too late is a foul.',
 km_steal:'Pick his pocket',km_stealD:'Get your hand on the crossover.',km_slide:'Stay in front',km_slideD:'Their best scorer isolates on you.',
 km_contest:'Contest the shot',km_contestD:'Last shot: get a hand up without biting.',km_charge:'Take the charge',km_chargeD:'He is coming downhill: plant your feet.',d_charge:'Charge drill'});
Object.assign(I18N.it,{dfWatch:'GUARDA LA PALLA',dfPoke:'RUBA',dfJump:'SALTA',dfPlant:'PIANTATI',dfStay:'RESTAGLI DAVANTI',dfNoBite:'NON ABBOCCARE ALLE FINTE',dfCross:'ASPETTA IL CROSSOVER',dfRise:'ASPETTA CHE SALGA',dfRing:'PIANTATI NEL CERCHIO ORO',
 dfSteal:'Rubata!',dfFoul:'Fallo!',dfBit:'Hai abboccato alla finta',dfWall:'Muro!',dfContest:'Tiro contestato!',dfFly:'Sei volato sulla finta',dfCharge:'Sfondamento!',dfSwerve:"Ti ha aggirato",
 mgStealI:'Palleggia davanti a te. Tocca RUBA solo mentre la palla passa da una mano all’altra nel cerchio oro. Se allunghi le mani prima è fallo.',
 mgSlideI:'Fa finte di partire per ingannarti. Scivola solo quando parte davvero, con un passo lungo, e tocca quel lato prima che finisca la barra.',
 mgContestI:'Può fare una finta di tiro. Tocca SALTA solo quando si stacca da terra e la palla arriva nel cerchio oro.',
 mgChargeI:'Ti attacca in velocità. Tocca PIANTATI quando entra nel cerchio oro: se lo fai troppo presto ti aggira, troppo tardi è fallo.',
 km_steal:'Rubagli palla',km_stealD:'Metti la mano sul crossover.',km_slide:'Restagli davanti',km_slideD:'Il loro miglior attaccante ti punta in isolamento.',
 km_contest:'Contesta il tiro',km_contestD:'Ultimo tiro: alza la mano senza abboccare.',km_charge:'Prendi lo sfondamento',km_chargeD:'Arriva lanciato: pianta i piedi.',d_charge:'Esercizio sfondamento'});
FB_UP.push('dfSteal','dfWall','dfContest','dfCharge');FB_DN.push('dfFoul','dfBit','dfFly','dfSwerve');
Object.assign(MGI,{steal:'mgStealI',slide:'mgSlideI',contest:'mgContestI',charge:'mgChargeI'});

const dfArw=v=>{const e=document.getElementById('arw');if(e)e.dataset.w=v};
const dfTapBtn=l=>`<button class="btn pri big tap" id="mgTap" onpointerdown="MG.tap&&MG.tap(1)">${l}</button><i id="arw" data-w="-1" hidden></i>`;
const dfClear=()=>{const e=document.getElementById('fb');if(e)e.innerHTML='&nbsp;'};
const dfNext=(i,n,hits,go)=>later(()=>{if(i<n)go();else mgEnd({ok:hits>=2,score:hits/n})},950);
/* ball to the rim: made or off the iron */
function dfShot(make,done){const sc=G3.sc,a=sc.ball.p.slice();sc.ball.hold=null;
 if(make)fly(a,[RIM[0],3.2,RIM[2]],4.4,620,()=>{FX.netT=performance.now()/1000;tw(220,k=>sc.ball.p=[RIM[0],3.15-.7*k,RIM[2]],()=>fly(sc.ball.p.slice(),[.4,.12,2.6],1.6,320,done))});
 else fly(a,[RIM[0]+.22,3.22,RIM[2]+.1],4.0,600,()=>{FX.rimT=performance.now()/1000;FX.rimA=.05;fly(sc.ball.p.slice(),[1.9,.12,4.4],3.9,520,done)})}

/* ---------- steal: poke the ball only on the crossover ---------- */
function mgSteal3(){const s=MG.spec,q=s.q,n=3,Tc=440,hw=Math.min(Tc*.8,110+190*q);let i=0,hits=0,lk=true,t0=0,cAt=0,side=1,done=false,me,op;
 g3frame(`<span id="k3">${t('dfWatch')}</span>`,'',dfTapBtn(t('dfPoke')));
 const sc=sc3({});
 const setup=()=>{done=false;side=R()<.5?-1:1;op=OPP({x:-.3,z:6.7,view:'back',pose:'dribble'});me=ME({x:.25,z:5.0,view:'front',pose:'guard'});sc.pl=[me,op];sc.mark=null;
  sc.ball={p:[0,1,6],show:true,hold:null,spin:0};sc.cam={p:[1.9,3.5,10.6],t:[-.1,1.0,5.6]};pxTop(`<span id="k3">${t('dfWatch')}</span>`);pxCap(t('dfCross'));dfClear();
  t0=performance.now();cAt=900+R()*1500*(1.1-q*.3);lk=false;loop()};
 const ballAt=el=>{const ph=el/1000*6.5;if(el<cAt)return[op.x+side*.4,.13+Math.abs(Math.sin(ph))*.8,op.z-.25];
  const k=Math.min(1,(el-cAt)/Tc);return[op.x+side*.4*(1-2*k),.26+.12*Math.sin(k*Math.PI),op.z-.25-.35*Math.sin(k*Math.PI)]};
 const loop=()=>{if(done)return;const el=performance.now()-t0;sc.ball.p=ballAt(el);sc.ball.spin+=.2;
  const inC=el>=cAt&&el<=cAt+Tc;sc.mark=inC?{p:[op.x,.3,op.z-.6],r:.3,hot:Math.abs(el-cAt-Tc/2)<=hw/2}:null;
  dfArw(!lk&&inC&&Math.abs(el-cAt-Tc/2)<=hw*.35?0:-1);
  if(el>cAt+Tc+160&&!lk){end(false,'mgBeat');return}MG.raf=requestAnimationFrame(loop)};
 const end=(ok,k)=>{lk=true;done=true;dfArw(-1);cancelAnimationFrame(MG.raf);sc.mark=null;pxCap('');i++;if(ok)hits++;fb(k,ok);
  if(ok){me.pose='jump';tw(300,p=>me.y=Math.sin(p*Math.PI)*.25,()=>me.pose='run');op.pose='stand';
   fly(sc.ball.p.slice(),[me.x-.6,.12,me.z+.8],1.0,380,()=>{sc.ball.hold=0;sc.ball.mode='dribble';movePl(me,{z:me.z+2.4},600)})}
  else if(k==='dfFoul'){me.pose='stand';op.pose='stand';sc.ball.hold=1;sc.ball.mode='hip'}
  else{sc.ball.hold=1;sc.ball.mode='dribble';op.pose='run';movePl(op,{x:-side*1.4,z:3.2},620);me.pose='stand'}
  dfNext(i,n,hits,setup)};
 MG.tap=()=>{if(lk)return;const el=performance.now()-t0;
  if(el<cAt){end(false,'dfFoul');return}const d=el-cAt-Tc/2;
  if(Math.abs(d)<=hw/2)end(true,'dfSteal');else end(false,d<0?'mgEarly':'mgLate')};
 later(setup,300)}

/* ---------- stay in front: ignore the jab fakes, slide with the real first step ---------- */
function mgSlide3(){const s=MG.spec,q=s.q,n=3,win=Math.round(520+520*q);let i=0,hits=0,lk=true,ph='',dir=0,me,op,to=0,tk=0;
 g3frame(`<span id="k3">${t('dfStay')}</span>`,`<div class="tbar"><i id="tb"></i></div>`,pxBtns([t('pxL'),t('pxR')])+'<i id="arw" data-w="-1" hidden></i>');
 const sc=sc3({});
 const setup=()=>{tk++;const my=tk;op=OPP({x:0,z:6.5,view:'back',pose:'dribble'});me=ME({x:0,z:4.6,view:'front',pose:'guard'});sc.pl=[me,op];
  sc.ball={p:[0,1,6],show:true,hold:1,mode:'dribble',spin:0};sc.cam={p:[.5,3.9,10.8],t:[0,.9,4.6]};sc.mark=null;
  pxTop(`<span id="k3">${t('dfStay')}</span>`);pxCap(t('dfNoBite'));dfClear();lk=false;ph='wait';
  const nf=R()<.25?0:R()<.6?1:2;let tm=600+R()*500;
  for(let f=0;f<nf;f++){const d=R()<.5?-1:1;later(()=>{if(my!==tk||lk)return;ph='fake';dir=d;op.pose='guard';movePl(op,{x:d*.3},260,()=>later(()=>{if(my!==tk||lk)return;movePl(op,{x:0},240,()=>{if(my===tk&&!lk){ph='wait';op.pose='dribble'}})},140))},tm);tm+=700+R()*450}
  later(()=>{if(my!==tk||lk)return;ph='go';dir=R()<.5?-1:1;op.pose='run';movePl(op,{x:dir*1.9,z:3.6},win+120);resetBar(win);
   later(()=>{if(my===tk&&!lk)dfArw(dir<0?0:1)},Math.min(260,win*.4));to=later(()=>{if(my===tk)res(-1)},win)},tm)};
 const res=j=>{if(lk)return;lk=true;tk++;clearTimeout(to);dfArw(-1);pxCap('');i++;const want=dir<0?0:1;let ok=false,k;
  if(ph!=='go'){k='dfBit';const d=j===0?-1:1;me.pose='run';movePl(me,{x:d*1.3},220);op.pose='run';sc.ball.mode='dribble';movePl(op,{x:-d*1.5,z:3.2},560)}
  else if(j===want){ok=true;k='dfWall';me.pose='guard';movePl(me,{x:dir*1.5,z:4.2},200);later(()=>{op.pose='stand';sc.ball.mode='hip'},230)}
  else{k='mgBeat';me.pose='run';if(j>=0)movePl(me,{x:(j===0?-1:1)*.8},220)}
  if(ok)hits++;fb(k,ok);dfNext(i,n,hits,setup)};
 MG.tap=j=>res(j);later(setup,300)}

/* ---------- contest: wait out the pump fake, rise with the real shot ---------- */
function mgContest3(){const s=MG.spec,q=s.q,n=3,J=620,ap=J/2,hw=110+170*q;let i=0,hits=0,lk=true,ph='',t0=0,tk=0,me,op,shot=false;
 g3frame(`<span id="k3">${t('dfRise')}</span>`,'',dfTapBtn(t('dfJump')));
 const sc=sc3({});
 const setup=()=>{tk++;const my=tk,x0=(R()<.5?-1:1)*(1+R()*1.4);shot=false;op=OPP({x:x0,z:7.4,view:'back',pose:'catch'});me=ME({x:x0*.86,z:6.25,view:'front',pose:'guard'});sc.pl=[me,op];
  sc.ball={p:[x0,1.2,7.4],show:true,hold:1,mode:'chest',spin:0};sc.cam={p:[x0*.35+.5,3.2,11.6],t:[x0*.25,1.8,4.6]};sc.mark=null;
  pxTop(`<span id="k3">${t('dfRise')}</span>`);pxCap(t('dfNoBite'));dfClear();lk=false;ph='wait';
  let tm=700+R()*700;
  if(R()<.5){later(()=>{if(my!==tk||lk)return;ph='pump';op.pose='shoot';sc.ball.mode='up';later(()=>{if(my!==tk||lk)return;ph='wait';op.pose='catch';sc.ball.mode='chest'},380)},tm);tm+=700+R()*500}
  later(()=>{if(my!==tk||lk)return;ph='jump';op.pose='shoot';sc.ball.mode='up';t0=performance.now();
   sc.mark={p:[op.x,op.h*1.08+.55,op.z],r:.32};tw(J,p=>{op.y=Math.sin(p*Math.PI)*.5;if(my===tk){const el=performance.now()-t0;if(sc.mark)sc.mark.hot=Math.abs(el-ap)<=hw/2;dfArw(!lk&&Math.abs(el-ap)<=hw*.35?0:-1)}},()=>{op.pose='stand'});
   later(()=>{if(my===tk&&!lk)res(false,'mgLate')},ap+hw/2+30)},tm)};
 const release=make=>{if(shot)return;shot=true;sc.mark=null;dfShot(make,()=>{})};
 const res=(ok,k)=>{if(lk)return;lk=true;tk++;dfArw(-1);pxCap('');i++;if(ok)hits++;fb(k,ok);
  if(k==='dfFly'){me.pose='jump';tw(520,p=>me.y=Math.sin(p*Math.PI)*.55,()=>me.pose='stand');later(()=>{op.pose='dribble';sc.ball.mode='dribble';movePl(op,{x:op.x*.3,z:3.4},600)},250)}
  else{me.pose='jump';movePl(me,{z:op.z-.7},180);tw(460,p=>me.y=Math.sin(p*Math.PI)*.55,()=>me.pose='stand');const el=performance.now()-t0;later(()=>release(!ok),Math.max(0,J*.56-el))}
  dfNext(i,n,hits,setup)};
 MG.tap=()=>{if(lk)return;if(ph==='pump'){res(false,'dfFly');return}if(ph!=='jump'){res(false,'mgEarly');return}
  const d=performance.now()-t0-ap;if(Math.abs(d)<=hw/2)res(true,'dfContest');else res(false,d<0?'mgEarly':'mgLate')};
 later(setup,300)}

/* ---------- take the charge: plant when he steps into the gold circle (watch the hesitation) ---------- */
function mgCharge3(){const s=MG.spec,q=s.q,n=3,zw=.7+.9*q;let i=0,hits=0,lk=true,me,op,done=false,lo=0,hi=0,stop=0,vz=0;
 g3frame(`<span id="k3">${t('dfRing')}</span>`,'',dfTapBtn(t('dfPlant')));
 const sc=sc3({});
 const setup=()=>{done=false;const x0=(R()<.5?-1:1)*(1+R()*.7);me=ME({x:0,z:2.95,view:'front',pose:'guard'});op=OPP({x:x0,z:10.2,view:'back',pose:'run'});sc.pl=[me,op];
  sc.ball={p:[x0,1,10],show:true,hold:1,mode:'dribble',spin:0};const cm=()=>({p:[-x0*.55,3.3,Math.max(op.z+4.6,7.6)],t:[x0*.1,1.1,Math.max(op.z-3.5,2.6)]});sc.cam=cm();
  lo=me.z+.75;hi=lo+zw;sc.mark={p:[0,.06,(lo+hi)/2],r:zw/2+.1};pxTop(`<span id="k3">${t('dfRing')}</span>`);pxCap('');dfClear();
  vz=4.6+R()*1.6;stop=R()<.55?(6.2+R()*1.2):0;lk=false;let last=performance.now(),paused=0;
  const loop=()=>{if(done)return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
   if(stop&&op.z<=stop&&!paused){paused=now+260+R()*260;op.pose='dribble';stop=0}
   if(paused&&now<paused){}else{if(paused){paused=0;op.pose='run'}op.z-=vz*dt;op.x+=(0-op.x)*Math.min(1,dt*2.2)}sc.cam=cm();
   const inZ=op.z<=hi&&op.z>=lo;if(sc.mark)sc.mark.hot=inZ;dfArw(!lk&&op.z<=hi-.12&&op.z>=lo+.08?0:-1);
   if(op.z<=me.z+.45&&!lk){end(false,'dfFoul');return}MG.raf=requestAnimationFrame(loop)};
  loop()};
 const end=(ok,k)=>{lk=true;done=true;dfArw(-1);cancelAnimationFrame(MG.raf);sc.mark=null;i++;if(ok)hits++;fb(k,ok);
  if(ok){op.pose='jump';me.pose='stand';movePl(me,{z:me.z-.35},200);tw(360,p=>op.y=Math.sin(p*Math.PI)*.3,()=>op.pose='stand');fly(sc.ball.p.slice(),[op.x+1.4,.12,op.z+.6],1.2,420)}
  else if(k==='mgEarly'||k==='dfSwerve'){const sx=op.x<0?1:-1;movePl(op,{x:sx*1.1,z:2.4},420,()=>{op.pose='dunk';sc.ball.hold=null;dfShot(true,()=>{})})}
  else{op.pose='dunk';me.pose='stand';later(()=>{sc.ball.hold=null;dfShot(R()<.6,()=>{})},120)}
  dfNext(i,n,hits,setup)};
 MG.tap=()=>{if(lk)return;if(op.z>hi)end(false,'dfSwerve');else if(op.z>=lo)end(true,'dfCharge');else end(false,'dfFoul')};
 later(setup,300)}

Object.assign(PX3,{steal:()=>mgSteal3(),slide:()=>mgSlide3(),contest:()=>mgContest3(),charge:()=>mgCharge3()});

/* swap the word-choice reads for defense; old pending moments are converted */
addEventListener('DOMContentLoaded',()=>{if(typeof KMS==='undefined'||KMS.steal)return;
 Object.assign(KMS,{steal:{k:'steal',tr:[4,5,8]},slide:{k:'slide',tr:[4,5,8]},contest:{k:'contest',tr:[4,6,7]},charge:{k:'charge',tr:[7,8,4]}});
 const OLD={pnr:'slide',closeout:'steal',post:'charge'};
 KMT.E.splice(0,KMT.E.length,...KMT.E.filter(x=>!OLD[x]),'steal','slide','contest');
 KMT.L.splice(0,KMT.L.length,...KMT.L.filter(x=>!OLD[x]),'contest','charge');
 const dl=DRILLS.L.findIndex(d=>d[0]==='d_post');if(dl>=0)DRILLS.L[dl]=['d_charge',{k:'charge',tr:[7,8,4]}];
 try{if(C&&C.S&&C.S.pend&&OLD[C.S.pend.ty]){C.S.pend.ty=OLD[C.S.pend.ty];save()}}catch(e){}});
PX3.read=()=>mgSlide3();
