/* Hoop Builder — 3D preview of the position's model in the appearance step.
   PG and SG choose between two detailed models (user-supplied Meshy models, packed by model/roles/*.js:
   quantized positions, octahedral normals, gzip'd index deltas, JPEG textures). Shown at the position's height,
   turning slowly; drag to rotate, pinch or use the buttons to zoom. Other positions get their models later. */
const R3M={PG:['guard_a','guard_b'],SG:['guard_a','guard_b'],SF:['forward_a'],PF:['power_a'],C:['center_a']};
const R3L=(it,en)=>P.lang==='it'?it:en;
const R3={three:null,cache:{},view:null,loading:{}};
function r3Models(){return R3M[myRole()]||null}
function r3Pick(){const ms=r3Models();if(!ms)return null;return ms.includes(C.m3d)?C.m3d:ms[0]}
function r3Card(){const ms=r3Models();if(!ms)return'';const cur=r3Pick();
 return`<section class="card r3c"><div class="row2"><h3>${R3L('Il tuo giocatore in 3D','Your player in 3D')}</h3><span class="pill">${roleTag(myRole())} · ${(ROLES[myRole()].h/100).toFixed(2).replace('.',P.lang==='it'?',':'.')} m</span></div>
 <div class="r3v" id="r3v">${r3Auto()?`<div class="r3load" id="r3load">${R3L('Carico il modello 3D…','Loading the 3D model…')}</div>`:`<div class="r3ask" id="r3ask"><button class="btn pri" onclick="r3Go()">🧍 ${R3L('Mostra in 3D','Show in 3D')}</button><small>${R3L('Circa 15 MB la prima volta, poi resta sul telefono','About 15 MB the first time, then it stays on the phone')}</small></div>`}<div class="r3crt${r3Crt()?' on':''}" id="r3crt"></div><div class="r3tools"><button class="${r3Crt()?'on':''}" id="r3crtB" onclick="r3CrtT()" title="TV">📺</button></div><div class="r3z"><button onclick="r3Zoom(1)">＋</button><button onclick="r3Zoom(-1)">－</button></div></div>
 ${ms.length>1?`<div class="segc r3pick">${ms.map((k,i)=>`<button class="${k===cur?'on':''}" onclick="C.m3d='${k}';save();render()">${R3L('Modello','Model')} ${i+1}</button>`).join('')}</div>`:''}
 <p class="mute small">${R3L('Trascina per ruotarlo. Il modello è più pesante da scaricare la prima volta, poi resta salvato.','Drag to turn it. The model takes longer to download the first time, then it stays saved.')}</p></section>`}
function r3Script(k){return new Promise((res,rej)=>{if(window.ROLE3D&&window.ROLE3D[k])return res();const id='r3s_'+k;let s=document.getElementById(id);
 if(!s){s=document.createElement('script');s.id=id;s.src='model/roles/'+k+'.js';s.async=true;document.head.appendChild(s)}s.addEventListener('load',()=>res());s.addEventListener('error',()=>rej(new Error('load '+k)))})}
async function r3Geom(k){if(R3.cache[k])return R3.cache[k];const THREE=R3.three;await r3Script(k);
 const b64=window.ROLE3D[k];const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));window.ROLE3D[k]=null;
 const dv=new DataView(bin.buffer),hl=dv.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(bin.subarray(4,4+hl)));let o=4+hl;
 const gzB=bin.subarray(o,o+H.gz);o+=H.gz;const tx=H.tex.map(n=>{const s=bin.subarray(o,o+n);o+=n;return s});
 const raw=new Uint8Array(await new Response(new Blob([gzB]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const nv=H.nv,ni=H.ni;let p=0;const q=new Uint16Array(raw.buffer.slice(p,p+nv*6));p+=nv*6;const oc=new Int8Array(raw.buffer.slice(p,p+nv*2));p+=nv*2;const uq=new Uint16Array(raw.buffer.slice(p,p+nv*4));p+=nv*4;const zz=new Uint32Array(raw.buffer.slice(p,p+ni*4));
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),idx=new Uint32Array(ni);
 for(let i=0;i<nv;i++){for(let c=0;c<3;c++)pos[i*3+c]=H.lo[c]+q[i*3+c]/65535*(H.hi[c]-H.lo[c]);
  let x=oc[i*2]/127,y=oc[i*2+1]/127,z=1-Math.abs(x)-Math.abs(y);if(z<0){const ox=x;x=(1-Math.abs(y))*Math.sign(ox||1);y=(1-Math.abs(ox))*Math.sign(y||1)}const l=Math.hypot(x,y,z)||1;nor[i*3]=x/l;nor[i*3+1]=y/l;nor[i*3+2]=z/l;
  uv[i*2]=H.ulo[0]+uq[i*2]/65535*(H.uhi[0]-H.ulo[0]);uv[i*2+1]=H.ulo[1]+uq[i*2+1]/65535*(H.uhi[1]-H.ulo[1])}
 let acc=0;for(let i=0;i<ni;i++){const v=zz[i];acc+=(v>>>1)^-(v&1);idx[i]=acc}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(idx,1));
 const tex=async(u8,srgb)=>{const bm=await createImageBitmap(new Blob([u8],{type:'image/jpeg'}),{imageOrientation:'none'});const t=new THREE.Texture(bm);t.flipY=false;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return t};
 const [map,nm,mr]=await Promise.all([tex(tx[0],true),tex(tx[1],false),tex(tx[2],false)]);
 const mat=new THREE.MeshStandardMaterial({map,normalMap:nm,roughnessMap:mr,metalnessMap:mr,metalness:H.mf,roughness:H.rf,side:H.ds?THREE.DoubleSide:THREE.FrontSide});mat.normalScale.set(1,-1);
 return R3.cache[k]={g,mat,h:H.h}}
