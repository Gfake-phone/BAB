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
 nmLocked:'LOCKED IN!',nmFind:'Find the open cutter',nmDodge:'Dodge the traps',nmHoldC:'Keep him in the green',nmFire:'Tap whoever is fading',nmLostH:'Lost him',nmReady:'READY',nmVia:'GO!',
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
 nmLocked:'TUTTI CONCENTRATI!',nmFind:'Trova il compagno libero',nmDodge:'Evita i raddoppi',nmHoldC:'Tienilo nel verde',nmFire:'Tocca chi sta mollando',nmLostH:'L\'hai perso',nmReady:'PRONTI',nmVia:'VIA!',
 nmL:'◀ CROSS',nmR:'CROSS ▶',nmLeg:'▼ GAMBE',nmBack:'↺ SCHIENA',nmLeft:'◀ SINISTRA',nmRight:'DESTRA ▶',nmDiff:['MOLTO DIFFICILE','DIFFICILE','NORMALE','FACILE','MOLTO FACILE']
});
Object.assign(MGI,{combo:'mgComboI',lob:'mgLobI',press:'mgPressI',boxout:'mgBoxI',huddle:'mgHudI'});

/* ---------- shared bits (same 3D arena, players and prompts as the other key moments) ---------- */
const nmSnd=k=>{try{if(typeof snd==='function')snd(k,.7)}catch(e){}};
const nmBuzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const nmClr=()=>{const e=document.getElementById('fb');if(e){e.innerHTML='&nbsp;';e.className='mgfb'}};
/* run to the rim and finish with a dunk */
function nmDunk(sc,p,done){sc.ball.hold=sc.pl.indexOf(p);sc.ball.mode='dribble';p.pose='run';p.view='back';
 movePl(p,{x:p.x*.25+.12,z:2.5},520,()=>{p.pose='dunk';sc.ball.mode='up';tw(260,k=>p.y=Math.sin(k*Math.PI/2)*.72);
  later(()=>{fly(sc.ball.p.slice(),[RIM[0],3.15,RIM[2]],3.6,230,()=>{FX.netT=performance.now()/1000;nmSnd('dunk');tw(200,k=>sc.ball.p=[RIM[0],3.15-.6*k,RIM[2]],()=>fly(sc.ball.p.slice(),[.3,.12,2.2],2.4,300));
   tw(300,k=>p.y=.72*(1-k),()=>p.pose='stand');if(done)done()})},120)});
 camTo({p:[p.x*.3,3.6,7.4],t:[0,2.0,1.5]},520)}
const nmDots=(n,r,hits)=>'';

/* ---------- 1. Ankle breaker: memorise and repeat the dribble combo (Handles + IQ) ---------- */
function mgCombo(){const q=MG.spec.q,n=3,lens=[3,4,5],showMs=Math.round(760-380*q),stepMs=Math.round(1150+1250*q),SYM=['◀','▶','▼','↺'];
 g3frame(`<span id="k3">${t('nmWatch')}</span>`,'',pxBtns([t('nmL'),t('nmR'),t('nmLeg'),t('nmBack')]));
 document.querySelector('#mg .cv3').insertAdjacentHTML('beforeend','<div class="nmseq" id="nmseq"></div>');
 const sc=sc3({});let me,op,r=0,hits=0,seq=[],pos=0,phase='wait',to=0;
 const seqEl=(upto,hl)=>{const e=document.getElementById('nmseq');if(e)e.innerHTML=seq.map((s,i)=>`<i class="${i===hl?'on':i<upto?'ok':''}">${i===hl||i<upto?SYM[s]:''}</i>`).join('')};
 const next=()=>later(()=>{if(r<n)setup();else mgEnd({ok:hits>=2,score:hits/n})},900);
 const setup=()=>{me=ME({x:0,z:8.8,pose:'dribble'});op=OPP({x:0,z:7.4,pose:'guard'});sc.pl=[me,op];sc.ball={p:[0,1,8.8],show:true,hold:0,mode:'dribble',spin:0};sc.cam={p:[1.3,3.2,13.6],t:[0,1.6,5.5]};
  seq=[];for(let i=0;i<lens[r];i++){let s;do s=ri(0,3);while(seq.length&&s===seq[seq.length-1]);seq.push(s)}pos=0;phase='show';pxTop(`<span id="k3">${t('nmWatch')}</span>`);pxCap('');nmClr();seqEl(0,-1);
  let k=0;const step=()=>{if(k>=seq.length){seqEl(0,-1);later(()=>{phase='input';pxTop(`<span id="k3">${t('nmGo')}</span>`);arm()},200);return}seqEl(0,k);nmSnd('bounce');later(()=>{seqEl(0,-1);k++;later(step,130)},showMs)};later(step,650)};
 const arm=()=>{clearTimeout(to);to=later(()=>fail('nmSlow'),stepMs)};
 const fail=k=>{if(phase!=='input')return;phase='end';clearTimeout(to);fb(k,false);nmSnd('clank');op.pose='guard';movePl(op,{x:me.x,z:me.z-.75},260);r++;next()};
 MG.tap=j=>{if(phase!=='input')return;if(j!==seq[pos]){fail('nmLost');return}pos++;seqEl(pos,-1);nmSnd('bounce');
  const dx=j===0?-.75:j===1?.75:(pos%2?.45:-.45);movePl(me,{x:clamp(me.x+dx,-2.4,2.4)},150);movePl(op,{x:clamp(op.x+dx*.55,-2.4,2.4)},280);
  if(pos>=seq.length){phase='end';clearTimeout(to);hits++;r++;fb('nmAnkles',true);nmSnd('cheer');nmBuzz(30);op.pose='stand';movePl(op,{x:op.x+(dx>0?-1.5:1.5),z:op.z+.9},360);later(()=>nmDunk(sc,me,next),280)}else arm()};
 later(setup,250)}

