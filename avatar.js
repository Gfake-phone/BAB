/* Hoop Builder — your player's look: options, drawing of the head (front and back) and the portrait */
const SKIN=['#f7dcc4','#f3d2b3','#ebc29c','#e0b58f','#d3a27a','#c68e63','#b57c52','#a46a43','#8f5935','#7b4a2c','#653a22','#4f2f1d'];
const HAIRC=['#1b1410','#4a2d1a','#8a5a2b','#d8b25a','#a8442a','#9a9a9a','#6b4226','#c08a4a','#efe2b8','#ececec','#2f5fd6','#d63b78','#0b0908','#2b1b12','#5a3a22','#e8c98a','#7a2a1e','#c9622a','#6a6e75','#2fa6a0','#7b3fb0','#2f8a52','#d63a2f','#f5f5f5'];
const EYEC=['#3b2414','#1d140e','#6b4a2a','#7a6a2e','#4f7a3a','#3d6fa8','#7d8a94','#8a5a9a','#2e6f5f','#b0832f','#6fa7d6','#a8442a'];
const HAIRS=['bald','buzz','fade','short','waves','curly','spiky','afro','flat','twists','cornrows','braids','dreads','mohawk','bun','long','slick','caesar','hightop','curlyfade','bob','ponytail','bantu','fauxhawk','undercut','pompadour'];
const BEARDS=['none','stubble','mustache','goatee','chinstrap','circle','full','long','soulpatch','handlebar','vandyke','anchor','sideburns','chops','boxed'];
const FACESH=['oval','round','square','long','heart','diamond','wide','narrow','soft'];
const EYES=['almond','round','wide','narrow','sleepy','hooded','upturned','downturned','deepset','big'];
const BROWS=['normal','thick','thin','arched','straight','bushy','low','high','tapered'];
const NOSES=['small','button','straight','wide','long','hooked','upturned','roman','flat','sharp'];
const MOUTHS=['medium','full','thin','wide','small','pouty','broad','cupid'];
const EXPRS=['neutral','smile','grin','confident','serious','focused','angry','shout'];
const MARKS=['none','freckles','dimples','mole','scar','paint','freckles2','scarbrow','scarcheek','stripes','moles'];
const BANDS=['none','#ffffff','#111111','team','#e23b3b','#2f6fe0','#f2c230','#3ddc84'];
const ACCS=['sleeve','wrist','knee','goggles','earring','chain','mouthguard','glasses','shades','headphones','studs','hoops','nosestud','nosetape'];
const SHOES=['#ffffff','#111111','#e23b3b','#2f6fe0','#f2c230','team'];
const OLDSKIN=[1,3,5,7,9,11];
/* tattoos: zones and the designs each zone allows */
const TZ=['ra','la','rf','lf','neck','face','rl','ll'];
const TINK=['#1c2430','#25365a','#6a1f2c','#1f4a36','#5b6068','#4a2d6b','#0f5a63','#1c2430'],TCOL=7;
const noTat=()=>({ra:'none',la:'none',rf:'none',lf:'none',neck:'none',face:'none',rl:'none',ll:'none'});
function normLook(L){if(L&&L.v===3){if(!L.tat)L.tat=noTat();else if(L.tat.rf===undefined)L.tat=Object.assign(noTat(),L.tat);return L}if(!L)return L;let n=Object.assign({},L);
 if(n.v!==2){n=Object.assign({face:'oval',eyes:'almond',ec:0,brows:'normal',nose:'small',mouth:'medium',expr:'neutral',mark:'none',accs:[]},n);
  n.skin=OLDSKIN[L.skin]!=null?OLDSKIN[L.skin]:3;if(L.acc&&L.acc!=='none')n.accs=[L.acc];delete n.acc}
 n.tat=Object.assign(noTat(),n.tat||{});n.tc=n.tc||0;n.accs=(n.accs||[]).slice();
 const ti=n.accs.indexOf('tattoo');if(ti>=0){n.accs.splice(ti,1);if(n.tat.ra==='none')n.tat.ra='tribal'}
 n.v=3;return n}
function randLook(){const sk=ri(0,SKIN.length-1),tat=noTat();TZ.forEach(z=>{if(R()<(z==='face'?.03:z==='neck'?.07:z==='rf'||z==='lf'?.09:.13))tat[z]=pick(TATZ[z].slice(1))});
 return{v:3,skin:sk,face:pick(FACESH),eyes:pick(EYES),ec:sk<4&&R()<.5?ri(0,7):ri(0,2),brows:pick(BROWS),nose:pick(NOSES),mouth:pick(MOUTHS),
 expr:pick(['neutral','neutral','smile','confident','serious','focused']),mark:R()<.7?'none':pick(MARKS.slice(1)),hair:pick(HAIRS),hc:R()<.55?0:R()<.85?ri(1,7):ri(0,HAIRC.length-1),
 beard:R()<.45?'none':pick(BEARDS),band:R()<.6?'none':pick(BANDS),accs:ACCS.filter(()=>R()<.13),tat,tc:R()<.65?0:ri(1,TCOL),ts:pick([.8,1,1,1.2]),shoe:ri(0,5),num:ri(0,99)}}
