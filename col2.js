/* Hoop Builder — college extras: recruit stars and the boost they give, BPI / AP rankings on offers,
   live mini-simulation of the conference tournament and NCAA games. Loaded last. */
Object.assign(I18N.en,{rcT:'RECRUIT PROFILE',rcOv:'OVERALL',rcPos:v=>v.p,rcCol:'COLLEGE OVR',rcBoost:'THE COLLEGE BOOST',rcTrait:'TRAIT',rcNba:'NBA',rcColl:'COLLEGE',
 rcBD:v=>`Against college competition your grades play higher. ${v.s} star${v.s===1?'':'s'} add${v.s===1?'s':''} ${v.b}; it all comes off when you enter the NBA Draft.`,rcB5:'one more grade on every trait (not Size)',rcB4:'one more grade on your three best traits',rcB0:'nothing extra',
 rcUp:v=>`Up ${v.n} grade${v.n===1?'':'s'}`,rcAlr:'Already S',rcSame:'No change',rcSum:v=>`${v.a} OVR → ${v.b} college OVR · ${v.s}-star recruit`,rcConf:'CONF',
 lvT:'LIVE',lvH:v=>v.h===1?'1st half':v.h===2?'2nd half':'Final',lvSl:'SLOWEST',lvS:'SLOW',lvF:'FAST',lvSk:'SKIP TO FINAL',lvGo:'CONTINUE',lvFin:'FINAL',lvNeutral:'Neutral site',
 lv3:v=>`${v.n} hits a three`,lv2:v=>`${v.n} scores inside`,lv1:v=>`${v.n} at the line`,lvYou:'you'});
Object.assign(I18N.it,{rcT:'PROFILO DEL RECLUTA',rcOv:'GENERALE',rcPos:v=>v.p,rcCol:'OVR AL COLLEGE',rcBoost:'IL BONUS DEL COLLEGE',rcTrait:'ATTRIBUTO',rcNba:'NBA',rcColl:'COLLEGE',
 rcBD:v=>`Contro i giocatori del college i tuoi voti valgono di più. ${v.s===1?'La tua stella aggiunge':`Le tue ${v.s} stelle aggiungono`} ${v.b}; tutto torna normale quando entri al Draft NBA.`,rcB5:'un grado in più su ogni attributo (non la Stazza)',rcB4:'un grado in più sui tuoi tre attributi migliori',rcB0:'niente in più',
 rcUp:v=>`Su di ${v.n} ${v.n===1?'grado':'gradi'}`,rcAlr:'Già S',rcSame:'Invariato',rcSum:v=>`${v.a} OVR → ${v.b} OVR al college · recluta da ${v.s} ${v.s===1?'stella':'stelle'}`,rcConf:'CONF',
 lvT:'LIVE',lvH:v=>v.h===1?'1° tempo':v.h===2?'2° tempo':'Finale',lvSl:'LENTISSIMO',lvS:'LENTO',lvF:'VELOCE',lvSk:'SALTA ALLA FINE',lvGo:'CONTINUA',lvFin:'FINALE',lvNeutral:'Campo neutro',
 lv3:v=>`${v.n} segna da tre`,lv2:v=>`${v.n} segna da sotto`,lv1:v=>`${v.n} in lunetta`,lvYou:'tu'});

/* ---------- recruit stars and their boost ---------- */
const rcStarsOf=o=>o>=62?5:o>=57?4:o>=52?3:o>=47?2:1;
function rcStars(){if(!C)return 3;if(C.rStars==null&&C.start==='col'&&!C.conv)C.rStars=rcStars0();return C.rStars||rcStars0()}
function rcStars0(){return rcStarsOf(typeof oCv==='function'?oCv():60)}
/* traits that get the star bonus (index 7 = Size never does) */
function rcBonus(){const s=rcStars(),b=new Array(10).fill(0);if(s>=5){for(let i=0;i<10;i++)if(i!==7)b[i]=1}
 else if(s===4){const top=[...Array(10).keys()].filter(i=>i!==7).sort((a,b)=>C.cur[b]-C.cur[a]).slice(0,3);top.forEach(i=>b[i]=1)}return b}