/* ---------- 2. Alley-oop: pick the open cutter and lead him to the rim (Passing + IQ) ---------- */
function mgLob(){const q=MG.spec.q,n=3,zone=.55+.9*q,TF=640;
 g3frame(`<span id="k3">${t('km_lob')}</span>`,'',pxBtns(['◀ LOB','LOB ▶']));const sc=sc3({});
 let me,cs,ds,r=0,hits=0,thrown=null,done=true,last=0;
 const at=(c,d)=>{const k=d/c.len;return[c.sx+(c.ex-c.sx)*k,c.sz+(c.ez-c.sz)*k]};
 const setup=()=>{me=ME({x:0,z:9.8,pose:'stand'});const fast=ri(0,1),cov=ri(0,1);
  cs=[0,1].map(i=>{const sx=i?5.3:-5.3,sz=6.4,ex=i?.38:-.38,ez=2.0;return mate({x:sx,z:sz,pose:'run',sx,sz,ex,ez,len:Math.hypot(ex-sx,ez-sz),v:(i===fast?4.3:3.4)*(1.08-.18*q),d:0})});
  ds=cs.map((c,i)=>OPP({x:c.x,z:c.z+.9,pose:'run',view:'back',look:randLook(),num:ri(0,55),c,lag:i===cov?.35:1.5+q*.6,sw:i!==cov&&R()<.35-.2*q?.35+R()*.3:null}));
  sc.pl=[me,...cs,...ds];sc.ball={p:[0,1,9.8],show:true,hold:0,mode:'hip',spin:0};sc.cam={p:[0,4.7,14.6],t:[0,1.4,4.3]};sc.rings=[{x:0,z:2.0,r:zone*.75,col:'#7af0a8'}];
  pxTop(`<span id="k3">${t('km_lob')}</span>`);pxCap(t('nmFind'));nmClr();thrown=null;done=false;last=0;MG.raf=requestAnimationFrame(loop)};
 const res=(ok,k)=>{if(done)return;done=true;r++;if(ok){hits++;nmBuzz(30)}fb(k,ok);pxCap('');later(()=>{sc.rings=[];if(r<n)setup();else mgEnd({ok:hits>=2,score:hits/n})},1500)};
 const loop=now=>{if(done&&!thrown)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
  cs.forEach(c=>{c.d+=c.v*dt;const p=at(c,c.d);c.x=p[0];c.z=p[1]});
  ds.forEach(d=>{if(d.sw!=null&&d.c.d/d.c.len>d.sw)d.lag=Math.max(.3,d.lag-dt*2.6);const p=at(d.c,d.c.d-d.lag);d.x=p[0]+(d.c.sx<0?.3:-.3);d.z=p[1]+.25});
  if(!thrown&&!done&&cs.every(c=>c.d>c.len+zone)){res(false,'nmNoThrow');return}
  if(!(done&&thrown&&thrown.end))MG.raf=requestAnimationFrame(loop)};
 MG.tap=j=>{if(done||thrown)return;const c=cs[j],def=ds[j],d1=c.d+c.v*TF/1000,p=at(c,Math.min(d1,c.len+zone));thrown={c,early:d1<c.len-zone,late:d1>c.len+zone*.6,pick:def.lag<.75};pxCap('');
  me.pose='catch';sc.ball.mode='chest';nmSnd('whoosh');
  later(()=>{me.pose='stand';fly(sc.ball.p.slice(),[p[0],3.25,p[1]],4.8,TF,()=>{const T=thrown;
   if(T.pick){def.pose='jump';tw(300,k=>def.y=Math.sin(k*Math.PI)*.5);sc.ball.hold=sc.pl.indexOf(def);sc.ball.mode='up';nmSnd('clank');res(false,'nmPicked')}
   else if(T.early||T.late){nmSnd('clank');fly(sc.ball.p.slice(),[p[0]+(T.early?.6:-.6),.12,p[1]+1.6],1.6,420);res(false,T.early?'nmEarly':'nmLate')}
   else{c.pose='dunk';sc.ball.hold=sc.pl.indexOf(c);sc.ball.mode='dunk';tw(200,k=>c.y=.8*Math.sin(k*Math.PI/2));
    later(()=>{sc.ball.hold=null;fly(sc.ball.p.slice(),[RIM[0],3.15,RIM[2]],3.4,180,()=>{FX.netT=performance.now()/1000;nmSnd('dunk');tw(320,k=>c.y=.8*(1-k),()=>c.pose='stand');fly([RIM[0],3.0,RIM[2]],[.2,.12,2.3],2.0,320)})},160);res(true,'nmOop')}
   T.end=1})},110)};
 later(setup,250)}

