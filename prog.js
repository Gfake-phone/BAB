/* Player progression, 2K style: one summer update for every NBA player.
   Growth until the mid-20s (toward the player's potential), a peak at 27–29, then a decline that speeds up after 32.
   Minutes, work ethic (personality), the GM's coach and training, and luck (breakouts, sudden drops) move it. */
(function(){
 const BASE=a=>a<=19?3.2:a<=20?3:a<=21?2.6:a<=22?2.2:a<=23?1.8:a<=24?1.3:a<=25?.9:a<=26?.6:a<=27?.3:a<=29?0:a===30?-.3:a===31?-.7:a===32?-1.1:a===33?-1.6:a===34?-2.2:a===35?-2.9:-3.6;
 window.progPhase=a=>a<=24?'grow':a<=26?'late':a<=29?'peak':a<=32?'fade':'decline';
 window.progPhaseL=a=>({grow:GLp('In crescita','Growing'),late:GLp('Ultimi margini','Late growth'),peak:GLp('Nel picco','In his prime'),fade:GLp('Inizia a calare','Starting to fade'),decline:GLp('In declino','Declining')})[progPhase(a)];
 /* players from the real rosters have no potential: young ones get one from age and overall */
 /* talent (1–5 stars): how much a player gets out of each summer */
 window.progTal=function(q){if(q.tal==null){const h=(typeof hsh==='function'?hsh('tal'+q.n)%10000/10000:Math.random()),o=faO(q);let t=h<.15?1:h<.45?2:h<.75?3:h<.93?4:5;if(o>=90&&t<5)t++;if(o>=85&&t<3)t=3;q.tal=t}return q.tal};
 window.progTalL=t=>[GLp('Limitato','Limited'),GLp('Nella media','Average'),GLp('Buono','Good'),GLp('Ottimo','Great'),GLp('Fenomeno','Phenom')][t-1];
 window.progStars=t=>'★'.repeat(t)+'☆'.repeat(5-t);
 window.progPot=function(q){if(q.pot==null){const a=faAge(q),o=faO(q),h=(typeof hsh==='function'?hsh('pot'+q.n)%1000/1000:Math.random());q.pot=a<=26?Math.min(99,o+Math.max(1,Math.round((27-a)*2.1+(h-.35)*6+(progTal(q)-3)*1.5))):o}return q.pot};
 const MP_FULL=2400,MINS=[34,34,33,32,31,26,22,18,14,8];
 /* every GM game adds minutes to the players in the rotation (injured players are out of it) */
 if(typeof gmRec==='function'){const _rec=gmRec;gmRec=function(x,win){try{if(C.mode==='gm')gmRot(x).slice(0,10).forEach((q,i)=>{q.mp=(q.mp||0)+MINS[i]*(.9+R()*.2)})}catch(e){}return _rec.apply(this,arguments)}}
 window.progMinProj=(q,x)=>{const r=x&&C.gs&&C.gs.rec&&C.gs.rec[x],gp=r?r.w+r.l:0;return gp?Math.round((q.mp||0)*82/gp):Math.round(q.mp||0)};
 window.progMinBonus=(q,x)=>{const m=progMinProj(q,x),a=faAge(q);if(a>27)return null;return Math.round((clamp(m/MP_FULL,0,1.15)-.35)*2.8*10)/10};
 window.faDev=function(q,x){const a=faAge(q),o=faO(q),pot=progPot(q),gm=C.mode==='gm'&&C.gm,mine=gm&&x===C.gm.team,ctx=window._progCtx||{};
  const per=typeof persOf==='function'?persOf(q):'calm';let d=BASE(a),why;const tal=progTal(q);
  if(d>0){const gap=pot+Math.max(0,tal-3)-o;d=gap<=0?(R()<.1+.05*tal?1:0):d*clamp(gap/5,.35,1.5)*(.55+.15*tal)}
  if(d<0){d*=1.15-.07*tal;if(o>=88)d*=.7;if(per==='pro'||per==='leader'||per==='mentor')d*=.8}
  /* minutes: young players in the rotation grow faster, the ones stuck on the bench or without a team slower */
  /* minutes: the more a player plays, the more he can improve (GM: real minutes of the season; elsewhere: his place in the depth chart) */
  const mpf=gm?clamp((q.mp||0)/MP_FULL,0,1.15):null;
  if(mpf!=null){if(a<=27)d+=(mpf-.35)*2.8;else if(d<0&&mpf>.5)d*=.9;q.mpL=Math.round(q.mp||0);q.mp=0}
  else if(a<=25){const rk=x?faAllQ(x).slice().sort((u,v)=>faO(v)-faO(u)).indexOf(q):99;d+=rk<0?0:rk<8?.4:rk<11?0:-.4}
  if(a<=25){if(per==='pro')d+=.5;if(per==='ego')d-=.3}
  if(mine&&a<=25){d+=((C.gm.coach&&C.gm.coach.r[0])||5)*.2-1;d+=(ctx.dev||0)*.8;if(a<=23)d+=Math.min(2,ctx.ld||0)*.25}
  d+=gauss()*(per==='hot'?1.6:1.1);
  if(a<=24&&R()<.015+.012*tal){d=ri(3,6);q.pot=Math.min(99,pot+2);why='boom'}
  else if(a>=31&&R()<.07){d-=ri(2,4);why='drop'}
  d=Math.round(d);if(!why&&d>0&&o+d>pot+1+Math.max(0,tal-3))d=Math.max(0,pot+1+Math.max(0,tal-3)-o);
  why=why||(d>0?'grow':d<0?(a>=30?'age':'dip'):'same');
  if(d)faSetO(q,o+d);q.pg={si:C.si,d:faO(q)-o,why}};
 window.progWhy=k=>({boom:'💥 '+GLp('Esplosione','Breakout'),drop:'📉 '+GLp('Crollo','Sharp drop'),grow:'📈 '+GLp('Crescita','Growth'),age:'⏳ '+GLp('Età','Age'),dip:'↘ '+GLp('Passo indietro','Step back'),same:'= '+GLp('Stabile','Steady')})[k]||'';
})();
