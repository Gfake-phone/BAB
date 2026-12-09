/* Hoop Builder — 3D player creator (Three.js r128, bundled in vendor/) with the 6-zone tattoo studio, animations and the
   bridge to the rest of the game: window.NBA_PLAYER_BRIDGE + localStorage 'nba_career_player_v1'.
   The editor is built once and its element is moved into the look screen each time it renders, so the WebGL canvas survives
   the app's innerHTML re-renders. Every change is mirrored onto C.look (the 2D look the rest of the game and the minigames draw). */

const C3KEY='nba_career_player_v1';
try{const s=localStorage.getItem(C3KEY);if(s)window.NBA_PLAYER_BRIDGE=JSON.parse(s)}catch(e){}
const c3b=()=>window.NBA_PLAYER_BRIDGE||null;
/* the saved images belong to the career that made them */
const c3mine=()=>{const b=c3b();return b&&C&&b.careerId===C.id?b:null};

/* ---------- attribute groups (real grades from the wheel / development) ---------- */
const C3G=[['skill','Abilità','Skills','#1abc9c',[0,1,2,3,4]],['physical','Fisico','Physical','#e84363',[5,6,7]],['mental','Mentale','Mental','#9b59b6',[8,9]]];
function c3attrs(){if(!C||!C.cur||!C.cur.length)return null;const o={};
 C3G.forEach(([k,it,en,col,ix])=>{const lv=ix.map(i=>C.cur[i]);if(k==='physical'&&C.dur!=null)lv.push(clamp(C.dur/100*11,0,11));
  const avg=lv.reduce((a,v)=>a+v,0)/lv.length;o[k]={label:P.lang==='it'?it:en,groupColor:col,grade:GR[avg],
   items:ix.map(i=>({name:trn(i),grade:GR[C.cur[i]]})).concat(k==='physical'&&C.dur!=null?[{name:t('durL'),grade:GR[clamp(C.dur/100*11,0,11)]}]:[])}});
 return o}
function c3write(p){window.NBA_PLAYER_BRIDGE=p;try{localStorage.setItem(C3KEY,JSON.stringify(p))}catch(e){}
 try{window.dispatchEvent(new CustomEvent('nba-player-updated',{detail:p}))}catch(e){}}
/* refresh grades / OVR / name in the saved payload (cheap: no image work) */
function c3refresh(){const b=c3mine();if(!b)return;const a=c3attrs();if(a)b.attributes=a;
 Object.assign(b.identity,{name:C.name,position:C.pos,heightCm:C.height,overall:C.cur?oC():null});b.updatedAt=new Date().toISOString();c3write(b)}

/* ---------- appearance presets (ready-made looks + their badges, kept as data in the bridge) ---------- */
// Preset ispirato al ragazzo 3D che palleggia in campo
const COURT_7_PRESET={presetId:'court_7_dribble',label:'Court #7 Dribble',
 appearance:{skinTone:'#8a4b2b',hairStyle:'twists',hairColor:'#171311',beardStyle:'none',expression:'Focused',headgear:'none',armGearRight:'none',armGearLeft:'wrist',legGear:'kneepads',jerseyName:'ACE',jerseyNumber:'7',jerseyTheme:'vice_teal',shoeTheme:'sunset',currentAnim:'dribble'},
 skills:{primaryArchetype:'playmaker',
  badges:[{id:'handle_master',name:'Handle Master',tier:'Gold',group:'skill'},{id:'quick_first_step',name:'Quick First Step',tier:'Silver',group:'physical'},{id:'court_vision',name:'Court Vision',tier:'Gold',group:'mental'}],
  grades:{skill:'S',physical:'A',mental:'A'}}};
const C3_PRESETS=[COURT_7_PRESET];
/* public entry point, same name as in the snippet: applies the preset in the open editor and saves the player to the bridge */
function apply3DCourtPresetToCustomization(preset=COURT_7_PRESET){if(!C)return null;const ed=c3make();return ed?ed.applyPreset(preset):null}
window.apply3DCourtPresetToCustomization=apply3DCourtPresetToCustomization;

/* ---------- the editor ---------- */
let C3=null;
function c3make(){
 if(C3)return C3;if(typeof THREE==='undefined')return null;
 const tst=document.createElement('canvas');if(!(tst.getContext('webgl')||tst.getContext('experimental-webgl')))return null;
 const IT=()=>P.lang==='it';
 const SKIN_TONES=['#a36b49','#fae0d0','#f4cbb2','#eab595','#dfa07a','#cf8a60','#be754b','#ab6139','#964e29','#823f1e','#6e3216','#59260f','#451b09','#331306','#e3b08e','#b37149','#754124'];
 const EYE_COLORS=['#1b1512','#2c1a0e','#110a05','#5c3818','#8c6222','#3b6e35','#285894','#6c7a89','#8e44ad','#16a085','#d4ac0d','#3498db','#c0392b','#e67e22','#2ecc71','#95a5a6','#f39c12'];
 const HAIR_COLORS=['#3b2316','#14110f','#2b1d14','#4a2e1b','#d9c7a3','#e5a93b','#a82323','#1abc9c','#bdc3c7'];
 const ARCHETYPES=[{id:'playmaker',name:'Playmaker'},{id:'sharpshooter',name:'Sharpshooter'},{id:'slasher',name:'Slasher'},{id:'lockdown',name:'Lockdown'},{id:'rim_protector',name:'Rim Protector'}];
 const BUILDS=[{id:'lean',name:'Lean',w:.9,d:.9},{id:'athletic',name:'Athletic',w:1,d:1},{id:'muscular',name:'Muscular',w:1.12,d:1.1},{id:'heavy',name:'Power',w:1.22,d:1.18}];
 const TATTOO_ZONES=[{id:'neck',it:'Collo',en:'Neck'},{id:'chest',it:'Petto',en:'Chest'},{id:'rightArm',it:'Braccio Dx',en:'Right arm'},{id:'leftArm',it:'Braccio Sx',en:'Left arm'},{id:'rightLeg',it:'Gamba Dx',en:'Right leg'},{id:'leftLeg',it:'Gamba Sx',en:'Left leg'}];
 const zn=z=>IT()?z.it:z.en;
 const TATTOO_DESIGNS=[{id:'none',name:'—'},{id:'v0sleeve',name:'V0 Sleeve'},{id:'polynesian',name:'Polynesian'},{id:'japanese',name:'Japanese'},{id:'geometric',name:'Geometric'},{id:'graffiti',name:'Street MVP'},{id:'biomech',name:'Biomech'},{id:'gothic',name:'Roses & Cross'},{id:'flames',name:'Flames & Bolt'},{id:'chicano',name:'Chicano Clock'},{id:'fineline',name:'Fine-Line'}];
 const INK_COLORS=[{id:'black',name:'Black',primary:'#121815',secondary:'#1f2924'},{id:'charcoal',name:'Charcoal',primary:'#2b3330',secondary:'#3f4a46'},{id:'navy',name:'Navy',primary:'#132742',secondary:'#1e3d66'},{id:'crimson_black',name:'Red & Black',primary:'#141716',secondary:'#b82525'},{id:'gold_uv',name:'24K Gold',primary:'#b57e1b',secondary:'#f0b749'}];
 const JERSEY_THEMES=[{id:'v0',name:'V0',primary:'#141517',trim:'#f4f4f6',text:'#f8f9fa'},{id:'black_gold',name:'Black Gold',primary:'#141615',trim:'#e5a93b',text:'#ffffff'},{id:'celtic_green',name:'Forest Green',primary:'#13472e',trim:'#ffffff',text:'#ffffff'},{id:'claude_orange',name:'Claude Pro',primary:'#1b2620',trim:'#e67e22',text:'#e5a93b'},{id:'white_gold',name:'Home White',primary:'#f2f4f3',trim:'#13472e',text:'#13472e'},{id:'purple_gold',name:'LA Royal',primary:'#2d1647',trim:'#e5a93b',text:'#ffffff'},{id:'vice_teal',name:'Miami Vice',primary:'#102e36',trim:'#1abc9c',text:'#e84363'},{id:'crimson',name:'Chicago Red',primary:'#7a1616',trim:'#141414',text:'#ffffff'},{id:'mamba',name:'Black Mamba',primary:'#101010',trim:'#d4af37',text:'#d4af37'}];
 const SHOE_THEMES=[{id:'v0',name:'V0 High-Top',main:'#151619',accent:'#f4f5f7',sole:'#f4f5f7'},{id:'gold_edition',name:'Gold MVP',main:'#162920',accent:'#e5a93b',sole:'#ffffff'},{id:'bred',name:'Bred Classic',main:'#181818',accent:'#d63031',sole:'#ffffff'},{id:'panda',name:'Panda',main:'#111111',accent:'#ffffff',sole:'#ffffff'},{id:'volt',name:'Cyber Teal',main:'#1c1c1c',accent:'#1abc9c',sole:'#f5f6fa'},{id:'royal',name:'Royal Blue',main:'#16284c',accent:'#3498db',sole:'#ffffff'},{id:'sunset',name:'Sunset Orange',main:'#241914',accent:'#e67e22',sole:'#fff5e6'},{id:'whiteout',name:'Triple White',main:'#eceeed',accent:'#bdc3c7',sole:'#ffffff'},{id:'rose',name:'Pink Venom',main:'#1d161c',accent:'#e84363',sole:'#ffffff'}];
 const FONT='"DIN Condensed","Avenir Next Condensed","Roboto Condensed","Arial Narrow",Impact,sans-serif';
 const pk=a=>a[Math.floor(Math.random()*a.length)];
 /* the reference was made with three r164, where colours are sRGB and lights physically based: reproduce that on the bundled r128 */
 if(!THREE.Color.prototype._c3){const sh=THREE.Color.prototype.setHex,ss=THREE.Color.prototype.setStyle;
  THREE.Color.prototype.setHex=function(h){sh.call(this,h);return this.convertSRGBToLinear()};THREE.Color.prototype.setStyle=function(v){ss.call(this,v);return this.convertSRGBToLinear()};THREE.Color.prototype._c3=1}
 const defaultState={activeTab:'body',activeTattooZone:'rightArm',skinTone:'#a36b49',heightCm:196,wingspanCm:208,build:'athletic',archetype:'playmaker',jerseyName:'PLAYER',jerseyNumber:'0',jerseyTheme:'v0',jerseyPattern:'v0',
  faceShape:'Oval',eyeShape:'Almond',eyeColor:'#1b1512',eyebrows:'Straight',beardStyle:'goatee',beardColor:'#3b2316',expression:'Neutral',faceDetail:'None',hairStyle:'afro',hairColor:'#3b2316',headgear:'headband_black',
  tattoos:{neck:{design:'none',ink:'black',opacity:.78,coverage:'full'},chest:{design:'none',ink:'black',opacity:.75,coverage:'full'},rightArm:{design:'v0sleeve',ink:'black',opacity:1,coverage:'full'},leftArm:{design:'none',ink:'black',opacity:.8,coverage:'full'},rightLeg:{design:'none',ink:'black',opacity:.82,coverage:'full'},leftLeg:{design:'none',ink:'black',opacity:.8,coverage:'full'}},
  armGearRight:'none',armGearLeft:'forearm_black',legGear:'none',neckAccessory:'none',glasses:false,shoeTheme:'v0',currentAnim:'stance',cameraMode:'full',crtEnabled:false};
 let state=JSON.parse(JSON.stringify(defaultState));

 /* ---- DOM ---- */
 const root=document.createElement('div');root.className='c3';root.id='c3root';
 root.innerHTML=`<div class="c3stage" id="c3stage"><div class="c3crt" id="c3crt"></div><div class="c3hint" id="c3hint"></div>
  <div class="c3tools"><button class="c3ib" id="c3crtB" title="CRT">📺</button><button class="c3ib" id="c3zoom" title="Zoom">🔍</button><button class="c3turn" id="c3turn">↻</button></div>
  <div class="c3zm"><button class="c3ib" id="c3zin" title="Zoom +" aria-label="Zoom +">＋</button><button class="c3ib" id="c3zout" title="Zoom −" aria-label="Zoom −">－</button></div>
  <div id="c3cv"></div>
  ${[['hair','hair',''],['face','face',''],['neck','tattoos','neck'],['chest','tattoos','chest'],['torso','body',''],['armR','tattoos','rightArm'],['armL','tattoos','leftArm'],['legR','tattoos','rightLeg'],['legL','tattoos','leftLeg'],['shoes','gear','']].map(([id,tab,z])=>`<div class="c3hs${z?' tat':''}" id="c3hs-${id}" data-tab="${tab}"${z?` data-zone="${z}"`:''}></div>`).join('')}
  <div class="c3anims" id="c3anims">${[['stance','🧍 Posa'],['idle','🏀 Palleggio'],['crossover','⚡ Crossover'],['jumpshot','🎯 Tiro'],['dunk','💥 Schiacciata'],['stepback','↩️ Step-back'],['celebrate','🎉 Esultanza'],['bball','🏀 Basket'],['walk','🚶 Camminata'],['run2','🏃 Corsa'],['gesture','🙌 Gesti'],['run','🏃 Corsa 2'],['turnaround','↻ 360°']].map(([k,l],i)=>`<button class="c3chip${i?'':' on'}" data-anim="${k}">${l}</button>`).join('')}</div>
  <div class="c3tlr"><button class="c3ib" id="c3play">⏸</button><input id="c3tl" type="range" min="0" max="1" step="0.002" value="0"><button class="c3ib" id="c3spd">1x</button></div></div>
  <div class="c3tabs" id="c3tabs"></div>
  <div class="c3panel" id="c3panel"></div>
  <div class="c3rnd"><button class="c3rb" id="c3rand">🎲</button><button class="c3rb" id="c3ink">🖋️</button></div>`;
 const $=id=>root.querySelector('#'+id);
 const container=$('c3cv');

 /* ---- Three.js scene ---- */
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,1.15,3.65);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.physicallyCorrectLights=true;renderer.outputEncoding=THREE.sRGBEncoding;container.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xfff6ea,0x6b4325,.95));
 const keyLight=new THREE.DirectionalLight(0xfff1de,1.85);keyLight.position.set(2.4,4.2,3.1);keyLight.castShadow=true;keyLight.shadow.mapSize.set(2048,2048);keyLight.shadow.camera.near=.5;keyLight.shadow.camera.far=12;keyLight.shadow.bias=-.0005;scene.add(keyLight);
 const rimLight=new THREE.DirectionalLight(0x9ec5ff,.75);rimLight.position.set(-2.6,2.8,-2.5);scene.add(rimLight);
 const fill=new THREE.DirectionalLight(0xfff4e8,.55);fill.position.set(-.6,1.7,4);scene.add(fill);

 /* ---- procedural textures ---- */
 function renderTattooPatternOnCtx(ctx,w,h,cfg){if(!cfg||cfg.design==='none')return;const ink=INK_COLORS.find(i=>i.id===cfg.ink)||INK_COLORS[0];
  ctx.save();ctx.globalAlpha=cfg.opacity;
  if(cfg.coverage==='upper'){ctx.beginPath();ctx.rect(0,0,w,h*.52);ctx.clip()}else if(cfg.coverage==='lower'){ctx.beginPath();ctx.rect(0,h*.48,w,h*.52);ctx.clip()}
  ctx.strokeStyle=ink.primary;ctx.fillStyle=ink.primary;ctx.lineCap='round';ctx.lineJoin='round';const d=cfg.design;
  if(d==='polynesian'){for(let y=14;y<h-10;y+=36){ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();ctx.fillStyle=ink.secondary;
    for(let x=0;x<w;x+=22){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+11,y+14);ctx.lineTo(x+22,y);ctx.closePath();ctx.fill()}
    ctx.strokeStyle=ink.primary;ctx.lineWidth=2.5;for(let x=10;x<w;x+=32){ctx.beginPath();ctx.arc(x,y+23,7,0,Math.PI*1.5);ctx.stroke()}}}
  else if(d==='japanese'){ctx.lineWidth=3;for(let y=20;y<h;y+=38)for(let x=14;x<w;x+=34){ctx.strokeStyle=ink.primary;ctx.beginPath();ctx.arc(x,y,14,0,Math.PI);ctx.stroke();ctx.beginPath();ctx.arc(x,y,8,0,Math.PI);ctx.stroke();ctx.fillStyle=ink.secondary;ctx.beginPath();ctx.arc(x+12,y-10,4,0,Math.PI*2);ctx.fill()}}
  else if(d==='geometric'){ctx.lineWidth=2.6;for(let y=18;y<h;y+=36)for(let x=18;x<w;x+=36){ctx.strokeStyle=ink.primary;ctx.beginPath();for(let s=0;s<6;s++){const a=s/6*Math.PI*2,px=x+Math.cos(a)*14,py=y+Math.sin(a)*14;s?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.stroke();
    ctx.strokeStyle=ink.secondary;ctx.beginPath();ctx.moveTo(x-14,y);ctx.lineTo(x+14,y);ctx.moveTo(x,y-14);ctx.lineTo(x,y+14);ctx.stroke()}}
  else if(d==='graffiti'){ctx.lineWidth=3.2;ctx.font=`bold 20px ${FONT}`;for(let y=28;y<h;y+=48)for(let x=16;x<w;x+=64){ctx.fillStyle=ink.primary;ctx.fillText('MVP',x,y);ctx.strokeStyle=ink.secondary;ctx.beginPath();ctx.moveTo(x+42,y-16);ctx.lineTo(x+35,y-4);ctx.lineTo(x+45,y-4);ctx.lineTo(x+37,y+10);ctx.stroke()}}
  else if(d==='biomech'){ctx.lineWidth=3.5;for(let y=16;y<h;y+=42){ctx.strokeStyle=ink.primary;ctx.strokeRect(10,y,w-20,26);ctx.fillStyle=ink.secondary;for(let x=24;x<w-16;x+=36){ctx.beginPath();ctx.arc(x,y+13,6,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+26);ctx.stroke()}}}
  else if(d==='gothic'){ctx.lineWidth=3;for(let y=26;y<h;y+=46)for(let x=24;x<w;x+=48){ctx.strokeStyle=ink.primary;ctx.beginPath();ctx.moveTo(x,y-14);ctx.lineTo(x,y+16);ctx.moveTo(x-10,y-4);ctx.lineTo(x+10,y-4);ctx.stroke();ctx.strokeStyle=ink.secondary;ctx.beginPath();ctx.arc(x+22,y+4,9,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(x+22,y+4,4,0,Math.PI*2);ctx.stroke()}}
  else if(d==='flames'){ctx.fillStyle=ink.primary;ctx.strokeStyle=ink.secondary;ctx.lineWidth=2.5;for(let y=34;y<h;y+=44)for(let x=12;x<w;x+=32){ctx.beginPath();ctx.moveTo(x,y+12);ctx.quadraticCurveTo(x-8,y-6,x+6,y-18);ctx.quadraticCurveTo(x+18,y-2,x+12,y+12);ctx.closePath();ctx.fill();ctx.stroke()}}
  else if(d==='chicano'){ctx.strokeStyle=ink.primary;ctx.fillStyle=ink.secondary;ctx.lineWidth=2.8;ctx.font=`bold 16px ${FONT}`;for(let y=30;y<h;y+=52)for(let x=28;x<w;x+=64){ctx.beginPath();ctx.arc(x,y,16,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-10);ctx.moveTo(x,y);ctx.lineTo(x+8,y+4);ctx.stroke();ctx.fillText('XXIV',x+22,y+5)}}
  else if(d==='v0sleeve'){/* black-and-grey full sleeve from the reference (drawn for a 512 texture) */const k=w/512;ctx.strokeStyle='rgba(26,22,20,.56)';ctx.fillStyle='rgba(26,22,20,.34)';
   for(let i=0;i<42;i++){const x=(i*73)%512*k,y=(i*131)%512*k,r=(16+(i%5)*9)*k;ctx.lineWidth=(2+(i%3))*k;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*1.65);ctx.stroke();if(i%3===0){ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x,y-r*1.3,x+r,y+r*.4);ctx.fill()}}}
  else if(d==='fineline'){ctx.strokeStyle=ink.primary;ctx.lineWidth=2.4;for(let y=32;y<h;y+=54)for(let x=28;x<w;x+=54){ctx.beginPath();ctx.moveTo(x-10,y+6);ctx.lineTo(x-10,y-6);ctx.lineTo(x-3,y);ctx.lineTo(x,y-8);ctx.lineTo(x+3,y);ctx.lineTo(x+10,y-6);ctx.lineTo(x+10,y+6);ctx.closePath();ctx.stroke()}}
  ctx.restore()}
 const cv2=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
 function createZoneSkinTexture(z,part){const[c,ctx]=cv2(256,256);ctx.fillStyle=state.skinTone;ctx.fillRect(0,0,256,256);
  
  const tc=state.tattoos[z];/* arms/legs: 'upper' ink only on the upper segment, 'lower' only on the lower one */
  if(tc&&part){if(tc.coverage==='full'||tc.coverage===part)renderTattooPatternOnCtx(ctx,256,256,Object.assign({},tc,{coverage:'full'}))}else renderTattooPatternOnCtx(ctx,256,256,tc);return enc(new THREE.CanvasTexture(c))}
 const tatPrev={};function createTattooPreviewDataUrl(id){const ink=state.tattoos[state.activeTattooZone].ink,k=[id,ink,state.skinTone].join();if(tatPrev[k])return tatPrev[k];
  const[c,ctx]=cv2(64,64);ctx.fillStyle=state.skinTone;ctx.fillRect(0,0,64,64);renderTattooPatternOnCtx(ctx,64,64,{design:id,ink,opacity:.9,coverage:'full'});return tatPrev[k]=c.toDataURL()}
 function createFaceTexture(){const[c,ctx]=cv2(512,512);ctx.fillStyle=state.skinTone;ctx.fillRect(0,0,512,512);
  const fd=state.faceDetail;
  if(fd==='Eye black'){ctx.fillStyle='#111';ctx.fillRect(182,252,40,8);ctx.fillRect(290,252,40,8)}
  else if(fd==='Brow scar'){ctx.strokeStyle='rgba(255,220,210,.7)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(328,190);ctx.lineTo(318,218);ctx.stroke()}
  else if(fd==='Cheek scar'){ctx.strokeStyle='rgba(255,220,210,.65)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(175,268);ctx.lineTo(205,298);ctx.stroke()}
  else if(fd==='Freckles'||fd==='Heavy freckles'){ctx.fillStyle='rgba(55,22,8,.38)';const n=fd==='Heavy freckles'?32:16;for(let i=0;i<n;i++){ctx.beginPath();ctx.arc(180+(i%8)*21,262+Math.floor(i/8)*9,2.2,0,Math.PI*2);ctx.fill()}}
  else if(fd==='Mole'){ctx.fillStyle='#1e120a';ctx.beginPath();ctx.arc(335,295,4.2,0,Math.PI*2);ctx.fill()}
  else if(fd==='Nose strip'){ctx.fillStyle='#f5f6fa';ctx.fillRect(236,252,40,10)}
  ctx.strokeStyle=state.beardColor;ctx.fillStyle=state.beardColor;const bs=state.beardStyle;
  if(bs==='full_beard'){ctx.globalAlpha=.88;ctx.beginPath();ctx.arc(256,315,76,.05*Math.PI,.95*Math.PI);ctx.lineWidth=24;ctx.stroke();ctx.globalAlpha=1;ctx.beginPath();ctx.moveTo(218,316);ctx.quadraticCurveTo(256,304,294,316);ctx.lineWidth=9;ctx.stroke()}
  else if(bs==='chinstrap'){ctx.lineWidth=10;ctx.beginPath();ctx.arc(256,305,82,.1*Math.PI,.9*Math.PI);ctx.stroke()}
  else if(bs==='mustache'){ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(216,318);ctx.quadraticCurveTo(256,302,296,318);ctx.stroke()}
  else if(bs==='stubble'){ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(256,315,76,.08*Math.PI,.92*Math.PI);ctx.lineWidth=22;ctx.stroke();ctx.globalAlpha=1}
  return enc(new THREE.CanvasTexture(c))}
 const jT=()=>JERSEY_THEMES.find(t=>t.id===state.jerseyTheme)||JERSEY_THEMES[0],sT=()=>SHOE_THEMES.find(s=>s.id===state.shoeTheme)||SHOE_THEMES[0];
 function createJerseyTexture(){const th=jT(),[c,ctx]=cv2(512,512);ctx.fillStyle=th.primary;ctx.fillRect(0,0,512,512);
  if(state.jerseyPattern==='v0'){ctx.fillStyle='rgba(255,255,255,.035)';for(let y=0;y<512;y+=6)for(let x=(y%12===0?0:3);x<512;x+=6)ctx.fillRect(x,y,2,2);
   ctx.strokeStyle=th.trim;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(175,0);ctx.lineTo(256,125);ctx.lineTo(337,0);ctx.stroke();ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(164,0);ctx.lineTo(256,140);ctx.lineTo(348,0);ctx.stroke();
   ctx.fillStyle=th.text;ctx.font='900 92px "Arial Black", Impact, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('V0',256,245);
   ctx.strokeStyle=th.primary;ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(286,282);ctx.lineTo(336,206);ctx.stroke();const tv0=enc(new THREE.CanvasTexture(c));tv0.wrapS=THREE.RepeatWrapping;tv0.offset.x=-.25;return tv0}
  if(state.jerseyPattern==='pinstripes'){ctx.strokeStyle=th.trim;ctx.globalAlpha=.25;ctx.lineWidth=4;for(let x=20;x<512;x+=28){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,512);ctx.stroke()}ctx.globalAlpha=1}
  else if(state.jerseyPattern==='bolts'){ctx.fillStyle=th.trim;ctx.globalAlpha=.28;ctx.beginPath();ctx.moveTo(90,0);ctx.lineTo(140,240);ctx.lineTo(80,240);ctx.lineTo(130,512);ctx.lineTo(60,512);ctx.closePath();ctx.fill();ctx.globalAlpha=1}
  else if(state.jerseyPattern==='fade'){const g=ctx.createLinearGradient(0,0,0,512);g.addColorStop(0,th.primary);g.addColorStop(1,th.trim);ctx.globalAlpha=.35;ctx.fillStyle=g;ctx.fillRect(0,0,512,512);ctx.globalAlpha=1}
  ctx.strokeStyle=th.trim;ctx.lineWidth=14;ctx.strokeRect(18,10,476,492);ctx.beginPath();ctx.moveTo(185,0);ctx.lineTo(256,105);ctx.lineTo(327,0);ctx.stroke();
  ctx.fillStyle=th.trim;ctx.font=`bold 44px ${FONT}`;ctx.textAlign='center';ctx.fillText((state.jerseyName||'').toUpperCase().slice(0,10),256,182);
  ctx.fillStyle=th.text;ctx.font=`bold 135px ${FONT}`;const num=String(state.jerseyNumber||'0').slice(0,2);ctx.fillText(num,256,326);ctx.font=`bold 118px ${FONT}`;ctx.fillText(num,495,290);ctx.fillText(num,17,290);
  /* the torso is mapped like the reference (canvas centre on the side): turn the name/number patterns to face the front */
  const tx=enc(new THREE.CanvasTexture(c));tx.wrapS=THREE.RepeatWrapping;tx.offset.x=-.25;return tx}
 function createBasketballTexture(){const[c,ctx]=cv2(256,256);ctx.fillStyle='#d9651e';ctx.fillRect(0,0,256,256);ctx.strokeStyle='#1b1410';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,128);ctx.lineTo(256,128);ctx.moveTo(128,0);ctx.lineTo(128,256);ctx.stroke();ctx.beginPath();ctx.arc(128,128,86,0,Math.PI*2);ctx.stroke();return new THREE.CanvasTexture(c)}

 /* ---- articulated rig: sculpted "V0 Hoopster" body (lathe limbs, hands, sculpted head), driven by the customizer ---- */
 const enc=t=>{t.encoding=THREE.sRGBEncoding;return t};
 function lathe(radii,h,mat,seg=24){const g=new THREE.LatheGeometry(radii.map((r,i)=>new THREE.Vector2(r,-(i/(radii.length-1))*h)),seg),m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;return m}
 const playerRoot=new THREE.Group();scene.add(playerRoot);
 const bodyRig=new THREE.Group();playerRoot.add(bodyRig);
 const hips=new THREE.Group();hips.position.y=1.03;bodyRig.add(hips);
 const skinMat=new THREE.MeshStandardMaterial({color:state.skinTone,roughness:.56,metalness:.04});
 const SM=()=>new THREE.MeshStandardMaterial({roughness:.58,metalness:.04});
 /* tattoo zones: arms and legs have an upper and a lower segment, each with its own skin texture */
 const zMat={neck:SM(),chest:SM(),rightArmU:SM(),rightArmL:SM(),leftArmU:SM(),leftArmL:SM(),rightLegU:SM(),rightLegL:SM(),leftLegU:SM(),leftLegL:SM()};
 /* rigid twins of the limb skin materials (r128 caches one program per material, so skinned and rigid meshes cannot share one) */
 const zR={};['rightArmU','rightArmL','leftArmU','leftArmL'].forEach(k=>zR[k]=SM());
 function syncZR(){for(const k in zR){const a=zMat[k],b=zR[k];if(b.map!==a.map||!b.color.equals(a.color)){b.map=a.map;b.color.copy(a.color);b.needsUpdate=true}}}
 const jerseyMat=new THREE.MeshStandardMaterial({roughness:.78}),shortsMat=new THREE.MeshStandardMaterial({roughness:.8});
 const blackMat=new THREE.MeshStandardMaterial({color:0x151619,roughness:.5});
 const pelvis=new THREE.Mesh(new THREE.CylinderGeometry(.155,.168,.16,24),shortsMat);pelvis.scale.set(1.08,1,.78);pelvis.castShadow=true;hips.add(pelvis);
 const trimMat=new THREE.MeshStandardMaterial({color:0xf4f4f6,roughness:.5});const wb=new THREE.Mesh(new THREE.TorusGeometry(.17,.012,8,40),shortsMat);wb.rotation.x=Math.PI/2;wb.scale.set(1.08,.8,1);wb.position.y=.075;hips.add(wb);
 const spine=new THREE.Group();spine.position.y=.07;hips.add(spine);const torsoGroup=spine;
 const torsoGeo=new THREE.LatheGeometry([[.152,0],[.158,.12],[.186,.28],[.205,.40],[.165,.47],[.075,.49]].map(([r,y])=>new THREE.Vector2(r,y)),28);torsoGeo.rotateY(Math.PI/2);
 const torsoMesh=new THREE.Mesh(torsoGeo,jerseyMat);torsoMesh.scale.set(1.06,1,.72);torsoMesh.castShadow=true;spine.add(torsoMesh);
 const chestSkin=new THREE.Mesh(new THREE.CylinderGeometry(.09,.168,.07,24,1,true),zMat.chest);chestSkin.scale.set(1.06,1,.74);chestSkin.position.y=.455;chestSkin.rotation.y=-Math.PI/2;spine.add(chestSkin);
 const neck=new THREE.Group();neck.position.y=.48;spine.add(neck);
 const neckMesh=new THREE.Mesh(new THREE.CylinderGeometry(.062,.074,.11,24),zMat.neck);neckMesh.position.y=.04;neckMesh.rotation.y=-Math.PI/2;neckMesh.castShadow=true;neck.add(neckMesh);
 const chainMesh=new THREE.Mesh(new THREE.TorusGeometry(.082,.009,10,28),new THREE.MeshStandardMaterial({color:0xffd15c,metalness:.85,roughness:.2}));chainMesh.rotation.x=Math.PI/2.3;chainMesh.position.set(0,.005,.018);neck.add(chainMesh);
 const head=new THREE.Group();head.position.y=.14;neck.add(head);const headGroup=head;
 const faceMat=new THREE.MeshStandardMaterial({roughness:.5});
 const skull=new THREE.Mesh(new THREE.SphereGeometry(.102,24,24),faceMat);skull.rotation.y=-Math.PI/2;skull.position.y=.03;skull.castShadow=true;head.add(skull);
 const jaw=new THREE.Mesh(new THREE.ConeGeometry(.078,.11,20),skinMat);jaw.rotation.x=Math.PI;jaw.scale.set(.84,1,.88);jaw.position.set(0,-.032,.014);head.add(jaw);
 /* 3D eyes, brows, mouth and goatee as in the reference */
 const eyeMat=new THREE.MeshStandardMaterial({color:0x1b1512,roughness:.2}),browMat=new THREE.MeshStandardMaterial({color:0x3b2316,roughness:.96}),beardMat=new THREE.MeshStandardMaterial({color:0x3b2316,roughness:.96});
 const scleraMat=new THREE.MeshStandardMaterial({color:0xf2efe9,roughness:.25}),pupilMat=new THREE.MeshStandardMaterial({color:0x050505,roughness:.1});
 const eyes=[],brows=[];[-.031,.031].forEach(ex=>{const e=new THREE.Group();e.position.set(ex,.034,.083);head.add(e);eyes.push(e);
  const cl=new THREE.Mesh(new THREE.SphereGeometry(.0018,8,6),new THREE.MeshBasicMaterial({color:0xffffff}));cl.position.set(-.0022,.0022,.0098);e.add(cl);
  const lash=new THREE.Mesh(new THREE.TorusGeometry(.0142,.0013,5,18,Math.PI*.95),new THREE.MeshStandardMaterial({color:0x120c09,roughness:.8}));lash.scale.set(1.18,.72,1);lash.rotation.z=Math.PI*.025;lash.position.set(0,.0005,.0035);e.add(lash);
  const wh=new THREE.Mesh(new THREE.SphereGeometry(.0125,16,12),scleraMat);wh.scale.set(1.3,.78,.55);e.add(wh);
  const ir=new THREE.Mesh(new THREE.SphereGeometry(.0068,14,10),eyeMat);ir.scale.set(1,1,.45);ir.position.z=.0058;e.add(ir);
  const pu=new THREE.Mesh(new THREE.SphereGeometry(.0031,10,8),pupilMat);pu.scale.set(1,1,.4);pu.position.z=.0086;e.add(pu);
  const lid=new THREE.Mesh(new THREE.SphereGeometry(.0132,16,8,0,Math.PI*2,0,Math.PI*.38),skinMat);lid.scale.set(1.32,.8,.6);lid.position.y=.0012;e.add(lid);
  const bc=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.016,-.002,0),new THREE.Vector3(0,.0045,.002),new THREE.Vector3(.016,-.0015,-.003));const b=new THREE.Mesh(new THREE.TubeGeometry(bc,12,.0034,6,false),browMat);b.scale.x=ex<0?-1:1;b.position.set(ex,.049,.089);b.rotation.z=ex<0?-.08:.08;head.add(b);brows.push(b)});
 const lipMat=new THREE.MeshStandardMaterial({color:0x6b3a2a,roughness:.42});const lips=new THREE.Group();lips.position.set(0,-.024,.085);head.add(lips);
 [[.0062,.024,.0034],[.0068,.026,-.004]].forEach(([r,l,y])=>{const m=new THREE.Mesh(capsuleH(r,l),lipMat);m.position.y=y;m.scale.z=.6;lips.add(m)});
 [-1,1].forEach(sx=>{const ear=new THREE.Mesh(new THREE.SphereGeometry(.026,14,12),skinMat);ear.scale.set(.42,1,.75);ear.position.set(sx*.087,.028,-.004);head.add(ear)});
 const mouthMat=new THREE.MeshStandardMaterial({color:0x2a1410});const mouth=new THREE.Mesh(new THREE.BoxGeometry(.034,.008,.012),mouthMat);mouth.position.set(0,-.024,.086);head.add(mouth);