/* ---------- 3. Beat the press: three lanes up the floor, dodge the traps, finish at the rim (Speed + Handles) ---------- */
function mgPress(){const q=MG.spec.q,LN=[-2.5,0,2.5],v=2.35,gap=2.5+1.5*q,Z0=14.2,Z1=3.4;
 g3frame(`<span id="k3">${t('km_press')}</span>`,'',pxBtns([t('nmLeft'),t('nmRight')]));const sc=sc3({});
 let me,lane=1,rows=[],hits=0,inv=0,done=false,last=0,end=false;
 me=ME({x:0,z:Z0,pose:'dribble'});sc.ball={p:[0,1,Z0],show:true,hold:0,mode:'dribble',spin:0};
 for(let z=Z0-3.2;z>Z1+.8;z-=gap*(.85+R()*.3)){const open=ri(0,2),two=R()<.55-.3*q,ls=[0,1,2].filter(l=>l!==open),use=two?ls:[pick(ls)];
  rows.push({z,ls:use,pl:use.map(l=>OPP({x:LN[l],z,pose:'guard',look:randLook(),num:ri(0,55)}))})}
 sc.pl=[me,...rows.flatMap(r=>r.pl)];const cam=()=>({p:[me.x*.35,3.3,me.z+5.4],t:[me.x*.25,1.3,me.z-4.5]});sc.cam=cam();
 const move=d=>{if(end)return;const nl=clamp(lane+d,0,2);if(nl===lane)return;lane=nl;nmSnd('whoosh');movePl(me,{x:LN[lane]},150)};
 MG.tap=j=>move(j?1:-1);const cv=document.getElementById('cv3');let sx=null;if(cv){cv.style.touchAction='none';cv.addEventListener('pointerdown',e=>sx=e.clientX);cv.addEventListener('pointerup',e=>{if(sx!=null&&Math.abs(e.clientX-sx)>18)move(e.clientX>sx?1:-1);sx=null})}
 pxCap(t('nmDodge'));
 const stop=ok=>{end=true;pxCap('');if(ok){fb('nmHalf',true);nmSnd('cheer');nmBuzz(30);nmDunk(sc,me,()=>later(()=>mgEnd({ok:true,score:Math.max(.5,1-hits*.35)}),700))}
  else{fb('nmTrap',false);me.pose='stand';sc.ball.hold=sc.pl.indexOf(rows.find(r=>Math.abs(r.z-me.z)<1.2)?.pl[0]||me);later(()=>mgEnd({ok:false,score:clamp((Z0-me.z)/(Z0-Z1),0,.6)}),1100)}};
 const loop=now=>{if(done)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
  if(!end){me.z-=v*dt;inv=Math.max(0,inv-dt);sc.cam=cam();
   rows.forEach(r=>r.pl.forEach(p=>{if(Math.abs(p.z-me.z)<3)p.pose='guard'}));
   if(!inv)for(const r of rows){if(Math.abs(r.z-me.z)<.42&&r.ls.includes(lane)){hits++;inv=1;nmSnd('clank');nmBuzz(60);fb('nmTrap',false);r.pl.forEach(p=>p.pose='jump');if(hits>=2){stop(false);break}}}
   if(!end&&me.z<=Z1)stop(true)}
  if(!end||hits<2)MG.raf=requestAnimationFrame(loop)};
 later(()=>{last=0;MG.raf=requestAnimationFrame(loop)},450)}

