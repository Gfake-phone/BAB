/* Hoop Builder — tappable full-body figure in the look editor: tap a body part, the view zooms in on it
   and the panel shows everything that can be changed there. Loaded before app.js renders the editor. */
const ZLIST=['hair','face','neck','body','ra','la','rf','lf','rl','ll','foot'];
const ZONES={};ZLIST.forEach(k=>ZONES[k]=1);
/* hit boxes [x,y,w,h] and zoom views [cx,cy,viewHeight] in the 200×280 figure; side zones are given for the character's right (screen left, front view) */
const ZHIT={hair:[82,14,36,30],face:[82,44,36,22],neck:[91,66,18,15],body:[79,81,42,125],ra:[54,78,26,44],rf:[54,122,22,64],rl:[75,206,25,34],foot:[68,238,64,32]};
const ZZOOM={hair:[100,34,52],face:[100,50,46],neck:[100,76,42],body:[100,120,150],ra:[68,100,64],rf:[64,150,74],rl:[88,228,92],foot:[100,252,58]};
const ZSIDE=k=>k==='ra'||k==='rf'||k==='rl'?'r':k==='la'||k==='lf'||k==='ll'?'l':'';
const ZBASE=k=>ZSIDE(k)?'r'+k[1]:k;
const ZTAT={face:'face',neck:'neck',ra:'ra',la:'la',rf:'rf',lf:'lf',rl:'rl',ll:'ll'};
const zOpen={hair:['h_st','g_head'],face:['l_face'],neck:['g_neck'],body:['l_body','g_col'],ra:['g_arm'],la:['g_arm'],rf:['g_arm'],lf:['g_arm'],rl:['g_leg'],ll:['g_leg'],foot:['g_foot']};
/* does this zone sit on the left half of the screen in the current view? */
const zFlip=(k,view)=>{const s=ZSIDE(k);return s&&((s==='r')!==(view==='front'))};
function zHit(k,view){const b=ZHIT[ZBASE(k)].slice();if(zFlip(k,view))b[0]=200-b[0]-b[2];return b}
function zZoom(k,view){const b=ZZOOM[ZBASE(k)].slice();if(zFlip(k,view))b[0]=200-b[0];return b}
function selZone(k){if(!ZONES[k])return;ui.zn=k;if(ZTAT[k])ui.tz=ZTAT[k];ui.ac=ui.ac||{};(zOpen[k]||[]).forEach(a=>{if(ui.ac[a]==null)ui.ac[a]=true});render()}
function zonePanel(k,c){const tat=c.TPo.d+c.TPo.t+c.TPo.i,g=c.GSo.m;
 if(k==='hair')return c.HPo.st+c.HPo.hc+c.HPo.hl+c.HPo.hm+g.g_head;
 if(k==='face')return c.LK.face+c.LK.eyes+c.LK.feat+c.HPo.bd+tat;
 if(k==='neck')return g.g_neck+tat;
 if(k==='body')return c.LK.body+g.g_col;
 if(k==='rl'||k==='ll')return tat+g.g_leg;
 if(k==='foot')return g.g_foot;
 return tat+g.g_arm}
function figCard(L,cols,zk){const view=ui.lv==='back'?'back':'front',head=zk&&(zk==='hair'||zk==='face')&&view==='front';
 let s=figV2(L,cols,'stand',view,L.num,surname()),vb='0 0 200 280',ar=200/280,hits='';
 if(zk){const[cx,cy,vh]=zZoom(zk,view),w=vh*1.15;vb=`${(cx-w/2).toFixed(1)} ${(cy-vh/2).toFixed(1)} ${w.toFixed(1)} ${vh}`;ar=1.15}
 else hits=ZLIST.map(k=>{const b=zHit(k,view);return`<button class="zh" style="left:${(b[0]/2).toFixed(2)}%;top:${(b[1]/2.8).toFixed(2)}%;width:${(b[2]/2).toFixed(2)}%;height:${(b[3]/2.8).toFixed(2)}%" onclick="selZone('${k}')" aria-label="${esc(t('znN')[k])}"><i></i></button>`}).join('');
 s=s.replace(/viewBox="[^"]*" width="200" height="280"/,`viewBox="${vb}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"`);
 const body=head?`<div class="fgi zin" style="aspect-ratio:1/1">${portrait(L,cols,'zport',{vb:zk==='hair'?'21 3 58 62':'25 17 50 50',bg:false})}</div>`:`<div class="fgi ${zk?'zin':''}" style="aspect-ratio:${ar.toFixed(3)}">${s}${hits}</div>`;
 return`<section class="card fgc ${zk?'zm':''}"><div class="fgh"><b>${esc(zk?t('znN')[zk]:t('znHint'))}</b><span>${zk?`<button class="btn sm" onclick="ui.zn=null;render()">${t('znAll')}</button>`:''}<button class="btn sm" onclick="ui.lv=ui.lv==='back'?'front':'back';render()">↻ ${t('flip')}</button></span></div><div class="fgb">${body}</div></section>`}
function zChips(zk){return`<div class="zchips">${ZLIST.map(k=>`<button class="lchip ${k===zk?'on':''}" onclick="selZone('${k}')">${esc(t('znN')[k])}</button>`).join('')}</div>`}
Object.assign(I18N.en,{znHint:'Tap a body part to edit it',znAll:'Whole body',znOpt:'All options',
 znN:{hair:'Hair',face:'Face',neck:'Neck',body:'Jersey & shorts',ra:'Right arm',la:'Left arm',rf:'Right forearm',lf:'Left forearm',rl:'Right leg',ll:'Left leg',foot:'Shoes'},
 znD:{hair:'Style, colour, highlights, hairline, headband, glasses, earrings',face:'Face shape, eyes, brows, nose, mouth, expression, marks, ears, beard, face tattoo',neck:'Chain, pendant, neck tattoo',body:'Skin tone, height, jersey number, gear colours',ra:'Tattoos, sleeve',la:'Tattoos, sleeve',rf:'Tattoos, wristband, bracelet, watch',lf:'Tattoos, wristband, bracelet, watch',rl:'Tattoos, knee brace, calf sleeve, ankle brace, socks',ll:'Tattoos, knee brace, calf sleeve, ankle brace, socks',foot:'Shoe style and colour, sole colour'}});
Object.assign(I18N.it,{znHint:'Tocca una parte del corpo per modificarla',znAll:'Tutto il corpo',znOpt:'Tutte le opzioni',
 znN:{hair:'Capelli',face:'Volto',neck:'Collo',body:'Maglia e pantaloncini',ra:'Braccio destro',la:'Braccio sinistro',rf:'Avambraccio destro',lf:'Avambraccio sinistro',rl:'Gamba destra',ll:'Gamba sinistra',foot:'Scarpe'},
 znD:{hair:'Taglio, colore, mèches, attaccatura, fascia, occhiali, orecchini',face:'Forma del viso, occhi, sopracciglia, naso, bocca, espressione, segni, orecchie, barba, tatuaggio sul viso',neck:'Catena, ciondolo, tatuaggio sul collo',body:'Carnagione, altezza, numero di maglia, colori dell’equipaggiamento',ra:'Tatuaggi, manica',la:'Tatuaggi, manica',rf:'Tatuaggi, polsino, bracciale, orologio',lf:'Tatuaggi, polsino, bracciale, orologio',rl:'Tatuaggi, ginocchiera, polpaccio, cavigliera, calzini',ll:'Tatuaggi, ginocchiera, polpaccio, cavigliera, calzini',foot:'Modello e colore delle scarpe, colore della suola'}});