mouth.scale.set(.85,.5,.6);mouth.position.z=.089;
 const smile=new THREE.Mesh(new THREE.TorusGeometry(.019,.0035,6,16,Math.PI*.8),mouthMat);smile.rotation.z=Math.PI*1.1;smile.position.set(0,-.016,.087);head.add(smile);
 const grin=new THREE.Mesh(new THREE.SphereGeometry(.019,14,10,0,Math.PI*2,Math.PI/2,Math.PI/2),new THREE.MeshStandardMaterial({color:0xf4f4f4,roughness:.3}));grin.scale.set(1,.55,.5);grin.position.set(0,-.02,.084);head.add(grin);
 const shout=new THREE.Mesh(new THREE.SphereGeometry(.014,12,12),new THREE.MeshStandardMaterial({color:0x4a1414}));shout.scale.set(1,.85,.45);shout.position.set(0,-.028,.084);head.add(shout);
 const goatee=new THREE.Mesh(new THREE.SphereGeometry(.022,12,12),beardMat);goatee.scale.set(1.1,.75,.6);goatee.position.set(0,-.045,.078);head.add(goatee);
 /* softer nose: bridge, rounded tip and nostrils */
 const nose=new THREE.Group();nose.position.set(0,.012,.094);head.add(nose);
 const nb=new THREE.Mesh(new THREE.CylinderGeometry(.006,.009,.03,10),skinMat);nb.position.set(0,.012,-.002);nb.rotation.x=-.28;nose.add(nb);
 const nt=new THREE.Mesh(new THREE.SphereGeometry(.0105,14,12),skinMat);nt.scale.set(1.15,.85,.9);nt.position.set(0,-.004,.004);nose.add(nt);
 [-1,1].forEach(sx=>{const al=new THREE.Mesh(new THREE.SphereGeometry(.0075,10,8),skinMat);al.scale.set(1,.8,.8);al.position.set(sx*.0105,-.006,-.001);nose.add(al)});
 /* hair, ears, headband and goggles were designed for a bigger head: they live in a scaled group centred on the skull */
 const hg=new THREE.Group();hg.position.y=.03;hg.scale.setScalar(.56);head.add(hg);
 const hairGroup=new THREE.Group();head.add(hairGroup);
 if(0)[-.155,.155].forEach(x=>{const ear=new THREE.Mesh(new THREE.SphereGeometry(.036,12,12),skinMat);ear.position.set(x,-.01,0);hg.add(ear);
  const stud=new THREE.Mesh(new THREE.OctahedronGeometry(.014),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xaaaaaa,roughness:.1}));stud.position.set(x*1.06,-.035,.01);hg.add(stud)});
 const glassesGroup=new THREE.Group();glassesGroup.position.set(0,.03,.175);
 const frameMat=new THREE.MeshStandardMaterial({color:0x141615,roughness:.3}),lensMat=new THREE.MeshStandardMaterial({color:0xe5a93b,transparent:true,opacity:.55,metalness:.7});
 [-.055,.055].forEach(x=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.038,.006,8,20),frameMat);r.position.x=x;glassesGroup.add(r);const l=new THREE.Mesh(new THREE.CircleGeometry(.035,16),lensMat);l.position.set(x,0,.002);glassesGroup.add(l)});
 glassesGroup.add(new THREE.Mesh(new THREE.BoxGeometry(.04,.008,.008),frameMat));hg.add(glassesGroup);
 const headbandMesh=new THREE.Mesh(new THREE.TorusGeometry(.094,.011,12,32),new THREE.MeshStandardMaterial({color:0x151619,roughness:.5}));headbandMesh.rotation.x=Math.PI/2-.18;headbandMesh.scale.set(.92,1.02,1);headbandMesh.position.set(0,.072,.005);head.add(headbandMesh);
 const bandanaTails=new THREE.Group();bandanaTails.position.set(0,.12,-.17);
 [-.025,.025].forEach((x,i)=>{const tl=new THREE.Mesh(new THREE.BoxGeometry(.026,.16,.012),headbandMesh.material);tl.position.set(x,-.06,-.02);tl.rotation.z=i?-.25:.25;tl.rotation.x=.35;bandanaTails.add(tl)});hg.add(bandanaTails);
 function rebuildHair(){[hairGroup,...hg.children.filter(c=>c.userData.hair)].forEach(g=>{if(g===hairGroup)while(g.children.length)g.remove(g.children[0]);else hg.remove(g)});
  const hm=new THREE.MeshStandardMaterial({color:state.hairColor,roughness:.96}),hs=state.hairStyle,sub=new THREE.Group();sub.userData.hair=1;hg.add(sub);
  const add=(g,x,y,z)=>{const m=new THREE.Mesh(g,hm);m.position.set(x,y,z);m.castShadow=true;sub.add(m);return m};
  if(hs==='afro'){/* dense coiled afro, sculpted like the reference model */const af=new THREE.Group();af.position.set(0,.155,-.055);hairGroup.add(af);
   const cgeo=new THREE.SphereGeometry(.162,48,36),cp=cgeo.attributes.position,cv=new THREE.Vector3();for(let k=0;k<cp.count;k++){cv.fromBufferAttribute(cp,k);const n=cv.clone().normalize(),d=1+.05*Math.sin(n.x*31)*Math.sin(n.y*29)*Math.sin(n.z*33)+.03*Math.sin(n.x*67+n.y*53);cv.multiplyScalar(d);cp.setXYZ(k,cv.x,cv.y,cv.z)}cgeo.computeVertexNormals();
   const core=new THREE.Mesh(cgeo,hm);core.scale.set(1.04,.9,.98);core.castShadow=true;af.add(core);const cg=new THREE.IcosahedronGeometry(.034,1),cg2=new THREE.IcosahedronGeometry(.022,1);
   for(let i=0;i<150;i++){const ph=Math.acos(1-2*((i+.5)/150)),th=Math.PI*(1+Math.sqrt(5))*i*1.003;const cx=.172*Math.sin(ph)*Math.cos(th)*1.05,cy=.152*Math.cos(ph),cz=.164*Math.sin(ph)*Math.sin(th);if(cy<-.015&&cz>.0)continue;const c=new THREE.Mesh(cg2,hm);c.position.set(cx,cy,cz);c.rotation.set(i*1.3,i*.9,i);c.scale.setScalar(.8+((i*37)%10)/25);af.add(c)}
   for(let i=0;i<85;i++){const ph=Math.acos(1-2*((i+.5)/85)),th=Math.PI*(1+Math.sqrt(5))*i;const cx=.158*Math.sin(ph)*Math.cos(th)*1.05,cy=.142*Math.cos(ph),cz=.152*Math.sin(ph)*Math.sin(th);if(cy<-.02&&cz>.02)continue;/* keep the forehead and face clear */const c=new THREE.Mesh(cg,hm);c.position.set(cx,cy,cz);c.rotation.set(i,i*.7,0);af.add(c)}
   /* hairline that frames the forehead */const hl=new THREE.Mesh(new THREE.SphereGeometry(.106,24,12,0,Math.PI*2,0,Math.PI*.42),hm);hl.scale.set(.9,1.05,.98);hl.position.set(0,-.1,.035);af.add(hl)}
  else if(hs==='dreads'){const gt=new THREE.MeshStandardMaterial({color:0xe5a93b,metalness:.6});add(new THREE.SphereGeometry(.178,20,12,0,Math.PI*2,0,Math.PI*.5),0,.01,0);
   for(let i=0;i<20;i++){const a=i/20*Math.PI*2,d=add(new THREE.CylinderGeometry(.022,.018,.23,8),Math.cos(a)*.16,.1,Math.sin(a)*.16);d.rotation.z=-Math.cos(a)*.55;d.rotation.x=Math.sin(a)*.55;const tp=new THREE.Mesh(new THREE.CylinderGeometry(.02,.019,.03,8),gt);tp.position.y=-.1;d.add(tp)}}
  else if(hs==='fade'){add(new THREE.SphereGeometry(.178,24,16,0,Math.PI*2,0,Math.PI*.42),0,.005,0);add(new THREE.CylinderGeometry(.15,.165,.1,24),0,.13,-.01)}
  else if(hs==='braids'){add(new THREE.SphereGeometry(.177,24,16,0,Math.PI*2,0,Math.PI*.5),0,0,0);for(let r=-2;r<=2;r++){const m=add(new THREE.TorusGeometry(.18,.016,8,24,Math.PI),r*.045,.01,-.01);m.rotation.y=Math.PI/2}}
  else if(hs==='mohawk'){for(let z=-.14;z<=.14;z+=.04)add(new THREE.SphereGeometry(.055,12,12),0,.2-Math.abs(z)*.25,z)}
  else if(hs==='topknot'){add(new THREE.SphereGeometry(.178,20,12,0,Math.PI*2,0,Math.PI*.45),0,0,0);add(new THREE.SphereGeometry(.075,16,16),0,.23,-.04)}
  else if(hs==='buzz')add(new THREE.SphereGeometry(.179,24,16,0,Math.PI*2,0,Math.PI*.52),0,0,0);
  else if(hs==='twists'){add(new THREE.SphereGeometry(.177,24,16,0,Math.PI*2,0,Math.PI*.48),0,0,0);for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r=.06+(i%3)*.045,m=add(new THREE.CylinderGeometry(.018,.018,.09,8),Math.cos(a)*r,.17,Math.sin(a)*r);m.rotation.z=-Math.cos(a)*.3}}
  headbandMesh.visible=state.headgear!=='none';bandanaTails.visible=state.headgear==='bandana';
  headbandMesh.material.color.set(state.headgear==='headband_gold'?'#e5a93b':state.headgear==='headband_white'?'#ffffff':'#151619')}
 const gearM=c=>new THREE.MeshStandardMaterial({color:c,roughness:.65});
 /* sculpted limb: smooth spline profile + directional muscle bellies (front = +z, phi 0; inner side given by caller) */
 function mlimb(radii,h,mat,bul=[],seg=40,rows=36){const sc=new THREE.SplineCurve(radii.map((r,i)=>new THREE.Vector2(i/(radii.length-1),r)));const pts=[];
  const r0=radii[0],r1=radii[radii.length-1];for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;pts.push(new THREE.Vector2(Math.max(.0005,Math.sin(a)*r0),Math.cos(a)*r0*.8))}
  for(let i=1;i<rows;i++){const t=i/rows;pts.push(new THREE.Vector2(Math.max(.001,sc.getPoint(t).y),-t*h))}
  for(let i=0;i<=6;i++){const a=Math.PI/2+i/6*Math.PI/2;pts.push(new THREE.Vector2(Math.max(.0005,Math.sin(a)*r1),-h+Math.cos(a)*r1*.8))}
  const g=new THREE.LatheGeometry(pts,seg),P=g.attributes.position,v=new THREE.Vector3();
  for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);const t=-v.y/h,ph=Math.atan2(v.x,v.z);let d=0;
   bul.forEach(b=>{let da=Math.abs(ph-b.a);if(da>Math.PI)da=2*Math.PI-da;const ga=Math.max(0,Math.cos(Math.min(Math.PI/2,da/b.w*Math.PI/2))),gt=Math.exp(-Math.pow((t-b.y)/b.s,2));d+=b.amp*ga*ga*gt});
   const r=Math.hypot(v.x,v.z)||1e-4,f=(r+d)/r;v.x*=f;v.z*=f;P.setXYZ(k,v.x,v.y,v.z)}
  g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;return m}
 /* one continuous skinned tube per limb: the skin bends smoothly across elbow/knee/wrist instead of two rigid pieces.
    segs: [{radii,h,bul}] top->bottom; groups[] = Object3D joints (one per segment, + optional end joint); mats per segment */
 function skinTube(segs,groups,mats,mult=1,seg=40,R=28,bw=.05){const pos=[],nrm=[],uv=[],si=[],sw=[],idx=[],geo=new THREE.BufferGeometry(),rowsAt=[];
  const H=[0];segs.forEach((g,i)=>H.push(H[i]+g.h));const nb=groups.length;
  const weight=y=>{/* y = depth below top (>0) -> bone indices/weights */const out=[[0,1]];let best=[[0,1]];
   for(let k=1;k<nb;k++){const j=H[k],w=k<segs.length?bw:.022,f=Math.min(1,Math.max(0,(y-(j-w))/(2*w))),sm=f*f*(3-2*f);if(sm>0)best=sm<1?[[k-1,1-sm],[k,sm]]:[[k,1]]}return best};
  let vbase=0;
  segs.forEach((g,k)=>{const sc=new THREE.SplineCurve(g.radii.map((r,i)=>new THREE.Vector2(i/(g.radii.length-1),r*mult)));const rows=[];
   const r0=g.radii[0]*mult,r1=g.radii[g.radii.length-1]*mult;
   if(k===0)for(let i=0;i<6;i++){const a=i/6*Math.PI/2;rows.push([Math.max(.0005,Math.sin(a)*r0),-Math.cos(a)*r0*.8,0])}
   for(let i=0;i<=R;i++){const t=i/R;rows.push([Math.max(.001,sc.getPoint(t).y),t*g.h,t])}
   if(k===segs.length-1)for(let i=1;i<=6;i++){const a=Math.PI/2+i/6*Math.PI/2;rows.push([Math.max(.0005,Math.sin(a)*r1),g.h-Math.cos(a)*r1*.8,1])}
   const start=idx.length;
   rows.forEach(([r,dy,t],ri)=>{const y=H[k]+dy,wt=weight(y);for(let j=0;j<=seg;j++){const ph=j/seg*Math.PI*2;let d=0;
     (g.bul||[]).forEach(b=>{let da=Math.abs(((ph-b.a)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);const ga=Math.max(0,Math.cos(Math.min(Math.PI/2,da/b.w*Math.PI/2))),gt=Math.exp(-Math.pow((t-b.y)/b.s,2));d+=b.amp*mult*ga*ga*gt});
     const rr=r+d*Math.min(1,r/(r0*.5+1e-4)),ov=g.oval?g.oval(Math.min(1,Math.max(0,t))):1;pos.push(rr*Math.sin(ph),-y,rr*Math.cos(ph)*ov);nrm.push(0,0,0);uv.push(j/seg,1-(ri/(rows.length-1)));
     si.push(groups.indexOf(groups[wt[0][0]]),wt[1]?wt[1][0]:0,0,0);sw.push(wt[0][1],wt[1]?wt[1][1]:0,0,0)}});
   for(let ri=0;ri<rows.length-1;ri++)for(let j=0;j<seg;j++){const a=vbase+ri*(seg+1)+j,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}
   geo.addGroup(start,idx.length-start,k);rowsAt.push([vbase,rows.length]);vbase+=rows.length*(seg+1)});
  geo.setIndex(idx);geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));geo.computeVertexNormals();
  /* weld normals across the uv seam column and the segment boundaries so shading is continuous */
  const N=geo.attributes.normal,avg=(a,b)=>{const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)};
  rowsAt.forEach(([b0,n])=>{for(let ri=0;ri<n;ri++)avg(b0+ri*(seg+1),b0+ri*(seg+1)+seg)});
  for(let k=0;k<rowsAt.length-1;k++){const[b0,n]=rowsAt[k],[b1]=rowsAt[k+1];for(let j=0;j<=seg;j++)avg(b0+(n-1)*(seg+1)+j,b1+j)}
  mats.forEach(m=>m.skinning=true);
  const mesh=new THREE.SkinnedMesh(geo,mats.length>1?mats:mats[0]);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
  const bones=groups.map(g=>{const b=new THREE.Bone();g.add(b);return b});groups[0].add(mesh);
  let top=groups[0];while(top.parent)top=top.parent;top.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));return mesh}
 /* CapsuleGeometry arrived after r128: same shape built as a lathe */
 function capsuleH(r,len){const g=capsule(r,len);g.rotateZ(Math.PI/2);return g}
 function capsule(r,len){const pts=[];for(let i=0;i<=6;i++){const a=-Math.PI/2+i/6*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*r,-len/2+Math.sin(a)*r))}for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*r,len/2+Math.sin(a)*r))}pts[0].x=0;pts[pts.length-1].x=0;return new THREE.LatheGeometry(pts,8)}
 function buildArm(isR){const sh=new THREE.Group();sh.position.set(isR?-.225:.225,.415,0);spine.add(sh);const z=isR?'rightArm':'leftArm';
  const delt=new THREE.Mesh(new THREE.SphereGeometry(.066,28,24),zR[z+'U']);delt.scale.set(.96,1.32,.98);delt.position.y=-.03;delt.castShadow=true;sh.add(delt);
  const IN=isR?Math.PI/2:-Math.PI/2,OUT=-IN;
  const elbow=new THREE.Group();elbow.position.y=-.27;sh.add(elbow);
  const wrist=new THREE.Group();wrist.position.y=-.25;elbow.add(wrist);
  const armSegs=[{radii:[.066,.068,.07,.067,.06,.052,.048],h:.27,bul:[{a:0,w:1.1,y:.5,s:.17,amp:.016},{a:IN*.35,w:.7,y:.42,s:.22,amp:.005},{a:Math.PI,w:1.3,y:.33,s:.22,amp:.012},{a:Math.PI+OUT*.4,w:.7,y:.25,s:.16,amp:.006},
     {a:OUT,w:.45,y:.55,s:.2,amp:-.004},{a:IN,w:.45,y:.6,s:.2,amp:-.003},{a:OUT,w:1,y:.1,s:.12,amp:.007},{a:IN*.3,w:.12,y:.55,s:.28,amp:.0014},{a:Math.PI,w:.6,y:.97,s:.05,amp:.005}],oval:t=>1-.06*t},
   {radii:[.047,.051,.053,.05,.044,.038,.034,.032],h:.25,bul:[{a:OUT*.55,w:.9,y:.18,s:.14,amp:.011},{a:IN*.6,w:.9,y:.24,s:.17,amp:.008},{a:Math.PI+OUT*.5,w:.8,y:.3,s:.2,amp:.006},{a:Math.PI,w:.5,y:.03,s:.06,amp:.004},
     {a:IN*.25,w:.12,y:.5,s:.3,amp:.0013},{a:OUT*.15,w:.1,y:.62,s:.22,amp:.001},{a:OUT,w:.4,y:.92,s:.06,amp:.003}],oval:t=>1-.28*Math.max(0,(t-.45)/.55)}];
  skinTube(armSegs,[sh,elbow,wrist],[zMat[z+'U'],zMat[z+'L']],1,64,34);
  const handM=zR[z+'L'];const palm=new THREE.Mesh(new THREE.BoxGeometry(.058,.072,.024),handM);palm.position.y=-.034;palm.castShadow=true;wrist.add(palm);
  for(let f=0;f<4;f++){const fi=new THREE.Mesh(capsule(.0065,.036),handM);fi.position.set(-.021+f*.014,-.084,.003);fi.rotation.x=.25;wrist.add(fi)}
  const th=new THREE.Mesh(capsule(.0075,.03),handM);th.position.set(isR?.034:-.034,-.042,.012);th.rotation.z=isR?-.55:.55;wrist.add(th);
  /* gear: shooting sleeve over both segments, elbow pad, wristband */
  const sm=gearM('#141615'),sleeve=new THREE.Group();sh.add(sleeve);const sk=skinTube([{radii:armSegs[0].radii,h:.27,bul:armSegs[0].bul},{radii:[.046,.049,.05,.046,.042],h:.15,bul:armSegs[1].bul}],[sh,elbow],[sm,sm],1.1);sh.remove(sk);sleeve.add(sk);
  const fsm=new THREE.MeshStandardMaterial({color:0x16171a,roughness:.65}),fsleeve=lathe([.0465,.0535,.0545,.0485,.0405,.0345,.0325],.25,fsm);fsleeve.scale.set(1.13,1,1.13);elbow.add(fsleeve);
  const elbowPad=new THREE.Mesh(new THREE.CylinderGeometry(.056,.054,.09,18),gearM('#141615'));elbow.add(elbowPad);
  const wristBand=new THREE.Mesh(new THREE.CylinderGeometry(.037,.035,.05,18),gearM('#e5a93b'));wristBand.position.y=.012;wrist.add(wristBand);
  return{shoulder:sh,elbow,wrist,gear:{sleeve,sleeveMat:sm,fsleeve,fsm,elbowPad,wristBand}}}
 const rightArm=buildArm(true),leftArm=buildArm(false);const rightArmPivot=rightArm.shoulder,leftArmPivot=leftArm.shoulder;
 const rightArmGear=rightArm.gear,leftArmGear=leftArm.gear;
 function buildLeg(isR){const hj=new THREE.Group();hj.position.set(isR?-.098:.098,-.04,0);hips.add(hj);const z=isR?'rightLeg':'leftLeg';
  const slg=new THREE.CylinderGeometry(.09,.108,.36,28,8,true),sp=slg.attributes.position,sv=new THREE.Vector3();for(let k=0;k<sp.count;k++){sv.fromBufferAttribute(sp,k);const a=Math.atan2(sv.z,sv.x),f=1+.035*Math.sin(a*5+sv.y*9)*((.18-sv.y)/.36);sv.x*=f;sv.z*=f;sp.setXYZ(k,sv.x,sv.y,sv.z)}slg.computeVertexNormals();const sl=new THREE.Mesh(slg,shortsMat);sl.material.side=THREE.DoubleSide;sl.position.y=-.165;sl.castShadow=true;hj.add(sl);
  const IN=isR?Math.PI/2:-Math.PI/2;const knee=new THREE.Group();knee.position.y=-.42;hj.add(knee);
  skinTube([{radii:[.084,.088,.085,.077,.066,.059],h:.42,bul:[{a:0,w:1.1,y:.42,s:.26,amp:.012},{a:IN*.55,w:.8,y:.8,s:.1,amp:.011},{a:Math.PI,w:1.2,y:.45,s:.26,amp:.009},{a:-IN,w:1,y:.35,s:.25,amp:.006}]},
   {radii:[.058,.058,.056,.05,.043,.038],h:.31,bul:[{a:Math.PI+IN*.35,w:1,y:.3,s:.16,amp:.016},{a:Math.PI-IN*.35,w:.9,y:.26,s:.14,amp:.012},{a:-IN,w:1,y:.4,s:.25,amp:.004},{a:0,w:.7,y:.02,s:.05,amp:.004}]}],[hj,knee],[zMat[z+'U'],zMat[z+'L']],1,40,28,.06);
  
  const kcap=new THREE.Mesh(new THREE.SphereGeometry(.022,16,12),skinMat);kcap.scale.set(1.1,1.25,.5);kcap.position.set(0,-.012,.045);knee.add(kcap);
  const tights=lathe([.059,.068,.073,.066,.054,.045,.042],.3,gearM('#141615'));tights.scale.set(1.1,1,1.1);knee.add(tights);
  const kneePad=new THREE.Mesh(new THREE.CylinderGeometry(.068,.064,.1,18),gearM('#181c1a'));kneePad.position.y=-.01;knee.add(kneePad);
  const sock=new THREE.Mesh(new THREE.CylinderGeometry(.042,.037,.12,20),blackMat);sock.position.y=-.35;sock.castShadow=true;knee.add(sock);
  const ankle=new THREE.Group();ankle.position.y=-.41;knee.add(ankle);
  const soleMat=new THREE.MeshStandardMaterial({color:0xf4f5f7,roughness:.45}),upperMat=new THREE.MeshStandardMaterial({color:0x151619,roughness:.5}),accentMat=new THREE.MeshStandardMaterial({color:0xf4f5f7,roughness:.45});
  const so=new THREE.Mesh(new THREE.BoxGeometry(.092,.026,.215),soleMat);so.position.set(0,-.062,.042);so.castShadow=true;ankle.add(so);
  const up=new THREE.Mesh(new THREE.BoxGeometry(.086,.072,.195),upperMat);up.position.set(0,-.022,.036);up.castShadow=true;ankle.add(up);
  const toe=new THREE.Mesh(new THREE.BoxGeometry(.084,.032,.065),accentMat);toe.position.set(0,-.038,.105);ankle.add(toe);
  const st=new THREE.Mesh(new THREE.BoxGeometry(.09,.014,.11),accentMat);st.position.set(0,-.025,.025);st.rotation.x=-.22;ankle.add(st);
  return{hipJoint:hj,knee,ankle,upperMat,accentMat,soleMat,tights,kneePad}}
 const rightLeg=buildLeg(true),leftLeg=buildLeg(false);const rightLegPivot=rightLeg.hipJoint,leftLegPivot=leftLeg.hipJoint,rightLegObjs=rightLeg,leftLegObjs=leftLeg;
 function createBallTexture(){const[c,ctx]=cv2(512,256);ctx.fillStyle='#d96226';ctx.fillRect(0,0,512,256);ctx.fillStyle='rgba(80,28,8,.18)';
  for(let y=0;y<256;y+=4)for(let x=0;x<512;x+=4)ctx.fillRect(x+(y%8===0?1:0),y,2,2);
  ctx.strokeStyle='#1b1918';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,128);ctx.lineTo(512,128);ctx.moveTo(128,0);ctx.lineTo(128,256);ctx.moveTo(384,0);ctx.lineTo(384,256);ctx.stroke();ctx.beginPath();ctx.ellipse(256,128,110,95,0,0,Math.PI*2);ctx.stroke();return enc(new THREE.CanvasTexture(c))}
 const ballMesh=new THREE.Mesh(new THREE.SphereGeometry(.122,32,32),new THREE.MeshStandardMaterial({map:createBallTexture(),roughness:.62}));ballMesh.castShadow=true;scene.add(ballMesh);
 const floorDisc=new THREE.Mesh(new THREE.CircleGeometry(1.1,48),new THREE.ShadowMaterial({opacity:.38}));
 const ring=new THREE.Mesh(new THREE.RingGeometry(.86,.88,64),new THREE.MeshBasicMaterial({color:0xe5a93b,transparent:true,opacity:.45}));ring.rotation.x=-Math.PI/2;ring.position.y=.002;scene.add(ring);
 const aoTex=(()=>{const[c,x]=cv2(128,128),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
 const ao=new THREE.Mesh(new THREE.PlaneGeometry(.9,.6),new THREE.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false}));ao.rotation.x=-Math.PI/2;ao.position.y=.003;playerRoot.add(ao);floorDisc.rotation.x=-Math.PI/2;floorDisc.receiveShadow=true;scene.add(floorDisc);
 /* shorts in the jersey colours, with trim stripes */
 function createShortsTexture(){const th=jT(),[c,ctx]=cv2(512,512);ctx.fillStyle=th.primary;ctx.fillRect(0,0,512,512);ctx.fillStyle=th.trim;ctx.fillRect(0,466,512,16);ctx.fillRect(0,490,512,7);ctx.fillRect(122,0,12,512);ctx.fillRect(378,0,12,512);return enc(new THREE.CanvasTexture(c))}

 /* =====================================================================================
    QUALITY PASS: arena, image-based lighting, sculpted head and torso, materials, hands, sneakers
    ===================================================================================== */
 /* -- image-based lighting: a soft studio/arena environment baked once with PMREM -- */
 (()=>{try{const es=new THREE.Scene(),[c,x]=cv2(512,256),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#fff6e8');g.addColorStop(.45,'#8f9aa8');g.addColorStop(.55,'#3a3f46');g.addColorStop(1,'#141619');x.fillStyle=g;x.fillRect(0,0,512,256);
   x.fillStyle='#ffffff';[[60,40],[230,30],[400,44]].forEach(([px,py])=>{x.globalAlpha=.9;x.fillRect(px,py,70,26)});x.globalAlpha=1;
   const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;es.add(new THREE.Mesh(new THREE.SphereGeometry(10,32,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide})));
   const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}})();
 /* -- arena: wood court, painted lines, dark stands, hoop and a spotlight beam (hidden in the portrait shots) -- */
 const arena=new THREE.Group();scene.add(arena);
 (()=>{const[c,x]=cv2(1024,1024);
   for(let i=0;i<64;i++){const y=i*16,base=[184,122,61].map(v=>v+((i*37)%23)-11);x.fillStyle=`rgb(${base})`;x.fillRect(0,y,1024,16);
    for(let k=0;k<6;k++){x.fillStyle=`rgba(${80+(k*31+i*7)%60},${45+(k*13)%30},20,.08)`;x.fillRect(((i*173+k*211)%1024),y,120+(k*57)%140,16)}x.fillStyle='rgba(60,30,10,.35)';x.fillRect(0,y+15,1024,1);x.fillRect((i*389)%1024,y,1,16)}
   x.strokeStyle='rgba(245,245,240,.9)';x.lineWidth=7;x.beginPath();x.arc(512,512,182,0,Math.PI*2);x.stroke();x.beginPath();x.moveTo(0,512);x.lineTo(1024,512);x.stroke();
   x.fillStyle='rgba(229,169,59,.28)';x.beginPath();x.arc(512,512,60,0,Math.PI*2);x.fill();
   const t=enc(new THREE.CanvasTexture(c));t.anisotropy=renderer.capabilities.getMaxAnisotropy();
   const floor=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshStandardMaterial({map:t,roughness:.32,metalness:0,envMapIntensity:.9}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;arena.add(floor);
   const[cs,xs]=cv2(1024,256);const gs=xs.createLinearGradient(0,0,0,256);gs.addColorStop(0,'#05070a');gs.addColorStop(.55,'#0d1417');gs.addColorStop(1,'#1a1f22');xs.fillStyle=gs;xs.fillRect(0,0,1024,256);
   /* crowd: rows of heads and shoulders, darker towards the top */let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
   for(let row=0;row<9;row++){const y=52+row*18,sz=3+row*.35,lum=10+row*3;for(let x0=0;x0<1024;x0+=9+rnd()*4){const x1=x0+rnd()*3;
    xs.fillStyle=`hsl(${Math.floor(rnd()*360)},${25+rnd()*35}%,${lum+rnd()*14}%)`;xs.fillRect(x1-sz*.9,y+sz*.7,sz*1.8,sz*1.6);
    xs.fillStyle=`hsl(25,${30+rnd()*20}%,${lum*.8+rnd()*12}%)`;xs.beginPath();xs.arc(x1,y,sz*.62,0,Math.PI*2);xs.fill()}}
   xs.fillStyle='rgba(229,169,59,.85)';xs.fillRect(0,212,1024,5);xs.fillStyle='rgba(20,71,46,.9)';xs.fillRect(0,217,1024,22);
   const st=enc(new THREE.CanvasTexture(cs));st.wrapS=THREE.RepeatWrapping;st.repeat.x=3;
   const stands=new THREE.Mesh(new THREE.CylinderGeometry(7,7,5,48,1,true),new THREE.MeshBasicMaterial({map:st,side:THREE.BackSide}));stands.position.y=2.2;arena.add(stands);
   const hoop=new THREE.Group();hoop.position.set(0,0,-4.2);arena.add(hoop);
   const bb=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.05,.05),new THREE.MeshStandardMaterial({color:0xdde6ee,transparent:true,opacity:.35,roughness:.1,metalness:.1}));bb.position.y=3.35;hoop.add(bb);
   const bbE=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.8,1.05,.05)),new THREE.LineBasicMaterial({color:0xf4f4f4}));bbE.position.y=3.35;hoop.add(bbE);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(.23,.018,10,32),new THREE.MeshStandardMaterial({color:0xe2562a,metalness:.5,roughness:.35}));rim.rotation.x=Math.PI/2;rim.position.set(0,3.05,.32);hoop.add(rim);
   const net=new THREE.Mesh(new THREE.CylinderGeometry(.23,.14,.4,16,4,true),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.6}));net.position.set(0,2.84,.32);hoop.add(net);
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,3.3,12),new THREE.MeshStandardMaterial({color:0x1a1f22,roughness:.5}));pole.position.set(0,1.65,-.5);hoop.add(pole);
   const beam=new THREE.Mesh(new THREE.ConeGeometry(1.25,4.6,32,1,true),new THREE.MeshBasicMaterial({color:0xffe9b8,transparent:true,opacity:.045,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));beam.position.set(0,2.3,0);arena.add(beam);
   scene.fog=new THREE.Fog(0x0b1210,6,13)})();
 ring.visible=false;floorDisc.visible=false;
 const spot=new THREE.SpotLight(0xffe6c0,22,10,.48,.55,1.6);spot.position.set(0,4.6,.6);spot.target.position.set(0,.9,0);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0004;scene.add(spot);scene.add(spot.target);
 keyLight.intensity=1.25;keyLight.shadow.camera.left=-1.6;keyLight.shadow.camera.right=1.6;keyLight.shadow.camera.top=2.4;keyLight.shadow.camera.bottom=-.4;keyLight.shadow.camera.updateProjectionMatrix();
 /* -- micro-surface: skin pores, jersey mesh, pebbled ball (bump maps) -- */
 const noiseTex=(n,a,dot)=>{const[c,x]=cv2(n,n),d=x.createImageData(n,n);for(let i=0;i<n*n;i++){const v=dot?(((i%n)%6<3)&&((Math.floor(i/n))%6<3)?255:110):128+(Math.random()-.5)*a;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
 const pores=noiseTex(256,90),mesh6=noiseTex(256,0,1),pebble=noiseTex(256,160);mesh6.repeat.set(6,6);pebble.repeat.set(4,2);
 [skinMat,faceMat,...Object.values(zMat),...Object.values(zR)].forEach(m=>{m.bumpMap=pores;m.bumpScale=.00035;m.roughness=.5;m.envMapIntensity=.55;m.needsUpdate=true});
 jerseyMat.bumpMap=mesh6;jerseyMat.bumpScale=.0009;jerseyMat.roughness=.7;shortsMat.roughness=.55;shortsMat.envMapIntensity=.8;
 ballMesh.material.bumpMap=pebble;ballMesh.material.bumpScale=.004;ballMesh.material.roughness=.7;
 /* -- sculpted head: jaw, chin, cheekbones and brow ridge carved into the skull -- */
 (()=>{const g=new THREE.SphereGeometry(.102,48,40);g.rotateY(-Math.PI/2);const P=g.attributes.position,v=new THREE.Vector3();
   for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const n=v.clone().normalize(),fr=Math.max(0,n.z);
    let sx=1,sy=1,dz=0;if(n.y<-.15){const t=Math.min(1,(-n.y-.15)/.85);sx=1-.24*t*(.4+.6*fr);sy=1+.22*t;dz=.012*t*fr*fr}
    const cheek=Math.exp(-((n.y+.05)**2)/.03-((Math.abs(n.x)-.62)**2)/.04)*fr;const brow=Math.exp(-((n.y-.33)**2)/.012-(n.x**2)/.18)*(fr**3);
    const back=Math.max(0,-n.z)*Math.max(0,n.y+.2)*.06;
    v.x*=sx*(1+.07*cheek);v.y*=sy;v.z+=dz+.006*brow+.004*cheek-back*.05*.102/.102;if(n.z>.75)v.z-= (n.z-.75)*.012;P.setXYZ(i,v.x,v.y,v.z)}
   g.computeVertexNormals();skull.geometry.dispose();skull.geometry=g;skull.rotation.y=0;jaw.visible=false})();
 /* -- sculpted torso under the jersey: pecs, lats and a tapered waist -- */
 (()=>{const P=torsoGeo.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const r=Math.hypot(v.x,v.z)||1,fz=v.z/r,fx=Math.abs(v.x)/r;
   const pec=Math.exp(-((v.y-.35)**2)/.004)*Math.max(0,fz)**2*Math.exp(-((fx-.45)**2)/.08),lat=Math.exp(-((v.y-.3)**2)/.01)*fx*Math.max(0,-fz+.3),waist=Math.exp(-((v.y-.1)**2)/.006);
   const k=1+.11*pec+.05*lat-.03*waist;v.x*=k;v.z*=k;P.setXYZ(i,v.x,v.y,v.z)}torsoGeo.computeVertexNormals()})();
 /* trapezius: slope from the neck to the shoulders, in neck skin */
 const trap=new THREE.Mesh(new THREE.CylinderGeometry(.06,.2,.09,28,1,true),zMat.chest);trap.scale.set(1.06,1,.62);trap.position.y=.47;trap.rotation.y=-Math.PI/2;/* trapezius slope kept off: it read as a bib */
 /* -- hands: sculpted palm (thenar pad, knuckle row, cupped center), 3-phalanx tapered fingers with nails, opposable thumb -- */
 const nailMat=new THREE.MeshStandardMaterial({color:0xf6e2d8,roughness:.25,transparent:true,opacity:.5,depthWrite:false});
 function taper(r0,r1,L,seg=12){const pts=[];for(let i=0;i<=5;i++){const a=-Math.PI/2+i/5*Math.PI/2;pts.push(new THREE.Vector2(Math.max(.0003,Math.cos(a)*r1),-L+Math.sin(a)*r1*.9+r1*.9))}
  for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;pts.push(new THREE.Vector2(Math.max(.0003,Math.cos(a)*r0),Math.sin(a)*r0*.9))}pts.reverse();
  const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p.x,p.y)).reverse(),seg);g.scale(1,1,.86);return g}
 function palmGeo(th){const g=new THREE.SphereGeometry(1,28,22),P=g.attributes.position,v=new THREE.Vector3();
  for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);let x=v.x*.031,y=v.y*.037,z=v.z*.0135;
   const top=Math.max(0,v.y);x*=1+.08*top;z*=1-.25*top*top;                               /* flatter and wider at the knuckles */
   if(v.z<0){z*=.85;z-=.003*Math.exp(-Math.pow((v.y-.75)/.18,2))*(.6+.4*Math.cos(v.x*9))}   /* knuckle row on the back */
   else{z-=.0035*Math.exp(-(v.x*v.x+v.y*v.y)/.18);                                          /* cupped palm */
    z+=.006*Math.exp(-(Math.pow(v.x-th*.55,2)+Math.pow(v.y+.35,2))/.12);                    /* thenar pad */
    z+=.0035*Math.exp(-(Math.pow(v.x+th*.6,2)+Math.pow(v.y+.3,2))/.1)}                      /* hypothenar */
   P.setXYZ(k,x,y,z)}g.computeVertexNormals();return g}
 [rightArm,leftArm].forEach((a,ai)=>{const w=a.wrist,hm=w.children.find(c=>c.geometry&&c.geometry.type==='BoxGeometry').material,th=ai?-1:1;
   [...w.children].filter(c=>c.isMesh&&c.material===hm).forEach(c=>w.remove(c));
   const hand=new THREE.Group();hand.position.y=-.004;w.add(hand);
   const palm=new THREE.Mesh(palmGeo(th),hm);palm.position.y=-.04;palm.castShadow=true;hand.add(palm);
   const heel=new THREE.Mesh(new THREE.SphereGeometry(.026,18,14),hm);heel.scale.set(1.12,.7,.62);heel.position.set(0,-.006,.001);hand.add(heel);
   const F=[[.92,.0077],[1,.0079],[.95,.0075],[.78,.0067]];
   F.forEach(([ln,r],f)=>{const xo=(f-1.5)*.0148*th*-1;const base=new THREE.Group();base.position.set(xo,-.074+Math.abs(f-1.5)*.0035+(f===3?.004:0),.001);base.rotation.set(.26+f*.05,0,(f-1.5)*.03*th*-1);hand.add(base);
    const kn=new THREE.Mesh(new THREE.SphereGeometry(r*1.15,12,10),hm);kn.scale.set(1,1,.9);base.add(kn);
    let par=base;[[.026,1,.2],[.017,.92,.42],[.0125,.84,.3]].forEach(([L,rs,curl],i)=>{const Ls=L*ln,ph=new THREE.Mesh(taper(r*rs,r*rs*.9,Ls),hm);ph.castShadow=i===0;par.add(ph);
     if(i===2){const nl=new THREE.Mesh(new THREE.SphereGeometry(r*.8,12,8,0,Math.PI*2,0,Math.PI/2),nailMat);nl.rotation.x=-Math.PI/2;nl.scale.set(.85,1.4,.35);nl.position.set(0,-Ls*.55,-r*.62);ph.add(nl)}
     if(i<2){const j=new THREE.Group();j.position.y=-Ls;j.rotation.x=[.3,.36][i];par.add(j);par=j}})});
   const tb=new THREE.Group();tb.position.set(.026*th,-.026,.01);tb.rotation.set(.35,-.25*th,-.62*th);hand.add(tb);
   const mc=new THREE.Mesh(taper(.0105,.0085,.026),hm);tb.add(mc);
   const tj=new THREE.Group();tj.position.y=-.026;tj.rotation.set(.15,0,.12*th);tb.add(tj);const t1=new THREE.Mesh(taper(.0082,.0076,.02),hm);tj.add(t1);
   const tj2=new THREE.Group();tj2.position.y=-.02;tj2.rotation.x=.25;tj.add(tj2);const t2=new THREE.Mesh(taper(.0076,.0068,.017),hm);tj2.add(t2);
   const tn=new THREE.Mesh(new THREE.SphereGeometry(.0062,12,8,0,Math.PI*2,0,Math.PI/2),nailMat);tn.rotation.x=-Math.PI/2;tn.scale.set(.9,1.4,.35);tn.position.set(0,-.011,-.0048);t2.add(tn)});
 /* -- sneakers: rounded sole with toe spring, high-top upper, collar, laces and a side stripe -- */
 const sneakerGeo=(()=>{const sh=new THREE.Shape();sh.moveTo(-.105,0);sh.lineTo(.09,0);sh.quadraticCurveTo(.125,.003,.128,.03);sh.lineTo(.12,.032);sh.lineTo(-.108,.03);sh.quadraticCurveTo(-.118,.015,-.105,0);
   const sole=new THREE.ExtrudeGeometry(sh,{depth:.088,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:3,curveSegments:10});sole.translate(0,0,-.044);sole.rotateY(-Math.PI/2);
   const up=new THREE.Shape();up.moveTo(-.1,.028);up.lineTo(.1,.028);up.quadraticCurveTo(.125,.034,.118,.058);up.quadraticCurveTo(.07,.075,.02,.088);up.lineTo(-.02,.15);up.quadraticCurveTo(-.085,.16,-.1,.13);up.quadraticCurveTo(-.112,.08,-.1,.028);
   const upper=new THREE.ExtrudeGeometry(up,{depth:.078,bevelEnabled:true,bevelThickness:.007,bevelSize:.007,bevelSegments:3,curveSegments:12});upper.translate(0,0,-.039);upper.rotateY(-Math.PI/2);
   const sw=new THREE.Shape();sw.moveTo(-.075,.05);sw.quadraticCurveTo(0,.035,.085,.075);sw.quadraticCurveTo(0,.055,-.07,.064);sw.closePath();
   const stripe=new THREE.ExtrudeGeometry(sw,{depth:.092,bevelEnabled:false,curveSegments:10});stripe.translate(0,0,-.046);stripe.rotateY(-Math.PI/2);
   return{sole,upper,stripe}})();
 [rightLeg,leftLeg].forEach(l=>{const an=l.ankle;an.children.filter(c=>c.geometry&&c.geometry.type==='BoxGeometry').forEach(c=>an.remove(c));
   const sg=new THREE.Group();sg.position.set(0,-.075,.04);an.add(sg);
   const so=new THREE.Mesh(sneakerGeo.sole,l.soleMat);so.castShadow=true;sg.add(so);const up=new THREE.Mesh(sneakerGeo.upper,l.upperMat);up.castShadow=true;sg.add(up);
   const st=new THREE.Mesh(sneakerGeo.stripe,l.accentMat);sg.add(st);
   const col=new THREE.Mesh(new THREE.TorusGeometry(.043,.009,8,20),l.accentMat);col.rotation.x=Math.PI/2+.25;col.position.set(0,.152,-.045);sg.add(col);
   const lace=new THREE.MeshStandardMaterial({color:0xf4f5f7,roughness:.6});for(let k=0;k<4;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(.05,.005,.008),lace);b.position.set(0,.094+k*.014,.025-k*.016);b.rotation.x=-.6;sg.add(b)}
   l.soleMat.roughness=.6;l.upperMat.roughness=.38;l.upperMat.envMapIntensity=1.1});
 /* ===================== SECOND QUALITY PASS: arena life, jumbotron, LED boards, light rig, dust, flashes ===================== */
 const glowTex=(()=>{const[c,x]=cv2(64,64),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,236,200,.6)');g.addColorStop(1,'rgba(255,220,170,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const glow=(sz,op,col=0xffffff)=>new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));
 /* jumbotron */
 const jumbo=new THREE.Group();jumbo.position.set(0,5.4,-1.2);arena.add(jumbo);
 const jt=(()=>{const[c,x]=cv2(512,256);x.fillStyle='#05080a';x.fillRect(0,0,512,256);x.fillStyle='#e5a93b';x.fillRect(0,0,512,10);x.fillRect(0,246,512,10);
   x.font='bold 70px "DIN Condensed","Arial Narrow",Impact,sans-serif';x.textAlign='center';x.fillStyle='#ffca57';x.fillText('HOOP',256,112);x.fillStyle='#ffffff';x.fillText('BUILDER',256,190);return enc(new THREE.CanvasTexture(c))})();
 for(let k=0;k<4;k++){const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.75),new THREE.MeshBasicMaterial({map:jt}));const a=k*Math.PI/2;sc.position.set(Math.sin(a)*.78,0,Math.cos(a)*.78);sc.rotation.y=a;jumbo.add(sc)}
 const jbox=new THREE.Mesh(new THREE.CylinderGeometry(1.12,1.12,.9,4,1,true),new THREE.MeshStandardMaterial({color:0x0c0f11,roughness:.4,metalness:.6,side:THREE.BackSide}));jbox.rotation.y=Math.PI/4;jumbo.add(jbox);
 const jring=new THREE.Mesh(new THREE.TorusGeometry(1.0,.025,6,4),new THREE.MeshBasicMaterial({color:0xe5a93b}));jring.rotation.set(Math.PI/2,0,Math.PI/4);jring.position.y=-.47;jumbo.add(jring);
 /* LED ribbon board around the bowl (scrolls) */
 const led=(()=>{const[c,x]=cv2(1024,64);x.fillStyle='#020304';x.fillRect(0,0,1024,64);x.font='bold 40px "DIN Condensed","Arial Narrow",Impact,sans-serif';x.textBaseline='middle';
   ['HOOP BUILDER','★','DRAFT NIGHT','★','MVP RACE','★'].reduce((px,w,i)=>{x.fillStyle=i%2?'#ffca57':'#1abc9c';x.fillText(w,px,34);return px+x.measureText(w).width+36},20);
   const t=enc(new THREE.CanvasTexture(c));t.wrapS=THREE.RepeatWrapping;t.repeat.x=4;return t})();
 const ribbon=new THREE.Mesh(new THREE.CylinderGeometry(6.6,6.6,.32,64,1,true),new THREE.MeshBasicMaterial({map:led,side:THREE.BackSide}));ribbon.position.y=1.05;ribbon.scale.x=-1;arena.add(ribbon);
 /* courtside: scorer's table and chairs */
 const tbl=new THREE.Mesh(new THREE.BoxGeometry(3.2,.75,.5),new THREE.MeshStandardMaterial({color:0x0a0c0e,roughness:.35,metalness:.3}));tbl.position.set(0,.375,-3.2);arena.add(tbl);
 const tblLed=new THREE.Mesh(new THREE.PlaneGeometry(3.1,.32),new THREE.MeshBasicMaterial({map:led}));tblLed.position.set(0,.45,-2.94);arena.add(tblLed);
 const chairM=new THREE.MeshStandardMaterial({color:0x13472e,roughness:.6});for(let k=-5;k<=5;k++){if(Math.abs(k)<3)continue;const ch=new THREE.Group();ch.position.set(k*.55,0,-3.05);[[.42,.06,.42,0,.45,0],[.42,.45,.06,0,.67,-.18]].forEach(([w,h,d,x,y,z])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),chairM);m.position.set(x,y,z);ch.add(m)});arena.add(ch)}
 /* light rig: fixtures in the roof with glows */
 const rig=new THREE.Group();rig.position.y=6.2;arena.add(rig);
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2,fx=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.14,12),new THREE.MeshStandardMaterial({color:0x111,roughness:.4,metalness:.7}));fx.position.set(Math.sin(a)*3.4,0,Math.cos(a)*3.4-1);rig.add(fx);
  const gl=glow(1,.9,0xfff2d8);gl.scale.set(.9,.9,.9);gl.position.set(fx.position.x,-.1,fx.position.z);rig.add(gl)}
 const topGlow=glow(1,.55,0xffe2b0);topGlow.scale.set(2.6,2.6,1);topGlow.position.set(0,4.7,.6);arena.add(topGlow);
 /* dust floating in the spotlight */
 const dustN=220,dg=new THREE.BufferGeometry(),dpos=new Float32Array(dustN*3);for(let k=0;k<dustN;k++){const r=Math.random()*1.1,a=Math.random()*Math.PI*2;dpos[k*3]=Math.cos(a)*r;dpos[k*3+1]=.3+Math.random()*4;dpos[k*3+2]=Math.sin(a)*r+.3}
 dg.setAttribute('position',new THREE.BufferAttribute(dpos,3));const dust=new THREE.Points(dg,new THREE.PointsMaterial({map:glowTex,size:.035,color:0xffe9c4,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));arena.add(dust);
 /* camera flashes in the crowd */
 const flashes=[];for(let k=0;k<7;k++){const f=glow(1,0,0xffffff);f.scale.set(.35,.35,1);arena.add(f);flashes.push({f,t:Math.random()*4})}
 function arenaTick(dt){led.offset.x-=dt*.03;
  const P=dg.attributes.position;for(let k=0;k<dustN;k++){let y=P.getY(k)+dt*(.05+(k%5)*.01);if(y>4.4)y=.3;P.setY(k,y);P.setX(k,P.getX(k)+Math.sin(y*2+k)*dt*.02)}P.needsUpdate=true;
  flashes.forEach(o=>{o.t-=dt;if(o.t<0){const a=-Math.PI*.35+Math.random()*Math.PI*.7+(Math.random()<.5?Math.PI:0);o.f.position.set(Math.sin(a)*6.4,1.6+Math.random()*2.2,Math.cos(a)*6.4);o.f.material.opacity=1;o.t=1.5+Math.random()*4}o.f.material.opacity=Math.max(0,o.f.material.opacity-dt*6)})}
 /* back rim light for skin edges */
 const back=new THREE.DirectionalLight(0xbcd8ff,.9);back.position.set(.8,2.4,-3.2);scene.add(back);
 /* ---- pixel sprite for the arcade minigames ---- */
 function spriteURL(){const[c,ctx]=cv2(48,64);ctx.imageSmoothingEnabled=false;const j=jT(),s=sT();
  ctx.fillStyle='#070b09';ctx.fillRect(14,6,20,52);ctx.fillStyle=state.hairColor;if(state.hairStyle==='afro')ctx.fillRect(12,2,24,14);else ctx.fillRect(16,4,16,8);
  ctx.fillStyle=state.skinTone;ctx.fillRect(17,9,14,12);
  if(state.headgear!=='none'){ctx.fillStyle=state.headgear==='headband_gold'?'#e5a93b':state.headgear==='headband_white'?'#ffffff':'#141615';ctx.fillRect(16,9,16,3)}
  ctx.fillStyle=state.skinTone;ctx.fillRect(10,22,5,16);ctx.fillRect(33,22,5,16);
  const ink=z=>(INK_COLORS.find(i=>i.id===state.tattoos[z].ink)||INK_COLORS[0]).primary;
  if(state.tattoos.rightArm.design!=='none'){ctx.fillStyle=ink('rightArm');ctx.fillRect(11,24,3,12)}
  if(state.tattoos.leftArm.design!=='none'){ctx.fillStyle=ink('leftArm');ctx.fillRect(34,24,3,12)}
  if(state.armGearLeft.startsWith('forearm')){ctx.fillStyle=state.armGearLeft==='forearm_white'?'#ffffff':'#16171a';ctx.fillRect(33,29,5,9)}
  if(state.armGearLeft.startsWith('sleeve')){ctx.fillStyle=state.armGearLeft==='sleeve_white'?'#ffffff':state.armGearLeft==='sleeve_gold'?'#e5a93b':'#141615';ctx.fillRect(33,22,5,15)}
  if(state.armGearRight.startsWith('sleeve')){ctx.fillStyle=state.armGearRight==='sleeve_white'?'#ffffff':state.armGearRight==='sleeve_gold'?'#e5a93b':'#141615';ctx.fillRect(10,22,5,15)}
  ctx.fillStyle=j.primary;ctx.fillRect(15,21,18,24);ctx.strokeStyle=j.trim;ctx.strokeRect(15.5,21.5,17,14);
  ctx.fillStyle=j.text;ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText(String(state.jerseyNumber).slice(0,2),24,32);
  ctx.fillStyle=state.skinTone;ctx.fillRect(17,45,5,11);ctx.fillRect(26,45,5,11);
  if(state.tattoos.rightLeg.design!=='none'){ctx.fillStyle=ink('rightLeg');ctx.fillRect(18,47,3,7)}if(state.tattoos.leftLeg.design!=='none'){ctx.fillStyle=ink('leftLeg');ctx.fillRect(27,47,3,7)}
  ctx.fillStyle=s.main;ctx.fillRect(15,55,7,4);ctx.fillRect(26,55,7,4);ctx.fillStyle=s.accent;ctx.fillRect(16,56,4,2);ctx.fillRect(27,56,4,2);
  return c.toDataURL('image/png')}

 /* ---- 3D look → the game's 2D look (C.look), so cards, rosters and the minigames match ---- */
 const hx=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.substr(i,2),16))},near=(c,arr)=>{const a=hx(c);let b=0,bd=1e9;arr.forEach((x,i)=>{const q=hx(x),d=(q[0]-a[0])**2+(q[1]-a[1])**2+(q[2]-a[2])**2;if(d<bd){bd=d;b=i}});return b};
 const TMAP={v0sleeve:['sleeve','tribal','tally'],polynesian:['sleevetribal','tribal','tally'],japanese:['sleevecloud','koru','moon'],geometric:['sleevegeo','geo','mandala'],graffiti:['script','hustle','script'],biomech:['sleevegeo','chain','compass'],gothic:['sleevefloral','rose','cross'],flames:['sleeve','bolt','bolt'],chicano:['sleevefloral','clock','roman'],fineline:['crown','crown','crown']};
 function to2D(){if(!C)return;const L=normLook(C.look||randLook()),s=state,tat=noTat(),acc=[];
  const arm=(z,up,lo)=>{const t=s.tattoos[z];if(t.design==='none')return;const m=TMAP[t.design];if(t.coverage==='full'){tat[up]=m[0];tat[lo]=m[1]}else if(t.coverage==='upper')tat[up]=m[1];else tat[lo]=m[1]};
  arm('rightArm','ra','rf');arm('leftArm','la','lf');
  ['rightLeg','leftLeg'].forEach((z,i)=>{const t=s.tattoos[z];if(t.design!=='none')tat[i?'ll':'rl']=TMAP[t.design][t.coverage==='full'?0:1]});
  if(s.tattoos.neck.design!=='none')tat.neck=TMAP[s.tattoos.neck.design][2];
  const ink=s.tattoos[['rightArm','leftArm','neck','rightLeg','leftLeg','chest'].find(z=>s.tattoos[z].design!=='none')||'rightArm'].ink;
  if(/^(sleeve|forearm)/.test(s.armGearRight)||/^(sleeve|forearm)/.test(s.armGearLeft))acc.push('sleeve');if(s.armGearRight==='wrist'||s.armGearLeft==='wrist')acc.push('wrist');
  if(s.legGear==='kneepads')acc.push('knee');if(s.glasses)acc.push('goggles');if(s.neckAccessory!=='none')acc.push('chain');if(s.faceDetail==='Nose strip')acc.push('nosetape');acc.push('studs');
  const sh=sT().accent,lw=x=>x.toLowerCase();
  Object.assign(L,{skin:near(s.skinTone,SKIN),hair:{afro:'afro',dreads:'dreads',fade:'fade',braids:'cornrows',mohawk:'mohawk',topknot:'bun',buzz:'buzz',twists:'twists'}[s.hairStyle]||'short',hc:near(s.hairColor,HAIRC),
   beard:{none:'none',goatee:'goatee',full_beard:'full',chinstrap:'chinstrap',mustache:'mustache',stubble:'stubble'}[s.beardStyle]||'none',
   expr:s.expression==='Big grin'?'grin':lw(s.expression),face:FACESH.includes(lw(s.faceShape))?lw(s.faceShape):'oval',eyes:EYES.includes(lw(s.eyeShape))?lw(s.eyeShape):'almond',ec:near(s.eyeColor,EYEC),
   brows:BROWS.includes(lw(s.eyebrows))?lw(s.eyebrows):'normal',mark:{'Eye black':'paint','Brow scar':'scarbrow','Cheek scar':'scarcheek',Freckles:'freckles','Heavy freckles':'freckles2',Mole:'mole'}[s.faceDetail]||'none',
   band:{headband_black:'#111111',headband_white:'#ffffff',headband_gold:'#f2c230',bandana:'#111111'}[s.headgear]||'none',bs:s.headgear==='bandana'?'bandana':'band',accs:acc,tat,tc:{black:0,charcoal:4,navy:1,crimson_black:2,gold_uv:TCOL}[ink]||0,
   shoe:sh==='#e5a93b'||sh==='#e67e22'?4:sh==='#d63031'||sh==='#e84363'?2:sh==='#3498db'?3:sT().main==='#eceeed'?0:1,num:parseInt(s.jerseyNumber,10)||0});
  C.look=L;const lo=HR[C.pos]||[170,228];C.height=clamp(s.heightCm,lo[0],lo[1])}

 /* ---- apply ---- */
 function refreshAllTattoos(){Object.keys(zMat).forEach(k=>{const m=zMat[k],z=k.replace(/[UL]$/,''),part=k.endsWith('U')?'upper':k.endsWith('L')?'lower':null;if(m.map)m.map.dispose();m.map=createZoneSkinTexture(z,part);m.needsUpdate=true})}
 function applyArmGear(g,c){g.fsleeve.visible=c.startsWith('forearm');g.fsm.color.set(c==='forearm_white'?'#f1f2f6':'#16171a');g.sleeve.visible=c.startsWith('sleeve');g.elbowPad.visible=c==='elbow';g.wristBand.visible=c==='wrist';g.sleeveMat.color.set(c==='sleeve_white'?'#f1f2f6':c==='sleeve_gold'?'#e5a93b':'#141615')}
 let saveT=0;
 function applyCharacterState(){skinMat.color.set(state.skinTone);if(faceMat.map)faceMat.map.dispose();faceMat.map=createFaceTexture();faceMat.needsUpdate=true;refreshAllTattoos();
  const hs=state.heightCm/196,b=BUILDS.find(x=>x.id===state.build)||BUILDS[1];bodyRig.scale.set(b.w*(1+(hs-1)*.3),hs,b.d*(1+(hs-1)*.3));chestSkin.visible=state.tattoos.chest.design!=='none';
  const ws=state.wingspanCm/208;rightArmPivot.scale.set(1,ws,1);leftArmPivot.scale.set(1,ws,1);
  const sc={Narrow:[.92,1.06,.96],Oval:[1,1,1],Round:[1.1,.95,1.05],Square:[1.08,.98,1.04],Long:[.9,1.12,.95],Wide:[1.14,.96,1.05],Heart:[1.04,1.03,.98],Diamond:[.96,1.08,.98]}[state.faceShape]||[1,1,1];skull.scale.set(.86*sc[0],1.08*sc[1],.94*sc[2]);jaw.scale.set(.84*sc[0],1*sc[1],.88*sc[2]);
  const es={Narrow:[1.1,.68,1],Almond:[1,1,1],Round:[1.08,1.18,1],Wide:[1.22,.92,1],Hooded:[1,.8,1],Sleepy:[1,.62,1]}[state.eyeShape]||[1,1,1];eyes.forEach(e=>{e.scale.set(...es);e.userData.sy=es[1]});eyeMat.color.set(state.eyeColor);
  browMat.color.set(state.hairColor);lipMat.color.set(state.skinTone).multiplyScalar(.62);beardMat.color.set(state.beardColor);goatee.visible=state.beardStyle==='goatee';
  const ex=state.expression,bt=ex==='Angry'?.32:ex==='Confident'?-.12:ex==='Shout'?-.2:0,by=ex==='Shout'?.054:ex==='Angry'?.046:.049;brows.forEach((b,i)=>{b.rotation.z=(i?.08:-.08)+(i?-bt:bt);b.position.y=by;b.scale.y=state.eyebrows==='Bushy'?1.8:state.eyebrows==='Tapered'?.7:1});
  mouth.visible=['Neutral','Serious','Focused','Angry'].includes(ex);mouth.scale.set(ex==='Serious'||ex==='Angry'?.9:1,ex==='Focused'?.7:1,1);smile.visible=ex==='Smile'||ex==='Confident';smile.scale.setScalar(ex==='Confident'?.85:1);grin.visible=ex==='Big grin';shout.visible=ex==='Shout';
  if(jerseyMat.map)jerseyMat.map.dispose();jerseyMat.map=createJerseyTexture();jerseyMat.needsUpdate=true;if(shortsMat.map)shortsMat.map.dispose();shortsMat.map=createShortsTexture();shortsMat.needsUpdate=true;
  rebuildHair();chainMesh.visible=state.neckAccessory!=='none';
  if(state.neckAccessory==='diamond_chain'){chainMesh.material.color.set(0xe8f8ff);chainMesh.material.emissive.set(0x446677)}else{chainMesh.material.color.set(0xffd15c);chainMesh.material.emissive.set(0)}
  glassesGroup.visible=state.glasses;applyArmGear(rightArmGear,state.armGearRight);applyArmGear(leftArmGear,state.armGearLeft);
  rightLegObjs.tights.visible=state.legGear==='tights'||state.legGear==='one_leg';leftLegObjs.tights.visible=state.legGear==='tights';rightLegObjs.kneePad.visible=leftLegObjs.kneePad.visible=state.legGear==='kneepads';
  const s=sT();[rightLegObjs,leftLegObjs].forEach(m=>{m.upperMat.color.set(s.main);m.accentMat.color.set(s.accent);m.soleMat.color.set(s.sole)});
  /* keep the career in step (debounced: sliders fire often) */
  clearTimeout(saveT);saveT=setTimeout(()=>{if(!C)return;const raw=JSON.parse(JSON.stringify(state));C.look3d=raw;to2D();save()},250)}

 /* ---- UI panels ---- */
 const panel=$('c3panel');
 const TABS=[['body','Look & Body','Look & Fisico'],['face','Face & Beard','Viso & Barba'],['hair','Hair','Capelli'],['tattoos','🖋️ Tattoo Studio','🖋️ Studio Tatuaggi'],['gear','Gear & Jersey','Divisa & Accessori']];
 function renderTabs(){$('c3tabs').innerHTML=TABS.map(([k,en,it])=>`<button class="c3tab${state.activeTab===k?' on':''}" data-tab="${k}">${IT()?it:en}</button>`).join('');
  $('c3tabs').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{state.activeTab=b.dataset.tab;if(state.activeTab==='tattoos'&&state.cameraMode==='face')state.cameraMode='tattoos';renderPanel()})}
 const phead=(ti,bd)=>`<div class="c3ph"><span class="c3pt">${ti}</span><span class="c3pb">${esc(String(bd))}</span></div>`;
 const grp=(lab,body,val)=>`<div class="c3g"><div class="c3gl"><span>${lab}</span>${val!=null?`<strong>${val}</strong>`:''}</div>${body}</div>`;
 const opts=(arr,cur,attr,cls='c3og',lab=x=>x.name,id=x=>x.id,extra=()=>'')=>`<div class="${cls}">${arr.map(x=>`<div class="c3oc${cur===id(x)?' on':''}" data-${attr}="${id(x)}">${extra(x)}<span class="c3on">${esc(lab(x))}</span></div>`).join('')}</div>`;
 const sws=(arr,cur,attr)=>`<div class="c3sw">${arr.map(c=>`<div class="c3s${cur===c?' on':''}" style="background:${c}" data-${attr}="${c}"></div>`).join('')}</div>`;
 const bind=(attr,f)=>panel.querySelectorAll(`[data-${attr}]`).forEach(el=>el.onclick=()=>{f(el.dataset[attr]);applyCharacterState();renderPanel()});
 const gcl3=g=>'g'+(g==='S'?'S':g[0]);
 function pills(){const a=c3attrs();if(!a)return`<p class="c3note">${IT()?'I voti di Abilità, Fisico e Mentale arrivano dalla ruota.':'Skills, Physical and Mental grades come from the wheel.'}</p>`;
  return`<div class="c3pills">${[['skill','c3sk'],['physical','c3ph2'],['mental','c3me']].map(([k,cl])=>`<div class="c3pill ${cl}"><span>${esc(a[k].label.toUpperCase())}</span><span class="c3gb ${gcl3(a[k].grade)}">${a[k].grade}</span></div>`).join('')}</div>`}
 function renderPanel(){renderTabs();const it=IT(),tab=state.activeTab;
  if(tab==='body'){const lo=HR[C&&C.pos]||[170,228];
   panel.innerHTML=phead(it?'Corpo, corporatura e ruolo':'Body, build & role',`${state.heightCm} cm · #${state.jerseyNumber}`)+
    grp(it?'Modello 3D':'3D model',opts([['scan',it?'Giocatore 3D':'3D player'],['custom',it?'Personalizzabile':'Customizable']].map(([id,name])=>({id,name})),state.modelKind==='custom'?'custom':'scan','mdl')+
     (state.modelKind!=='custom'?`<p class="c3note">${it?'Sul modello del tuo file puoi cambiare carnagione, capelli, barba, tatuaggi, divisa con nome e numero, scarpe e accessori. Forma del viso, occhi ed espressione valgono solo per il modello personalizzabile.':'On your file\'s model you can change skin, hair, beard, tattoos, kit with name and number, shoes and gear. Face shape, eyes and expression only apply to the customizable model.'}</p>`:''))+
    grp(it?'Carnagione':'Skin tone',sws(SKIN_TONES,state.skinTone,'skin'))+
    grp(it?'Corporatura':'Build',opts(BUILDS,state.build,'build','c3og',x=>x.name,x=>x.id,()=>'<span class="c3oi">💪</span>'))+
    grp(it?'Altezza':'Height',`<input type="range" id="c3h" min="${lo[0]}" max="${lo[1]}" value="${state.heightCm}">`,`${state.heightCm} cm`)+
    grp(it?'Apertura alare':'Wingspan',`<input type="range" id="c3w" min="180" max="245" value="${state.wingspanCm}">`,`${state.wingspanCm} cm`)+
    grp(it?'Nome sulla canotta e numero':'Jersey name & number',`<div class="c3in"><input class="c3ib2" id="c3nm" maxlength="10" value="${esc(state.jerseyName)}"><input class="c3ib2 c3num" id="c3no" maxlength="2" inputmode="numeric" value="${esc(state.jerseyNumber)}"></div>`)+
    grp(it?'Ruolo':'Role',opts(ARCHETYPES,state.archetype,'arch','c3og3')+pills())+
    grp(it?'Preset pronti':'Ready-made looks',`<div class="c3og3">${C3_PRESETS.map(pr=>`<div class="c3oc${state.presetId===pr.presetId?' on':''}" data-preset="${pr.presetId}"><span class="c3oi">🏀</span><span class="c3on">${esc(pr.label)}</span></div>`).join('')}</div>`+
     (state.skills&&state.skills.badges?`<div class="c3bdg">${state.skills.badges.map(b=>`<span class="c3b c3b${b.tier[0]}">${esc(b.name)} · ${esc(b.tier)}</span>`).join('')}</div>`:''));
   bind('mdl',v=>state.modelKind=v);bind('skin',v=>state.skinTone=v);bind('build',v=>state.build=v);bind('arch',v=>state.archetype=v);
   panel.querySelectorAll('[data-preset]').forEach(el=>el.onclick=()=>applyPreset(C3_PRESETS.find(x=>x.presetId===el.dataset.preset)));
   $('c3h').oninput=e=>{state.heightCm=+e.target.value;applyCharacterState();panel.querySelector('.c3g:nth-child(5) strong').textContent=state.heightCm+' cm'};
   $('c3w').oninput=e=>{state.wingspanCm=+e.target.value;applyCharacterState();panel.querySelector('.c3g:nth-child(6) strong').textContent=state.wingspanCm+' cm'};
   $('c3nm').oninput=e=>{state.jerseyName=e.target.value;applyCharacterState()};$('c3no').oninput=e=>{state.jerseyNumber=e.target.value.replace(/\D/g,'');applyCharacterState()}}
  else if(tab==='face'){const L=x=>({id:x,name:x});
   panel.innerHTML=phead(it?'Viso, occhi e barba':'Face, eyes & beard',`${state.faceShape} · ${state.expression}`)+
    grp(it?'Forma del viso':'Face shape',opts(['Oval','Narrow','Round','Square','Long','Wide','Heart','Diamond'].map(L),state.faceShape,'shape'))+
    grp(it?'Occhi e colore':'Eyes & color',opts(['Almond','Narrow','Round','Wide','Hooded','Sleepy'].map(L),state.eyeShape,'eyeshape','c3og3')+sws(EYE_COLORS,state.eyeColor,'eye'))+
    grp(it?'Barba e colore':'Beard & color',opts([['none','Clean'],['goatee','Goatee'],['full_beard','Full Beard'],['chinstrap','Chinstrap'],['mustache','Mustache'],['stubble','Stubble']].map(([id,name])=>({id,name})),state.beardStyle,'beard','c3og3')+sws(HAIR_COLORS,state.beardColor,'beardcol'))+
    grp(it?'Espressione':'Expression',opts(['Neutral','Confident','Smile','Big grin','Serious','Focused','Angry','Shout'].map(L),state.expression,'expr'))+
    grp(it?'Segni particolari':'Details',opts(['None','Eye black','Brow scar','Cheek scar','Freckles','Heavy freckles','Mole','Nose strip'].map(L),state.faceDetail,'detail'));
   bind('shape',v=>state.faceShape=v);bind('eyeshape',v=>state.eyeShape=v);bind('eye',v=>state.eyeColor=v);bind('beard',v=>state.beardStyle=v);bind('beardcol',v=>state.beardColor=v);bind('expr',v=>state.expression=v);bind('detail',v=>state.faceDetail=v)}
  else if(tab==='hair'){
   panel.innerHTML=phead(it?'Capelli e fascia':'Hair & headgear',state.hairStyle.toUpperCase())+
    grp(it?'Taglio':'Style',opts([['afro','Afro Crown','🦱'],['dreads','Gold Dreads','🦁'],['fade','High Fade','✂️'],['braids','Cornrows','⚡'],['mohawk','Mohawk','🔥'],['topknot','Top Knot','🥋'],['buzz','Buzz Cut','💈'],['twists','Spiky Twists','👑']].map(([id,name,ic])=>({id,name,ic})),state.hairStyle,'hair','c3og',x=>x.name,x=>x.id,x=>`<span class="c3oi">${x.ic}</span>`))+
    grp(it?'Colore':'Color',sws(HAIR_COLORS,state.hairColor,'hcol'))+
    grp(it?'Fascia / bandana':'Headband / bandana',opts([['headband_black',it?'Nera':'Black'],['headband_gold',it?'Oro':'Gold'],['headband_white',it?'Bianca':'White'],['bandana','Bandana'],['none',it?'Nessuna':'None']].map(([id,name])=>({id,name})),state.headgear,'hg','c3og3'));
   bind('hair',v=>state.hairStyle=v);bind('hcol',v=>state.hairColor=v);bind('hg',v=>state.headgear=v)}
  else if(tab==='tattoos'){const zk=state.activeTattooZone,zc=state.tattoos[zk],zo=TATTOO_ZONES.find(z=>z.id===zk);
   panel.innerHTML=phead(it?'🖋️ Studio Tatuaggi':'🖋️ Tattoo Studio',zn(zo).toUpperCase())+
    grp(it?'1. Zona del corpo':'1. Body zone',`<div class="c3zones">${TATTOO_ZONES.map(z=>`<button class="c3zb${zk===z.id?' on':''}" data-tzone="${z.id}">${zn(z)}${state.tattoos[z.id].design!=='none'?'<span class="c3zd"></span>':''}</button>`).join('')}</div>`)+
    grp(it?'2. Disegno':'2. Design',opts(TATTOO_DESIGNS.map(d=>Object.assign({},d,{name:d.id==='none'?(it?'Nessuno':'None'):d.name})),zc.design,'tdesign','c3og',x=>x.name,x=>x.id,x=>`<img class="c3tt" src="${createTattooPreviewDataUrl(x.id)}" alt="">`))+
    grp(it?'3. Copertura':'3. Coverage',opts([['full',it?'Intera zona':'Whole zone'],['upper',it?'Parte alta':'Upper part'],['lower',it?'Parte bassa':'Lower part']].map(([id,name])=>({id,name})),zc.coverage,'tcov','c3og3'))+
    grp(it?'4. Colore':'4. Ink',opts(INK_COLORS,zc.ink,'tink','c3og5',x=>x.name,x=>x.id,x=>`<span class="c3ink" style="background:linear-gradient(135deg,${x.primary} 50%,${x.secondary} 50%)"></span>`))+
    grp(it?'5. Intensità':'5. Intensity',`<input type="range" id="c3op" min="30" max="100" value="${Math.round(zc.opacity*100)}"><div class="c3qa"><button class="c3mb" id="c3ma">⇄ ${it?'Specchia braccia':'Mirror arms'}</button><button class="c3mb" id="c3ml">⇄ ${it?'Specchia gambe':'Mirror legs'}</button><button class="c3mb" id="c3cl">🧹 ${it?'Pulisci tutto':'Clear all'}</button></div>`,Math.round(zc.opacity*100)+'%');
   panel.querySelectorAll('[data-tzone]').forEach(el=>el.onclick=()=>{state.activeTattooZone=el.dataset.tzone;targetRotY=state.activeTattooZone==='rightArm'?-.75:state.activeTattooZone==='leftArm'?.75:.12;renderPanel()});
   bind('tdesign',v=>{zc.design=v;if(zk==='leftArm'&&v!=='none'&&state.armGearLeft.startsWith('sleeve'))state.armGearLeft='wrist';if(zk==='rightArm'&&v!=='none'&&state.armGearRight.startsWith('sleeve'))state.armGearRight='wrist'});
   bind('tcov',v=>zc.coverage=v);bind('tink',v=>zc.ink=v);
   $('c3op').oninput=e=>{zc.opacity=+e.target.value/100;applyCharacterState();panel.querySelector('.c3g:last-child strong').textContent=e.target.value+'%'};
   $('c3ma').onclick=()=>{const src=state.tattoos[zk==='leftArm'?'leftArm':'rightArm'];state.tattoos.rightArm=JSON.parse(JSON.stringify(src));state.tattoos.leftArm=JSON.parse(JSON.stringify(src));if(src.design!=='none'&&state.armGearLeft.startsWith('sleeve'))state.armGearLeft='none';applyCharacterState();renderPanel()};
   $('c3ml').onclick=()=>{const src=state.tattoos[zk==='leftLeg'?'leftLeg':'rightLeg'];state.tattoos.rightLeg=JSON.parse(JSON.stringify(src));state.tattoos.leftLeg=JSON.parse(JSON.stringify(src));applyCharacterState();renderPanel()};
   $('c3cl').onclick=()=>{TATTOO_ZONES.forEach(z=>state.tattoos[z.id].design='none');applyCharacterState();renderPanel()}}
  else if(tab==='gear'){const arm=[['none',it?'Libero':'None'],['forearm_black',it?'Manica avambraccio':'Forearm sleeve'],['forearm_white',it?'Avambraccio bianca':'White forearm sleeve'],['sleeve_black',it?'Manica nera':'Black sleeve'],['sleeve_white',it?'Manica bianca':'White sleeve'],['sleeve_gold',it?'Manica oro':'Gold sleeve'],['elbow',it?'Gomitiera':'Elbow pad'],['wrist',it?'Polsino oro':'Gold wristband']].map(([id,name])=>({id,name}));
   panel.innerHTML=phead(it?'Divisa, accessori e scarpe':'Kit, gear & sneakers','PRO')+
    grp(it?'Colori della divisa':'Jersey colors',opts(JERSEY_THEMES,state.jerseyTheme,'jersey','c3og',x=>x.name,x=>x.id,x=>`<span class="c3dot" style="background:${x.primary};border-color:${x.trim}"></span>`))+
    grp(it?'Trama della canotta':'Jersey pattern',opts([['v0','V0'],['solid','Classic'],['pinstripes','Pinstripes'],['bolts','Side Bolts'],['fade','Retro Fade']].map(([id,name])=>({id,name})),state.jerseyPattern,'jpat'))+
    grp(it?'Braccio destro':'Right arm',opts(arm,state.armGearRight,'armr','c3og3'))+grp(it?'Braccio sinistro':'Left arm',opts(arm,state.armGearLeft,'arml','c3og3'))+
    grp(it?'Gambe, catena e occhiali':'Legs, chain & goggles',opts([['none',it?'Libere':'None'],['kneepads',it?'Ginocchiere':'Knee pads'],['tights',it?'Calzamaglia':'Tights'],['one_leg',it?'1 gamba':'One leg']].map(([id,name])=>({id,name})),state.legGear,'legg')+
     `<div class="c3og3" style="margin-top:6px"><div class="c3oc${state.neckAccessory==='gold_chain'?' on':''}" data-chain="gold_chain"><span class="c3on">⛓️ ${it?'Catena oro':'Gold chain'}</span></div><div class="c3oc${state.neckAccessory==='diamond_chain'?' on':''}" data-chain="diamond_chain"><span class="c3on">💎 Iced</span></div><div class="c3oc${state.glasses?' on':''}" data-gl="1"><span class="c3on">🥽 ${state.glasses?'ON':'OFF'}</span></div></div>`)+
    grp('Sneakers',opts(SHOE_THEMES,state.shoeTheme,'shoe','c3og',x=>x.name,x=>x.id,x=>`<span class="c3dot sq" style="background:${x.main};border-color:${x.accent}"></span>`));
   bind('jersey',v=>state.jerseyTheme=v);bind('jpat',v=>state.jerseyPattern=v);bind('armr',v=>state.armGearRight=v);bind('arml',v=>state.armGearLeft=v);bind('legg',v=>state.legGear=v);
   bind('chain',v=>state.neckAccessory=state.neckAccessory===v?'none':v);bind('gl',()=>state.glasses=!state.glasses);bind('shoe',v=>state.shoeTheme=v)}}

 /* ---- hotspots ---- */
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const HS=[['hair',head,V(0,.27,.02)],['face',head,V(.075,0,.075)],['neck',neck,V(-.055,.03,.04)],['chest',spine,V(.1,.4,.12)],['torso',spine,V(0,.2,.16)],['armR',rightArm.shoulder,V(0,-.14,.06)],['armL',leftArm.shoulder,V(0,-.14,.06)],['legR',rightLeg.knee,V(0,-.12,.06)],['legL',leftLeg.knee,V(0,-.12,.06)],['shoes',rightLeg.ankle,V(0,-.02,.13)]];
 const tv=new THREE.Vector3();
 function updateHotspots(){const w=container.clientWidth,h=container.clientHeight,still=state.currentAnim==='stance'||!playing;HS.forEach(([id,o,off])=>{const el=$('c3hs-'+id);if(!still){el.classList.add('off');return}o.updateWorldMatrix(true,false);tv.copy(off).applyMatrix4(o.matrixWorld).project(camera);
  const x=(tv.x*.5+.5)*w,y=(-tv.y*.5+.5)*h;if(tv.z>1||x<10||x>w-10||y<10||y>h-10)el.classList.add('off');else{el.classList.remove('off');el.style.left=x+'px';el.style.top=y+'px'}})}
 root.querySelectorAll('.c3hs').forEach(h=>h.onclick=e=>{e.stopPropagation();state.activeTab=h.dataset.tab;if(h.dataset.zone)state.activeTattooZone=h.dataset.zone;renderPanel();panel.scrollIntoView({block:'nearest',behavior:'smooth'})});

 /* ---- camera, drag, buttons ---- */
 let targetRotY=.25,drag=false,px0=0;
 container.addEventListener('pointerdown',e=>{drag=true;px0=e.clientX});
 window.addEventListener('pointermove',e=>{if(!drag)return;targetRotY+=(e.clientX-px0)*.012;px0=e.clientX});window.addEventListener('pointerup',()=>drag=false);
 $('c3turn').onclick=()=>targetRotY+=Math.PI/2;
 const CAMN={full:['Fronte','Front'],threeQuarter:['3/4','3/4'],side:['Profilo','Side'],low:['Dal basso','Low'],face:['Volto','Face'],tattoos:['Tatuaggi','Tattoos']};
 $('c3zoom').onclick=()=>{zoomF=1;const o=Object.keys(CAMN);state.cameraMode=o[(o.indexOf(state.cameraMode)+1)%o.length];const h=$('c3hint');h.textContent='🎥 '+CAMN[state.cameraMode][IT()?0:1];clearTimeout(h._t);h._t=setTimeout(()=>h.textContent=IT()?'Trascina o tocca i punti sul corpo':'Drag, or tap the dots on the body',1600)};
 function setCrt(on){state.crtEnabled=on;$('c3crt').classList.toggle('on',on);container.classList.toggle('px',on);resize()}
 $('c3crtB').onclick=()=>setCrt(!state.crtEnabled);
 root.querySelectorAll('.c3chip').forEach(ch=>ch.onclick=()=>{root.querySelectorAll('.c3chip').forEach(c=>c.classList.remove('on'));ch.classList.add('on');state.currentAnim=ch.dataset.anim;at=0;playing=true;$('c3play').textContent='⏸'});
 $('c3play').onclick=()=>{playing=!playing;$('c3play').textContent=playing?'⏸':'▶'};
 $('c3tl').oninput=e=>{playing=false;$('c3play').textContent='▶';at=+e.target.value};
 $('c3spd').onclick=()=>{const o=[.5,1,1.5,2];speed=o[(o.indexOf(speed)+1)%o.length];$('c3spd').textContent=speed+'x'};
 function randomizeTattoos(){const ds=TATTOO_DESIGNS.filter(d=>d.id!=='none');TATTOO_ZONES.forEach(z=>{state.tattoos[z.id]={design:Math.random()>.45?pk(ds).id:'none',ink:pk(INK_COLORS).id,opacity:.65+Math.random()*.35,coverage:pk(['full','upper','lower'])}});
  if(state.tattoos.leftArm.design!=='none'&&state.armGearLeft.startsWith('sleeve'))state.armGearLeft='wrist';if(state.tattoos.rightArm.design!=='none'&&state.armGearRight.startsWith('sleeve'))state.armGearRight='none'}
 function randomize(){const lo=HR[C&&C.pos]||[178,222];state.skinTone=pk(SKIN_TONES);state.heightCm=lo[0]+Math.floor(Math.random()*(lo[1]-lo[0]+1));state.wingspanCm=state.heightCm+6+Math.floor(Math.random()*14);
  state.build=pk(BUILDS).id;state.archetype=pk(ARCHETYPES).id;state.jerseyNumber=String(Math.floor(Math.random()*99));
  state.faceShape=pk(['Narrow','Oval','Round','Square','Long','Wide','Heart','Diamond']);state.eyeShape=pk(['Narrow','Almond','Round','Wide','Hooded','Sleepy']);state.eyeColor=pk(EYE_COLORS.slice(0,6));
  state.beardStyle=pk(['none','none','goatee','full_beard','chinstrap','mustache','stubble']);state.expression=pk(['Confident','Smile','Big grin','Serious','Focused']);state.faceDetail=pk(['None','None','None','Eye black','Brow scar','Freckles','Nose strip']);
  state.hairStyle=pk(['afro','dreads','fade','braids','mohawk','topknot','buzz','twists']);state.hairColor=pk(HAIR_COLORS.slice(0,4));state.beardColor=state.hairColor;state.headgear=pk(['headband_black','headband_gold','headband_white','bandana','none','none']);
  state.jerseyTheme=pk(JERSEY_THEMES).id;state.jerseyPattern=pk(['solid','solid','pinstripes','bolts','fade']);state.shoeTheme=pk(SHOE_THEMES).id;state.glasses=Math.random()>.85;
  state.armGearRight=pk(['none','none','sleeve_black','wrist']);state.armGearLeft=pk(['none','none','sleeve_white','elbow']);state.legGear=pk(['none','none','kneepads','tights']);state.neckAccessory=pk(['none','none','gold_chain']);
  randomizeTattoos()}
 $('c3rand').onclick=()=>{randomize();applyCharacterState();renderPanel()};
 $('c3ink').onclick=()=>{randomizeTattoos();state.activeTab='tattoos';applyCharacterState();renderPanel()};

 /* ---- animation engine (reference pose + 5 moves), timeline, speed ---- */
 const clock=new THREE.Clock();let raf=0,at=0,playing=true,speed=1;
 const ANIMS=['stance','idle','crossover','jumpshot','dunk','stepback','celebrate','gesture','run','bball','walk','run2','turnaround'],ADUR={bball:2.967,walk:1.033,run2:.633,turnaround:5,jumpshot:2.8,stepback:2.9,celebrate:3.2,stance:3.2,gesture:8.87,run:.633};
 const tmp=new THREE.Vector3();
 function ballAt(jnt,x,y,z){jnt.updateWorldMatrix(true,false);tmp.set(x,y,z);jnt.localToWorld(tmp);ballMesh.position.copy(tmp)}
 function ballLocal(x,y,z){bodyRig.updateWorldMatrix(true,false);tmp.set(x,y,z);bodyRig.localToWorld(tmp);ballMesh.position.copy(tmp)}
 function resetPose(){bodyRig.rotation.set(0,0,0);bodyRig.position.set(0,0,0);hips.position.set(0,1.03,0);hips.rotation.set(0,0,0);spine.rotation.set(0,0,0);neck.rotation.set(0,0,0); head.rotation.set(0,0,0);if(rightArm.clav){rightArm.clav.rotation.set(0,0,0);leftArm.clav.rotation.set(0,0,0)}if(typeof BG!=='undefined'){BG.forEach(g=>{if(g!==hips)g.quaternion.set(0,0,0,1)});rightArm.fset=leftArm.fset=false;spDist=false}
  [rightArm,leftArm].forEach(a=>{a.shoulder.rotation.set(0,0,0);a.elbow.rotation.set(0,0,0);a.wrist.rotation.set(0,0,0)});[rightLeg,leftLeg].forEach(l=>{l.hipJoint.rotation.set(0,0,0);l.knee.rotation.set(0,0,0);l.ankle.rotation.set(0,0,0)})}
 function refPose(){hips.rotation.z=-.035;spine.rotation.z=.04;rightArm.shoulder.rotation.set(.14,.25,-.52);rightArm.elbow.rotation.set(-.35,-.4,-1.28);rightArm.wrist.rotation.set(0,.3,-.35);
  leftArm.shoulder.rotation.set(.12,-.15,.24);leftArm.elbow.rotation.set(-.28,.2,.36);leftArm.wrist.rotation.set(0,-.2,.25)}
 let blinkT=2.5,clk=0;
 /* ---- clavicles: a joint between the chest and each shoulder so the whole shoulder girdle can lift and roll forward ---- */
 [rightArm,leftArm].forEach((a,i)=>{const out=i?1:-1,c=new THREE.Group();c.position.set(out*.06,a.shoulder.position.y-.015,a.shoulder.position.z);a.shoulder.parent.add(c);a.shoulder.position.sub(c.position);c.add(a.shoulder);a.clav=c});
 /* ---- full anatomical chain: lower spine / mid spine / chest, 3 joints in every finger and thumb, toes ---- */
 const spine0=new THREE.Group(),chest=new THREE.Group();spine0.position.copy(spine.position);hips.add(spine0);spine.position.set(0,0,0);spine0.add(spine);
 chest.position.set(0,.25,0);spine.add(chest);[neck,rightArm.clav,leftArm.clav].forEach(g=>{g.position.sub(chest.position);chest.add(g)});
 const REST=[[-0.0056, 1.0132, -0.0197], [0.0019, 0.125, -0.0094], [-0.0015, 0.1586, -0.0183], [-0.0014, 0.0845, 0.0241], [-0.1101, -0.0769, 0.0034], [-0.0657, -0.222, 0.0211], [-0.0478, -0.2273, 0.062], [0.1084, -0.0722, 0.0011], [0.0661, -0.2223, 0.0156], [0.0486, -0.2419, 0.0717], [-0.1006, -0.0605, 0.0032], [-0.03, -0.4233, -0.0179], [-0.0279, -0.3791, -0.0382], [0.1028, -0.0619, 0.0058], [0.0378, -0.4222, -0.0228], [0.0386, -0.3779, -0.0368], [-0.0537, 0.1195, -0.0194], [0.0552, 0.122, -0.0206], [-0.0006, 0.1079, -0.0087], [0.0001, 0.1408, -0.0158], [0.0239, -0.0408, 0.0327], [0.0188, -0.032, 0.0247], [0.0148, -0.0317, 0.0142], [0.0138, -0.1189, 0.0667], [0.0113, -0.0243, 0.0066], [0.0203, -0.0164, 0.0038], [0.0085, -0.1335, 0.0465], [0.01, -0.0281, 0.0019], [0.0202, -0.0186, 0.0017], [0.0039, -0.1399, 0.0212], [0.0108, -0.0255, 0.0005], [0.0169, -0.0163, -0.0017], [-0.0046, -0.126, -0.0058], [0.0103, -0.0244, -0.0008], [0.0164, -0.0153, -0.0022], [-0.0228, -0.0373, 0.0295], [-0.0163, -0.029, 0.0238], [-0.013, -0.0308, 0.014], [-0.0129, -0.1181, 0.0605], [-0.0097, -0.0199, 0.0057], [-0.0167, -0.0134, 0.0037], [-0.0101, -0.1324, 0.0411], [-0.0081, -0.0228, 0.0018], [-0.0175, -0.0167, 0.0013], [-0.0049, -0.1359, 0.0174], [-0.0084, -0.0226, -0.0], [-0.016, -0.0153, -0.0014], [0.0045, -0.1177, -0.0103], [-0.0095, -0.0235, -0.0006], [-0.0157, -0.0152, -0.0015], [-0.0317, -0.135, 0.155], [0.0278, -0.1342, 0.1542]];
 const FAX={"RightThumb": [-0.351, 0.434, 0.83], "RightIndex": [0.237, 0.357, 0.904], "RightMiddle": [0.246, 0.152, 0.957], "RightRing": [0.246, 0.123, 0.961], "RightPinky": [0.246, 0.074, 0.966], "LeftThumb": [-0.358, -0.464, -0.81], "LeftIndex": [0.221, -0.367, -0.903], "LeftMiddle": [0.235, -0.159, -0.959], "LeftRing": [0.237, -0.087, -0.968], "LeftPinky": [0.237, -0.069, -0.969]},FN=['Thumb','Index','Middle','Ring','Pinky'];
 [rightArm,leftArm].forEach((a,ai)=>{a.fing=[];const base=ai?35:20;FN.forEach((fn,fi)=>{let par=a.wrist;const ch=[];for(let k=0;k<3;k++){const g=new THREE.Group(),r=REST[base+fi*3+k];g.position.set(r[0],r[1],r[2]);par.add(g);ch.push(g);par=g}
   a.fing.push({ch,ax:new THREE.Vector3(...FAX[(ai?'Left':'Right')+fn]).normalize()})})});
 [rightLeg,leftLeg].forEach((l,i)=>{const t=new THREE.Group(),r=REST[i?51:50];t.position.set(r[0],r[1],r[2]);l.ankle.add(t);l.toe=t});
 const BG=[hips,spine,neck,head,rightArm.shoulder,rightArm.elbow,rightArm.wrist,leftArm.shoulder,leftArm.elbow,leftArm.wrist,rightLeg.hipJoint,rightLeg.knee,rightLeg.ankle,leftLeg.hipJoint,leftLeg.knee,leftLeg.ankle,rightArm.clav,leftArm.clav,spine0,chest,
   ...rightArm.fing.flatMap(f=>f.ch),...leftArm.fing.flatMap(f=>f.ch),rightLeg.toe,leftLeg.toe];
 /* helper bones: forearm twist (shares the hand's roll along the forearm so the wrist never pinches) and an afro spring bone */
 [rightArm,leftArm].forEach(a=>{const t=new THREE.Group();t.position.copy(a.wrist.position).multiplyScalar(.5);a.elbow.add(t);a.twist=t});
 const hairBone=new THREE.Group();hairBone.position.set(0,.11,-.02);head.add(hairBone);
 BG.push(rightArm.twist,leftArm.twist,hairBone);
 REST.push([...rightArm.twist.position.toArray()],[...leftArm.twist.position.toArray()],[0,.11,-.02]);
 const _tw=new THREE.Vector3(),_tq=new THREE.Quaternion();
 function twistUpdate(){[rightArm,leftArm].forEach(a=>{const q=a.wrist.quaternion;_tw.copy(a.wrist.position).normalize();const d=q.x*_tw.x+q.y*_tw.y+q.z*_tw.z;
   _tq.set(_tw.x*d,_tw.y*d,_tw.z*d,q.w).normalize();const ang=2*Math.atan2(Math.hypot(_tq.x,_tq.y,_tq.z)*Math.sign(d||1),_tq.w);a.twist.quaternion.setFromAxisAngle(_tw,ang*.6)})}
 /* afro spring: a virtual tip above the head chases its rest point; the bone leans toward it (bounces on jumps and dribbles, settles) */
 const hairSim={x:null,v:new THREE.Vector3()},_ht=new THREE.Vector3(),_hl=new THREE.Vector3(),_hu=new THREE.Vector3(0,1,0);
 function hairUpdate(dt){if(state.hairStyle!=='afro'||!scanOn()){hairBone.quaternion.set(0,0,0,1);hairSim.x=null;return}head.updateWorldMatrix(true,false);_ht.set(0,.24,-.02);head.localToWorld(_ht);
   if(!hairSim.x||dt>.1){hairSim.x=_ht.clone();hairSim.v.set(0,0,0)}const h=Math.min(dt,.033);
   hairSim.v.addScaledVector(_hl.subVectors(_ht,hairSim.x),140*h).multiplyScalar(Math.exp(-9*h));hairSim.x.addScaledVector(hairSim.v,h);
   _hl.copy(hairSim.x);head.worldToLocal(_hl);_hl.sub(hairBone.position).normalize();_tq.setFromUnitVectors(_hu,_hl);
   const ang=2*Math.acos(Math.min(1,Math.abs(_tq.w)));if(ang>.3)_tq.slerp(new THREE.Quaternion(),1-.3/ang);hairBone.quaternion.copy(_tq)}
 const HN=[new THREE.Vector3(.969,-.023,-.245).normalize(),new THREE.Vector3(-.971,0,-.238).normalize()],_fq=new THREE.Quaternion(),_fs=new THREE.Quaternion();
 /* fingers: curl (each joint a bit more than the one before, like a real grip), thumb separately, spread around the palm normal */
 function fingers(a,isR,curl,thumb,spread=0){a.fset=true;a.fing.forEach((f,fi)=>{const c=fi?curl:thumb;[1,1.15,.85].forEach((w,k)=>{_fq.setFromAxisAngle(f.ax,c*w*(fi?1:.8));
   if(k===0&&fi){_fs.setFromAxisAngle(HN[isR?0:1],spread*(fi-2.2)*.11);_fq.premultiply(_fs)}f.ch[k].quaternion.copy(_fq)})})}
 let spDist=false;function distSpine(){if(spDist)return;spDist=true;const q=spine.quaternion.clone(),I=new THREE.Quaternion();spine0.quaternion.copy(I).slerp(q,.38);spine.quaternion.copy(I).slerp(q,.32);chest.quaternion.copy(I).slerp(q,.3)}
 /* ===================== SCANNED MODEL (user file): textured mesh, auto-skinned to the rig ===================== */
 var scanMesh=null,scanOn=()=>state.modelKind!=='custom'&&!!scanMesh;
 const SCAN_GROUPS=()=>BG;
 /* joint layout measured on the scanned body (procedural layout kept to switch back) */
 /* joint layout of the 3-Point Contest player (its own bone lengths, the creator's rest directions) */
 const PREST=[[-0.0,1.0094,-0.0148],[0.0019,0.126,-0.0095],[-0.0015,0.1624,-0.0187],[-0.0011,0.0658,0.0188],[-0.1118,-0.0781,0.0035],[-0.0706,-0.2386,0.0227],[-0.0563,-0.2675,0.073],[0.1136,-0.0756,0.0012],[0.0712,-0.2394,0.0168],[0.0535,-0.2663,0.0789],[-0.0973,-0.0585,0.0031],[-0.03,-0.4235,-0.0179],[-0.0294,-0.3991,-0.0402],[0.0971,-0.0585,0.0055],[0.0378,-0.4226,-0.0228],[0.0407,-0.3982,-0.0388],[-0.0623,0.1387,-0.0225],[0.0624,0.1379,-0.0233],[-0.0006,0.1112,-0.009],[0.0001,0.1477,-0.0166],[0.0185,-0.0316,0.0253],[0.016,-0.0272,0.021],[0.0159,-0.0341,0.0153],[0.0113,-0.097,0.0544],[0.0139,-0.0299,0.0081],[0.0255,-0.0206,0.0048],[0.007,-0.1102,0.0384],[0.0114,-0.032,0.0022],[0.0244,-0.0224,0.0021],[0.0031,-0.1103,0.0167],[0.0145,-0.0342,0.0007],[0.022,-0.0212,-0.0022],[-0.0038,-0.105,-0.0048],[0.0129,-0.0306,-0.001],[0.0171,-0.0159,-0.0023],[-0.0193,-0.0315,0.0249],[-0.0175,-0.0311,0.0255],[-0.0122,-0.0289,0.0131],[-0.0108,-0.0991,0.0507],[-0.0144,-0.0296,0.0085],[-0.0255,-0.0205,0.0057],[-0.0085,-0.1113,0.0346],[-0.0114,-0.032,0.0025],[-0.024,-0.0229,0.0018],[-0.0042,-0.1152,0.0147],[-0.0116,-0.0311,-0.0],[-0.0221,-0.0211,-0.0019],[0.004,-0.1047,-0.0092],[-0.0124,-0.0308,-0.0008],[-0.0168,-0.0163,-0.0016],[-0.0268,-0.1141,0.131],[0.0229,-0.1105,0.127],[-0.0282,-0.1338,0.0365],[0.0267,-0.1331,0.0394],[0,0.11,-0.02]];
 const RIGPOS={custom:null,scan:BG.slice(1).map((g,i)=>[g,...PREST[i+1]])};
 RIGPOS.custom=RIGPOS.scan.map(([g])=>[g,g.position.x,g.position.y,g.position.z]);
 let rigNow='custom';function setRig(k){if(rigNow===k)return;rigNow=k;RIGPOS[k].forEach(([g,x,y,z])=>g.position.set(x,y,z));ANK=k==='scan'?0.1283:.16}
 function applyModelKind(){const on=scanOn();setRig(on?'scan':'custom');if(scanMesh)scanMesh.visible=on;
  /* the scanned skull is smaller than the customizable head: fit hair, headgear and goggles to it */
  const k=on?HFIT.s:1;hairGroup.scale.setScalar(k);hairGroup.position.set(0,on?HFIT.y:0,on?HFIT.z:0);hg.scale.setScalar(.56*k);hg.position.set(0,.03*k+(on?HFIT.y:0),on?HFIT.z:0);
  if(on){headbandMesh.position.set(0,.03,-.012);headbandMesh.scale.set(.8,.98,1);chainMesh.position.set(0,-.045,.022);chainMesh.scale.setScalar(1.08)}else{headbandMesh.position.set(0,.072,.005);headbandMesh.scale.set(.92,1.02,1);chainMesh.position.set(0,.005,.018);chainMesh.scale.setScalar(1)}}
 const HFIT={s:.95,y:.056,z:.022};
 const ACC=new Set();function markAcc(){ACC.clear();const g=[rightArmGear.sleeve,rightArmGear.elbowPad,rightArmGear.wristBand,rightArmGear.fsleeve,leftArmGear.sleeve,leftArmGear.elbowPad,leftArmGear.wristBand,
   rightLegObjs.tights,leftLegObjs.tights,rightLegObjs.kneePad,leftLegObjs.kneePad,glassesGroup,chainMesh,bandanaTails];g.forEach(x=>x&&ACC.add(x));
  if(state.hairStyle!=='afro'){ACC.add(hairGroup);hg.children.forEach(c=>{if(c.userData.hair)ACC.add(c)});ACC.add(headbandMesh)}}
 function scanLayers(){const on=scanOn();if(on)markAcc();const walk=(o,acc)=>{acc=acc||ACC.has(o);if(o.isMesh&&o!==scanMesh)o.layers.set(on&&!acc?1:0);o.children.forEach(c=>walk(c,acc))};walk(bodyRig,false);if(on)scanSync()}
 /* ===================== SCANNED MODEL CUSTOMIZATION =====================
    The file's texture is split offline into region masks (skin, hair, jersey, shorts, trim, shoes, socks, file tattoo ink, headband, arm sleeve, goatee).
    A shader recolours each region live from the creator state, removes/keeps the file's tattoos, projects the creator's tattoo
    designs onto the limbs (same cylinder mapping as the customizable model), prints name/number on the jersey and, for any
    hairstyle other than the file's afro, shrinks the afro to the skull so the creator's hairstyles can sit on the head. */
 const SAVG={"skin": 0.72294, "hair": 0.72029, "jersey": 0.7335, "shorts": 0.73516, "trim": 0.68058, "shoeM": 0.71279, "shoeA": 0.76101, "socks": 0.86393, "headband": 0.69232, "sleeve": 0.74943, "beard": 0.68088},SREF={skin:'#010203',hair:'#010203',jersey:'#010203',trim:'#010203',shoeM:'#010203',shoeA:'#010203',band:'#010203',sleeve:'#010203',beard:'#010203'};
 const SU={uM1:{value:null},uM2:{value:null},uM3:{value:null},uTat:{value:null},uDec:{value:null},uHairCut:{value:0},uFileInk:{value:1},uSkipR:{value:1},uBandOn:{value:1},uSleeveOn:{value:1},uBeardOn:{value:1},uBeardK:{value:1}};
 ['Skin','Hair','Jer','Trim','ShoeM','ShoeA','Band','Sleeve','Beard','Text','TatSkin'].forEach(k=>{SU['u'+k]={value:new THREE.Color()};SU['r'+k]={value:new THREE.Color()}});
 const tatCv=document.createElement('canvas');tatCv.width=1024;tatCv.height=768;const tatTex=new THREE.CanvasTexture(tatCv);tatTex.minFilter=THREE.LinearFilter;tatTex.generateMipmaps=false;SU.uTat.value=tatTex;
 const decCv=document.createElement('canvas');decCv.width=1024;decCv.height=256;const decTex=new THREE.CanvasTexture(decCv);decTex.anisotropy=4;SU.uDec.value=decTex;
 const TZ=['neck','chest','rightArmU','rightArmL','leftArmU','leftArmL','rightLegU','rightLegL','leftLegU','leftLegL'];let tatSig='',decSig='';
 function scanSync(){if(!scanMesh)return;const j=jT(),sh=sT(),cut=state.hairStyle!=='afro';
  const set=(k,v,ref)=>{SU['u'+k].value.setStyle(v);SU['r'+k].value.setStyle(ref||v)};
  set('Skin',state.skinTone,SREF.skin);set('Hair',state.hairColor,SREF.hair);set('Jer',j.primary,SREF.jersey);set('Trim',j.trim,SREF.trim);set('ShoeM',sh.main,SREF.shoeM);set('ShoeA',sh.accent,SREF.shoeA);
  const band={headband_black:'#111111',headband_white:'#f4f4f6',headband_gold:'#e5a93b',bandana:'#141615'}[state.headgear];set('Band',band||state.hairColor,SREF.band);
  set('Sleeve',state.armGearLeft==='forearm_white'?'#f1f2f6':'#16171a',SREF.sleeve);set('Beard',state.beardColor||state.hairColor,SREF.beard);set('Text',j.text||'#ffffff');set('TatSkin',state.skinTone);
  SU.uHairCut.value=cut?1:0;SU.uBandOn.value=!cut&&!!band?1:0;SU.uSleeveOn.value=state.armGearLeft.startsWith('forearm')?1:0;SU.uBeardOn.value=state.beardStyle==='none'?0:1;SU.uBeardK.value={none:0,goatee:1,full_beard:2,chinstrap:3,mustache:4,stubble:5}[state.beardStyle]||0;
  const keepFile=state.tattoos.rightArm.design==='v0sleeve';SU.uFileInk.value=0;SU.uSkipR.value=0;
  /* tattoo atlas: the creator's zone textures, 4x3 cells */
  const sig=TZ.map(k=>zMat[k].map?zMat[k].map.uuid+(zMat[k].map.version||0):'-').join()+state.skinTone;
  if(sig!==tatSig){tatSig=sig;const x=tatCv.getContext('2d');x.fillStyle=state.skinTone;x.fillRect(0,0,1024,768);TZ.forEach((k,i)=>{const im=zMat[k].map&&zMat[k].map.image;if(im)try{x.drawImage(im,(i%4)*256,Math.floor(i/4)*256,256,256)}catch(e){}});tatTex.needsUpdate=true}
  /* jersey decal: front number (left half), back name + number (right half, drawn squashed so it reads right on the taller back panel) */
  const ds=state.jerseyName+'|'+state.jerseyNumber+'|'+j.id;if(ds!==decSig){decSig=ds;const x=decCv.getContext('2d');x.clearRect(0,0,1024,256);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
   const F=n=>`900 ${n}px "Arial Black","Helvetica Neue",Impact,sans-serif`;x.font=F(210);x.fillText(String(state.jerseyNumber).slice(0,2),256,138);
   x.save();x.translate(768,0);x.scale(1,.5);const nm=String(state.jerseyName||'').toUpperCase().slice(0,12);x.font=F(nm.length>8?70:90);x.fillText(nm,0,70);x.font=F(330);x.fillText(String(state.jerseyNumber).slice(0,2),0,310);x.restore();decTex.needsUpdate=true}}
 function scanCustomize(m,masks){masks.forEach((t,i)=>{t.flipY=true;if(i<2){t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false}t.needsUpdate=true});[SU.uM1.value,SU.uM2.value,SU.uM3.value]=masks;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,SU);setTimeout(()=>{window.__vs=sh.vertexShader},0);
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float hairW;\nuniform float uHairCut;\nvarying vec3 vRest;\nvarying float vBone;')
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
     if(uHairCut>.5&&hairW>.5){vec3 r=vec3(.079,.104,.099);objectNormal=normalize((position-vec3(0.,1.708,-.026))/(r*r));}`).replace('#include <begin_vertex>',`#include <begin_vertex>
     vRest=position;vBone=skinIndex.x;
     if(uHairCut>.5&&hairW>.5){vec3 c=vec3(0.,1.708,-.026);vec3 d=transformed-c;float L=length(d/vec3(.079,.104,.099));if(L>1.)transformed=c+d/L;}`);
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
     uniform sampler2D uM1,uM2,uM3,uTat,uDec;uniform float uHairCut,uFileInk,uSkipR,uBandOn,uSleeveOn,uBeardOn;
     uniform vec3 uSkin,uHair,uJer,uTrim,uShoeM,uShoeA,uBand,uSleeve,uBeard,uText,uTatSkin,rSkin,rHair,rJer,rTrim,rShoeM,rShoeA,rBand,rSleeve,rBeard;
     varying vec3 vRest;varying float vBone;
     float lu(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
     /* beard styles on the contest head: 1 goatee 2 full 3 chinstrap 4 mustache 5 stubble */
     uniform float uBeardK;
     float beardK(vec3 p){float ax=abs(p.x),y=p.y;float mus=smoothstep(1.660,1.666,y)*(1.-smoothstep(.03,.038,ax));float chin=1.-smoothstep(1.641,1.648,y);
      if(uBeardK<.5)return 0.;if(uBeardK<1.5)return max(mus,chin*(1.-smoothstep(.024,.034,ax)));if(uBeardK<2.5)return 1.;
      if(uBeardK<3.5)return (1.-mus)*max(smoothstep(.036,.048,ax),1.-smoothstep(1.616,1.626,y));if(uBeardK<4.5)return mus;return .42;}
     /* recolour: identity when the target equals the file's own colour, otherwise target x shading (gamma-softened so dark cloth noise isn't blown up) */
     vec3 rc(vec3 c,vec3 t,vec3 r,float avg,float e,float lo,float hi){float k=smoothstep(.0005,.01,dot(abs(t-r),vec3(1.)));vec3 o=t*clamp(pow(max(lu(c),.00001)/avg,e),lo,hi);return mix(c,o,k);}
     vec2 cyl(vec3 p,vec3 a,vec3 b,out float ok){vec3 ab=b-a;float t=dot(p-a,ab)/dot(ab,ab);vec3 q=p-a-ab*t;float ph=atan(q.x,q.z);ok=step(-.05,t)*step(t,1.05);return vec2(fract(ph/6.2831853),1.-clamp(t,0.,1.));}
     vec3 tatF(vec3 p,float bn){float ok=0.;vec2 uv;float cell=-1.;
      if(bn<.5||bn>19.5)return vec3(1.);
      if(abs(bn-1.)<.5||bn>15.5){uv=vec2(fract(atan(p.x,p.z)/6.2831853),clamp((p.y-1.)/.55,0.,1.));ok=1.;cell=1.;}
      else if(abs(bn-2.)<.5||(abs(bn-3.)<.5&&p.y<1.66)){uv=vec2(fract(atan(p.x,p.z)/6.2831853),clamp((p.y-1.55)/.12,0.,1.));ok=1.;cell=0.;}
      else if(abs(bn-4.)<.5&&uSkipR<.5){uv=cyl(p,vec3(-0.1728,1.4549,-0.0689),vec3(-0.2434,1.2163,-0.0463),ok);cell=2.;}
      else if(abs(bn-5.)<.5&&uSkipR<.5){uv=cyl(p,vec3(-0.2434,1.2163,-0.0463),vec3(-0.2996,0.9489,0.0267),ok);cell=3.;}
      else if(abs(bn-7.)<.5){uv=cyl(p,vec3(0.1774,1.4566,-0.072),vec3(0.2486,1.2172,-0.0552),ok);cell=4.;}
      else if(abs(bn-8.)<.5){uv=cyl(p,vec3(0.2486,1.2172,-0.0552),vec3(0.3021,0.9508,0.0237),ok);cell=5.;}
      else if(abs(bn-10.)<.5){uv=cyl(p,vec3(-0.0973,0.9509,-0.0118),vec3(-0.1273,0.5274,-0.0297),ok);cell=6.;}
      else if(abs(bn-11.)<.5){uv=cyl(p,vec3(-0.1273,0.5274,-0.0297),vec3(-0.1566,0.1283,-0.0699),ok);cell=7.;}
      else if(abs(bn-13.)<.5){uv=cyl(p,vec3(0.0971,0.9509,-0.0094),vec3(0.135,0.5283,-0.0322),ok);cell=8.;}
      else if(abs(bn-14.)<.5){uv=cyl(p,vec3(0.135,0.5283,-0.0322),vec3(0.1757,0.13,-0.071),ok);cell=9.;}
      if(cell<0.||ok<.5)return vec3(1.);
      float col=mod(cell,4.),row=floor(cell/4.);uv=clamp(uv,.004,.996);
      vec3 t=texture2D(uTat,vec2((col+uv.x)/4.,1.-(row+1.-uv.y)/3.)).rgb;return clamp(t/max(uTatSkin,vec3(.002)),0.,1.15);}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
     {vec4 mk1=texture2D(uM1,vUv),mk2=texture2D(uM2,vUv),mk3=texture2D(uM3,vUv);vec3 c=diffuseColor.rgb,o=c;float L=lu(c);
      float ink=mk3.r*(1.-uFileInk);float Ls=mix(L,${SAVG.skin.toFixed(5)},ink);
      vec3 skinC=rc(c*(Ls/max(L,.00001)),uSkin,rSkin,${SAVG.skin.toFixed(5)},1.,.2,2.2),skinFlat=uSkin*.9;
      if(ink>.01&&dot(abs(uSkin-rSkin),vec3(1.))<.0005)skinC=mix(skinC,uSkin*clamp(Ls/${SAVG.skin.toFixed(5)},.2,2.2),ink);
      o=mix(o,skinC,mk1.r);
      vec3 hairC=rc(c,uHair,rHair,${SAVG.hair.toFixed(5)},.45,.5,1.6);o=mix(o,hairC,mk1.g);
      o=mix(o,rc(c,uJer,rJer,${SAVG.jersey.toFixed(5)},.35,.55,1.5),mk1.b);o=mix(o,rc(c,uJer,rJer,${SAVG.shorts.toFixed(5)},.35,.55,1.5),mk1.a);
      o=mix(o,rc(c,uTrim,rTrim,${SAVG.trim.toFixed(5)},.8,.4,1.1),mk2.r);
      o=mix(o,rc(c,uShoeM,rShoeM,${SAVG.shoeM.toFixed(5)},.35,.55,1.5),mk2.g);o=mix(o,rc(c,uShoeA,rShoeA,${SAVG.shoeA.toFixed(5)},.8,.4,1.1),mk2.b);
      vec3 bandC=uBandOn>.5?rc(c,uBand,rBand,${SAVG.headband.toFixed(5)},.35,.55,1.5):(uHairCut>.5?skinC:hairC);o=mix(o,bandC,mk3.g);
      o=mix(o,uSleeveOn>.5?rc(c,uSleeve,rSleeve,${SAVG.sleeve.toFixed(5)},.35,.55,1.5):skinC,mk3.b);
      o=mix(o,rc(c,uBeard,rBeard,${SAVG.beard.toFixed(5)},.45,.5,1.6),mk3.a*beardK(vRest));
      if(uHairCut>.5)o=mix(o,uHair*clamp(.7+L*4.,.6,1.2),mk1.g);
      /* creator tattoos on skin (and on the bare forearm when the sleeve is off) */
      float sk=clamp(mk1.r+mk3.b*(1.-uSleeveOn),0.,1.);o=mix(o,o*tatF(vRest,floor(vBone+.5)),sk);
      /* name / number */
      float jw=mk1.b;if(jw>.05&&abs(vRest.x)<.17){vec2 du=vec2(-1.);
       if(vRest.z>.02&&vRest.y>1.12&&vRest.y<1.29)du=vec2((vRest.x+.17)/.34*.5,(vRest.y-1.12)/.17);
       else if(vRest.z<-.02&&vRest.y>1.12&&vRest.y<1.47)du=vec2(.5+(-vRest.x+.17)/.34*.5,(vRest.y-1.12)/.35);
       if(du.x>=0.){float a=texture2D(uDec,du).a;o=mix(o,uText*.95,a*jw);}}
      diffuseColor.rgb=o;}`)};
  m.customProgramCacheKey=()=>'scanPG1';scanSync()}
 (function loadScan(){const base=(typeof location!=='undefined'?'':'');Promise.all([new Promise((ok,ko)=>{const fin=()=>{const b=atob(window.PG_MESH_B64||''),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);window.PG_MESH_B64=null;u.length?ok(u.buffer):ko()};
     if(window.PG_MESH_B64)return fin();const sc=document.createElement('script');sc.src='model/pg_mesh.js';sc.onload=fin;sc.onerror=ko;document.head.appendChild(sc);const sa=document.createElement('script');sa.src='model/hoop_anims.js';document.head.appendChild(sa)}),
   new Promise((ok,ko)=>new THREE.TextureLoader().load('model/pg_d.jpg',ok,undefined,ko)),new Promise((ok,ko)=>new THREE.TextureLoader().load('model/pg_n.jpg',ok,undefined,ko)),...[1,2,3].map(i=>new Promise((ok,ko)=>new THREE.TextureLoader().load('model/pg_mask'+i+'.png',ok,undefined,ko)))]).then(([buf,tD,tN,k1,k2,k3])=>{
   const h=new Uint32Array(buf,0,4),nv=h[1],nf=h[2];let o=16;const take=(T,n,sz)=>{const a=new T(buf,o,n);o+=n*sz;o+=(4-o%4)%4;return a};
   const P=take(Float32Array,nv*3,4),N=take(Int16Array,nv*3,2),U=take(Float32Array,nv*2,4),I=take(Uint16Array,nf*3,2),SI=take(Uint8Array,nv*4,1),SW=take(Uint8Array,nv*4,1),HW=o+nv<=buf.byteLength?take(Uint8Array,nv,1):new Uint8Array(nv);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));
   g.setAttribute('skinIndex',new THREE.BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(SW,4,true));g.setIndex(new THREE.BufferAttribute(I,1));g.setAttribute('hairW',new THREE.BufferAttribute(HW,1,false));
   tD.encoding=THREE.sRGBEncoding;tD.anisotropy=4;tD.flipY=true;tN.flipY=true;
   const m=new THREE.MeshStandardMaterial({map:tD,normalMap:tN,normalScale:new THREE.Vector2(1,1),roughness:.66,metalness:0,envMapIntensity:.5,skinning:true,side:THREE.DoubleSide});scanCustomize(m,[k1,k2,k3]);
   const mesh=new THREE.SkinnedMesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
   /* bind in the rest pose with the scanned joint layout */
   const keep=rigNow,bs=bodyRig.scale.clone(),br=bodyRig.rotation.clone();resetPose();hips.position.set(...PREST[0]);bodyRig.scale.set(1,1,1);setRig('scan');
   const ss=[rightArm.shoulder,leftArm.shoulder].map(x=>x.scale.clone());rightArm.shoulder.scale.set(1,1,1);leftArm.shoulder.scale.set(1,1,1);
   const bones=SCAN_GROUPS().map(gr=>{const b=new THREE.Bone();gr.add(b);return b});bodyRig.add(mesh);
   let top=bodyRig;while(top.parent)top=top.parent;top.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));
   rightArm.shoulder.scale.copy(ss[0]);leftArm.shoulder.scale.copy(ss[1]);bodyRig.scale.copy(bs);bodyRig.rotation.copy(br);setRig(keep);
   scanMesh=mesh;applyModelKind();if(typeof renderPanel==='function'&&state.activeTab==='body'&&root.isConnected)renderPanel();setTimeout(()=>{try{sync()}catch(e){}},400)}).catch(()=>{})})();
 /* ---- 2-bone IK (arms and legs) so hands really hold the ball and feet stay planted on the floor ---- */
 const _q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_qx=new THREE.Quaternion(),_v=new THREE.Vector3(),_v2=new THREE.Vector3(),_c=new THREE.Vector3(),_u=new THREE.Vector3(),_e=new THREE.Vector3(),_p=new THREE.Vector3(),_X=new THREE.Vector3(1,0,0),_Y=new THREE.Vector3(0,1,0);
 const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,f)=>a+(b-a)*f;
 /* target given in bodyRig space; root = shoulder or hip group, mid = elbow or knee; s=-1 arms (elbow bends with -x), +1 legs */
 function ik(root,mid,end,tx,ty,tz,s,px,py,pz){distSpine();bodyRig.updateWorldMatrix(true,true);_v.set(tx,ty,tz);bodyRig.localToWorld(_v);root.parent.worldToLocal(_v);_v.sub(root.position);
  /* chain offsets in root space (works for straight and slightly angled rest chains) */
  const u0=_u.copy(mid.position).multiply(root.scale),l0=_e.copy(end.position).multiply(mid.scale).multiply(root.scale),L1=u0.length(),L2=l0.length();
  const D=cl(_v.length(),Math.abs(L1-L2)+.02,L1+L2-.002);_v.setLength(D);
  const reach=e=>{_q2.setFromAxisAngle(_X,s*e);_c.copy(l0).applyQuaternion(_q2).add(u0);return _c.length()};
  let lo=0,hi=Math.PI-.05;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(reach(m)>D)lo=m;else hi=m}const e=(lo+hi)/2;reach(e);
  _q.setFromUnitVectors(_c.normalize(),_v2.copy(_v).normalize());
  const ax=_v2;_p.set(px,py,pz);const el=_qx.copy(_q);_c.copy(u0).applyQuaternion(el);_c.addScaledVector(ax,-_c.dot(ax));_p.addScaledVector(ax,-_p.dot(ax));
  if(_c.lengthSq()>1e-8&&_p.lengthSq()>1e-8){_c.normalize();_p.normalize();let ang=Math.acos(cl(_c.dot(_p),-1,1));if(_c.clone().cross(_p).dot(ax)<0)ang=-ang;_q2.setFromAxisAngle(ax,ang);_q.premultiply(_q2)}
  root.quaternion.copy(_q);mid.rotation.set(s*e,0,0)}
 var ANK=.16;const WQ=new THREE.Quaternion(),KQ=new THREE.Quaternion();
 function foot(l,x,y,z,yaw=0,pitch=0,isR){const out=isR?-1:1;ik(l.hipJoint,l.knee,l.ankle,x,y,z,1,out*.22,0,1);
  /* keep the sole flat to the floor (or pitched for toe-off) whatever the leg does */
  bodyRig.updateWorldMatrix(true,true);bodyRig.getWorldQuaternion(WQ);l.knee.getWorldQuaternion(KQ);KQ.premultiply(WQ.invert());
  _q.setFromEuler(new THREE.Euler(pitch,yaw,0));l.ankle.quaternion.copy(KQ.invert()).multiply(_q);if(l.toe)l.toe.rotation.set(-Math.max(0,pitch)*.85,0,0)}
 /* scapulohumeral rhythm: when the hand goes above the shoulder line the clavicle lifts, when it reaches forward or across it rolls forward,
    when it goes back the shoulder blade pulls back. Done before the arm IK so the hand still lands exactly on its target. */
 const _gv=new THREE.Vector3();
 function girdle(a,isR,x,y,z){const c=a.clav;if(!c)return;distSpine();const out=isR?-1:1;bodyRig.updateWorldMatrix(true,true);_gv.set(x,y,z);bodyRig.localToWorld(_gv);c.parent.worldToLocal(_gv);_gv.sub(c.position).sub(a.shoulder.position);
  const L=_gv.length()||1,up=_gv.y/L,fw=_gv.z/L,across=-_gv.x*out/L,elev=Math.acos(cl(-up,-1,1));
  const lift=ss((elev-1.05)/1.5)*.34,pro=cl(fw*.7+across*.6,-.5,1)*.2;c.rotation.set(0,-out*pro,out*lift)}
 function hand(a,x,y,z,isR,px,py,pz){const out=isR?-1:1;girdle(a,isR,x,y,z);ik(a.shoulder,a.elbow,a.wrist,x,y,z,-1,px!==undefined?px:out*.6,py!==undefined?py:-.3,pz!==undefined?pz:-1)}
 function look(x,y,z,k=1){bodyRig.updateWorldMatrix(true,true);_v.set(x,y,z);bodyRig.localToWorld(_v);neck.worldToLocal(_v);_v.sub(head.position);
  head.rotation.y+=cl(Math.atan2(_v.x,_v.z),-.7,.7)*k*.8;head.rotation.x+=cl(-Math.atan2(_v.y,Math.hypot(_v.x,_v.z)),-.5,.6)*k*.8}
 /* athletic crouch: hips drop AND sit back, pelvis tips forward, chest stays over the knees (lean = total trunk angle) */
 function crouch(c,lean,x=0){hips.position.set(x,1.02-c*.2,-c*.1);hips.rotation.x=c*.3;spine.rotation.x=lean-c*.3}
 /* relaxed standing: weight on the right leg (hip hikes on that side, shoulders counter-tilt), ball tucked on the left hip, right arm hanging loose */
 /* ---- hands on the ball: the palm is placed ON the ball surface with a real hand orientation.
    Palm frame measured on the rigged file (finger direction and palm normal of each hand in the rest pose). ---- */
 const HL=[[.06,-.943,.328,.969,-.023,-.245],[-.073,-.952,.296,-.971,0,-.238]].map(([dx,dy,dz,nx,ny,nz])=>{const d=new THREE.Vector3(dx,dy,dz).normalize(),n=new THREE.Vector3(nx,ny,nz);n.addScaledVector(d,-n.dot(d)).normalize();
   const b=new THREE.Vector3().crossVectors(n,d),M=new THREE.Matrix4().makeBasis(n,d,b);return{d,n,MT:M.clone().transpose()}});
 const _hq=new THREE.Quaternion(),_hm=new THREE.Matrix4(),_hn=new THREE.Vector3(),_hd=new THREE.Vector3(),_hb=new THREE.Vector3(),_hp=new THREE.Vector3(),_hw=new THREE.Quaternion(),_hk=new THREE.Quaternion();
 const nmix=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f)];
 /* C = ball centre, n = direction palm -> ball centre, d = where the fingers point (bodyRig space); pole = elbow hint */
 function hold(arm,isR,C,n,d,pole,gap=0){const L=HL[isR?0:1],Rb=.122/bodyRig.scale.y+gap;
  _hn.set(n[0],n[1],n[2]).normalize();_hd.set(d[0],d[1],d[2]);_hd.addScaledVector(_hn,-_hd.dot(_hn));if(_hd.lengthSq()<1e-6)_hd.set(0,0,1).addScaledVector(_hn,-_hn.z);_hd.normalize();_hb.crossVectors(_hn,_hd);
  _hm.makeBasis(_hn,_hd,_hb).multiply(L.MT);_hq.setFromRotationMatrix(_hm);
  _hp.copy(L.d).multiplyScalar(.085).addScaledVector(L.n,.024).applyQuaternion(_hq);
  hand(arm,C[0]-_hn.x*Rb-_hp.x,C[1]-_hn.y*Rb-_hp.y,C[2]-_hn.z*Rb-_hp.z,isR,pole[0],pole[1],pole[2]);
  bodyRig.updateWorldMatrix(true,true);bodyRig.getWorldQuaternion(_hw);arm.elbow.getWorldQuaternion(_hk);_hk.premultiply(_hw.invert());arm.wrist.quaternion.copy(_hk.invert()).multiply(_hq);
  fingers(arm,isR,mix(.42,.12,cl(gap/.1)),mix(.3,.1,cl(gap/.1)),mix(.9,.4,cl(gap/.1)))}
 var lookCam=false;const _lc=new THREE.Vector3();
 function stanceBody(t){const w=Math.sin(t*Math.PI*2),b=Math.sin(t*Math.PI*4);
  hips.position.set(-.028+w*.006,1.008+b*.002,0);hips.rotation.set(.02,-.08+w*.02,-.045+w*.008);spine.rotation.set(.01+b*.006,.1-w*.02,.05-w*.006);neck.rotation.set(-.02,0,-.02);
  foot(rightLeg,-.11,ANK,-.01,-.14,0,true);foot(leftLeg,.15,ANK,.09,.28,0,false);
  hand(rightArm,-.265,.95+b*.004,.07,true,-.5,0,-1);rightArm.wrist.rotation.set(.12,0,-.08);
  hold(leftArm,false,[.31,.99+b*.003,.08],[-.3,-.75,-.45],[-.1,-.35,1],[1,-.3,-.6]);
  if(lookCam&&camera){bodyRig.updateWorldMatrix(true,false);_lc.copy(camera.position);bodyRig.worldToLocal(_lc);look(_lc.x,Math.min(_lc.y,1.9),_lc.z,.55)}else look(0,1.62,3.5,.9);head.rotation.z+=.03}
 var ballSpin=0;
 /* step-back: hard dribble, push off the front foot, hop back ~45 cm, gather into the jumper */
 function stepPose(t,back,R){const hop=ss((t-.17)/.21),air=Math.sin(Math.PI*cl((t-.17)/.21))*.07;
  crouch(.5-air*2+ss((t-.36)/.06)*.12,.36,-.02);hips.position.y+=air;hips.rotation.y=-.18;spine.rotation.y=.08;
  /* feet: planted (body moves over them) -> lifted and carried -> planted at the new spot */
  const fz=-back+(-.44)*hop,lift=Math.sin(Math.PI*hop)*.06;foot(rightLeg,-.21,ANK+lift,fz-.05,-.3,lift*3,true);foot(leftLeg,.2,ANK+lift*.8,fz+.15+(1-hop)*.04,.1,lift*3,false);
  const ph=cl(t/.17),hb=.8;let by=ph<.4?hb-(hb-R)*Math.pow(ph/.4,2):R+(hb-R)*(1-Math.pow(1-(ph-.4)/.6,2));
  const g=ss((t-.2)/.2);let bx=mix(-.3,-.03,g),bz=mix(.3,.33,g);by=mix(by,1.25,g);ballLocal(bx,by,bz);
  hold(rightArm,true,[bx,g>0?by:Math.max(by,hb-.2),bz],nmix([.12,-1,0],[1,-.1,0],g),nmix([.05,-.2,1],[0,-.4,1],g),[-.7,.1,-.8]);
  if(g<.05){hand(leftArm,.14,1.12,.42,false,.9,-.6,-.3);leftArm.wrist.rotation.set(-.15,0,.45)}else hold(leftArm,false,[bx,by,bz],[-1,-.1,0],[0,-.4,1],[.9,-.4,-.2],(1-g)*.25);look(0,1.5,4,1)}
 /* celebration: load, hop with a fist pump, land, double-biceps flex with a roar, settle */
 function celebratePose(t,R){const load=ss(t/.12)*(1-ss((t-.12)/.06)),land=Math.exp(-Math.pow((t-.44)/.05,2)),air=Math.sin(Math.PI*cl((t-.18)/.24))*.26;
  crouch(load*.45+land*.35,(load+land)*.25);hips.position.y+=air;
  const tuck=air>0?ss(air/.15)*.08:0;foot(rightLeg,-.13,ANK+air+tuck,-.02,-.2,air*2,true);foot(leftLeg,.13,ANK+air+tuck,.06,.2,air*2,false);
  const pump=ss((t-.14)/.1)*(1-ss((t-.46)/.08)),flex=ss((t-.5)/.1)*(1-ss((t-.86)/.1)),rest=1-pump-flex;
  const shake=flex*Math.sin(t*90)*.012;
  hand(rightArm,mix(-.27,-.12,pump)*(1-flex)+(-.42)*flex,(mix(.96,2.12,pump)*(1-flex)+1.72*flex)+air+shake,mix(.08,.12,pump)*(1-flex)+.06*flex,true,mix(-.5,-1,flex),mix(0,-1,flex),mix(-1,-.1,flex));
  hand(leftArm,(.27*(1-flex)+.42*flex),(mix(.96,.92,pump)*(1-flex)+1.72*flex)+air*.4-shake,.08*(1-flex)+.06*flex,false,mix(.5,1,flex),mix(0,-1,flex),mix(-1,-.1,flex));
  rightArm.wrist.rotation.set(mix(.1,-.3,pump)-.6*flex,0,0);leftArm.wrist.rotation.set(-.6*flex,0,0);
  fingers(rightArm,true,mix(.25,1.45,Math.max(pump,flex)),mix(.15,.95,Math.max(pump,flex)));fingers(leftArm,false,mix(.25,1.45,flex),mix(.15,.95,flex));
  spine.rotation.x+=-.12*flex;spine.rotation.y+=.15*Math.sin(t*Math.PI*2)*rest;head.rotation.x-=.32*flex+.15*pump;
  ballLocal(.55-.1*t,R,.45-.05*t)}
 /* actions baked from the user's rigged file: per frame hips position + 16 local joint rotations, slerped between frames */
 const CLIPJ=()=>BG.slice(0,52);
 const _qa=new THREE.Quaternion(),_qb=new THREE.Quaternion();
 /* Catmull-Rom between the 4 nearest frames (quaternions kept in one hemisphere, then renormalised): no visible steps between 30 fps keys */
 const cr=(p0,p1,p2,p3,f)=>{const f2=f*f,f3=f2*f;return .5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f2+(-p0+3*p1-3*p2+p3)*f3)};
 function playClip(c,t){spDist=true;rightArm.fset=leftArm.fset=true;const F=c.frames,n=F.length,loop=[(window.HOOP_ANIMS||{}).run,(window.HOOP_ANIMS||{}).run2,(window.HOOP_ANIMS||{}).walk].includes(c),x=cl(t,0,1)*(n-1),i=Math.min(n-2,Math.floor(x)),f=x-i,js=CLIPJ();
  const at=k=>F[loop?((k%(n-1))+(n-1))%(n-1):Math.max(0,Math.min(n-1,k))],a0=at(i-1),a=at(i),b=at(i+1),b1=at(i+2);
  hips.position.set(cr(a0[0],a[0],b[0],b1[0],f),cr(a0[1],a[1],b[1],b1[1],f),cr(a0[2],a[2],b[2],b1[2],f));
  js.forEach((j,k)=>{const o=3+k*4,sg=(r)=>(r[o]*a[o]+r[o+1]*a[o+1]+r[o+2]*a[o+2]+r[o+3]*a[o+3])<0?-1:1,s0=sg(a0),s1=sg(b),s2=sg(b1);
   _qa.set(cr(s0*a0[o],a[o],s1*b[o],s2*b1[o],f),cr(s0*a0[o+1],a[o+1],s1*b[o+1],s2*b1[o+1],f),cr(s0*a0[o+2],a[o+2],s1*b[o+2],s2*b1[o+2],f),cr(s0*a0[o+3],a[o+3],s1*b[o+3],s2*b1[o+3],f)).normalize();j.quaternion.copy(_qa)})}
 function girdleFK(){[[rightArm,true],[leftArm,false]].forEach(([a,isR])=>{if(!a.clav||a.clav.rotation.z||a.clav.rotation.y)return;bodyRig.updateWorldMatrix(true,true);
   a.wrist.getWorldPosition(_gv);bodyRig.worldToLocal(_gv);const keep=a.shoulder.quaternion.clone();girdle(a,isR,_gv.x,_gv.y,_gv.z);a.shoulder.quaternion.copy(keep)})}
 /* the shot from the file: the ball sits between the hands (in front of the palms) until the release, then flies on with backspin */
 const _w1=new THREE.Vector3(),_w2=new THREE.Vector3(),_bf=new THREE.Vector3();let bbRel=null;
 function bballBall(t){const REL=.44;bodyRig.updateWorldMatrix(true,true);rightArm.wrist.getWorldPosition(_w1);leftArm.wrist.getWorldPosition(_w2);bodyRig.worldToLocal(_w1);bodyRig.worldToLocal(_w2);
  const s=bodyRig.scale.y;
  if(t<REL){const d=_w1.distanceTo(_w2);_bf.addVectors(_w1,_w2).multiplyScalar(.5);const up=_w1.y>1.5;_bf.y+=up?.1:.02;_bf.z+=up?.04:.13;
   ballMesh.visible=d<.55;ballLocal(_bf.x,_bf.y*1,_bf.z);bbRel={x:_bf.x,y:_bf.y,z:_bf.z};ballSpin=0}
  else{if(!bbRel)return;const f=(t-REL)/(1-REL);ballMesh.visible=f<.75;ballLocal(bbRel.x,bbRel.y+f*2.6-f*f*1.7,bbRel.z+f*3.6);if(t-REL<.03)ballSpin=-16}}
 function pose(t,anim){resetPose();ballMesh.visible=anim!=='none';ballMesh.scale.set(1,1,1);const R=.122;
  if(anim==='stepback'){const back=ss((t-.17)/.21)*-.44;bodyRig.position.z=back;if(t<.42){stepPose(t,back,R);return}t=.2+(t-.42)/.58*.8;anim='jumpshot'}
  if(anim==='celebrate'){celebratePose(t,R);return}
  if(/^(gesture|run|bball|walk|run2)$/.test(anim)){const c=window.HOOP_ANIMS&&window.HOOP_ANIMS[anim];if(c){playClip(c,t);ballMesh.visible=false;if(anim==='bball')bballBall(t);return}stanceBody(t);ballLocal(.31,.99,.08);return}
  if(anim==='stance'||anim==='none'){lookCam=anim==='stance';stanceBody(t);lookCam=false;ballLocal(.31,.99,.08)}
  else if(anim==='turnaround'){bodyRig.rotation.y=t*Math.PI*2;stanceBody(t*3);ballLocal(.31,.99,.08)}
  else if(anim==='idle'){/* triple-threat-low dribble: 3 bounces per loop, ball pushed down from the fingertips, knees load with each push */
   const ph=(t*3)%1,hb=.8,bx=-.31,bz=.3;let by;if(ph<.4){const p=ph/.4;by=hb-(hb-R)*p*p}else{const q=(ph-.4)/.6;by=R+(hb-R)*(1-(1-q)*(1-q))}
   const push=Math.exp(-Math.pow((ph-.06)/.12,2));crouch(.52+push*.1,.36+push*.03,-.02);hips.rotation.y=-.14;spine.rotation.y=.06+.04*Math.sin(ph*Math.PI*2);spine.rotation.z=.03;
   foot(rightLeg,-.22,ANK,-.04,-.28,0,true);foot(leftLeg,.21,ANK,.16,.12,0,false);
   /* palm rides the top of the ball, waits at the top of the bounce, wrist flexes on the push */
   const hy=Math.max(by,hb-.2),fl=by>hb-.2?1-(by-(hb-.2))/.2:0;hold(rightArm,true,[bx,hy,bz],[.12,-1,-.1+fl*.35],[.05,-.1-fl*.5,1],[-.7,.1,-.8]);
   hand(leftArm,.14,1.13-push*.02,.42,false,.9,-.6,-.3);leftArm.wrist.rotation.set(-.15,0,.45);
   ballLocal(bx,by,bz);look(0,1.45,4,1)}
  else if(anim==='crossover'){/* low crossover: ball bounced across the body, hips and shoulders swing with it, hands meet the ball at the side */
   const ph=(t*2)%1,sd=Math.floor(t*2)%2?-1:1,m=ss(ph),bx=-sd*.3*(1-2*m),by=R+.72*Math.pow(2*ph-1,2),bz=.32;
   crouch(.72-.1*Math.abs(2*ph-1),.5,-sd*.08*(1-2*m));hips.rotation.y=-sd*.2*(1-2*m);hips.rotation.z=sd*.05*(1-2*m);spine.rotation.y=sd*.1*(1-2*m);spine.rotation.z=-bx*.5;
   foot(rightLeg,-.25,ANK,.0,-.3,0,true);foot(leftLeg,.24,ANK,.08,.3,0,false);
   const sendR=sd>0,rx=-.32,lx=.32,ry=.68,rz=.28;
   const tR=sendR?(ph<.35?1-ss(ph/.35)*.0:0):(ph>.62?ss((ph-.62)/.25):0),tL=sendR?(ph>.62?ss((ph-.62)/.25):0):(ph<.35?1:0);
   const out=1-ss((ph-.02)/.07),inn=ss((ph-.9)/.07),contactR=sendR?out:inn,contactL=sendR?inn:out;
   /* each hand meets the ball on its outer-top side; when free it waits low at its side with the same orientation */
   const cR=[mix(rx,bx,contactR),mix(ry-.05,by,contactR),mix(rz,bz,contactR)],cL=[mix(lx,bx,contactL),mix(ry-.05,by,contactL),mix(rz,bz,contactL)];
   hold(rightArm,true,cR,[.7,-.62,.1],[.1,-.25,1],[-.8,0,-.6],(1-contactR)*.02);hold(leftArm,false,cL,[-.7,-.62,.1],[-.1,-.25,1],[.8,0,-.6],(1-contactL)*.02);ballLocal(bx,by,bz);look(bx*.2,1.4,4,1)}
  else if(anim==='jumpshot'){/* square stance, ball in both hands at the chest -> knee bend -> straight-up jump lifting the ball over the head ->
     at the apex the right wrist flicks the ball forward and up -> soft two-foot landing with the right arm held high (gooseneck follow-through) */
   const T1=.14,T2=.32,TO=.42,TA=.58,TL=.76,REL=.575;let hy=1.0,air=0;
   if(t<T1)hy=1.0;else if(t<T2)hy=mix(1.0,.85,ss((t-T1)/(T2-T1)));else if(t<TO)hy=mix(.85,1.03,ss((t-T2)/(TO-T2)));
   else if(t<TL){const p=(t-TO)/(TL-TO);air=Math.sin(p*Math.PI)*.33;hy=1.03+air}else{const p=(t-TL)/(1-TL);hy=p<.3?mix(1.03,.88,ss(p/.3)):mix(.88,1.0,ss((p-.3)/.5))}
   const dip=cl((1.02-hy)/.2,0,1);crouch(dip,mix(.02,.2,dip));hips.position.y=hy;hips.position.z=-dip*.08;hips.rotation.y=-.06;spine.rotation.y=.05;
   if(air>0)spine.rotation.x-=.05*ss(air/.2);
   /* feet: flat, toes push off at take-off and touch first on landing; legs tuck a little in the air; no drift, straight up */
   const toe=t>TO-.04&&t<TL+.02?ss((t-(TO-.04))/.05)*(1-ss((t-(TL-.05))/.06)):0,tuck=air>0?ss(air/.2)*.05:0;
   foot(rightLeg,-.13,ANK+air+toe*.05+tuck,-.03-tuck*.3,-.1,toe*.8,true);foot(leftLeg,.13,ANK+air+toe*.05+tuck,.04-tuck*.3,.1,toe*.8,false);
   const dy=hy-1;
   if(t<REL){/* ball path: chest -> lowered with the dip -> over the head (shooting pocket on the right side) -> pushed forward/up by the flick */
     const lift=ss((t-(T2-.02))/(TA-T2-.02)),flick=ss((t-(REL-.045))/.045);
     let bx=mix(-.02,-.09,lift),by=mix(t<T2?mix(1.3,1.2,ss((t-T1)/(T2-T1))):1.2,2.02,lift)+dy+flick*.08,bz=mix(.33,.17,lift)+flick*.1;
     ballLocal(bx,by,bz);
     /* both palms on the sides at the chest; as it rises the right palm rolls under/behind the ball, fingers up; at release the wrist snaps forward */
     const nR=flick>0?nmix([.05,.72,.69],[0,.25,.97],flick):nmix([1,-.15,.05],[.05,.72,.69],lift),dR=flick>0?nmix([0,.69,-.72],[0,.97,-.25],flick):nmix([0,-.35,1],[0,.69,-.72],lift);
     hold(rightArm,true,[bx,by,bz],nR,dR,nmix([-.9,-.4,-.3],[-.3,-.6,.75],lift));
     hold(leftArm,false,[bx,by,bz],nmix([-1,-.15,.05],[-1,-.05,.05],lift),nmix([0,-.35,1],[0,1,.15],lift),[.9,-.4,-.2],flick*.03)}
   else{/* follow-through: right arm extended high, wrist folded down (gooseneck), fingers relaxed; guide hand peels off and stays up by the head */
     const k=ss((t-REL)/.05),f=(t-REL)/(1-REL),relax=ss((t-.93)/.07);
     hand(rightArm,mix(-.1,-.13,k),mix(2.0,2.13,k)+dy*(1-relax*.5),mix(.24,.42,k),true,-.35,-.55,.7);rightArm.wrist.rotation.set(mix(-.2,1.15,k),0,0);
     fingers(rightArm,true,mix(.2,.55,k),.25,.3);
     hand(leftArm,mix(.04,.26,k),mix(1.98,1.72,k)+dy*(1-relax*.5),mix(.18,.22,k),false,.9,-.4,-.2);leftArm.wrist.rotation.set(0,0,-.5*k);fingers(leftArm,false,.35,.2,.5);
     ballLocal(-.1,2.1+dy*0+f*2.4-f*f*1.5,.27+f*3.4);if(t-REL<.02)ballSpin=-16}
   look(0,2.9,4.5,.75)}
  else if(anim==='dunk'){/* two-step gather, left-knee drive, ball cocked behind the head, tomahawk slam, landing */
   let hy,air=0;const zf=mix(-.3,.35,ss(t/.75));
   if(t<.22)hy=mix(1.0,.84,ss(t/.22));else if(t<.32)hy=mix(.84,1.05,ss((t-.22)/.1));else if(t<.8){const p=(t-.32)/.48;air=Math.sin(p*Math.PI)*.38;hy=1.05+air}else{const p=(t-.8)/.2;hy=p<.45?mix(1.05,.86,ss(p/.45)):mix(.86,1.0,ss((p-.45)/.55))}
   const dp=cl((1.02-hy)/.2,0,1);hips.position.set(0,hy,zf-dp*.1);hips.rotation.set(dp*.3,.08,0);const lean=t<.22?.2*ss(t/.22):t<.62?mix(.2,-.18,ss((t-.32)/.25)):mix(-.18,.32,ss((t-.62)/.1))*(1-ss((t-.85)/.15));spine.rotation.set(lean-dp*.3+dp*.25,0,0);
   if(air<=0.001){foot(rightLeg,-.12,ANK,zf-.02,-.1,0,true);foot(leftLeg,.12,ANK,zf+.08,.1,0,false)}
   else{const k=ss(air/.25);rightLeg.hipJoint.rotation.set(mix(0,.3,k),0,-.06);rightLeg.knee.rotation.set(mix(.1,.75,k),0,0);rightLeg.ankle.rotation.set(.5*k,0,0);
     leftLeg.hipJoint.rotation.set(mix(0,-1.15,k),0,.06);leftLeg.knee.rotation.set(mix(.1,1.45,k),0,0);leftLeg.ankle.rotation.set(.35*k,0,0)}
   /* ball: two hands at the hip, up behind the head, slam forward-down */
   const up=ss((t-.25)/.22),cock=ss((t-.42)/.18),slam=ss((t-.62)/.09);
   let bx=mix(-.05,-.14,up),by=mix(1.0,1.85,up)+cock*.12-slam*.38+(hy-1),bz=mix(.3,.05,up)-cock*.3+slam*.75+zf;
   ballLocal(bx,by,bz);
   if(t<.84){const nR=up<.5?nmix([1,-.1,0],[.2,-.2,.95],up*2):nmix([.2,-.2,.95],[0,-.75,.65],slam),dR=up<.5?nmix([0,-.4,1],[0,1,0],up*2):nmix([0,1,0],[0,.6,.8],slam);
     hold(rightArm,true,[bx,by,bz],nR,dR,[-.5,-.5,cock>.5?-.4:.6])}
   else{const f=ss((t-.84)/.16);hand(rightArm,-.3,mix(1.85,.95,f)+(hy-1),zf+mix(.4,.12,f),true);rightArm.wrist.rotation.set(.2,0,0);ballLocal(mix(bx,-.05,f),mix(by,R,f*f),mix(bz,zf+.55,f))}
   if(t<.3)hold(leftArm,false,[bx,by,bz],[-1,-.1,0],[0,-.4,1],[.8,-.3,-.4]);else{const f=ss((t-.3)/.15);leftArm.shoulder.rotation.set(mix(-.6,.35,f),0,mix(.3,.75,f));leftArm.elbow.rotation.set(-.55,0,0)}
   look(0,2.7,3.2,.6)}}
 const CAMS={full:[V(0,1.05,4.35),V(0,.78,0)],threeQuarter:[V(2.55,1.15,3.45),V(0,.8,0)],side:[V(4.1,1.05,0),V(0,.8,0)],low:[V(.95,.4,3.5),V(0,1,0)],face:[V(0,1.76,.92),V(0,1.73,0)],tattoos:[V(0,1.3,2.05),V(0,1.2,0)],_hR:[V(-.45,1.3,1.0),V(-.5,1.22,0)],_face:[V(0,1.72,.8),V(0,1.68,0)],_faceS:[V(.65,1.74,.5),V(0,1.68,0)],_back:[V(.2,1.5,-2.4),V(0,1.1,0)],_torso:[V(0,1.35,1.3),V(0,1.3,0)],_mid:[V(.9,1.25,2.3),V(0,1.05,0)],_hR2:[V(-.55,.95,.6),V(-.28,.87,.05)],_hL2:[V(.65,1.15,.7),V(.3,1.0,.08)],_low:[V(.5,.75,2.0),V(-.1,.6,0)],_hL:[V(.45,1.0,1.0),V(.32,.95,0)]};
 const camT=V(0,1,0),camL=V(0,1,0);
 /* free zoom: buttons, pinch with two fingers, mouse wheel (1 = preset framing) */
 var zoomF=1;const setZoom=z=>{zoomF=Math.min(3,Math.max(.55,z));const h=$('c3hint');if(h){h.textContent='🔍 '+Math.round(zoomF*100)+'%';clearTimeout(h._t);h._t=setTimeout(()=>h.textContent=IT()?'Trascina o tocca i punti sul corpo':'Drag or tap the body points',1400)}};
 {const zi=$('c3zin'),zo=$('c3zout');let rep=null;const hold=(el,k)=>{if(!el)return;const go=e=>{e.preventDefault();e.stopPropagation();setZoom(zoomF*k);clearInterval(rep);rep=setInterval(()=>setZoom(zoomF*Math.pow(k,.35)),90)};
   el.addEventListener('pointerdown',go);['pointerup','pointerleave','pointercancel'].forEach(t=>el.addEventListener(t,()=>clearInterval(rep)))};hold(zi,1.15);hold(zo,1/1.15);
  const st=$('c3stage');let pd=0,pz=1;if(st){st.addEventListener('touchstart',e=>{if(e.touches.length===2){pd=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);pz=zoomF}},{passive:true});
   st.addEventListener('touchmove',e=>{if(e.touches.length===2&&pd){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);setZoom(pz*d/pd);e.preventDefault()}},{passive:false});
   st.addEventListener('touchend',e=>{if(e.touches.length<2)pd=0},{passive:true});st.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoomF*Math.exp(-e.deltaY*.0015))},{passive:false})}}
 /* ---- crossfade between animations (and at the loop of one-shot moves): every joint slerps from where it was ---- */
 let lastAnim=null,xfT=1,camFollow=0,ballPrev=null;const _bv=new THREE.Vector3(),_ba=new THREE.Vector3(),XF=[];
 const xfJoints=()=>[bodyRig,...BG,rightArm.shoulder,rightArm.elbow,rightArm.wrist,leftArm.shoulder,leftArm.elbow,leftArm.wrist,rightLeg.hipJoint,rightLeg.knee,rightLeg.ankle,leftLeg.hipJoint,leftLeg.knee,leftLeg.ankle];
 function xfStart(){const js=xfJoints();XF.length=0;js.forEach(j=>XF.push([j,j.quaternion.clone(),j.position.clone()]));XF.push([ballMesh,ballMesh.quaternion.clone(),ballMesh.position.clone()]);xfT=0}
 function xfApply(dt){if(xfT>=1)return;xfT=Math.min(1,xfT+dt/.38);const k=ss(xfT);XF.forEach(([j,q,p])=>{if(j===ballMesh){j.position.lerpVectors(p,j.position,k);return}j.quaternion.slerpQuaternions?j.quaternion.copy(q.clone().slerp(j.quaternion,k)):THREE.Quaternion.slerp(q,j.quaternion,j.quaternion,k);
   if(j===hips||j===bodyRig)j.position.lerpVectors(p,j.position,k)})}
 /* ---- motion smoothing: every joint follows its animated target through a critically damped filter.
    Core and legs are stiff (feet stay planted), head and arms a little softer so motion overlaps naturally instead of snapping ---- */
 const SPK=[[()=>hips,40],[()=>spine,26],[()=>neck,18],[()=>head,13],[()=>rightArm.shoulder,30],[()=>rightArm.elbow,34],[()=>rightArm.wrist,26],[()=>leftArm.shoulder,30],[()=>leftArm.elbow,34],[()=>leftArm.wrist,26],
   [()=>rightLeg.hipJoint,40],[()=>rightLeg.knee,40],[()=>rightLeg.ankle,40],[()=>leftLeg.hipJoint,40],[()=>leftLeg.knee,40],[()=>leftLeg.ankle,40]];
 const SPS=new Map();let spOn=false;
 function springApply(dt,on){if(!on){spOn=false;return}const armsFree=!ballMesh.visible;SPK.forEach(([g,k],ix)=>{const j=g();if(!armsFree&&ix>=4&&ix<=9){SPS.delete(j);return}let st=SPS.get(j);if(!st||!spOn){SPS.set(j,{q:j.quaternion.clone(),p:j.position.clone()});return}
   const a=1-Math.exp(-k*Math.min(dt,.05));st.q.slerp(j.quaternion,a);j.quaternion.copy(st.q);if(j===hips){st.p.lerp(j.position,a);j.position.copy(st.p)}});spOn=true}
 /* ---- adaptive resolution: if the phone can't hold ~45 fps the canvas renders a little smaller so motion stays fluid ---- */
 var ftEma=16,qScale=1,qT=0;function adaptQuality(dt){if(state.crtEnabled||dt<=0||dt>.25)return;ftEma+=(dt*1000-ftEma)*.05;qT+=dt;
   if(qT>1.2){qT=0;const nq=ftEma>23?Math.max(.6,qScale-.1):ftEma<14&&qScale<1?Math.min(1,qScale+.05):qScale;if(nq!==qScale){qScale=nq;renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)*qScale);const w=container.clientWidth,h=container.clientHeight;if(w&&h)renderer.setSize(w,h,false)}}}
 function animate(){if(!root.isConnected){raf=0;return}raf=requestAnimationFrame(animate);const dt=Math.min(.1,clock.getDelta());eyes.forEach(e=>e.scale.y=e.userData.sy||e.scale.y);
  if(!ANIMS.includes(state.currentAnim))state.currentAnim='stance';
  if(playing){const dur=ADUR[state.currentAnim]||2.4,na=(at+dt*speed/dur)%1;if(na<at&&/jumpshot|dunk|stepback|celebrate/.test(state.currentAnim))xfStart();at=na;const tl=$('c3tl');if(tl)tl.value=at.toFixed(3)}
  playerRoot.rotation.y+=(targetRotY-playerRoot.rotation.y)*.12;const hs=state.heightCm/196,[cp,lk]=CAMS[state.cameraMode]||CAMS.full;
  camT.set(cp.x*hs,cp.y*hs,cp.z*hs);if(zoomF!==1){const L=V(lk.x,lk.y*hs,lk.z);camT.sub(L).multiplyScalar(1/zoomF).add(L)}camL.lerp(V(lk.x,lk.y*hs,lk.z),.12);camera.position.lerp(camT,.1);camera.lookAt(camL);
  if(state.currentAnim!==lastAnim){if(lastAnim)xfStart();lastAnim=state.currentAnim}
  applyModelKind();pose(at,state.currentAnim);distSpine();twistUpdate();if(!rightArm.fset)fingers(rightArm,true,.24,.14,.2);if(!leftArm.fset)fingers(leftArm,false,.24,.14,.2);if(!/gesture|run|bball|walk/.test(state.currentAnim))girdleFK();xfApply(dt);springApply(dt,playing);adaptQuality(dt);hairUpdate(dt);
  /* camera rides up with jumps so the head stays in frame */
  {const lift=Math.max(0,hips.position.y-1.03)*.75*hs;camFollow+=(lift-camFollow)*.15;camera.position.y+=camFollow*.12;camL.y+=camFollow*.08}
  /* ball spin from its motion (rolling-style), plus shot backspin */
  {const bp=ballMesh.position;if(ballPrev){_bv.subVectors(bp,ballPrev);const sp=_bv.length();if(sp>1e-4&&dt>0){_ba.set(_bv.z,0,-_bv.x).normalize();if(_ba.lengthSq()>.5)ballMesh.rotateOnWorldAxis(_ba,sp/.122*.6)}}
   if(ballSpin){ballMesh.rotateOnWorldAxis(_X,ballSpin*dt);ballSpin*=Math.pow(.6,dt)}ballPrev=(ballPrev||new THREE.Vector3()).copy(bp)}
  /* life: breathing chest, blink, ball squash on the floor, dribbling arm tracks the ball */
  syncZR();scanLayers();arenaTick(dt);
  clk+=dt;spine.scale.set(1,1+Math.sin(clk*1.9)*.006,1+Math.sin(clk*1.9)*.012);head.rotation.y+=Math.sin(clk*.7)*.04;head.rotation.x+=Math.sin(clk*.9)*.015;
  blinkT-=dt;const bl=blinkT<0?Math.max(.08,Math.abs(blinkT+.07)/.07):1;if(blinkT<-.14)blinkT=2+Math.random()*3;eyes.forEach(e=>e.scale.y*=bl);
  if(ballMesh.visible&&ballMesh.position.y<.15){const q=(.15-ballMesh.position.y)/.15;ballMesh.scale.set(1+.18*q,1-.22*q,1+.18*q);ballMesh.position.y=Math.max(ballMesh.position.y,.122*(1-.22*q))}
  updateHotspots();renderer.render(scene,camera)}
 function resize(){const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();
  if(state.crtEnabled){renderer.setPixelRatio(1);renderer.setSize(200,Math.max(120,Math.round(200*h/w)),false)}else{renderer.setPixelRatio(Math.min(window.devicePixelRatio,2)*(typeof qScale==='number'?qScale:1));renderer.setSize(w,h,false)}
  renderer.domElement.style.width='100%';renderer.domElement.style.height='100%'}
 window.addEventListener('resize',resize);

 /* ---- snapshots: head-and-shoulders portrait and full body, rendered off-screen size, transparent background ---- */
 function snap(kind,w,h){syncZR();applyModelKind();scanLayers();const keep={p:camera.position.clone(),a:camera.aspect,r:playerRoot.rotation.y,pr:renderer.getPixelRatio(),sz:renderer.getSize(new THREE.Vector2())};
  const hs=state.heightCm/196;playerRoot.rotation.y=kind==='face'?.2:.32;pose(0,kind==='face'?'none':'stance');distSpine();if(!rightArm.fset)fingers(rightArm,true,.24,.14,.2);if(!leftArm.fset)fingers(leftArm,false,.24,.14,.2);if(kind==='face')ballMesh.visible=false;floorDisc.visible=false;arena.visible=false;const fogK=scene.fog;scene.fog=null;spine.scale.set(1,1,1);
  renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  bodyRig.updateWorldMatrix(true,true);head.updateWorldMatrix(true,false);const hp=new THREE.Vector3();head.getWorldPosition(hp);
  if(kind==='face'){camera.position.set(hp.x+.06,hp.y+.02,hp.z+.95);camera.lookAt(hp.x,hp.y-.04,hp.z)}else{camera.position.set(.15,1.05*hs,3.6*hs);camera.lookAt(0,1.0*hs,0)}
  renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/png');
  camera.position.copy(keep.p);camera.aspect=keep.a;camera.updateProjectionMatrix();playerRoot.rotation.y=keep.r;renderer.setPixelRatio(keep.pr);renderer.setSize(keep.sz.x,keep.sz.y,false);
  renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';ballMesh.visible=true;arena.visible=true;scene.fog=fogK;return url}

 /* ---- bridge: everything the career, the player card, the contracts and the minigames need ---- */
 function applyPreset(pr){if(!pr)return null;const ap=Object.assign({},pr.appearance);
  /* the snippet names the dribble 'dribble': here that move is 'idle' (Palleggio) */
  if(ap.currentAnim)ap.currentAnim={dribble:'idle',spin:'stance'}[ap.currentAnim]||ap.currentAnim;
  Object.assign(state,ap);if(state.jerseyPattern==='v0')state.jerseyPattern='solid';/* show the preset's name and number */
  state.archetype=pr.skills.primaryArchetype;state.skills=pr.skills;state.presetId=pr.presetId;
  applyCharacterState();renderPanel();root.querySelectorAll('.c3chip').forEach(c=>c.classList.toggle('on',c.dataset.anim===state.currentAnim));at=0;
  return root.isConnected?sync():null}
 function sync(){clearTimeout(saveT);C.look3d=JSON.parse(JSON.stringify(state));to2D();
  let portraitDataUrl='',bodyDataUrl='';try{portraitDataUrl=snap('face',240,240);bodyDataUrl=snap('body',220,330)}catch(e){}
  const j=jT(),s=sT(),arch=ARCHETYPES.find(a=>a.id===state.archetype)||ARCHETYPES[0],attrs=c3attrs();
  const p={version:'1.0',updatedAt:new Date().toISOString(),careerId:C.id,
   identity:{name:C.name,jerseyName:(state.jerseyName||'').toUpperCase(),number:String(state.jerseyNumber||'0'),role:arch.name,archetype:arch.name,position:C.pos,heightCm:C.height,wingspanCm:state.wingspanCm,build:state.build,overall:C.cur?oC():null},
   attributes:attrs||{skill:{label:'Abilità',groupColor:'#1abc9c',grade:null},physical:{label:'Fisico',groupColor:'#e84363',grade:null},mental:{label:'Mentale',groupColor:'#9b59b6',grade:null}},
   appearance:{skinTone:state.skinTone,hairStyle:state.hairStyle,hairColor:state.hairColor,beardStyle:state.beardStyle,expression:state.expression,headgear:state.headgear,
    headbandColor:state.headgear==='none'?null:state.headgear==='headband_gold'?'#e5a93b':state.headgear==='headband_white'?'#ffffff':'#141615',jerseyTheme:j,shoeTheme:s,tattoos:state.tattoos},
   assets:{portraitDataUrl,bodyDataUrl,arcadeSpriteDataUrl:spriteURL()},rawState:JSON.parse(JSON.stringify(state))};
  const pr=C3_PRESETS.find(x=>x.presetId===state.presetId);if(pr)p.preset={id:pr.presetId,label:pr.label,skills:pr.skills};
  c3write(p);save();return p}

 /* ---- load the career's look (or start one from the current 2D look) ---- */
 function load(){const raw=C&&C.look3d;state=JSON.parse(JSON.stringify(defaultState));
  if(raw)Object.assign(state,JSON.parse(JSON.stringify(raw)));
  else{/* the reference V0 player, as in the file */state.jerseyName=(surname&&surname()||'').slice(0,10);if(C&&C.height)state.heightCm=C.height}
  state.currentAnim={dribble:'idle',spin:'stance'}[state.currentAnim]||state.currentAnim||'stance';state.activeTab=state.activeTab||'body';applyCharacterState();renderPanel();setCrt(!!state.crtEnabled);
  root.querySelectorAll('.c3chip').forEach(c=>c.classList.toggle('on',c.dataset.anim===state.currentAnim))}
 let loadedFor=null;
 C3={root,applyPreset,_cam(m){state.cameraMode=m},_scan:()=>scanMesh,_st:()=>state,_apply:()=>applyCharacterState(),_su:()=>SU,mount(slot){if(loadedFor!==(C&&C.id)){loadedFor=C&&C.id;load()}slot.appendChild(root);$('c3hint').textContent=IT()?'Trascina o tocca i punti sul corpo':'Drag, or tap the dots on the body';
   renderTabs();resize();if(!raf){clock.getDelta();animate()}},
  sync,reload(){loadedFor=null},get state(){return state}};
 return C3}