const rcInCol=()=>C&&C.S&&C.S.k==='col';
const _effRc=effR;effR=function(){const r=_effRc.apply(this,arguments);if(!rcInCol())return r;const b=C.rBonus||rcBonus();return r.map((v,i)=>clamp(v+(b[i]||0),0,11))};
const GRL=(()=>{const L=[];for(let l=0;l<=11.0001;l+=.02){const g=GR[l];if(L[L.length-1]!==g)L.push(g)}return L})();
const grIdx=g=>GRL.indexOf(g);
function rcRank(o){const h=hsh((C.name||'')+(C.id||''))%7;return clamp(Math.round(Math.pow(Math.max(0,80-o),1.55)*1.3)+1+h,1,300)}
function rcCard(){if(!C||C.start!=='col'||C.conv)return'';const o=oCv(),oc=oC(),s=rcStars(),rk=rcRank(o),pr=Math.max(1,Math.round(rk/3.2)),b=rcBonus(),it=P.lang==='it';
 const posN=typeof roleTag==='function'?roleTag(myRole()):'';const lx=LX(),names=lx.tr[C.pos];
 const rows=[...Array(10).keys()].map(i=>{const nb=cvR(C.cur[i]),cl=Math.min(11,C.cur[i]+b[i]),gN=GR[nb],gC=GR[cl],up=grIdx(gC)-grIdx(gN);
  const note=i===7&&!b[i]&&gN===gC?t('rcSame'):gN==='S'?t('rcAlr'):up<=0?t('rcSame'):t('rcUp',{n:up});
  return`<div class="rcr"><span><b>${esc(names[i])}</b><small>${note}</small></span><em class="g ${gcls(nb)}">${gN}</em><i>→</i><em class="g ${gcls(cl)}${gC!==gN?' up':''}">${gC}</em></div>`}).join('');
 return`<section class="card rcc"><div class="mmk">${t('rcT')}</div><div class="rcst">${'★'.repeat(s)}<span>${'★'.repeat(5-s)}</span></div>
 <div class="ptl rcpt"><div class="pt"><small>${t('rcOv')}</small><b>#${rk}</b></div><div class="pt"><small>${esc(posN)}</small><b>#${pr}</b></div><div class="pt"><small>${t('rcCol')}</small><b>${oc}</b></div></div>
 <div class="mmk" style="margin-top:12px">${t('rcBoost')}</div><p class="small mute">${t('rcBD',{s,b:t(s>=5?'rcB5':s===4?'rcB4':'rcB0')})}</p>
 <div class="rch"><span>${t('rcTrait')}</span><em>${t('rcNba')}</em><i></i><em>${t('rcColl')}</em></div>${rows}<p class="small mute">${t('rcSum',{a:o,b:oc,s})}</p></section>`}

/* ---------- BPI and AP rankings ---------- */
function rkTable(){const key=(C&&C.si)||0;if(rkTable.k===key&&rkTable.v)return rkTable.v;const L=COLLEGES.map(c=>{const r=csRand(hsh(c[0]+'bpi'+key));return{n:c[0],s:c[2]*1.0+r()*2.2}}).sort((a,b)=>b.s-a.s);
 const v={};L.forEach((x,i)=>{const r=csRand(hsh(x.n+'ap'+key));const ap=i+1+Math.round((r()-.5)*6);v[x.n]={bpi:i+1,ap:ap>=1&&ap<=25?ap:0}});rkTable.k=key;rkTable.v=v;return v}
const _scRec=scRecruit;scRecruit=function(){let h=_scRec.apply(this,arguments);try{const R_=rkTable();
 h=h.replace(/<button class="ocard([^"]*)" style="--oc:[^"]*" data-n="([^"]*)"([\s\S]*?)<span class="oconf">([^<]*)<\/span>/g,(m,cl,n,mid,cf)=>{const nm=n.replace(/&amp;/g,'&').replace(/&#39;/g,"'"),x=R_[nm]||{bpi:'–',ap:0};
  return m.replace(`<span class="oconf">${cf}</span>`,`<span class="oconf">${cf}</span><span class="orank">BPI ${x.bpi} · AP ${x.ap||'–'}</span>`)});
 const i=h.indexOf('<div class="ostack">');if(i>=0)h=h.slice(0,i)+rcCard()+h.slice(i)}catch(e){console.error(e)}return h};
