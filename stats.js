/* League stat lines for every AI player, so awards (and the draft) compare real numbers.
   Minutes come from the depth of each roster (stars ~34, starters ~31, bench less); per-36 rates from the
   player's ratings and role. A small fixed "season form" per player keeps it from being identical every year. */
const _awp={};
function awFormH(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return((h>>>0)%10000)/10000}
function awPool(k,si){const col=k==='col',key=k+':'+si;if(_awp.key===key&&_awp.v)return _awp.v;const out=[];
 (col?Object.keys(CP):TIDS).forEach(x=>{const Pl=col?(CP[x]&&CP[x][sp()]):T[x][sp()];if(!Pl)return;
  const L=['E','L'].flatMap(pos=>(Pl[pos]||[]).filter(q=>!q.tw).map(q=>({q,pos,o:ovr(pos,q.r)}))).sort((a,b)=>b.o-a.o);
  const gr=!col&&C.mode==='gm'&&C.gs&&C.gs.rec&&C.gs.rec[x],str=col?(.5+((COL[x]&&COL[x].p)||3)*.05-.15):gr&&(gr.w+gr.l)?gr.w/(gr.w+gr.l):(C.str&&C.str[x]!=null?C.str[x]:.5),wp=gr&&(gr.w+gr.l)?str:clamp(.5+(str-.5)*1.4,.15,.85);
  L.forEach((p,i)=>{const min=i<2?34:i<5?30:i<8?21:i<10?13:6,role=(p.q.pl&&p.q.pl!=='?'?p.q.pl.split('/')[0]:'')||p.pos,rt=rates(ROLES[role]?role:p.pos,p.q.r);
   const form=1+(awFormH(p.q.n+':'+si)-.5)*.16,f=min/36*(col?1.05:1)*form,st={ppg:rt.pts*f,rpg:rt.reb*f,apg:rt.ast*f,spg:rt.stl*f,bpg:rt.blk*f};
   out.push({n:p.q.n,t:x,pos:p.pos,o:p.o,r:p.q.r,tm:str,min,...st,sc:score(st,wp,col?20:25),ds:st.spg*3+st.bpg*3+st.rpg*.3+defR(p.pos,p.q.r)*1.2})})});
 _awp.key=key;_awp.v=out;return out}