/* ---------- 4. Box out: hold him in the green while he pushes, then the rebound (Size + Bounce) ---------- */
function mgBoxout(){const q=MG.spec.q,dur=5.5,zw=.22+.24*q,amp=1.35-.62*q;
 g3frame(`<span id="k3">${t('nmHold')}</span>`,'',`<div class="pxbtns n2"><button class="btn pxb" id="pd0">${t('nmLeft')}</button><button class="btn pxb" id="pd1">${t('nmRight')}</button></div>`);
 document.querySelector('#mg .cv3').insertAdjacentHTML('beforeend',`<div class="hmeter"><i class="hz" style="left:${50-zw*50}%;width:${zw*100}%"></i><i class="hk" id="hk"></i><i class="hf" id="hf"></i></div>`);
 const sc=sc3({}),me=ME({x:0,z:2.9,pose:'guard',view:'front'}),op=OPP({x:0,z:3.75,pose:'guard',view:'back'}),sh=OPP({x:.2,z:5.8,pose:'shoot',view:'back',look:randLook(),num:ri(0,55)});
 sc.pl=[me,op,sh];sc.ball={p:[.2,2.4,5.8],show:true,hold:null,spin:0};sc.cam={p:[3.4,4.4,10.2],t:[0,1.7,2.6]};
 let x=0,vv=0,inp=0,tt=0,inZ=0,end=false,k1=R()*6,k2=R()*6,kick=0,kickT=1.2,last=0;
 [0,1].forEach(j=>{const b=document.getElementById('pd'+j);if(!b)return;const on=e=>{e.preventDefault();inp=j?1:-1},off=()=>{if(inp===(j?1:-1))inp=0};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
 MG.tap=null;pxCap(t('nmHoldC'));
 later(()=>{sh.pose='stand';nmSnd('whoosh');fly([.2,2.4,5.8],[RIM[0]+.12,3.2,RIM[2]+.1],4.6,900,()=>{FX.rimT=performance.now()/1000;FX.rimA=.04;nmSnd('clank')})},400);
 const loop=now=>{const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!end){tt+=dt;kickT-=dt;if(kickT<=0){kick=(R()<.5?-1:1)*(1.2+R()*1.3);kickT=.9+R()*1.1}kick*=Math.pow(.15,dt);
   const push=(Math.sin(tt*1.7+k1)*.7+Math.sin(tt*3.1+k2)*.4+kick)*amp;vv+=(push+inp*1.9-vv*2.2)*dt*2.2;x=clamp(x+vv*dt,-1,1);if(Math.abs(x)<=zw)inZ+=dt;
   op.x=x*1.25;op.z=3.75-Math.max(0,Math.abs(x)-zw)*1.3;me.x=-x*.25;
   if(tt>1.4&&tt<dur){const b=sc.ball;b.p=[RIM[0]+Math.sin(tt*9)*.18,3.2+Math.abs(Math.sin(tt*6))*.25,RIM[2]+.1]}
   const hk=document.getElementById('hk');if(hk)hk.style.left=(50+x*50)+'%';const hf=document.getElementById('hf');if(hf)hf.style.width=Math.min(100,inZ/(dur*.62)*100)+'%';
   if(tt>=dur){end=true;const ok=inZ/dur>=.62;pxCap('');const w=ok?me:op;w.pose='jump';tw(420,k=>w.y=Math.sin(k*Math.PI)*.75);
    fly(sc.ball.p.slice(),[w.x,w.h*1.15,w.z],3.5,380,()=>{sc.ball.hold=sc.pl.indexOf(w);sc.ball.mode='up'});
    if(ok){nmSnd('cheer');nmBuzz(30)}else nmSnd('clank');fb(ok?'nmBoard':'nmLostB',ok);later(()=>mgEnd({ok,score:inZ/dur}),1400)}}
  if(!end)MG.raf=requestAnimationFrame(loop)};
 MG.raf=requestAnimationFrame(loop)}

/* ---------- 5. Timeout huddle: keep four teammates locked in (Leadership + IQ) ---------- */
function mgHuddle(){const q=MG.spec.q,dur=9,dr=(1.35-.6*q),S=C&&C.S,tm=S&&T[S.team]&&T[S.team][sp()];
 const names=(tm?tm.E.concat(tm.L).map(p=>lastN(p.n)):[]).slice(0,4);while(names.length<4)names.push(['Reed','Cole','Banks','Moss'][names.length]);
 g3frame(`<span id="k3">${t('km_huddle')}</span>`,'',pxBtns(names.map(n=>esc(n.toUpperCase().slice(0,10)))));
 const box=document.querySelector('#mg .cv3');box.insertAdjacentHTML('beforeend',`<div class="hudb" id="hudb">${names.map((n,i)=>`<div><i id="hb${i}"></i></div>`).join('')}</div>`);
 const sc=sc3({}),me=ME({x:0,z:11.6,pose:'stand',view:'back'}),spots=[[-2.1,9.6],[-.75,9.0],[.75,9.0],[2.1,9.6]];
 const P_=names.map((n,i)=>({p:mate({x:spots[i][0],z:spots[i][1],pose:'stand',view:'front'}),m:.75+R()*.2,r:(.09+R()*.06)*dr,cr:0,pu:0}));
 sc.pl=[me,...P_.map(o=>o.p)];sc.ball={p:[0,1,11],show:false,hold:null,spin:0};sc.cam={p:[0,4.4,15.4],t:[0,1.3,9.4]};
 let tt=0,cd=0,end=false,crT=1.2,last=0;pxCap(t('nmFire'));
 MG.tap=j=>{if(end||cd>0)return;const o=P_[j];o.m=Math.min(1,o.m+.36);o.pu=.35;o.p.pose='catch';cd=.16;nmSnd('bounce')};
 const loop=now=>{const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(!end){tt+=dt;cd=Math.max(0,cd-dt);crT-=dt;if(crT<=0){const o=pick(P_);o.cr=1.6;crT=1.4+R()*1.4-q*.4}
   P_.forEach((o,i)=>{o.cr=Math.max(0,o.cr-dt);o.m-=o.r*(o.cr>0?3:1)*dt;if(o.pu>0){o.pu-=dt;if(o.pu<=0)o.p.pose='stand'}
    if(o.cr>0){o.p.pose='jump';o.p.y=Math.abs(Math.sin(now/90))*.18}else if(o.p.pose==='jump'){o.p.pose='stand';o.p.y=0}
    const b=document.getElementById('hb'+i);if(b){b.style.width=Math.max(0,o.m*100)+'%';b.className=o.m>.5?'g':o.m>.25?'y':'r'}
    const bt=document.getElementById('pd'+i);if(bt)bt.classList.toggle('hot',o.cr>0||o.m<.25)});
   const out=P_.find(o=>o.m<=0);if(out){end=true;pxCap('');out.p.pose='stand';nmSnd('clank');nmBuzz(60);fb('nmLostH',false);later(()=>mgEnd({ok:false,score:Math.min(.6,tt/dur)}),1200)}
   else if(tt>=dur){end=true;pxCap('');P_.forEach(o=>{o.p.pose='jump';tw(400,k=>o.p.y=Math.sin(k*Math.PI)*.4)});nmSnd('cheer');nmBuzz(30);fb('nmLocked',true);const avg=P_.reduce((a,o)=>a+o.m,0)/4;later(()=>mgEnd({ok:true,score:clamp(.5+avg*.5,0,1)}),1300)}}
  if(!end)MG.raf=requestAnimationFrame(loop)};
 MG.raf=requestAnimationFrame(loop)}

/* ---------- register: key moments, position lists, renderers ---------- */
Object.assign(PX3,{combo:()=>mgCombo(),lob:()=>mgLob(),press:()=>mgPress(),boxout:()=>mgBoxout(),huddle:()=>mgHuddle()});
addEventListener('DOMContentLoaded',()=>{if(typeof KMS==='undefined'||KMS.combo)return;
 Object.assign(KMS,{combo:{k:'combo',tr:[3,8]},lob:{k:'lob',tr:[2,8]},press:{k:'press',tr:[5,3]},boxout:{k:'boxout',tr:[7,6]},huddle:{k:'huddle',tr:[9,8]}});
 ['combo','lob','press','huddle'].forEach(k=>{if(!KMT.E.includes(k))KMT.E.push(k)});['lob','boxout','huddle','press'].forEach(k=>{if(!KMT.L.includes(k))KMT.L.push(k)})});
/* "simple" minigame setting turns everything into a jump shot: keep the new games playable there too */
/* rotation: each key moment draws from the ones not played yet; once all have come up, the cycle starts again (across seasons) */
makeKM=function(o){const S=C.S,all=KMT[C.pos]||KMT.E;C.kmRot=(C.kmRot||[]).filter(k=>all.includes(k));let pool=all.filter(k=>!C.kmRot.includes(k));if(!pool.length){C.kmRot=[];pool=all.slice()}
 const ty=pick(pool);C.kmRot.push(ty);return{t:'km',ty,o,x:S.k==='col'?ri(58,74):ri(98,118),s:ri(4,14)}};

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