/* the boost is fixed once you sign; it stays through your college years */
const _chooseC=chooseCollege;chooseCollege=function(n){try{if(C.start==='col'&&!C.conv){if(C.rStars==null)C.rStars=rcStars0();if(!C.rBonus)C.rBonus=rcBonus()}}catch(e){}return _chooseC.apply(this,arguments)};

/* ---------- live mini simulation of college postseason games ---------- */
const LV={};
function lvScore(win,ln){const a=ri(66,86),d=ri(1,17),w=a,l=Math.max(48,a-d);return win?[w,l]:[l,w]}
function lvEvents(us,them,myPts){const ev=[];const add=(side,tot)=>{let rem=tot;while(rem>0){const c=rem>=3&&R()<.3?3:rem>=2&&R()<.82?2:1;ev.push({side,p:c});rem-=c}};add(0,us);add(1,them);
 ev.forEach(e=>e.t=R()*2400);ev.sort((a,b)=>a.t-b.t);
 /* keep the end honest: the last basket goes to the winner */
 let mine=0;ev.filter(e=>e.side===0).forEach(e=>{if(mine<myPts&&R()<.45){e.me=1;mine+=e.p}});return ev}
function lvOpen(r){const S=C.S,isConf=r.lv==='conf',g=r.gl&&r.gl[r.gl.length-1],[us,them]=g?[g.us,g.th]:lvScore(r.win),ln=S.post&&S.post.PL&&S.post.PL[S.post.PL.length-1],my=g?g.pts:ln?ln.pts:0;
 Object.assign(LV,{r,us,them,ev:lvEvents(us,them,my),i:0,t:0,sp:110,a:0,b:0,log:[],last:0,raf:0,done:false});
 const el=document.createElement('div');el.id='lv';el.className='lv';document.body.appendChild(el);document.body.classList.add('lvon');lvDraw();LV.raf=requestAnimationFrame(lvTick)}
function lvTick(now){if(!document.getElementById('lv'))return;const dt=LV.last?Math.min(.1,(now-LV.last)/1000):0;LV.last=now;
 if(!LV.done&&LV.sp>0){LV.t=Math.min(2400,LV.t+dt*LV.sp);let ch=0;while(LV.i<LV.ev.length&&LV.ev[LV.i].t<=LV.t){const e=LV.ev[LV.i++];e.side?LV.b+=e.p:LV.a+=e.p;e.sc=e.side?LV.b:LV.a;LV.log.unshift(e);ch=1}
  if(LV.t>=2400){while(LV.i<LV.ev.length){const e=LV.ev[LV.i++];e.side?LV.b+=e.p:LV.a+=e.p;e.sc=e.side?LV.b:LV.a;LV.log.unshift(e)}LV.done=true;ch=1;try{snd&&snd(LV.r.win?'cheer':'groan',.7)}catch(e){}}
  if(ch&&!LV.done)try{snd&&snd('bounce',.25)}catch(e){}lvDraw(true)}
 LV.raf=requestAnimationFrame(lvTick)}
