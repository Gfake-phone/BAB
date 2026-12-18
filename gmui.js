/* GM season screen, simpler: one hub with tabs instead of four stacked cards,
   standings around your team (full table on request), no repeated numbers. */
(function(){if(typeof gmTabSeason!=='function')return;
 const L=(a,b)=>GL(a,b);
 const HUB=[['own','🏢',()=>L('Proprietario','Owner')],['trn','🏋️',()=>L('Allenamento','Training')],['riv','⚔️',()=>L('Rivalità','Rivalry')],['feed','📱','Social']];
 window.gmHub=k=>{ui.ghub=k;render()};window.gmStAll=()=>{ui.gstAll=!ui.gstAll;render()};
 const _ts=gmTabSeason;gmTabSeason=function(){const h=_ts.apply(this,arguments);if(C.mode!=='gm'||!C.gs)return h;
  try{const tp=document.createElement('template');tp.innerHTML=h;const R_=tp.content;
   /* the team OVR tile repeats the 2K strip */
   const tiles=R_.querySelector('.gtiles');if(tiles&&R_.querySelector('.g2k')&&tiles.children.length===3){tiles.children[1].remove();tiles.classList.add('two')}
   /* hub */
   const grid=R_.querySelector('.s5grid:not(.car)');if(grid){const cards={};HUB.forEach(([k])=>{const c=grid.querySelector('.s5c.'+k);if(c)cards[k]=c});
    const keys=HUB.filter(([k])=>cards[k]);let cur=ui.ghub&&cards[ui.ghub]?ui.ghub:keys[0]&&keys[0][0];
    const seg=document.createElement('div');seg.className='ghub';seg.innerHTML=keys.map(([k,ic,lb])=>`<button class="${k===cur?'on':''}" onclick="gmHub('${k}')"><i>${ic}</i><span>${lb()}</span></button>`).join('');
    const box=document.createElement('div');box.className='ghubb';if(cur)box.appendChild(cards[cur]);
    grid.replaceWith(seg);seg.after(box)}
   /* standings: 5 rows around you */
   const st=R_.querySelector('.gstand');if(st&&!ui.gstAll){const rows=[...st.querySelectorAll('.gsr')],i=rows.findIndex(r=>r.classList.contains('gme'));
    if(i>=0&&rows.length>7){const a=Math.max(0,Math.min(i-2,rows.length-5)),b=a+5;rows.forEach((r,j)=>{if(j<a||j>=b)r.remove()})}}
   if(st){const bt=document.createElement('button');bt.className='gmore';bt.setAttribute('onclick','gmStAll()');bt.textContent=ui.gstAll?L('▲ Mostra meno','▲ Show less'):L('▼ Classifica completa','▼ Full standings');st.after(bt)}
   const d=document.createElement('div');d.appendChild(R_.cloneNode(true));return d.innerHTML}catch(e){console.error(e);return h}};
})();
