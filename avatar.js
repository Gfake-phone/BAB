/* Hoop Builder — your player's look: options, drawing of the head (front and back) and the portrait */
const SKIN=['#f7dcc4','#f3d2b3','#ebc29c','#e0b58f','#d3a27a','#c68e63','#b57c52','#a46a43','#8f5935','#7b4a2c','#653a22','#4f2f1d'];
const HAIRC=['#1b1410','#4a2d1a','#8a5a2b','#d8b25a','#a8442a','#9a9a9a','#6b4226','#c08a4a','#efe2b8','#ececec','#2f5fd6','#d63b78'];
const EYEC=['#3b2414','#1d140e','#6b4a2a','#7a6a2e','#4f7a3a','#3d6fa8','#7d8a94','#8a5a9a'];
const HAIRS=['bald','buzz','fade','short','waves','curly','spiky','afro','flat','twists','cornrows','braids','dreads','mohawk','bun','long'];
const BEARDS=['none','stubble','mustache','goatee','chinstrap','circle','full','long'];
const FACESH=['oval','round','square','long','heart','diamond'];
const EYES=['almond','round','wide','narrow','sleepy','hooded'];
const BROWS=['normal','thick','thin','arched','straight','bushy'];
const NOSES=['small','button','straight','wide','long','hooked'];
const MOUTHS=['medium','full','thin','wide','small'];
const EXPRS=['neutral','smile','grin','confident','serious','focused','angry','shout'];
const MARKS=['none','freckles','dimples','mole','scar','paint'];
const BANDS=['none','#ffffff','#111111','team','#e23b3b','#2f6fe0','#f2c230','#3ddc84'];
const ACCS=['sleeve','wrist','knee','goggles','earring','chain','tattoo','mouthguard'];
const SHOES=['#ffffff','#111111','#e23b3b','#2f6fe0','#f2c230','team'];
const OLDSKIN=[1,3,5,7,9,11];
function normLook(L){if(!L)return L;if(L.v===2)return L;
 const n=Object.assign({face:'oval',eyes:'almond',ec:0,brows:'normal',nose:'small',mouth:'medium',expr:'neutral',mark:'none',accs:[]},L,{v:2});
 n.skin=OLDSKIN[L.skin]!=null?OLDSKIN[L.skin]:3;if(L.acc&&L.acc!=='none')n.accs=[L.acc];delete n.acc;return n}
function randLook(){const sk=ri(0,SKIN.length-1);return{v:2,skin:sk,face:pick(FACESH),eyes:pick(EYES),ec:sk<4&&R()<.5?ri(0,7):ri(0,2),brows:pick(BROWS),nose:pick(NOSES),mouth:pick(MOUTHS),
 expr:pick(['neutral','neutral','smile','confident','serious','focused']),mark:R()<.7?'none':pick(MARKS.slice(1)),hair:pick(HAIRS),hc:R()<.55?0:R()<.85?ri(1,7):ri(0,HAIRC.length-1),
 beard:R()<.45?'none':pick(BEARDS),band:R()<.6?'none':pick(BANDS),accs:ACCS.filter(()=>R()<.14),shoe:ri(0,5),num:ri(0,99)}}
const myLook=()=>normLook((typeof C!=='undefined'&&C&&C.look)||{skin:2,hair:'short',hc:0,beard:'none',band:'none',acc:'none',shoe:0,num:1});
const hasAcc=(L,a)=>!!(L.accs&&L.accs.includes(a));
const bandC=(L,c2)=>!L.band||L.band==='none'?null:L.band==='team'?c2:L.band;