const myLook=()=>normLook((typeof C!=='undefined'&&C&&C.look)||{skin:2,hair:'short',hc:0,beard:'none',band:'none',acc:'none',shoe:0,num:1});
const hasAcc=(L,a)=>!!(L.accs&&L.accs.includes(a));
const bandC=(L,c2)=>!L.band||L.band==='none'?null:L.band==='team'?c2:L.band;

/* head geometry: centre (50,42), drawn in a 100×100 box */
const FACES={oval:[16,17,12,62,22],round:[18,19,15,61,23],square:[17,17.5,16,62,22],long:[15,15.5,11,64.5,20],heart:[18,17,10,62.5,22],diamond:[14,18.5,11,63,22],wide:[18.5,19.5,14,61,23],narrow:[14,15,10,63.5,22],soft:[16.5,18,13.5,61.5,22.5]};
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
  case'slick':F=f(`M32.5 42 Q29.5 16 50 16.5 Q70.5 16 67.5 42 Q64 30 50 28.5 Q36 30 32.5 42Z`)+`<path d="M38 23 Q50 18.4 62 23 M36 27 Q50 21.6 64 27" stroke="#fff" stroke-width=".9" opacity=".22" fill="none" stroke-linecap="round"/>`;break;
  case'caesar':F=f(`M33 40 Q31 18 50 18 Q69 18 67 40 L66 31 Q50 26.6 34 31Z`)+`<path d="M34.4 30 Q50 26 65.6 30" stroke="#000" stroke-width=".7" opacity=".25" fill="none"/>`;break;
  case'hightop':F=f(`M35 36 L33.5 4 Q50 1 66.5 4 L65 36 Q61 28 50 28 Q39 28 35 36Z`)+f(`M33 44 Q31.5 32 35.5 28 L36.5 41Z M67 44 Q68.5 32 64.5 28 L63.5 41Z`,' opacity=".35"')+`<path d="M35 12 Q50 9 65 12" stroke="#fff" stroke-width=".9" opacity=".14" fill="none"/>`;break;
  case'curlyfade':F=f(`M34.5 36 Q33.5 21 50 21 Q66.5 21 65.5 36 Q61 28 50 28 Q39 28 34.5 36Z`)+f(`M33 44 Q31.5 32 35.5 28 L36.5 41Z M67 44 Q68.5 32 64.5 28 L63.5 41Z`,' opacity=".35"')+[[38,24],[43,19],[49,16.5],[55,17.5],[60.5,20.5],[64,26]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.4" fill="${hc}"/>`).join('');break;
  case'bob':F=f(`M32 44 Q29 15 50 16 Q71 15 68 44 Q66 28 54 26 Q50 33 46 26 Q34 28 32 44Z`);B=f(`M30.5 36 Q26.5 60 33 69 Q38 70 42 66 L40 40Z M69.5 36 Q73.5 60 67 69 Q62 70 58 66 L60 40Z`);break;
  case'ponytail':F=f(CAP);B=f(`M60 20 Q80 16 77 42 Q76 60 70 70 Q73 52 66 36Z`)+`<ellipse cx="66" cy="27" rx="2.6" ry="3.4" fill="#e23b3b" transform="rotate(25 66 27)"/>`;break;
  case'bantu':F=f(CAP)+[[36,27],[42,21],[49,18.5],[56,20],[62,24],[66,30]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.7" fill="${hc}"/><path d="M${p[0]-1.6} ${p[1]} q1.6 -2.2 3.2 0 q-1.6 2.2 -3.2 0" stroke="#000" stroke-width=".5" opacity=".35" fill="none"/>`).join('');break;
  case'fauxhawk':F=f(`M40 32 Q38 12 50 7 Q62 12 60 32 Q55 24 50 24 Q45 24 40 32Z`)+f(`M33 40 Q32 28 36 26 L37 38Z M67 40 Q68 28 64 26 L63 38Z`,' opacity=".4"');break;
  case'undercut':F=f(`M36 36 Q33 16 52 14 Q70 13 66 34 Q60 25 50 25.5 Q42 26.5 36 36Z`)+f(`M33.5 42 Q32 32 35 28 L36 38Z M66.5 42 Q68 32 65 28 L64 38Z`,' opacity=".32"')+`<path d="M38 22 Q52 14.6 64 22" stroke="#fff" stroke-width=".9" opacity=".2" fill="none"/>`;break;
  case'pompadour':F=f(`M33 38 Q29 7 52 7 Q73 7 67 38 Q62 25 50 25 Q38 25 33 38Z`)+`<path d="M36 18 Q50 8 64 18 M35 24 Q50 14 65 24" stroke="#fff" stroke-width=".9" opacity=".2" fill="none"/>`;break;
  case'long':F=f(`M32 44 Q28 15 50 16 Q72 15 68 44 Q66 27 52 25 Q50 30 46 26 Q35 28 32 44Z`);B=f(`M31 38 Q27 68 31 84 L41 84 Q36 66 37 44Z M69 38 Q73 68 69 84 L59 84 Q64 66 63 44Z`);break}
 if(back){/* seen from behind: hair covers the head */
  const cover=h==='bald'||h==='mohawk'?'':`<path d="${headPath(L.face)}" fill="${hc}"${({buzz:.55,fade:.8,hightop:.8,curlyfade:.8,fauxhawk:.6,undercut:.85}[h]?` opacity="${{buzz:.55,fade:.8,hightop:.8,curlyfade:.8,fauxhawk:.6,undercut:.85}[h]}"`:'')}/>`;
  const top=h==='afro'?`<circle cx="50" cy="35" r="25" fill="${hc}"/>`:h==='flat'?f(`M33 38 L32 9 L68 9 L67 38Z`):h==='mohawk'?f(`M44 44 L43 7 Q50 3 57 7 L56 44Z`):h==='bun'?`<circle cx="50" cy="12" r="7.5" fill="${hc}"/>`:
   h==='twists'?[36,41,46,51,56,61].map((x,i)=>`<rect x="${x}" y="${i%2?9:11}" width="5" height="14" rx="2.5" fill="${hc}"/>`).join(''):h==='spiky'?f(`M33 24 L37 28 L39 15 L43 23 L47 11 L50 21 L54 11 L57 22 L61 14 L63 26 L67 23 L68 34 L32 34Z`):
   h==='curly'?[[33,35],[35,28],[39,22],[45,18.5],[51,17.5],[57,19],[62,22.5],[65.5,28.5],[67,35],[34,44],[66,44]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.6" fill="${hc}"/>`).join(''):
   h==='long'?f(`M31 30 Q27 68 31 86 L69 86 Q73 68 69 30Z`):h==='braids'?strands([33,37,41,45,55,59,63,67],40,4):h==='dreads'?strands([32,36,40,44,48,52,56,60,64,68],38,5.5):
   h==='cornrows'?`<path d="M38 26 Q37 44 40 56 M44 22 Q43 44 45 58 M50 21 V59 M56 22 Q57 44 55 58 M62 26 Q63 44 60 56" stroke="${sk}" stroke-width="1" opacity=".4" fill="none"/>`:'';
  const top2=top+({bob:f(`M30.5 36 Q26.5 60 33 70 H67 Q73.5 60 69.5 36Z`),ponytail:f(`M47 14 Q50 12 53 14 Q56 40 52 70 Q50 72 48 70 Q44 40 47 14Z`)+`<ellipse cx="50" cy="26" rx="4" ry="2" fill="#e23b3b"/>`,bantu:[[36,27],[42,21],[49,18.5],[56,20],[62,24],[66,30],[38,38],[62,38]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.7" fill="${hc}"/>`).join(''),hightop:f(`M35 36 L33.5 4 Q50 1 66.5 4 L65 36Z`),pompadour:f(`M33 38 Q29 7 52 7 Q73 7 67 38Z`),fauxhawk:f(`M42 40 Q40 12 50 7 Q60 12 58 40Z`),curlyfade:[[38,24],[43,19],[49,16.5],[55,17.5],[60.5,20.5],[64,26]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.4" fill="${hc}"/>`).join('')}[h]||'');;
  return{B:'',F:cover+top2}}
 return{B,F}}
function beardSVG(L,hc){const b={stubble:`<path d="M34 46 Q36 64 50 64 Q64 64 66 46 Q64 56 50 57 Q36 56 34 46Z" fill="${hc}" opacity=".3"/>`,
  mustache:`<path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z" fill="${hc}"/>`,
  goatee:`<path d="M45 57 Q50 67 55 57 Q50 59.5 45 57Z" fill="${hc}"/>`,
  chinstrap:`<path d="M33.5 45 Q35 63 50 64.5 Q65 63 66.5 45 L65 45 Q63.5 60.5 50 62 Q36.5 60.5 35 45Z" fill="${hc}"/>`,
  circle:`<path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z M44.5 53.5 Q43.5 61 50 62.5 Q56.5 61 55.5 53.5 Q54 58.5 50 58.8 Q46 58.5 44.5 53.5Z" fill="${hc}"/>`,
  full:`<path d="M33 44 Q34 67 50 67 Q66 67 67 44 Q64 57 56 56 Q50 54 44 56 Q36 57 33 44Z" fill="${hc}"/><path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z" fill="${hc}"/>`,
  soulpatch:`<path d="M47.4 57.2 Q50 61.6 52.6 57.2 Q50 58.4 47.4 57.2Z" fill="${hc}"/>`,
  handlebar:`<path d="M41.6 53.6 Q45.6 50.2 50 51.4 Q54.4 50.2 58.4 53.6 Q60.4 52.4 61.2 49.8 Q57.8 49.6 55.6 51.4 Q52.8 50.4 50 51.8 Q47.2 50.4 44.4 51.4 Q42.2 49.6 38.8 49.8 Q39.6 52.4 41.6 53.6Z" fill="${hc}"/>`,
  vandyke:`<path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z M46.2 57 Q50 71 53.8 57 Q50 59 46.2 57Z" fill="${hc}"/>`,
  anchor:`<path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z M44.6 56.4 Q50 59 55.4 56.4 L54.6 65 Q50 68.4 45.4 65Z" fill="${hc}"/>`,
  sideburns:`<path d="M33.6 36 L36.4 36 L37.6 50 L34.8 47.6Z M66.4 36 L63.6 36 L62.4 50 L65.2 47.6Z" fill="${hc}"/>`,
  chops:`<path d="M33.2 37 L38.8 39.6 L40.6 57 Q36 58.4 34.2 50Z M66.8 37 L61.2 39.6 L59.4 57 Q64 58.4 65.8 50Z M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z" fill="${hc}"/>`,
  boxed:`<path d="M34 47 Q35 63 50 63.6 Q65 63 66 47 Q63 57 56 56 Q50 54 44 56 Q37 57 34 47Z M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z" fill="${hc}"/>`,
  long:`<path d="M33 44 Q33 72 50 78 Q67 72 67 44 Q64 57 56 56 Q50 54 44 56 Q36 57 33 44Z" fill="${hc}"/><path d="M43 53 Q46 50.4 50 51.2 Q54 50.4 57 53 Q53.5 52.4 50 53 Q46.5 52.4 43 53Z" fill="${hc}"/>`}[L.beard]||'';
 return b?sxg((FACES[L.face]||FACES.oval)[1]*16/17,b):''}
function eyesSVG(L,sk,ex,dk){dk=dk||shade(sk,-.25);const s=L.eyes,ec=EYEC[L.ec]||EYEC[0],d={round:[3,2.7],almond:[3.4,2],narrow:[3.3,1.35],wide:[3.5,2.4],sleepy:[3.3,1.9],hooded:[3.3,2],upturned:[3.5,2],downturned:[3.5,2],deepset:[3,1.8],big:[3.9,2.9]}[s]||[3.4,2];
 const lid=ex==='angry'?.55:ex==='focused'?.42:s==='sleepy'?.5:s==='hooded'?.3:0,sq=ex==='grin'?.25:0,L2=Math.max(lid,sq);let o='';
 for(const sx of[-1,1]){const cx=50+sx*(s==='wide'?7.2:6.5),cy=42.5,[rx,ry0]=d,ry=ex==='shout'?ry0*1.2:ry0;const O0=o,ang=s==='upturned'?-sx*6:s==='downturned'?sx*6:0;o='';
  const shp=['almond','upturned','downturned','deepset'].includes(s)?`M${cx-rx} ${cy} Q${cx} ${cy-ry*1.6} ${cx+rx} ${cy} Q${cx} ${cy+ry*1.3} ${cx-rx} ${cy}Z`:`M${cx-rx} ${cy} A${rx} ${ry} 0 1 1 ${cx+rx} ${cy} A${rx} ${ry} 0 1 1 ${cx-rx} ${cy}Z`;
  const ir=Math.min(ry*.9,1.95);o+=`<path d="${shp}" fill="#fbf8f2"/><circle cx="${cx}" cy="${cy+.1}" r="${ir}" fill="${ec}" stroke="${shade(ec,-.45)}" stroke-width=".35"/><circle cx="${cx}" cy="${cy+.1}" r="${ir*.5}" fill="#0d0a08"/><circle cx="${cx+.55}" cy="${cy-.5}" r=".45" fill="#fff"/>`;
  o+=`<path d="M${cx-2.6} ${cy+ry+1.1} Q${cx} ${cy+ry+2} ${cx+2.6} ${cy+ry+1.1}" stroke="${dk}" stroke-width=".6" fill="none" opacity=".55"/>`;
  if(!L2)o+=`<path d="M${cx-rx+.3} ${cy-ry-.9} Q${cx} ${cy-ry*1.9-1.1} ${cx+rx-.1} ${cy-ry-.7}" stroke="${dk}" stroke-width=".65" fill="none" opacity=".7"/>`;
  const ly=cy-ry+2*ry*L2;
  if(L2>0)o+=`<path d="M${cx-rx-.4} ${cy-ry-1} L${cx+rx+.4} ${cy-ry-1} L${cx+rx+.4} ${ly+(ex==='angry'?sx*-.6:0)} L${cx-rx-.4} ${ly-(ex==='angry'?sx*-.6:0)}Z" fill="${sk}"/>`;
  o+=L2>0?`<path d="M${cx-rx-.2} ${ly-(ex==='angry'?sx*-.6:0)} L${cx+rx+.2} ${ly+(ex==='angry'?sx*-.6:0)}" stroke="#1a100b" stroke-width="1.25" stroke-linecap="round"/>`:
   `<path d="M${cx-rx-.2} ${cy} Q${cx} ${cy-ry*(s==='almond'?1.65:2.05)} ${cx+rx+.2} ${cy}" stroke="#1a100b" stroke-width="1.25" fill="none" stroke-linecap="round"/><path d="M${cx+sx*(rx-.2)} ${cy-.3} l${sx*.9} -.7" stroke="#1a100b" stroke-width=".7" stroke-linecap="round"/>`;o=O0+(ang?`<g transform="rotate(${ang} ${cx} ${cy})">${o}</g>`:o)}
 return o}
function browsSVG(L,hc,ex){const w={normal:1.9,thick:2.7,thin:1.1,arched:1.7,straight:2,bushy:3.3,low:2.2,high:1.8,tapered:1.5}[L.brows]||1.9,ar=L.brows==='arched'?2.4:L.brows==='straight'?.3:L.brows==='tapered'?1.9:1.3,yo={low:1.3,high:-1.7}[L.brows]||0;
 const tin=ex==='angry'?2.2:ex==='focused'||ex==='shout'?1.2:ex==='serious'?.6:ex==='smile'||ex==='grin'?-.5:0,up=ex==='smile'||ex==='grin'?.6:ex==='shout'?-.2:0;let o='';
 for(const sx of[-1,1])o+=`<path transform="translate(0 ${yo})" d="M${50+sx*3.4} ${36.8+tin-up} Q${50+sx*7} ${35.1-ar-up} ${50+sx*10.6} ${36.6-up+(ex==='confident'&&sx>0?-.9:0)}" stroke="${hc}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 return o}
function noseSVG(L,sk){const dk=shade(sk,-.3),d2=shade(sk,-.5),wd={wide:1.6,button:.6,flat:1.4,sharp:.7,upturned:.7}[L.nose]||1,p={upturned:`M48.4 47.8 Q50 49.4 51.6 47.6`,roman:`M50.5 40 Q52.2 44 49.8 48 Q50 49.8 51.6 49`,flat:`M47.6 48.8 Q50 50.2 52.4 48.8`,sharp:`M50.2 41 L49.8 48.6 Q50 49.6 50.6 49`,small:`M50 44 Q48.6 48.6 50.8 49.2`,button:`M48.4 48.6 Q50 50.2 51.6 48.6`,straight:`M50.5 40 L49.4 48 Q50 49.8 51.6 49`,wide:`M47.2 48.6 Q50 50.6 52.8 48.6`,
  long:`M50 40.5 Q48.2 49.4 51 50.2`,hooked:`M50 41 Q53 45 50.4 49.6 Q49 50.1 48.3 49.2`}[L.nose]||`M50 44 Q48.6 48.6 50.8 49.2`,ty=L.nose==='long'?.6:L.nose==='upturned'?-.8:0;
 return`<path d="M51.2 ${['straight','long','hooked','roman','sharp'].includes(L.nose)?40.5:43} Q53.2 46 ${52.6+wd*.6} ${48.6+ty} Q51.2 ${49.6+ty} 50 ${49.8+ty}Z" fill="${dk}" opacity=".35"/>`+
 `<path d="${p}" stroke="${dk}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".85"/>`+
 `<path d="M${49.1-wd} ${47.9+ty} q-.9 1.3 .5 2" stroke="${dk}" stroke-width=".8" fill="none" stroke-linecap="round"/><path d="M${50.9+wd} ${47.9+ty} q.9 1.3 -.5 2" stroke="${dk}" stroke-width=".8" fill="none" stroke-linecap="round"/>`+
 `<ellipse cx="${48.6-wd*.4}" cy="${49.7+ty}" rx=".85" ry=".45" fill="${d2}" opacity=".8"/><ellipse cx="${51.4+wd*.4}" cy="${49.7+ty}" rx=".85" ry=".45" fill="${d2}" opacity=".8"/>`+
 `<ellipse cx="50.4" cy="${47.6+ty}" rx=".9" ry=".7" fill="#fff" opacity=".2"/><path d="M49.8 40.5 L49.6 45" stroke="#fff" stroke-width=".8" opacity=".1" stroke-linecap="round"/>`}
function mouthSVG(L,ex,c2,sk){sk=sk||SKIN[3];const[hw,lt]={medium:[5,1],full:[5,1.8],thin:[4.8,.4],wide:[6.4,1],small:[3.6,1],pouty:[4.4,2.3],broad:[6.9,1.2],cupid:[5,1.5]}[L.mouth]||[5,1],y=54.6,mg=hasAcc(L,'mouthguard');
 const lc=mixC(shade(sk,-.12),'#b2474c',.38),ln=mixC(shade(sk,-.6),'#4a1414',.35),dk=shade(sk,-.3),teeth=mg?(c2||'#ffffff'):'#fbf7ef',inn='#4a1714';let o='';
 if(ex==='grin'){o=`<path d="M${50-hw-.6} ${y-.6} Q50 ${y+6.2} ${50+hw+.6} ${y-.6} Q50 ${y+8.6} ${50-hw-.6} ${y-.6}Z" fill="${lc}"/><path d="M${50-hw-.6} ${y-.6} Q50 ${y-2.4} ${50+hw+.6} ${y-.6} Q50 ${y-.2} ${50-hw-.6} ${y-.6}Z" fill="${lc}"/>`+
  `<path d="M${50-hw-.6} ${y-.6} Q50 ${y+.6} ${50+hw+.6} ${y-.6} Q50 ${y+6.2} ${50-hw-.6} ${y-.6}Z" fill="${inn}"/><path d="M${50-hw} ${y-.3} Q50 ${y+.7} ${50+hw} ${y-.3} L${50+hw-.8} ${y+1.4} Q50 ${y+2.3} ${50-hw+.8} ${y+1.4}Z" fill="${teeth}"/>`}
 else if(ex==='shout'){o=`<ellipse cx="50" cy="${y+1.6}" rx="${hw*.72+.9}" ry="4.3" fill="${lc}"/><ellipse cx="50" cy="${y+1.6}" rx="${hw*.72}" ry="3.4" fill="${inn}"/><path d="M${50-hw*.6} ${y-.6} Q50 ${y-1.6} ${50+hw*.6} ${y-.6} L${50+hw*.5} ${y+.6} Q50 ${y} ${50-hw*.5} ${y+.6}Z" fill="${teeth}"/><ellipse cx="50" cy="${y+3.6}" rx="${hw*.35}" ry="1" fill="#b84a50" opacity=".7"/>`}
 else{const k={neutral:[y+1,y,y],smile:[y+3.2,y-.4,y-.4],confident:[y+1,y+.6,y-1.4],serious:[y-.2,y+.3,y+.3],focused:[y,y,y],angry:[y-1.8,y+.6,y+.6]}[ex]||[y+1,y,y],w2=ex==='focused'?hw*.8:hw;
  const x1=50-w2,x2=50+w2,y1=k[1],y2=k[2],c=k[0],ut=.55+lt*.35,bt=.75+lt*.85,cm=(y1+y2)/4+c/2;
  o=`<path d="M${x1} ${y1} Q50 ${c-2*ut} ${x2} ${y2} Q50 ${c} ${x1} ${y1}Z" fill="${shade(lc,-.12)}"/><path d="M${x1} ${y1} Q50 ${c} ${x2} ${y2} Q50 ${c+2*bt} ${x1} ${y1}Z" fill="${lc}"/>`+
   `<ellipse cx="50" cy="${cm+bt*.55}" rx="${w2*.3}" ry=".38" fill="#fff" opacity=".22"/><ellipse cx="50" cy="${cm+bt+1.5}" rx="${w2*.45}" ry=".75" fill="${dk}" opacity=".35"/>`+
   `<path d="M${x1-.2} ${y1} Q50 ${c} ${x2+.2} ${y2}" stroke="${ln}" stroke-width=".95" fill="none" stroke-linecap="round"/>`}
 return o}
function markSVG(L,ex){switch(L.mark){
 case'freckles':return[[40,47],[42.5,48.4],[39,49.4],[60,47],[57.5,48.4],[61,49.4],[48.5,46],[51.5,46]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r=".55" fill="#7a3f22" opacity=".55"/>`).join('');
 case'dimples':return`<path d="M40.5 53.5 q-.7 1.4 .3 2.6 M59.5 53.5 q.7 1.4 -.3 2.6" stroke="rgba(60,25,15,.35)" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
 case'mole':return`<circle cx="58.5" cy="52.5" r=".8" fill="#3a2014"/>`;
 case'scar':return`<path d="M59 33.5 L62.5 39.5" stroke="#c98a7a" stroke-width="1.1" stroke-linecap="round"/><path d="M59.6 35.4 l1.6 -.9 M60.6 37.2 l1.6 -.9" stroke="#c98a7a" stroke-width=".7"/>`;
 case'freckles2':return[[39,46.4],[41.6,47.6],[38.2,48.8],[40.8,50],[43,48.6],[61,46.4],[58.4,47.6],[61.8,48.8],[59.2,50],[57,48.6],[47.6,45.6],[52.4,45.6],[50,46.6],[48.8,47.8],[51.2,47.8]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r=".55" fill="#7a3f22" opacity=".55"/>`).join('');
 case'scarbrow':return`<path d="M55.6 33 L58.8 40.4" stroke="#d89a8c" stroke-width="1" stroke-linecap="round"/><path d="M54.6 36.4 l2.4 -.6 M55.8 38.4 l2.4 -.6" stroke="#d89a8c" stroke-width=".6"/>`;
 case'scarcheek':return`<path d="M60 46.4 L64 53.4" stroke="#c98a7a" stroke-width="1" stroke-linecap="round"/><path d="M59.6 49 l2.4 -1 M61.2 51.6 l2.4 -1" stroke="#c98a7a" stroke-width=".6"/>`;
 case'stripes':return`<path d="M35.6 46 L42 49.8 M35 49.4 L41.4 53.2 M64.4 46 L58 49.8 M65 49.4 L58.6 53.2" stroke="#f2f2f2" stroke-width="1.2" stroke-linecap="round" opacity=".88"/>`;
 case'moles':return`<circle cx="58.5" cy="52.5" r=".8" fill="#3a2014"/><circle cx="40.4" cy="46.4" r=".6" fill="#3a2014"/><circle cx="61.4" cy="43.4" r=".5" fill="#3a2014"/>`;
 case'paint':return`<path d="M36 47 h7 M36 49.5 h7 M57 47 h7 M57 49.5 h7" stroke="#e23b3b" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>`}return''}
/* colour helpers */
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const toH=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mixC=(a,b,f)=>{const A=hx(a),B=hx(b);return toH(A.map((v,i)=>v+(B[i]-v)*f))};
const shade=(h,f)=>mixC(h,f<0?'#000000':'#ffffff',Math.abs(f));
let AVN=0;
/* the whole head; front:true for a face, false seen from behind. Returns {B (behind body), H (head)} */
function headSVG(L,cols,front=true,exOv,o3){o3=o3||{};L=normLook(L);const sk=SKIN[L.skin]||SKIN[3],hc=HAIRC[L.hc]||HAIRC[0],c2=cols?cols[1]:'#fff',band=bandC(L,c2),[wT,wC]=FACES[L.face]||FACES.oval,ex=exOv||L.expr||'neutral';
 const dk=shade(sk,-.22),HP=headPath(L.face);
 const ear=sx=>{const cx=50+sx*(wC+.3),es=[.82,1,1.28][L.ears==null?1:L.ears];return`<ellipse cx="${cx}" cy="44" rx="${(3.5*es).toFixed(2)}" ry="${(5*es).toFixed(2)}" fill="${sk}"/><path d="M${cx-sx*.6} 41.2 Q${cx+sx*1.6} 44 ${cx-sx*.4} 47.6" stroke="${dk}" stroke-width=".9" fill="none" opacity=".8"/>`};
 const ears=o3.noEars?'':ear(-1)+ear(1)+(hasAcc(L,'earring')?`<circle cx="${50-wC-.6}" cy="48.8" r="1.3" fill="#ffd56a" stroke="#a87a1a" stroke-width=".5"/>`+(front?'':`<circle cx="${50+wC+.6}" cy="48.8" r="1.3" fill="#ffd56a"/>`):'');
 const hd=o3.flat?`<path d="${HP}" fill="${sk}"/>`:`<path d="${HP}" fill="${sk}"/><path d="${HP}" fill="${dk}" opacity=".42"/><g transform="translate(${front?-1.3:1.3} -1.1) translate(50 40) scale(.965) translate(-50 -40)"><path d="${HP}" fill="${sk}"/></g>`;
 const hr=hairSVG(L,sk,hc,!front);
 const bandS=band?`<rect x="${50-wT-1.2}" y="27" width="${2*wT+2.4}" height="6" rx="2" fill="${band}"/><rect x="${50-wT-1.2}" y="31.6" width="${2*wT+2.4}" height="1.4" rx=".7" fill="#000" opacity=".12"/>`:'';
 if(!front)return{B:'',H:ears+hd+sxg(wT,hr.F)+bandS+(hasAcc(L,'headphones')?`<path d="M${50-wT-1.4} 44Q${50-wT-2} 10.6 50 10.6Q${50+wT+2} 10.6 ${50+wT+1.4} 44" stroke="#23262c" stroke-width="3.2" fill="none" stroke-linecap="round"/><rect x="${50-wC-5.8}" y="37.5" width="6.4" height="13.4" rx="3.2" fill="#2b2f36"/><rect x="${50+wC-.6}" y="37.5" width="6.4" height="13.4" rx="3.2" fill="#2b2f36"/>`:'')};
 const glow=`<ellipse cx="46" cy="30.5" rx="6.5" ry="2.8" fill="#fff" opacity=".13"/><ellipse cx="41.5" cy="50.5" rx="3.6" ry="2.2" fill="#e0705a" opacity=".14"/><ellipse cx="58.5" cy="50.5" rx="3.6" ry="2.2" fill="#e0705a" opacity=".14"/><ellipse cx="50" cy="${(FACES[L.face]||FACES.oval)[3]-3}" rx="3" ry="1.3" fill="#fff" opacity=".1"/>`;
 const hs=L.hair==='bald'?'':`<g transform="translate(0 1.3)" opacity=".16">${sxg(wT,hairSVG(L,sk,'#000',false).F)}</g>`;
 const hl=['short','waves','curly','braids','cornrows','dreads','long','twists','bun','fade'].includes(L.hair)?sxg(wT,`<path d="M40 23.5 Q50 19 60 23.5" stroke="#fff" stroke-width="1.8" opacity=".15" fill="none" stroke-linecap="round"/>`):'';
 const gog=hasAcc(L,'goggles')?`<g fill="#bfe6ff66" stroke="#222" stroke-width="1.6"><rect x="${L.eyes==='wide'?38:37}" y="38" width="11" height="8" rx="3"/><rect x="${L.eyes==='wide'?51:52}" y="38" width="11" height="8" rx="3"/></g><path d="M48 42 h4 M${50-wC} 41 h${wC-13} M${63} 41 h${wC-13}" stroke="#222" stroke-width="1.6"/><path d="M39 39.5 l3 0" stroke="#fff" stroke-width=".8" opacity=".6"/>`:'';
 const ex2=L.eyes==='wide'?7.2:6.5,dkc='#2a2a2e',gold='#ffd56a';
 const acc=(hasAcc(L,'glasses')?`<g fill="#bfe6ff2a" stroke="${dkc}" stroke-width="1"><circle cx="${50-ex2-.5}" cy="42.6" r="6"/><circle cx="${50+ex2+.5}" cy="42.6" r="6"/></g><path d="M${50-.5} 42 Q50 40.4 ${50+.5} 42 M${50-ex2-6.4} 41 L${50-wC-1} 40.4 M${50+ex2+6.4} 41 L${50+wC+1} 40.4" stroke="${dkc}" stroke-width="1" fill="none"/><path d="M${50-ex2-3} 40.2 l2.6 -.5" stroke="#fff" stroke-width=".7" opacity=".55"/>`:'')+
  (hasAcc(L,'shades')?`<path d="M36 38.6H48.6Q48.6 46.4 43 47Q37 46.4 36 38.6ZM51.4 38.6H64Q63 46.4 57 47Q51.4 46.4 51.4 38.6Z" fill="#17181c" stroke="#000" stroke-width=".8"/><path d="M48.6 40Q50 38.6 51.4 40" stroke="#17181c" stroke-width="1.4" fill="none"/><path d="M36 39.4L${50-wC-1} 38.6M64 39.4L${50+wC+1} 38.6" stroke="#17181c" stroke-width="1.4"/><path d="M38.6 40.4H42.6M53.4 40.4H57.4" stroke="#fff" stroke-width=".9" opacity=".35"/>`:'')+
  (hasAcc(L,'studs')?`<circle cx="${50-wC-.6}" cy="48.8" r=".95" fill="${gold}" stroke="#a87a1a" stroke-width=".3"/><circle cx="${50+wC+.6}" cy="48.8" r=".95" fill="${gold}" stroke="#a87a1a" stroke-width=".3"/>`:'')+
  (hasAcc(L,'hoops')?`<circle cx="${50-wC-.6}" cy="50.6" r="2" fill="none" stroke="${gold}" stroke-width=".8"/><circle cx="${50+wC+.6}" cy="50.6" r="2" fill="none" stroke="${gold}" stroke-width=".8"/>`:'')+
  (hasAcc(L,'nosestud')?`<circle cx="52.5" cy="48.4" r=".75" fill="${gold}" stroke="#a87a1a" stroke-width=".25"/>`:'')+
  (hasAcc(L,'nosetape')?`<path d="M45.4 44L54.6 46.6L54.2 48.8L45 46.2Z" fill="#f5ecd8" stroke="#cdbf9f" stroke-width=".35"/>`:'');
 const hp=hasAcc(L,'headphones')?`<path d="M${50-wT-1.4} 44Q${50-wT-2} 10.6 50 10.6Q${50+wT+2} 10.6 ${50+wT+1.4} 44" stroke="#23262c" stroke-width="3.2" fill="none" stroke-linecap="round"/><rect x="${50-wC-5.8}" y="37.5" width="6.4" height="13.4" rx="3.2" fill="#2b2f36"/><rect x="${50+wC-.6}" y="37.5" width="6.4" height="13.4" rx="3.2" fill="#2b2f36"/><rect x="${50-wC-4.6}" y="40" width="1.2" height="8.4" rx=".6" fill="${c2}"/><rect x="${50+wC+3.4}" y="40" width="1.2" height="8.4" rx=".6" fill="${c2}"/>`:'';
 const ft=L.tat&&L.tat.face!=='none'?tatBox(L.tat.face,L,59.1,47.55,3.6,5.4,0,.88,true):'';
 return{B:sxg(wT,hr.B),H:ears+hd+glow+markSVG(L,ex)+ft+eyesSVG(L,sk,ex,shade(sk,-.28))+browsSVG(L,hc,ex)+noseSVG(L,sk)+mouthSVG(L,ex,c2,sk)+beardSVG(L,L.bc>=0&&HAIRC[L.bc]?HAIRC[L.bc]:hc)+hs+sxg(wT,hr.F)+hl+bandS+gog+acc+hp}}

function portrait(L,cols,cls='',o={}){L=normLook(L||myLook());cols=cols||jc();const sk=SKIN[L.skin]||SKIN[3],c1=cols[0],c2=cols[1],h=headSVG(L,cols,true,o.expr),dk=shade(sk,-.22),id='avc'+(++AVN),T=L.tat||noTat();
 const BODY='M4 100 Q5 80 18 72 Q30 66 43 63 L57 63 Q70 66 82 72 Q95 80 96 100Z';
 return`<svg class="av ${cls}" viewBox="${o.vb||'0 0 100 100'}" aria-hidden="true"><defs><clipPath id="${id}"><path d="${BODY}"/></clipPath></defs>${o.bg===false?'':`<circle cx="50" cy="50" r="50" class="avbg"/>`}${h.B}
<path d="${BODY}" fill="${sk}"/><g clip-path="url(#${id})">${tatBox(T.ra,L,13.7,87.6,12.4,25.2,0,.85)}${tatBox(T.la,L,86.3,87.6,12.4,25.2,0,.85)}
${hasAcc(L,'sleeve')?`<path d="M78 80 Q88 80 97 88 L97 100 L77 100Z" fill="${c2}"/>`:''}</g>
<path d="M19 100 Q16 87 21 77 M81 100 Q84 87 79 77" stroke="${dk}" stroke-width="1.1" fill="none" opacity=".35"/><ellipse cx="11" cy="86" rx="2.6" ry="7" fill="#fff" opacity=".09"/><ellipse cx="89" cy="86" rx="2.6" ry="7" fill="#fff" opacity=".09"/>
<rect x="43" y="55" width="14" height="14" fill="${sk}"/><path d="M43 55 h2.2 v13 h-2.2Z M54.8 55 h2.2 v13 h-2.2Z" fill="${dk}" opacity=".35"/>${tatBox(T.neck,L,50,62,10,9,0,.85)}<ellipse cx="50" cy="58.5" rx="8" ry="3.6" fill="${shade(sk,-.45)}" opacity=".4"/>
<path d="M23 100 Q22 84 28 74 Q33 71 37 67 Q43 77 50 78 Q57 77 63 67 Q67 71 72 74 Q78 84 77 100Z" fill="${c1}"/><path d="M23 100 Q22 86 27 76 L31 100Z M77 100 Q78 86 73 76 L69 100Z" fill="#000" opacity=".1"/>
<path d="M23 100 Q22 84 28 74 Q33 71 37 67 Q43 77 50 78 Q57 77 63 67 Q67 71 72 74 Q78 84 77 100" stroke="${c2}" stroke-width="2.2" fill="none"/>
<text x="50" y="95.5" text-anchor="middle" font-size="12" font-weight="900" fill="${c2}" font-family="system-ui,sans-serif">${L.num}</text>
${hasAcc(L,'chain')?`<path d="M42 64 Q50 77 58 64" stroke="#ffd56a" stroke-width="1.5" fill="none"/><circle cx="50" cy="73.5" r="2.1" fill="#ffd56a" stroke="#a87a1a" stroke-width=".4"/>`:''}${h.H}</svg>`}
