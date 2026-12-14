/* Hoop Builder — five more key-moment minigames (canvas), no repeats within a season, and polish for all minigames.
   Each game reads MG.spec.q (0..1, from the linked ratings via kmQ): the higher the rating, the easier the game.
   combo  · Handles + IQ      : repeat the dribble combo to break the defender's ankles
   lob    · Passing + IQ      : throw the alley-oop to the open cutter at the right moment
   press  · Speed + Handles   : beat the full-court press, change lanes around the traps
   boxout · Size + Bounce     : hold your box-out against the push, then grab the board
   huddle · Leadership + IQ   : timeout huddle, keep all four teammates locked in
   Loaded last. */
Object.assign(I18N.en,{
 km_combo:'Ankle breaker',km_comboD:'Isolation at the top: sell the combo and leave him on the floor.',
 km_lob:'Alley-oop',km_lobD:'Two cutters, one lob. Find the open man and time it.',
 km_press:'Beat the press',km_pressD:'Full-court trap. Get the ball over half court.',
 km_boxout:'Box out',km_boxoutD:'Free throw miss coming. Hold your man off the glass.',
 km_huddle:'Timeout huddle',km_huddleD:'Down the stretch. Keep your teammates locked in.',
 mgComboI:'Watch the combo, then repeat it with the four buttons before the defender recovers.',
 mgLobI:'Tap the open cutter to throw the lob. Too early or too late and it does not get there; a defender near him steals it.',
 mgPressI:'Move LEFT and RIGHT (or swipe) to dodge the traps until you cross half court. Two hits and you lose it.',
 mgBoxI:'Hold LEFT or RIGHT to keep your man in the green while he pushes. Stay in long enough to grab the board.',
 mgHudI:'Tap a teammate to fire him up before his focus runs out. Keep all four going until the buzzer.',
 nmWatch:'WATCH',nmGo:'YOUR TURN',nmAnkles:'ANKLES BROKEN!',nmLost:'He stayed with you',nmSlow:'Too slow',
 nmOop:'ALLEY-OOP!',nmEarly:'Too early',nmLate:'Too late',nmPicked:'Picked off',nmNoThrow:'No pass',
 nmHalf:'OVER HALF COURT!',nmTrap:'Trapped!',nmBoard:'REBOUND!',nmLostB:'He got position',nmHold:'HOLD HIM',
 nmLocked:'LOCKED IN!',nmLostH:'Lost him',nmReady:'READY',nmVia:'GO!',
 nmL:'◀ CROSS',nmR:'CROSS ▶',nmLeg:'▼ LEGS',nmBack:'↺ BACK',nmLeft:'◀ LEFT',nmRight:'RIGHT ▶',nmDiff:['VERY HARD','HARD','NORMAL','EASY','VERY EASY']
});
Object.assign(I18N.it,{
 km_combo:'Spezza-caviglie',km_comboD:'Isolamento in punta: vendi la combinazione e lascialo a terra.',
 km_lob:'Alley-oop',km_lobD:'Due tagli, un lob. Trova l\'uomo libero e azzecca il tempo.',
 km_press:'Rompi il pressing',km_pressD:'Raddoppio a tutto campo. Porta palla oltre metà campo.',
 km_boxout:'Tagliafuori',km_boxoutD:'Sta per arrivare un errore dalla lunetta. Tieni il tuo uomo lontano dal ferro.',
 km_huddle:'Time-out',km_huddleD:'Finale punto a punto. Tieni concentrati i compagni.',
 mgComboI:'Guarda la combinazione, poi ripetila con i quattro tasti prima che il difensore si riprenda.',
 mgLobI:'Tocca il compagno libero per lanciare il lob. Troppo presto o troppo tardi non arriva; se ha un difensore vicino, la rubano.',
 mgPressI:'Sposta a SINISTRA e DESTRA (o scorri) per evitare i raddoppi finché superi metà campo. Due contatti e perdi palla.',
 mgBoxI:'Tieni premuto SINISTRA o DESTRA per tenere il tuo uomo nel verde mentre spinge. Restaci abbastanza per prendere il rimbalzo.',
 mgHudI:'Tocca un compagno per caricarlo prima che perda la concentrazione. Tienili tutti e quattro fino alla sirena.',
 nmWatch:'GUARDA',nmGo:'TOCCA A TE',nmAnkles:'CAVIGLIE ROTTE!',nmLost:'Ti è rimasto attaccato',nmSlow:'Troppo lento',
 nmOop:'ALLEY-OOP!',nmEarly:'Troppo presto',nmLate:'Troppo tardi',nmPicked:'Intercettato',nmNoThrow:'Nessun passaggio',
 nmHalf:'OLTRE METÀ CAMPO!',nmTrap:'Raddoppiato!',nmBoard:'RIMBALZO!',nmLostB:'Ti ha preso posizione',nmHold:'TIENILO',
 nmLocked:'TUTTI CONCENTRATI!',nmLostH:'L\'hai perso',nmReady:'PRONTI',nmVia:'VIA!',
 nmL:'◀ CROSS',nmR:'CROSS ▶',nmLeg:'▼ GAMBE',nmBack:'↺ SCHIENA',nmLeft:'◀ SINISTRA',nmRight:'DESTRA ▶',nmDiff:['MOLTO DIFFICILE','DIFFICILE','NORMALE','FACILE','MOLTO FACILE']
});
Object.assign(MGI,{combo:'mgComboI',lob:'mgLobI',press:'mgPressI',boxout:'mgBoxI',huddle:'mgHudI'});