/* head geometry: centre (50,42), drawn in a 100×100 box */
const FACES={oval:[16,17,12,62,22],round:[18,19,15,61,23],square:[17,17.5,16,62,22],long:[15,15.5,11,64.5,20],heart:[18,17,10,62.5,22],diamond:[14,18.5,11,63,22]};
function headPath(f){const[wT,wC,wJ,ch,tp]=FACES[f]||FACES.oval,sq=f==='square';
 return`M50 ${tp} C${50+wT*.62} ${tp} ${50+wT} ${tp+6} ${50+wT} 34 C${50+wC} 39 ${50+wC} 46 ${50+wC-.6} 49 C${50+wJ+(sq?.5:3)} ${sq?58:55} ${50+wJ} ${sq?59.5:58} ${50+wJ*.5} ${ch-1.5} Q50 ${ch+1} ${50-wJ*.5} ${ch-1.5} C${50-wJ} ${sq?59.5:58} ${50-wJ-(sq?.5:3)} ${sq?58:55} ${50-wC+.6} 49 C${50-wC} 46 ${50-wC} 39 ${50-wT} 34 C${50-wT} ${tp+6} ${50-wT*.62} ${tp} 50 ${tp}Z`}
const sxg=(w,s)=>`<g transform="translate(50 0) scale(${(w/16).toFixed(3)} 1) translate(-50 0)">${s}</g>`;
const CAP=`M32 42 Q29 15 50 16 Q71 15 68 42 Q66 27 50 26 Q35 27 32 42Z`;
function hairSVG(L,sk,hc,back){const h=L.hair,f=(d,o='')=>`<path d="${d}" fill="${hc}"${o}/>`;let B='',F='';
 const strands=(xs,len,w)=>xs.map(x=>`<path d="M${x} 38 Q${x+(x<50?-3:3)} ${38+len*.6} ${x+(x<50?-1:1)} ${38+len}" stroke="${hc}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`).join('');
 switch(h){
  case'buzz':F=f(`M33 40 Q32 20 50 20 Q68 20 67 40 Q62 29 50 29 Q38 29 33 40Z`,' opacity=".55"');break;
  case'fade':F=f(`M34.5 36 Q33.5 19 50 19 Q66.5 19 65.5 36 Q61 27.5 50 27.5 Q39 27.5 34.5 36Z`)+f(`M33 44 Q31.5 32 35.5 28 L36.5 41Z M67 44 Q68.5 32 64.5 28 L63.5 41Z`,' opacity=".35"');break;
  case'short':F=f(CAP);break;
  case'waves':F=f(CAP)+`<path d="M37 24 q3 -2 6 0 t6 0 t6 0 t6 0 M35 29 q3 -2 6 0 t6 0 t6 0 t6 0 t6 0" stroke="${sk}" stroke-width=".9" fill="none" opacity=".35"/>`;break;
  case'curly':F=f(`M32 42 Q30 22 50 21 Q70 22 68 42 Q65 29 50 28 Q35 29 32 42Z`)+[[33,35],[35,28],[39,22],[45,18.5],[51,17.5],[57,19],[62,22.5],[65.5,28.5],[67,35]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.6" fill="${hc}"/>`).join('');break;
  case'spiky':F=f(`M32 40 L33 24 L37 28 L39 15 L43 23 L47 11 L50 21 L54 11 L57 22 L61 14 L63 26 L67 23 L68 40 Q64 28 50 27 Q36 28 32 40Z`);break;
  case'afro':B=`<circle cx="50" cy="35" r="25" fill="${hc}"/>`;F=f(`M33 40 Q34 24 50 24 Q66 24 67 40 Q62 30 50 30 Q38 30 33 40Z`);break;
  case'flat':F=f(`M33 38 L32 9 L68 9 L67 38 Q62 27 50 27 Q38 27 33 38Z`);break;
  case'twists':F=[36,41,46,51,56,61].map((x,i)=>`<rect x="${x}" y="${i%2?9:11}" width="5" height="14" rx="2.5" fill="${hc}"/>`).join('')+f(CAP);break;
  case'cornrows':F=f(`M33 40 Q32 19 50 19 Q68 19 67 40 Q62 28 50 28 Q38 28 33 40Z`)+`<path d="M38 33 Q40 24 44 20 M44 30 Q45 23 47.5 19.5 M50 29 V19 M56 30 Q55 23 52.5 19.5 M62 33 Q60 24 56 20" stroke="${sk}" stroke-width="1" opacity=".45" fill="none"/>`;break;
  case'braids':F=f(`M32 42 Q30 17 50 17 Q70 17 68 42 Q66 28 50 27 Q35 28 32 42Z`)+`<path d="M40 19 V30 M46 17 V28 M52 17 V28 M58 18 V29" stroke="${sk}" stroke-width="1.2" opacity=".5"/>`;B=strands([32,35.5,64.5,68],38,4);break;
  case'dreads':F=f(`M32 40 Q31 18 50 18 Q69 18 68 40 Q64 28 50 28 Q36 28 32 40Z`);B=strands([31,35,38,62,65,69],36,6);break;
  case'mohawk':F=f(`M44 30 L43 7 Q50 3 57 7 L56 30 Q50 26 44 30Z`);break;
  case'bun':F=f(CAP)+`<circle cx="50" cy="12" r="7.5" fill="${hc}"/><rect x="45" y="17" width="10" height="2.6" rx="1.2" fill="#0003"/>`;break;
  case'long':F=f(`M32 44 Q28 15 50 16 Q72 15 68 44 Q66 27 52 25 Q50 30 46 26 Q35 28 32 44Z`);B=f(`M31 38 Q27 68 31 84 L41 84 Q36 66 37 44Z M69 38 Q73 68 69 84 L59 84 Q64 66 63 44Z`);break}
 if(back){/* seen from behind: hair covers the head */
  const cover=h==='bald'||h==='mohawk'?'':`<path d="${headPath(L.face)}" fill="${hc}"${h==='buzz'?' opacity=".55"':h==='fade'?' opacity=".8"':''}/>`;
  const top=h==='afro'?`<circle cx="50" cy="35" r="25" fill="${hc}"/>`:h==='flat'?f(`M33 38 L32 9 L68 9 L67 38Z`):h==='mohawk'?f(`M44 44 L43 7 Q50 3 57 7 L56 44Z`):h==='bun'?`<circle cx="50" cy="12" r="7.5" fill="${hc}"/>`:
   h==='twists'?[36,41,46,51,56,61].map((x,i)=>`<rect x="${x}" y="${i%2?9:11}" width="5" height="14" rx="2.5" fill="${hc}"/>`).join(''):h==='spiky'?f(`M33 24 L37 28 L39 15 L43 23 L47 11 L50 21 L54 11 L57 22 L61 14 L63 26 L67 23 L68 34 L32 34Z`):
   h==='curly'?[[33,35],[35,28],[39,22],[45,18.5],[51,17.5],[57,19],[62,22.5],[65.5,28.5],[67,35],[34,44],[66,44]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.6" fill="${hc}"/>`).join(''):
   h==='long'?f(`M31 30 Q27 68 31 86 L69 86 Q73 68 69 30Z`):h==='braids'?strands([33,37,41,45,55,59,63,67],40,4):h==='dreads'?strands([32,36,40,44,48,52,56,60,64,68],38,5.5):
   h==='cornrows'?`<path d="M38 26 Q37 44 40 56 M44 22 Q43 44 45 58 M50 21 V59 M56 22 Q57 44 55 58 M62 26 Q63 44 60 56" stroke="${sk}" stroke-width="1" opacity=".4" fill="none"/>`:'';
  return{B:'',F:cover+top}}
 return{B,F}}
function beardSVG(L,hc){const b={stubble:`<path d="M34 46 Q36 64 50 64 Q64 64 66 46 Q64 56 50 57 Q36 56 34 46Z" fill="${hc}" opacity=".3"/>`,
  mustache:`<path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z" fill="${hc}"/>`,
  goatee:`<path d="M45 57 Q50 67 55 57 Q50 59.5 45 57Z" fill="${hc}"/>`,
  chinstrap:`<path d="M33.5 45 Q35 63 50 64.5 Q65 63 66.5 45 L65 45 Q63.5 60.5 50 62 Q36.5 60.5 35 45Z" fill="${hc}"/>`,
  circle:`<path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z M44.5 53.5 Q43.5 61 50 62.5 Q56.5 61 55.5 53.5 Q54 58.5 50 58.8 Q46 58.5 44.5 53.5Z" fill="${hc}"/>`,
  full:`<path d="M33 44 Q34 67 50 67 Q66 67 67 44 Q64 57 56 56 Q50 54 44 56 Q36 57 33 44Z" fill="${hc}"/><path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z" fill="${hc}"/>`,
  long:`<path d="M33 44 Q33 72 50 78 Q67 72 67 44 Q64 57 56 56 Q50 54 44 56 Q36 57 33 44Z" fill="${hc}"/><path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z" fill="${hc}"/>`}[L.beard]||'';
 return b?sxg((FACES[L.face]||FACES.oval)[1]*16/17,b):''}
function eyesSVG(L,sk,ex){const s=L.eyes,ec=EYEC[L.ec]||EYEC[0],d={round:[3,2.7],almond:[3.4,2],narrow:[3.3,1.35],wide:[3.5,2.4],sleepy:[3.3,1.9],hooded:[3.3,2]}[s]||[3.4,2];
 const lid=ex==='angry'?.55:ex==='focused'?.42:s==='sleepy'?.5:s==='hooded'?.3:0,sq=ex==='grin'?.25:0,L2=Math.max(lid,sq);let o='';
 for(const sx of[-1,1]){const cx=50+sx*(s==='wide'?7.2:6.5),cy=42.5,[rx,ry0]=d,ry=ex==='shout'?ry0*1.2:ry0;
  const shp=s==='almond'?`M${cx-rx} ${cy} Q${cx} ${cy-ry*1.6} ${cx+rx} ${cy} Q${cx} ${cy+ry*1.3} ${cx-rx} ${cy}Z`:`M${cx-rx} ${cy} A${rx} ${ry} 0 1 1 ${cx+rx} ${cy} A${rx} ${ry} 0 1 1 ${cx-rx} ${cy}Z`;
  const ir=Math.min(ry*.9,1.95);o+=`<path d="${shp}" fill="#fbf8f2"/><circle cx="${cx}" cy="${cy+.1}" r="${ir}" fill="${ec}"/><circle cx="${cx}" cy="${cy+.1}" r="${ir*.5}" fill="#0d0a08"/><circle cx="${cx+.55}" cy="${cy-.5}" r=".45" fill="#fff"/>`;
  const ly=cy-ry+2*ry*L2;
  if(L2>0)o+=`<path d="M${cx-rx-.4} ${cy-ry-1} L${cx+rx+.4} ${cy-ry-1} L${cx+rx+.4} ${ly+(ex==='angry'?sx*-.6:0)} L${cx-rx-.4} ${ly-(ex==='angry'?sx*-.6:0)}Z" fill="${sk}"/>`;
  o+=L2>0?`<path d="M${cx-rx-.2} ${ly-(ex==='angry'?sx*-.6:0)} L${cx+rx+.2} ${ly+(ex==='angry'?sx*-.6:0)}" stroke="#2a1a12" stroke-width=".9" stroke-linecap="round"/>`:
   `<path d="M${cx-rx-.2} ${cy} Q${cx} ${cy-ry*(s==='almond'?1.65:2.05)} ${cx+rx+.2} ${cy}" stroke="#2a1a12" stroke-width=".9" fill="none" stroke-linecap="round"/>`}
 return o}
function browsSVG(L,hc,ex){const w={normal:1.9,thick:2.7,thin:1.1,arched:1.7,straight:2,bushy:3.3}[L.brows]||1.9,ar=L.brows==='arched'?2.4:L.brows==='straight'?.3:1.3;
 const tin=ex==='angry'?2.2:ex==='focused'||ex==='shout'?1.2:ex==='serious'?.6:ex==='smile'||ex==='grin'?-.5:0,up=ex==='smile'||ex==='grin'?.6:ex==='shout'?-.2:0;let o='';
 for(const sx of[-1,1])o+=`<path d="M${50+sx*3.4} ${36.8+tin-up} Q${50+sx*7} ${35.1-ar-up} ${50+sx*10.6} ${36.6-up+(ex==='confident'&&sx>0?-.9:0)}" stroke="${hc}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 return o}
function noseSVG(L){const c='rgba(60,25,15,.32)',p={small:`M50 44 Q48.6 48.6 50.8 49.2`,button:`M48.2 48.8 Q50 50.6 51.8 48.8`,straight:`M50.5 40 L49.4 48 Q50 49.8 51.6 49`,wide:`M47 48.4 Q50 50.8 53 48.4 M46.6 47.6 q-.7 1.1 .4 1.8 M53.4 47.6 q.7 1.1 -.4 1.8`,
  long:`M50 40.5 Q48.2 49 51 50`,hooked:`M50 41 Q52.8 45 50.4 49.4 Q49 50 48.3 49.1`}[L.nose]||`M50 44 Q48.6 48.6 50.8 49.2`;
 return`<path d="${p}" stroke="${c}" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="48.3" cy="49.5" r=".55" fill="${c}"/><circle cx="51.7" cy="49.5" r=".55" fill="${c}"/>`}
function mouthSVG(L,ex,c2){const[hw,lt]={medium:[5,1],full:[5,1.8],thin:[4.8,.4],wide:[6.4,1],small:[3.6,1]}[L.mouth]||[5,1],lc='#7a2e28',y=54.6,mg=hasAcc(L,'mouthguard');
 const teeth=mg?(c2||'#ffffff'):'#ffffff';let o='';
 if(ex==='grin'){o=`<path d="M${50-hw-.6} ${y-.6} Q50 ${y+.6} ${50+hw+.6} ${y-.6} Q50 ${y+6.2} ${50-hw-.6} ${y-.6}Z" fill="#5a1f1a"/><path d="M${50-hw} ${y-.3} Q50 ${y+.7} ${50+hw} ${y-.3} L${50+hw-.8} ${y+1.4} Q50 ${y+2.3} ${50-hw+.8} ${y+1.4}Z" fill="${teeth}"/>`}
 else if(ex==='shout'){o=`<ellipse cx="50" cy="${y+1.6}" rx="${hw*.72}" ry="3.4" fill="#5a1f1a"/><path d="M${50-hw*.6} ${y-.6} Q50 ${y-1.6} ${50+hw*.6} ${y-.6} L${50+hw*.5} ${y+.6} Q50 ${y} ${50-hw*.5} ${y+.6}Z" fill="${teeth}"/>`}
 else{const k={neutral:[y+1,y,y],smile:[y+3.2,y-.4,y-.4],confident:[y+1,y+.6,y-1.4],serious:[y-.2,y+.3,y+.3],focused:[y,y,y],angry:[y-1.8,y+.6,y+.6]}[ex]||[y+1,y,y],w2=ex==='focused'?hw*.8:hw;
  o=`<path d="M${50-w2} ${k[1]} Q50 ${k[0]} ${50+w2} ${k[2]}" stroke="${lc}" stroke-width="${1.4+lt*.25}" fill="none" stroke-linecap="round"/>`;
  if(lt>.6)o+=`<path d="M${50-w2*.6} ${(k[1]+k[2])/2+1.5} Q50 ${(k[1]+k[2])/2+1.5+lt*1.3} ${50+w2*.6} ${(k[1]+k[2])/2+1.5}" stroke="${lc}" stroke-width="${lt*.7}" opacity=".35" fill="none" stroke-linecap="round"/>`}
 return o}
function markSVG(L,ex){switch(L.mark){
 case'freckles':return[[40,47],[42.5,48.4],[39,49.4],[60,47],[57.5,48.4],[61,49.4],[48.5,46],[51.5,46]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r=".55" fill="#7a3f22" opacity=".55"/>`).join('');
 case'dimples':return`<path d="M40.5 53.5 q-.7 1.4 .3 2.6 M59.5 53.5 q.7 1.4 -.3 2.6" stroke="rgba(60,25,15,.35)" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
 case'mole':return`<circle cx="58.5" cy="52.5" r=".8" fill="#3a2014"/>`;
 case'scar':return`<path d="M59 33.5 L62.5 39.5" stroke="#c98a7a" stroke-width="1.1" stroke-linecap="round"/><path d="M59.6 35.4 l1.6 -.9 M60.6 37.2 l1.6 -.9" stroke="#c98a7a" stroke-width=".7"/>`;
 case'paint':return`<path d="M36 47 h7 M36 49.5 h7 M57 47 h7 M57 49.5 h7" stroke="#e23b3b" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>`}return''}
/* the whole head; front:true for a face, false seen from behind. Returns {B (behind body), H (head)} */
function headSVG(L,cols,front=true,exOv){L=normLook(L);const sk=SKIN[L.skin]||SKIN[3],hc=HAIRC[L.hc]||HAIRC[0],c2=cols?cols[1]:'#fff',band=bandC(L,c2),[wT,wC]=FACES[L.face]||FACES.oval,ex=exOv||L.expr||'neutral';
 const ears=`<ellipse cx="${50-wC-.3}" cy="44" rx="3.5" ry="5" fill="${sk}"/><ellipse cx="${50+wC+.3}" cy="44" rx="3.5" ry="5" fill="${sk}"/>`+(hasAcc(L,'earring')?`<circle cx="${50-wC-.6}" cy="48.8" r="1.3" fill="#ffd56a" stroke="#a87a1a" stroke-width=".5"/>`+(front?'':`<circle cx="${50+wC+.6}" cy="48.8" r="1.3" fill="#ffd56a"/>`):'');
 const hd=`<path d="${headPath(L.face)}" fill="${sk}"/>`,hr=hairSVG(L,sk,hc,!front);
 const bandS=band?`<rect x="${50-wT-1.2}" y="27" width="${2*wT+2.4}" height="6" rx="2" fill="${band}" stroke="#0002"/>`:'';
 if(!front)return{B:'',H:ears+hd+sxg(wT,hr.F)+bandS};
 const gog=hasAcc(L,'goggles')?`<g fill="#bfe6ff66" stroke="#222" stroke-width="1.6"><rect x="${L.eyes==='wide'?38:37}" y="38" width="11" height="8" rx="3"/><rect x="${L.eyes==='wide'?51:52}" y="38" width="11" height="8" rx="3"/></g><path d="M48 42 h4 M${50-wC} 41 h${wC-13} M${63} 41 h${wC-13}" stroke="#222" stroke-width="1.6"/>`:'';
 return{B:sxg(wT,hr.B),H:ears+hd+markSVG(L,ex)+eyesSVG(L,sk,ex)+browsSVG(L,hc,ex)+noseSVG(L)+mouthSVG(L,ex,c2)+beardSVG(L,hc)+sxg(wT,hr.F)+bandS+gog}}

function portrait(L,cols,cls='',o={}){L=normLook(L||myLook());cols=cols||jc();const sk=SKIN[L.skin]||SKIN[3],c1=cols[0],c2=cols[1],h=headSVG(L,cols,true,o.expr);
 return`<svg class="av ${cls}" viewBox="${o.vb||'0 0 100 100'}" aria-hidden="true">${o.bg===false?'':`<circle cx="50" cy="50" r="50" class="avbg"/>`}${h.B}
<path d="M8 100 Q12 72 36 67 L64 67 Q88 72 92 100Z" fill="${c1}"/><path d="M40 67 L50 78 L60 67" fill="none" stroke="${c2}" stroke-width="3"/>
${hasAcc(L,'sleeve')?`<path d="M82 84 Q88 90 91 100 L80 100 Q78 92 74 88Z" fill="${c2}"/>`:''}${hasAcc(L,'tattoo')?`<path d="M14 88 q4 -3 7 1 q-3 4 -7 -1 M17 94 l4 2" stroke="#1d2a3a" stroke-width="1.4" fill="none" opacity=".7"/>`:''}
<text x="50" y="95" text-anchor="middle" font-size="13" font-weight="800" fill="${c2}" font-family="system-ui,sans-serif">${L.num}</text>
<rect x="43" y="55" width="14" height="14" fill="${sk}"/>${hasAcc(L,'chain')?`<path d="M41 66 Q50 76 59 66" stroke="#ffd56a" stroke-width="1.6" fill="none"/><circle cx="50" cy="72.5" r="2.2" fill="#ffd56a"/>`:''}${h.H}</svg>`}