function r3Stop(){const v=R3.view;if(!v)return;cancelAnimationFrame(v.raf);v.ro&&v.ro.disconnect();v.r.dispose();v.r.domElement.remove();R3.view=null}
function r3Zoom(d){const v=R3.view;if(v)v.zoom=Math.max(.55,Math.min(2.6,v.zoom*(d>0?1.18:1/1.18)))}
function r3Crt(){try{return localStorage.getItem('hb_r3crt')==='1'}catch(e){return false}}
function r3CrtT(){const on=!r3Crt();try{localStorage.setItem('hb_r3crt',on?'1':'0')}catch(e){}const o=document.getElementById('r3crt'),b=document.getElementById('r3crtB');o&&o.classList.toggle('on',on);b&&b.classList.toggle('on',on)}
function r3Auto(){try{return localStorage.getItem('hb_r3auto')==='1'}catch(e){return false}}
function r3Go(){try{localStorage.setItem('hb_r3auto','1')}catch(e){}const a=document.getElementById('r3ask');if(a)a.outerHTML=`<div class="r3load" id="r3load">${R3L('Carico il modello 3D…','Loading the 3D model…')}</div>`;R3.force=1;r3Mount()}
async function r3Mount(){const box=document.getElementById('r3v');if(!box){r3Stop();return}if(!r3Auto()&&!R3.force)return;const k=r3Pick();if(R3.view&&R3.view.box===box&&R3.view.k===k)return;r3Stop();
 const ld=document.getElementById('r3load');
 try{if(!R3.three)R3.three=await import('./arena3pt/three.module.min.js');const THREE=R3.three;
  const M=await r3Geom(k);if(!document.body.contains(box))return;ld&&ld.remove();
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;box.prepend(r.domElement);
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff6e8,0x2a3a30,1.35));const kl=new THREE.DirectionalLight(0xffffff,2.4);kl.position.set(1.6,3,2.6);sc.add(kl);const rl=new THREE.DirectionalLight(0xbfd8ff,1.1);rl.position.set(-2.2,2,-2);sc.add(rl);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(.75,48),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28}));fl.rotation.x=-Math.PI/2;sc.add(fl);
  const H=ROLES[myRole()].h/100,s=H/M.h,mesh=new THREE.Mesh(M.g,M.mat);mesh.scale.setScalar(s);const pivot=new THREE.Group();pivot.add(mesh);sc.add(pivot);
  const cam=new THREE.PerspectiveCamera(28,1,.05,30);const v=R3.view={box,k,r,sc,cam,pivot,raf:0,yaw:.5,zoom:1,drag:null,last:performance.now(),idle:0};
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;r.setSize(w,h,false);r.domElement.style.width='100%';r.domElement.style.height='100%';cam.aspect=w/h;cam.updateProjectionMatrix()};size();
  if(window.ResizeObserver){v.ro=new ResizeObserver(size);v.ro.observe(box)}
  const el=r.domElement;el.style.touchAction='none';const pts=new Map();let pd=0;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);v.idle=0});
  el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const pr=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
   if(pts.size===1){v.yaw+=(e.clientX-pr[0])*.011}else if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)v.zoom=Math.max(.55,Math.min(2.6,v.zoom*d/pd));pd=d}v.idle=0});
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pd=0};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();r3Zoom(e.deltaY<0?1:-1)},{passive:false});
  const loop=now=>{const dt=Math.min(.05,(now-v.last)/1000);v.last=now;v.idle+=dt;if(v.idle>2.5&&!document.body.classList.contains('noanim'))v.yaw+=dt*.35;
   pivot.rotation.y=v.yaw;const z=v.zoom,ty=H*(.52+(z-1)*.18),dist=4.2/z;cam.position.set(0,ty+.12,dist);cam.lookAt(0,ty,0);r.render(sc,cam);v.raf=requestAnimationFrame(loop)};
  v.raf=requestAnimationFrame(loop)}
 catch(e){console.error(e);if(ld)ld.textContent=R3L('Non riesco a caricare il modello 3D su questo dispositivo.','Cannot load the 3D model on this device.')}}
/* hooks: card on the appearance step, viewer mounted after each render */
/* the appearance step is only the 3D player: no 2D figure, colors or accessories */
function r3Soon(){return`<section class="card r3c"><div class="row2"><h3>${R3L('Il tuo giocatore in 3D','Your player in 3D')}</h3><span class="pill">${roleTag(myRole())} · ${(ROLES[myRole()].h/100).toFixed(2).replace('.',P.lang==='it'?',':'.')} m</span></div>
 <div class="r3v"><div class="r3ask"><b style="color:#fff;font-size:17px">${R3L('Modello 3D in arrivo','3D model coming soon')}</b><small>${R3L('Il modello per questo ruolo non è ancora pronto: puoi andare avanti e iniziare la carriera.','The model for this position is not ready yet: you can go ahead and start your career.')}</small></div></div></section>`}
(function(){scLook=function(){C.look=normLook(C.look);const cr=C.phase==='look';
  return`${hdr(t('lookT'),!cr)}${r3Card()||r3Soon()}${actions(`<button class="btn pri full" id="lookDone" onclick="lookDone()">${cr?t('toWheels'):t('save')}</button>`)}`};
 const _r=render;render=function(){const o=_r.apply(this,arguments);setTimeout(r3Mount,30);return o}})();
