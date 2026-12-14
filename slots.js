/* Save slots: 3 Hoop Builder careers and 3 GM franchises, each one can be continued, started or deleted on its own.
   The 3D look of each career is kept apart too (the creator's bridge is parked per career id when you switch). */
(function(){
 const BASE={hb:'leggenda_v2',gm:'leggenda_gm_v1'},N=3;
 const raw=(m,i)=>store.raw(slotKey(BASE[m],i));
 const C3K='nba_career_player_v1';
 function parkBridge(){try{const b=window.NBA_PLAYER_BRIDGE;if(b&&b.careerId)localStorage.setItem(C3K+'@'+b.careerId,JSON.stringify(b))}catch(e){}}
 function loadBridge(id){try{const s=id&&localStorage.getItem(C3K+'@'+id);if(s){localStorage.setItem(C3K,s);window.NBA_PLAYER_BRIDGE=JSON.parse(s)}}catch(e){}}
 function loadCareer(){C=store.get(LS);if(C){try{if(C.look)C.look=normLook(C.look);migTier(C);migAttr(C)}catch(e){}loadBridge(C.id)}}
 const ph=p=>({look:GL('Creazione','Creating'),build:GL('Creazione','Creating'),built:GL('Pronto','Ready'),recruit:GL('Reclutamento','Recruiting'),ready:GL('Pre-stagione','Preseason'),season:GL('In stagione','In season'),sdone:GL('Fine stagione','Season over'),combine:'Combine',draft:'Draft',fa:'Free agency',retired:GL('Ritirato','Retired')})[p]||p;
 function hbInfo(c){if(!c||!c.name)return null;let o='';try{o=c.cur&&c.pos?ovr(c.pos,c.cur):''}catch(e){}
  const tm=c.nba&&T[c.nba.t]?T[c.nba.t].name:c.col&&COL[c.col]?COL[c.col].n:'';
  return{t:c.name,a:[c.role||'',o?'OVR '+o:'',c.age?c.age+' '+GL('anni','yrs'):''].filter(Boolean).join(' · '),b:[tm,ph(c.phase),c.hist&&c.hist.length?c.hist.length+' '+GL('stagioni','seasons'):''].filter(Boolean).join(' · '),c:c.nba&&T[c.nba.t]?T[c.nba.t].c1:c.col&&COL[c.col]?COL[c.col].c:'#ffb627',ret:c.phase==='retired'}}
 function gmInfo(c){if(!c||c.mode!=='gm'||!c.gm)return null;const g=c.gm;if(!g.team||g.stage==='setup')return{t:GL('Squadra in creazione','Team being set up'),a:GL('Scelta squadra non finita','Team pick not finished'),b:'',c:'#ff2e63'};
  const r=c.gs&&c.gs.rec&&c.gs.rec[g.team];const y=2026+(c.si||0);
  return{t:T[g.team].name,a:[`${y}-${String(y+1).slice(2)}`,r?r.w+'-'+r.l:'',g.coach?'Coach '+g.coach.n:''].filter(Boolean).join(' · '),b:[(g.hist||[]).length?(g.hist.length+' '+GL('stagioni concluse','seasons done')):GL('Prima stagione','First season'),g.fired?GL('Licenziato','Fired'):''].filter(Boolean).join(' · '),c:T[g.team].c1}}
 window.openSlots=function(m){ui.slm=m;ui.dlg=null;go('slots')};
 window.slotPlay=function(m,i){
  if(m==='hb'){parkBridge();slotSet('hb',i);loadCareer();if(C&&C.phase&&C.phase!=='retired'){go(C.phase)}else{C=null;reallyNew()}}
  else{if(C&&C.mode!=='gm')parkBridge();slotSet('gm',i);gmEnter()}};
 window.slotDel=function(m,i){const inf=(m==='hb'?hbInfo:gmInfo)(raw(m,i));ui.slDel={m,i};
  ui.dlg={t:GL(`Eliminare lo slot ${i+1}${inf?' ('+inf.t+')':''}? Non si può annullare.`,`Delete slot ${i+1}${inf?' ('+inf.t+')':''}? This can't be undone.`),ok:'slotDelOk'};render()};
 window.slotDelOk=function(){const d=ui.slDel;ui.slDel=null;if(!d)return;const c=raw(d.m,d.i);
  try{localStorage.removeItem(slotKey(BASE[d.m],d.i));if(c&&c.id)localStorage.removeItem(C3K+'@'+c.id)}catch(e){}
  if(d.m==='hb'&&d.i===slotAct('hb')&&C&&!(C.mode==='gm'))C=null;render()};
 function scSlots(){const m=ui.slm==='gm'?'gm':'hb',act=slotAct(m),info=m==='hb'?hbInfo:gmInfo;
  const cards=[0,1,2].map(i=>{const c=raw(m,i),f=info(c);
   return`<div class="sl-card${f?'':' empty'}${i===act&&f?' act':''}" style="--slc:${f?f.c:'transparent'}">
    <button class="sl-main" onclick="slotPlay('${m}',${i})"><i class="sl-n">${i+1}</i><span>${f?`<b>${esc(f.t)}</b><small>${esc(f.a)}</small>${f.b?`<small class="sl-b">${esc(f.b)}</small>`:''}`:`<b>${GL('Slot vuoto','Empty slot')}</b><small>${m==='hb'?GL('Tocca per creare un nuovo giocatore','Tap to build a new player'):GL('Tocca per scegliere una squadra','Tap to pick a team')}</small>`}</span>
    <em aria-hidden="true">${f?(f.ret?'↻':'▶'):'＋'}</em></button>
    ${f?`<button class="sl-del" onclick="slotDel('${m}',${i})" aria-label="${GL('Elimina','Delete')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button>`:''}</div>`}).join('');
  return`<div class="sl-wrap ${m}"><header class="sl-hd"><small>${GL('SCEGLI IL SALVATAGGIO','PICK A SAVE')}</small><h1>${m==='hb'?'HOOP BUILDER':'GM MODE'}</h1><p>${m==='hb'?GL('Fino a 3 carriere in parallelo. Ognuna si salva da sola.','Up to 3 careers side by side. Each one saves on its own.'):GL('Fino a 3 franchigie in parallelo. Ognuna si salva da sola.','Up to 3 franchises side by side. Each one saves on its own.')}</p></header>
   <div class="sl-list">${cards}</div>
   <button class="sl-sw" onclick="openSlots('${m==='hb'?'gm':'hb'}')">${m==='hb'?GL('Vai agli slot GM MODE','Go to GM MODE slots'):GL('Vai agli slot HOOP BUILDER','Go to HOOP BUILDER slots')} ›</button></div>`}
 window.scSlots=scSlots;
 const _rdS=render;render=function(){if(ui.screen==='slots'){if(typeof gmIsOn==='function'&&gmIsOn()){try{save()}catch(e){}loadCareer()}document.body.dataset.theme='base';
   document.getElementById('app').innerHTML=(window.thSlotDeco||(h=>h))(scSlots())+(ui.dlg?dlg():'');return}return _rdS.apply(this,arguments)};
 /* the old "new career" paths now go through the slots */
 window.newCareer=function(){openSlots('hb')};
})();