/* ---------- canvas helpers ---------- */
function nmFrame(kick,bottom){$mg.innerHTML=frame(kick,'',bottom||'');const host=document.getElementById('scn');host.innerHTML='<div class="nmw"><canvas class="nmcv"></canvas><div class="nmov" id="nmov"></div></div>';
 const cv=host.querySelector('canvas'),d=Math.min(2,window.devicePixelRatio||1),w=Math.max(260,host.clientWidth||340),h=Math.round(w*.66);
 cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width='100%';cv.style.height='auto';const g=cv.getContext('2d'),s=cv.width/360;g.setTransform(s,0,0,s,0,0);
 return{cv,g,W:360,H:h*360/w}}
const nmSkin=L=>SKIN[(L&&L.skin!=null?L.skin:3)%SKIN.length]||SKIN[3];
const nmBtns=labs=>`<div class="pxbtns n${labs.length}${labs.length===4?' nm4':''}">${labs.map((l,j)=>`<button class="btn pxb" id="pd${j}" onpointerdown="MG.tap&&MG.tap(${j})">${l}</button>`).join('')}</div>`;
function nmOv(txt,cls){const o=document.getElementById('nmov');if(!o)return;o.innerHTML=txt?`<b class="${cls||''}">${txt}</b>`:'';if(txt){o.classList.remove('pop');void o.offsetWidth;o.classList.add('pop')}}
const nmSnd=k=>{try{if(typeof snd==='function')snd(k,.7)}catch(e){}};
const nmBuzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
/* hardwood seen from above or in 3/4 view */
function nmFloor(g,W,H,o){o=o||{};const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#b7793f');gr.addColorStop(1,'#d79a5a');g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.globalAlpha=.13;g.strokeStyle='#5a3214';g.lineWidth=1;for(let x=-H;x<W;x+=14){g.beginPath();g.moveTo(x,0);g.lineTo(x+(o.top?0:H*.35),H);g.stroke()}g.globalAlpha=1;
 const v=g.createRadialGradient(W/2,H*.45,H*.2,W/2,H*.5,W*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=v;g.fillRect(0,0,W,H)}
function nmPaint(g,x,y,w,h,col){g.fillStyle=col||'rgba(40,70,140,.55)';g.fillRect(x,y,w,h);g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=2;g.strokeRect(x,y,w,h)}
function nmRim(g,x,y,r){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(x-r*1.6,y-r-6,r*3.2,4);g.strokeStyle='#ff6a1a';g.lineWidth=3;g.beginPath();g.ellipse(x,y,r,r*.55,0,0,Math.PI*2);g.stroke();
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(x+i*r*.4,y+r*.4);g.lineTo(x+i*r*.25,y+r*1.5);g.stroke()}}
function nmBall(g,x,y,r){const gr=g.createRadialGradient(x-r*.35,y-r*.35,r*.2,x,y,r);gr.addColorStop(0,'#ffb46b');gr.addColorStop(1,'#d9621a');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 g.strokeStyle='#5a2a0c';g.lineWidth=.9;g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke()}
/* player seen from above-ish: shadow, legs, jersey with number, head with hair; sc = size, lean = sideways tilt */
function nmPl(g,x,y,sc,cols,num,skin,o){o=o||{};g.save();g.translate(x,y);g.rotate(o.rot||0);const s=sc||1;
 g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(0,2*s,14*s,4.5*s,0,0,Math.PI*2);g.fill();
 const st=Math.sin(o.ph||0)*4*s;g.strokeStyle=skin;g.lineWidth=4.5*s;g.lineCap='round';g.beginPath();g.moveTo(-4*s,-14*s);g.lineTo(-5*s+st,0);g.moveTo(4*s,-14*s);g.lineTo(5*s-st,0);g.stroke();
 g.fillStyle='#f4f4f4';g.fillRect(-8*s+st,-2*s,6*s,3*s);g.fillRect(2*s-st,-2*s,6*s,3*s);
 g.fillStyle=cols[0];g.beginPath();g.roundRect?g.roundRect(-10*s,-36*s,20*s,24*s,5*s):g.rect(-10*s,-36*s,20*s,24*s);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.stroke();
 g.strokeStyle=skin;g.lineWidth=4*s;const ar=o.arms||0;g.beginPath();g.moveTo(-9*s,-32*s);g.lineTo(-15*s,-20*s-ar*16*s);g.moveTo(9*s,-32*s);g.lineTo(15*s,-20*s-ar*16*s);g.stroke();
 if(num!=null){g.fillStyle=cols[1];g.font=`800 ${10*s}px system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(String(num),0,-24*s)}
 g.fillStyle=skin;g.beginPath();g.arc(0,-43*s,7.5*s,0,Math.PI*2);g.fill();g.fillStyle=o.hair||'#1d140e';g.beginPath();g.arc(0,-45*s,7.6*s,Math.PI*1.05,Math.PI*1.95);g.fill();
 if(o.ring){g.strokeStyle=o.ring;g.lineWidth=2.5;g.beginPath();g.ellipse(0,2*s,17*s,6*s,0,0,Math.PI*2);g.stroke()}
 g.restore()}
const nmEase=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
function nmLoop(f){let last=performance.now();const st=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(f(dt,now)!==false)MG.raf=requestAnimationFrame(st)};MG.raf=requestAnimationFrame(st)}
const nmOppSkin=()=>nmSkin(MG.oL);

/* ---------- 1. Ankle breaker: memorise and repeat the dribble combo (Handles + IQ) ---------- */
function mgCombo(){const q=MG.spec.q,n=3,lens=[3,4,5],showMs=Math.round(760-380*q),stepMs=Math.round(1150+1250*q),SYM=['◀','▶','▼','↺'];
 const F=nmFrame(`<span>${t('km_combo')}</span>`,nmBtns([t('nmL'),t('nmR'),t('nmLeg'),t('nmBack')])),g=F.g,W=F.W,H=F.H;
 let r=0,hits=0,seq=[],pos=0,phase='show',shown=-1,lean=0,fall=0,ballX=-12,tStep=0,flash=null,done=false;
 const mk=()=>{seq=[];for(let i=0;i<lens[r];i++){let s;do s=ri(0,3);while(seq.length&&s===seq[seq.length-1]);seq.push(s)}pos=0;phase='show';shown=-1;fall=0;lean=0;
  const step=k=>{if(k>=seq.length){later(()=>{phase='input';tStep=performance.now();nmOv(t('nmGo'),'go')},300);return}shown=k;nmSnd('bounce');later(()=>{shown=-1;later(()=>step(k+1),120)},showMs)};nmOv(t('nmWatch'));later(()=>{nmOv('');step(0)},700)};
 const endRound=ok=>{phase='end';if(ok){hits++;fall=.01;nmSnd('cheer');nmBuzz(30);fb('nmAnkles',true)}else{nmSnd('clank');fb(phase==='slow'?'nmSlow':'nmLost',false)}
  r++;later(()=>{const e=document.getElementById('fb');if(e)e.innerHTML='&nbsp;';if(r<n)mk();else{done=true;mgEnd({ok:hits>=2,score:hits/n})}},1300)};
 MG.tap=j=>{if(phase!=='input')return;flash={j,t:performance.now()};if(j===seq[pos]){pos++;tStep=performance.now();lean=(j===0?1:j===1?-1:lean*-1)||1;ballX=j===0?-16:j===1?16:ballX*-1;nmSnd('bounce');if(pos>=seq.length)endRound(true)}
  else{lean=0;endRound(false)}};
 nmLoop((dt,now)=>{if(done)return false;if(phase==='input'&&now-tStep>stepMs){phase='slow';fb('nmSlow',false);nmSnd('clank');r++;later(()=>{const e=document.getElementById('fb');if(e)e.innerHTML='&nbsp;';if(r<n)mk();else{done=true;mgEnd({ok:hits>=2,score:hits/n})}},1300);phase='end'}
  nmFloor(g,W,H);nmPaint(g,W/2-60,0,120,H*.32);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.beginPath();g.ellipse(W/2,H*.32,60,26,0,0,Math.PI);g.stroke();
  g.beginPath();g.ellipse(W/2,0,175,H*.78,0,0,Math.PI);g.stroke();
  if(fall>0)fall=Math.min(1,fall+dt*2.2);
  const dx=W/2+28,dy=H*.62;nmPl(g,dx+lean*10*(1-fall)+fall*18,dy-4,1.15,MG.oc,MG.oN,nmOppSkin(),{rot:(lean*.12)+fall*1.35,arms:.4});
  const mx=W/2-34,my=H*.86,bob=Math.abs(Math.sin(now/120))*10;nmPl(g,mx,my,1.3,MG.mc,MG.me.num,nmSkin(MG.me),{ph:now/140,arms:.1});
  nmBall(g,mx+ballX*1.1,my-8-bob,5.5);
  /* combo symbols */
  const bx=W/2-((seq.length-1)*30)/2;seq.forEach((s,i)=>{const x=bx+i*30,y=26,on=(phase==='show'&&shown===i),ok=phase!=='show'&&i<pos;
   g.fillStyle=on?'#ffd23f':ok?'#38d17a':'rgba(10,12,24,.75)';g.beginPath();g.arc(x,y,12,0,Math.PI*2);g.fill();g.strokeStyle=on?'#fff':'rgba(255,255,255,.35)';g.lineWidth=1.5;g.stroke();
   if(on||ok){g.fillStyle=on?'#14101e':'#fff';g.font='800 14px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(SYM[s],x,y+1)}});
  if(phase==='input'){const left=1-Math.min(1,(now-tStep)/stepMs);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(20,H-10,W-40,5);g.fillStyle=left>.35?'#38d17a':'#ff5a4e';g.fillRect(20,H-10,(W-40)*left,5)}
  for(let i=0;i<n;i++){g.fillStyle=i<r?(i<hits?'#38d17a':'#ff5a4e'):'rgba(255,255,255,.25)';g.beginPath();g.arc(W-16-i*12,14,4,0,Math.PI*2);g.fill()}});
 mk()}

/* ---------- 2. Alley-oop: pick the open cutter and lead him to the rim (Passing + IQ) ---------- */
function mgLob(){const q=MG.spec.q,n=3,zone=18+26*q,TF=.62;
 const F=nmFrame(`<span>${t('km_lob')}</span>`,''),g=F.g,W=F.W,H=F.H,RIM=[W/2,34];let r=0,hits=0,st=null,done=false;
 const setup=()=>{const fast=R()<.5?0:1,cov=R()<.5?0:1;const mkC=(side,i)=>{const sx=side<0?40:W-40,sy=H*.62;return{i,sx,sy,x:sx,y:sy,v:(i===fast?118:92)*(1.05-.15*q)+ri(-6,6),p:0,len:Math.hypot(RIM[0]-sx,RIM[1]+10-sy)}};
  const cs=[mkC(-1,0),mkC(1,1)];const ds=cs.map((c,i)=>({c,lag:i===cov?ri(4,9):ri(24,34)+q*10,switchAt:i!==cov&&R()<.35-.2*q?R()*.5+.3:null,x:c.x,y:c.y}));
  st={cs,ds,t:0,ball:null,res:null,wait:.6};nmOv('')};
 const pathPos=(c,d)=>{const k=Math.max(-.1,d/c.len);return[c.sx+(RIM[0]-c.sx)*k,c.sy+(RIM[1]+10-c.sy)*k]};
 const finish=(ok,k)=>{st.res=ok?1:-1;if(ok){hits++;nmSnd('dunk');nmBuzz(35);nmOv(t('nmOop'),'go')}else nmSnd('clank');fb(k,ok);r++;
  later(()=>{const e=document.getElementById('fb');if(e)e.innerHTML='&nbsp;';if(r<n)setup();else{done=true;mgEnd({ok:hits>=2,score:hits/n})}},1400)};
 const throwTo=c=>{if(st.ball||st.res)return;const d0=c.p,d1=c.p+c.v*TF,at=pathPos(c,d1),dist=Math.hypot(at[0]-RIM[0],at[1]-RIM[1]),def=st.ds.find(d=>d.c===c);
  st.ball={c,t:0,from:[W/2,H*.9],to:at,early:d1<c.len-zone,late:d1>c.len+zone*.6,pick:def&&def.lagNow<14};nmSnd('whoosh')};
 const cv=F.cv;cv.addEventListener('pointerdown',e=>{if(!st||st.res||st.wait>0)return;const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;
  let best=null,bd=40;st.cs.forEach(c=>{const d=Math.hypot(c.x-x,c.y-20-y);if(d<bd){bd=d;best=c}});if(best)throwTo(best)});
 MG.tap=j=>{if(st&&!st.res&&st.wait<=0)throwTo(st.cs[j])};
 $mg.querySelector('.mgp').insertAdjacentHTML('beforeend',nmBtns(['◀ LOB','LOB ▶']));
 nmLoop((dt,now)=>{if(done)return false;if(!st)return;if(st.wait>0)st.wait-=dt;else if(!st.res){st.t+=dt;st.cs.forEach(c=>{c.p+=c.v*dt;[c.x,c.y]=pathPos(c,c.p)})}
  st.ds.forEach(d=>{let lag=d.lag;if(d.switchAt!=null&&d.c.p/d.c.len>d.switchAt)lag=Math.max(6,lag-dt*60),d.lag=lag;d.lagNow=lag;const pp=pathPos(d.c,d.c.p-lag);d.x=pp[0]+(d.c.sx<W/2?10:-10);d.y=pp[1]+6});
  if(st.ball&&!st.res){const b=st.ball;b.t+=dt;if(b.t>=TF){if(b.pick)finish(false,'nmPicked');else if(b.early)finish(false,'nmEarly');else if(b.late)finish(false,'nmLate');else finish(true,'nmOop')}}
  if(!st.res&&!st.ball&&st.cs.every(c=>c.p>c.len+zone))finish(false,'nmNoThrow');
  /* draw: half court seen from the top of the key */
  nmFloor(g,W,H,{top:1});nmPaint(g,W/2-52,0,104,H*.5);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.beginPath();g.arc(W/2,H*.5,52,0,Math.PI);g.stroke();g.beginPath();g.ellipse(W/2,RIM[1],150,H*.86,0,0,Math.PI);g.stroke();
  g.strokeStyle='rgba(56,209,122,.6)';g.setLineDash([4,4]);g.beginPath();g.arc(RIM[0],RIM[1]+10,zone,0,Math.PI);g.stroke();g.setLineDash([]);
  nmRim(g,RIM[0],RIM[1],10);
  st.ds.forEach(d=>nmPl(g,d.x,d.y,.9,MG.oc,null,nmOppSkin(),{ph:now/110,arms:.5}));
  st.cs.forEach((c,i)=>nmPl(g,c.x,c.y,.95,MG.mc,[7,23][i],nmSkin(i?MG.oL:MG.me),{ph:now/90,arms:st.ball&&st.ball.c===c&&st.ball.t>TF*.6?1:.2,ring:'rgba(255,210,63,.8)'}));
  nmPl(g,W/2,H*.95,1.1,MG.mc,MG.me.num,nmSkin(MG.me),{arms:st.ball?.8:.1});
  if(st.ball){const b=st.ball,p=Math.min(1,b.t/TF),x=b.from[0]+(b.to[0]-b.from[0])*p,y=b.from[1]+(b.to[1]-20-b.from[1])*p-Math.sin(p*Math.PI)*60;nmBall(g,x,y,4.5+Math.sin(p*Math.PI)*2)}
  else nmBall(g,W/2+10,H*.95-24,4.5);
  for(let i=0;i<n;i++){g.fillStyle=i<r?(i<hits?'#38d17a':'#ff5a4e'):'rgba(255,255,255,.25)';g.beginPath();g.arc(W-16-i*12,14,4,0,Math.PI*2);g.fill()}});
 setup()}

/* ---------- 3. Beat the press: three lanes, dodge the traps to half court (Speed + Handles) ---------- */
function mgPress(){const q=MG.spec.q,LANES=[110,180,250],dur=8.5,speed=165-55*q,gap=.62+.5*q;
 const F=nmFrame(`<span>${t('km_press')}</span>`,nmBtns([t('nmLeft'),t('nmRight')])),g=F.g,W=F.W,H=F.H;
 let lane=1,x=LANES[1],tt=0,next=.9,obs=[],hits=0,inv=0,done=false,scroll=0,end=false;
 const move=d=>{if(end)return;lane=clamp(lane+d,0,2);nmSnd('whoosh')};MG.tap=j=>move(j?1:-1);
 let sx=null;F.cv.addEventListener('pointerdown',e=>sx=e.clientX);F.cv.addEventListener('pointerup',e=>{if(sx!=null&&Math.abs(e.clientX-sx)>18)move(e.clientX>sx?1:-1);else if(sx!=null){const b=F.cv.getBoundingClientRect();move((e.clientX-b.left)/b.width>.5?1:-1)}sx=null});
 const stop=ok=>{end=true;if(ok){nmSnd('cheer');nmBuzz(30);nmOv(t('nmHalf'),'go')}fb(ok?'nmHalf':'nmTrap',ok);later(()=>{done=true;mgEnd({ok,score:ok?Math.max(.5,1-hits*.35):Math.min(.6,tt/dur)})},1200)};
 nmLoop((dt,now)=>{if(done)return false;if(!end){tt+=dt;scroll+=speed*dt;inv=Math.max(0,inv-dt);next-=dt;
   if(next<=0&&tt<dur-1){const open=ri(0,2),two=R()<.55-.3*q;const ls=[0,1,2].filter(l=>l!==open);(two?ls:[pick(ls)]).forEach(l=>obs.push({l,y:-30,ph:R()*6}));next=gap*(.8+R()*.4)}
   obs.forEach(o=>o.y+=speed*dt);obs=obs.filter(o=>o.y<H+40);
   if(!inv)for(const o of obs){if(o.l===lane&&Math.abs(o.y-(H-46))<20){hits++;inv=.9;nmSnd('clank');nmBuzz(60);fb('nmTrap',false);if(hits>=2){stop(false);break}}}
   if(tt>=dur&&!end)stop(true)}
  x+=(LANES[lane]-x)*Math.min(1,dt*14);
  /* draw: full court scrolling down, half-court line arrives at the end */
  nmFloor(g,W,H,{top:1});g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.strokeRect(70,-10,220,H+20);
  const hy=(H-46)-(dur-tt)*speed;if(hy>-40){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.moveTo(70,hy);g.lineTo(290,hy);g.stroke();g.beginPath();g.arc(180,hy,34,0,Math.PI*2);g.stroke()}
  g.globalAlpha=.25;g.strokeStyle='#fff';g.setLineDash([6,10]);[145,215].forEach(lx=>{g.beginPath();g.moveTo(lx,0);g.lineTo(lx,H);g.stroke()});g.setLineDash([]);g.globalAlpha=1;
  obs.forEach(o=>{nmPl(g,LANES[o.l]-9,o.y,.85,MG.oc,null,nmOppSkin(),{arms:1,ph:now/100+o.ph});nmPl(g,LANES[o.l]+9,o.y-4,.85,MG.oc,null,nmOppSkin(),{arms:1,ph:now/100+o.ph+1})});
  if(!(inv>0&&Math.floor(now/80)%2))nmPl(g,x,H-46,1.05,MG.mc,MG.me.num,nmSkin(MG.me),{ph:now/80,rot:(LANES[lane]-x)*.004});
  nmBall(g,x+11,H-58+Math.abs(Math.sin(now/95))*10,4.8);
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(12,12,8,H-24);g.fillStyle='#ffd23f';const pr=Math.min(1,tt/dur);g.fillRect(12,12+(H-24)*(1-pr),8,(H-24)*pr);
  for(let i=0;i<2;i++){g.fillStyle=i<hits?'#ff5a4e':'rgba(255,255,255,.3)';g.beginPath();g.arc(W-16-i*12,14,4,0,Math.PI*2);g.fill()}});
 nmOv('')}

/* ---------- 4. Box out: hold him in the green while he pushes, then the rebound (Size + Bounce) ---------- */
function mgBoxout(){const q=MG.spec.q,dur=5.5,zw=.22+.24*q,amp=1.35-.62*q;
 const F=nmFrame(`<span>${t('km_boxout')}</span>`,`<div class="pxbtns n2"><button class="btn pxb" id="pd0">${t('nmLeft')}</button><button class="btn pxb" id="pd1">${t('nmRight')}</button></div>`),g=F.g,W=F.W,H=F.H;
 let x=0,v=0,inp=0,tt=0,inZ=0,done=false,end=false,k1=R()*6,k2=R()*6,kick=0,kickT=1.2;
 [0,1].forEach(j=>{const b=document.getElementById('pd'+j);if(!b)return;const on=()=>{inp=j?1:-1},off=()=>{if(inp===(j?1:-1))inp=0};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
 MG.tap=null;nmOv(t('nmHold'));later(()=>nmOv(''),900);
 nmLoop((dt,now)=>{if(done)return false;if(!end){tt+=dt;kickT-=dt;if(kickT<=0){kick=(R()<.5?-1:1)*(1.2+R()*1.3);kickT=.9+R()*1.1}kick*=Math.pow(.15,dt);
   const push=(Math.sin(tt*1.7+k1)*.7+Math.sin(tt*3.1+k2)*.4+kick)*amp;v+=(push+inp*1.9-v*2.2)*dt*2.2;x=clamp(x+v*dt,-1,1);if(Math.abs(x)<=zw)inZ+=dt;
   if(tt>=dur){end=true;const ok=inZ/dur>=.62;if(ok){nmSnd('cheer');nmBuzz(30);nmOv(t('nmBoard'),'go')}else nmSnd('clank');fb(ok?'nmBoard':'nmLostB',ok);later(()=>{done=true;mgEnd({ok,score:inZ/dur})},1300)}}
  nmFloor(g,W,H,{top:1});nmPaint(g,W/2-62,0,124,H*.7);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=2;g.beginPath();g.arc(W/2,H*.7,62,0,Math.PI);g.stroke();nmRim(g,W/2,26,11);
  /* the ball: shot goes up, rattles, then drops to whoever has position */
  const p=Math.min(1,tt/dur);let bx=W/2,by=26-Math.sin(Math.min(1,p*1.4)*Math.PI)*18;if(end){const good=inZ/dur>=.62;bx=W/2+(good?-x*20:x*60);by=26+Math.min(1,(tt-dur+.01)*2)*60}
  const mx=W/2,my=H*.66,ox=W/2+x*58,oy=H*.82;
  nmPl(g,ox,oy,1.05,MG.oc,MG.oN,nmOppSkin(),{arms:.6,rot:x*.25,ph:now/160});nmPl(g,mx-x*6,my,1.15,MG.mc,MG.me.num,nmSkin(MG.me),{arms:.7,rot:-x*.15});nmBall(g,bx,by,5);
  const bw=W-60,cx=W/2;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(30,H-16,bw,8);g.fillStyle='rgba(56,209,122,.75)';g.fillRect(cx-zw*bw/2,H-16,zw*bw,8);
  g.fillStyle=Math.abs(x)<=zw?'#fff':'#ff5a4e';g.beginPath();g.arc(cx+x*bw/2,H-12,6,0,Math.PI*2);g.fill();
  g.fillStyle='#ffd23f';g.fillRect(30,H-22,bw*Math.min(1,inZ/(dur*.62)),3)});}

/* ---------- 5. Timeout huddle: keep four teammates' focus up (Leadership + IQ) ---------- */
function mgHuddle(){const q=MG.spec.q,dur=9,dr=(1.35-.6*q),S=C&&C.S,tm=S&&T[S.team]&&T[S.team][sp()];
 const names=(tm?tm.E.concat(tm.L).map(p=>lastN(p.n)):[]).slice(0,4);while(names.length<4)names.push(['Reed','Cole','Banks','Moss'][names.length]);
 const F=nmFrame(`<span>${t('km_huddle')}</span>`,nmBtns(names.map(n=>esc(n.toUpperCase().slice(0,9))))),g=F.g,W=F.W,H=F.H;
 const P=names.map((n,i)=>({n,m:.75+R()*.2,r:(.09+R()*.06)*dr,cr:0,num:ri(0,45),pulse:0}));let tt=0,cd=0,done=false,end=false,crT=1.2;
 MG.tap=j=>{if(end||cd>0)return;const p=P[j];p.m=Math.min(1,p.m+.36);p.pulse=1;cd=.18;nmSnd('bounce')};
 F.cv.addEventListener('pointerdown',e=>{const b=F.cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width;MG.tap&&MG.tap(clamp(Math.floor(x*4),0,3))});
 nmLoop((dt,now)=>{if(done)return false;if(!end){tt+=dt;cd=Math.max(0,cd-dt);crT-=dt;if(crT<=0){const p=pick(P);p.cr=1.6;crT=1.4+R()*1.4-q*.4}
   P.forEach(p=>{p.cr=Math.max(0,p.cr-dt);p.m-=p.r*(p.cr>0?3:1)*dt;p.pulse=Math.max(0,p.pulse-dt*3)});
   const out=P.find(p=>p.m<=0);if(out){end=true;out.m=0;nmSnd('clank');nmBuzz(60);fb('nmLostH',false);later(()=>{done=true;mgEnd({ok:false,score:Math.min(.6,tt/dur)})},1200)}
   else if(tt>=dur){end=true;nmSnd('cheer');nmBuzz(30);nmOv(t('nmLocked'),'go');fb('nmLocked',true);const avg=P.reduce((a,p)=>a+p.m,0)/4;later(()=>{done=true;mgEnd({ok:true,score:clamp(.5+avg*.5,0,1)})},1300)}}
  /* draw: sideline huddle, coach board in the middle */
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1b2133');gr.addColorStop(1,'#2a3350');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<30;i++){g.beginPath();g.arc((i*53)%W,(i*29)%60+8,3,0,Math.PI*2);g.fill()}
  g.fillStyle='#e9eef7';g.fillRect(W/2-46,H*.2,92,56);g.strokeStyle='#38506e';g.lineWidth=3;g.strokeRect(W/2-46,H*.2,92,56);g.strokeStyle='#1d2b44';g.lineWidth=1.5;
  g.beginPath();g.moveTo(W/2-30,H*.2+40);g.quadraticCurveTo(W/2,H*.2+10,W/2+28,H*.2+30);g.stroke();g.fillStyle='#d43';g.font='700 10px system-ui';g.textAlign='center';g.fillText('X',W/2-30,H*.2+44);g.fillText('O',W/2+30,H*.2+34);
  P.forEach((p,i)=>{const x=W*(i+.5)/4,y=H*.86,shake=p.cr>0?Math.sin(now/30)*2:0;nmPl(g,x+shake,y-8,1.05+p.pulse*.12,MG.mc,p.num,nmSkin(i%2?MG.oL:MG.me),{arms:p.pulse>0?1:.15,ring:p.m<.25?'#ff5a4e':null});
   if(p.cr>0){g.fillStyle='#ff5a4e';g.beginPath();g.arc(x+12,y-66,8,0,Math.PI*2);g.fill();g.fillStyle='#fff';g.font='900 11px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('!',x+12,y-65)}
   const bw=52;g.fillStyle='rgba(0,0,0,.55)';g.fillRect(x-bw/2,y+4,bw,6);g.fillStyle=p.m>.5?'#38d17a':p.m>.25?'#ffd23f':'#ff5a4e';g.fillRect(x-bw/2,y+4,bw*Math.max(0,p.m),6)});
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(20,8,W-40,5);g.fillStyle='#ffd23f';g.fillRect(20,8,(W-40)*Math.min(1,tt/dur),5)});}

/* ---------- register: key moments, position lists, renderers ---------- */
Object.assign(PX3,{combo:()=>mgCombo(),lob:()=>mgLob(),press:()=>mgPress(),boxout:()=>mgBoxout(),huddle:()=>mgHuddle()});
addEventListener('DOMContentLoaded',()=>{if(typeof KMS==='undefined'||KMS.combo)return;
 Object.assign(KMS,{combo:{k:'combo',tr:[3,8]},lob:{k:'lob',tr:[2,8]},press:{k:'press',tr:[5,3]},boxout:{k:'boxout',tr:[7,6]},huddle:{k:'huddle',tr:[9,8]}});
 ['combo','lob','press','huddle'].forEach(k=>{if(!KMT.E.includes(k))KMT.E.push(k)});['lob','boxout','huddle','press'].forEach(k=>{if(!KMT.L.includes(k))KMT.L.push(k)})});
/* "simple" minigame setting turns everything into a jump shot: keep the new games playable there too */
/* no repeats within a season: each key moment draws from the ones not played yet this season */
makeKM=function(o){const S=C.S,all=KMT[C.pos]||KMT.E;S.kmUsed=(S.kmUsed||[]).filter(k=>all.includes(k));let pool=all.filter(k=>!S.kmUsed.includes(k));if(!pool.length){S.kmUsed=[];pool=all.slice()}
 const ty=pick(pool);S.kmUsed.push(ty);return{t:'km',ty,o,x:S.k==='col'?ri(58,74):ri(98,118),s:ri(4,14)}};

/* ---------- polish for every minigame ---------- */
/* intro: the linked ratings already show; add how easy they make it */
const _mgOpenN=mgOpen;mgOpen=function(spec,cb){_mgOpenN(spec,cb);const tg=document.querySelector('#mg .pxtags');if(tg&&MG.spec){const d=clamp(Math.floor(MG.spec.q*5),0,4);
 tg.insertAdjacentHTML('beforeend',`<span class="pxtag nmd d${d}">${esc(t('nmDiff')[d])}</span>`)}};
/* a short READY / GO before every minigame, so the first second is never lost */
const _mgRunN=mgRun;mgRun=function(){if(MG.nmGo){MG.nmGo=0;return _mgRunN.apply(this,arguments)}if(!MG.spec||document.body.classList.contains('noanim'))return _mgRunN.apply(this,arguments);
 MG.started=1;$mg.innerHTML=`<div class="mgp nmready"><b>${t('nmReady')}</b></div>`;nmSnd('bounce');later(()=>{$mg.innerHTML=`<div class="mgp nmready go"><b>${t('nmVia')}</b></div>`;nmSnd('whoosh')},520);
 later(()=>{MG.nmGo=1;mgRun()},900)};
/* feedback: haptic tick on every scored attempt */
const _fbHookN=typeof fbHook==='function'?fbHook:null;window.fbHook=function(k,ok){try{if(_fbHookN)_fbHookN(k,ok)}catch(e){}nmBuzz(ok?18:45)};
/* result screen: score bar for every game */
const _mgEndN=mgEnd;mgEnd=function(res){_mgEndN(res);try{const p=$mg.querySelector('.mgp');if(p&&res&&res.score!=null&&!res.quit){const s=clamp(res.score,0,1);
 p.querySelector('.mgres')&&p.querySelector('.mgres').insertAdjacentHTML('afterend',`<div class="nmbar"><i style="width:${Math.round(s*100)}%" class="${res.ok?'ok':'ko'}"></i></div>`)}}catch(e){}};