function lvFinish(){LV.t=2400;while(LV.i<LV.ev.length){const e=LV.ev[LV.i++];e.side?LV.b+=e.p:LV.a+=e.p;e.sc=e.side?LV.b:LV.a;LV.log.unshift(e)}if(!LV.done){LV.done=true;try{snd&&snd(LV.r.win?'cheer':'groan',.7)}catch(e){}}}
/* skip ends the game at once; speed buttons only change the speed */
function lvSet(sp){if(sp==='skip'){lvFinish()}else LV.sp=sp;lvDraw()}
function lvClose(){cancelAnimationFrame(LV.raf);const e=document.getElementById('lv');if(e)e.remove();document.body.classList.remove('lvon');render()}
function lvClock(){const tt=LV.t,h=tt<1200?1:2,rem=LV.done?0:(h===1?1200-tt:2400-tt),m=Math.floor(rem/60),s=Math.floor(rem%60);return LV.done?t('lvFin'):`${t('lvH',{h})} · ${m}:${String(s).padStart(2,'0')}`}
function lvDraw(fast){const e=document.getElementById('lv');if(!e)return;if(!C||!C.S){cancelAnimationFrame(LV.raf);e.remove();return}
 if(fast&&!LV.done&&e.querySelector('.lvctl')){const tmp=document.createElement('div');tmp.innerHTML=lvHTML();['.lvbox','.lvpl'].forEach(q=>{const a=e.querySelector(q),b=tmp.querySelector(q);if(a&&b&&a.innerHTML!==b.innerHTML)a.innerHTML=b.innerHTML});return}
 e.innerHTML=lvHTML()}
function lvHTML(){const S=C.S,r=LV.r,me=S.team,op=r.o,P_=S.post,isConf=r.lv==='conf',it=P.lang==='it';
 const title=(typeof rName==='function'?rName(r,'col'):'')||'',kick=isConf?(it?'TORNEO ':'')+(COL[me]?COL[me].cf:'')+(it?'':' TOURNAMENT'):'NCAA',seedMe=isConf?'':(P_.seed||''),seedOp=isConf?'':Math.max(1,17-(P_.seed||8));
 const nm=x=>esc(x),cr=x=>typeof crest==='function'?crest(x,40):'';const lead=LV.a>LV.b?0:LV.b>LV.a?1:-1;
 const plays=LV.log.slice(0,5).map(ev=>{const who=ev.side?op:me,n=ev.me?C.name.split(' ').slice(-1)[0]+' ('+t('lvYou')+')':who;return`<div class="lvp ${ev.side?'th':'us'}"><b>${ev.sc}</b><span>${esc(t(ev.p===3?'lv3':ev.p===2?'lv2':'lv1',{n}))}</span></div>`}).join('');
 const btn=(lab,sp)=>`<button type="button" class="${LV.sp===sp&&!LV.done?'on':''}" onclick="lvSet(${typeof sp==='string'?`'${sp}'`:sp})">${lab}</button>`;
 return`<div class="lvin"><div class="lvk">${esc(kick)} · ${esc(title)}</div><div class="lvbox"><div class="lvtop"><span>${t('lvNeutral')}</span>${LV.done?`<b class="fin">${t('lvFin')}</b>`:`<b class="live">● ${t('lvT')}</b>`}</div>
 <div class="lvsc"><div class="lvtm ${lead===0?'ld':''}">${cr(me)}<small>${seedMe}</small><b>${LV.a}</b><span>${nm(me)}</span></div><div class="lvvs">VS<small>${lvClock()}</small></div><div class="lvtm r ${lead===1?'ld':''}">${cr(op)}<small>${seedOp}</small><b>${LV.b}</b><span>${nm(op)}</span></div></div>
 <div class="lvbar"><i style="width:${(LV.t/2400*100).toFixed(1)}%"></i></div></div>
 ${LV.done?`<button class="btn pri big full" onclick="lvClose()">${t('lvGo')}</button>`:`<div class="lvctl">${btn(t('lvSl'),12)}${btn(t('lvS'),30)}${btn('❚❚',0)}${btn(t('lvF'),110)}${btn(t('lvSk'),'skip')}</div>`}
 <div class="lvpl">${plays}</div></div>`}
const _prLv=playRound;playRound=function(){const S=C.S,P_=S&&S.post,r=P_&&P_.rounds[P_.idx];const was=r&&r.done;const out=_prLv.apply(this,arguments);
 try{if(S&&S.k==='col'&&r&&!was&&r.done&&!r.lvShown&&!document.body.classList.contains('noanim')){r.lvShown=1;save();lvOpen(r)}}catch(e){console.error(e)}return out};