/* ---------- the look screen: 3D editor in place of the flat one (falls back to it if WebGL is missing) ---------- */
const scLook2D=scLook;
scLook=function(){if(!c3make())return scLook2D();const cr=C.phase==='look';
 return`${hdr(t('lookT'))}<div id="c3slot"></div>${actions(`<button class="btn pri full" id="lookDone" onclick="c3done()">${cr?t('toWheels'):t('save')}</button>`)}`};
function c3done(){try{if(C3)C3.sync()}catch(e){}lookDone()}
const _c3render=render;
render=function(){_c3render.apply(this,arguments);const s=document.getElementById('c3slot');if(s&&C3)C3.mount(s)};

/* ---------- portraits: the saved 3D shot replaces the flat face for your own player ---------- */
const _c3portrait=portrait;
portrait=function(L,cols,cls='',o={}){const b=c3mine();if(b&&b.assets&&b.assets.portraitDataUrl&&C&&(L===C.look||(!L&&C.look))&&!o.vb)return`<img class="av av3d ${cls}" alt="" src="${b.assets.portraitDataUrl}">`;return _c3portrait(L,cols,cls,o)};
if(typeof fullBody==='function'){const _fb=fullBody;fullBody=function(){const b=c3mine();return b&&b.assets&&b.assets.bodyDataUrl?`<img class="pfig pfig3d" alt="" src="${b.assets.bodyDataUrl}">`:_fb()}}
/* contracts: your 3D portrait and current data above the offers */
const _c3fa=scFA;
scFA=function(){const h=_c3fa(),b=c3mine(),a=c3attrs();if(!b)return h;
 const strip=`<section class="c3fa">${portrait(C.look,jc(),'c3fap')}<div><b>${esc(C.name)}</b><small>${t('posSh')[C.pos]} · #${esc(b.identity.number)} · ${C.height} ${t('cm')} · ${esc(b.identity.role)}</small>${a?`<div class="c3pills sm">${['skill','physical','mental'].map((k,i)=>`<span class="c3pill ${['c3sk','c3ph2','c3me'][i]}"><span>${esc(a[k].label)}</span><span class="c3gb g${a[k].grade==='S'?'S':a[k].grade[0]}">${a[k].grade}</span></span>`).join('')}</div>`:''}</div><div class="c3fao"><b>${oC()}</b><small>OVR</small></div></section>`;
 return h.replace('<div class="stack">',strip+'<div class="stack">')};

/* ---------- minigames: your sprite on the intro / result cards and your kit colors on court ---------- */
function c3mg(){const b=c3mine();if(!b||$mg.hidden)return;const j=b.appearance&&b.appearance.jerseyTheme;if(j)MG.mc=[j.primary,j.trim];MG.me=myLook();
 const sp=b.assets&&b.assets.arcadeSpriteDataUrl;if(!sp)return;const img=`<img class="mgspr" alt="" src="${sp}">`,av=$mg.querySelector('.mgav');
 if(av)av.innerHTML=img;else{const p=$mg.querySelector('.mgp');if(p&&!p.querySelector('.mgspr'))p.insertAdjacentHTML('afterbegin',`<div class="mgav mgav3">${img}</div>`)}}
const _c3open=mgOpen;mgOpen=function(){_c3open.apply(this,arguments);c3mg()};
const _c3end=mgEnd;mgEnd=function(){_c3end.apply(this,arguments);c3mg()};

/* keep grades / OVR in the saved player up to date as the career moves on */
const _c3phase=phase;phase=function(){_c3phase.apply(this,arguments);try{c3refresh()}catch(e){}};
const _c3up=up;up=function(){_c3up.apply(this,arguments);try{c3refresh()}catch(e){}};
