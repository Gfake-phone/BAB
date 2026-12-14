/* Hoop Builder — 3D preview of the position's model in the appearance step.
   PG and SG choose between two detailed models (user-supplied Meshy models, packed by model/roles/*.js:
   quantized positions, octahedral normals, gzip'd index deltas, JPEG textures). Shown at the position's height,
   turning slowly; drag to rotate, pinch or use the buttons to zoom. Other positions get their models later. */
var R3B=window.R3B||'';
const R3M={PG:['guard_a'],SG:['guard_a'],SF:['forward_a'],PF:['power_a'],C:['center_a']};
const R3L=(it,en)=>P.lang==='it'?it:en;
const R3={three:null,cache:{},view:null,loading:{}};
/* hairstyles (user-supplied Meshy models, simplified to vertex colors): placed on a bald version of the chosen model,
   whose own hair is tucked onto a skull-shaped surface and painted with its skin tone (model/hair/heads.js) */
const R3H=[['','Originali','Original'],['fade','Sfumatura','Fade'],['afro','Afro','Afro'],['cornrows','Treccine','Cornrows'],['mullet','Mullet','Mullet']];
function r3HairPick(){const h=C&&C.hair3d||'';return R3H.some(x=>x[0]===h)?h:''}
function r3SetHair(h){C.hair3d=h;save();document.querySelectorAll('.r3hair button').forEach((b,i)=>b.classList.toggle('on',R3H[i][0]===h));R3.force=R3.force||(r3Auto()?1:0);r3Mount()}
function r3Models(){return R3M[myRole()]||null}
function r3Pick(){const ms=r3Models();if(!ms||!C)return null;return ms.includes(C.m3d)?C.m3d:ms[0]}
function r3Card(){const ms=r3Models();if(!ms)return'';const cur=r3Pick();
 return`<section class="card r3c"><div class="row2"><h3>${R3L('Il tuo giocatore in 3D','Your player in 3D')}</h3><span class="pill">${roleTag(myRole())} · ${(ROLES[myRole()].h/100).toFixed(2).replace('.',P.lang==='it'?',':'.')} m</span></div>
 <div class="r3v" id="r3v">${r3Auto()?`<div class="r3load" id="r3load">${R3L('Carico il modello 3D…','Loading the 3D model…')}</div>`:`<div class="r3ask" id="r3ask"><button class="btn pri" onclick="r3Go()">🧍 ${R3L('Mostra in 3D','Show in 3D')}</button><small>${R3L('Circa 15 MB la prima volta, poi resta sul telefono','About 15 MB the first time, then it stays on the phone')}</small></div>`}<div class="r3crt${r3Crt()?' on':''}" id="r3crt"></div><div class="r3tools"><button class="${r3Crt()?'on':''}" id="r3crtB" onclick="r3CrtT()" title="TV">📺</button></div><div class="r3z"><button onclick="r3Zoom(1)">＋</button><button onclick="r3Zoom(-1)">－</button></div></div>
 ${ms.length>1?`<div class="segc r3pick">${ms.map((k,i)=>`<button class="${k===cur?'on':''}" onclick="C.m3d='${k}';save();render()">${R3L('Modello','Model')} ${i+1}</button>`).join('')}</div>`:''}
 <div class="r3hl">${R3L('Capelli','Hair')}</div><div class="segc r3pick r3hair">${R3H.map(([h,it,en])=>`<button class="${h===r3HairPick()?'on':''}" onclick="r3SetHair('${h}')">${R3L(it,en)}</button>`).join('')}</div>
 ${r3TatRows()}
 <p class="mute small">${R3L('Un dito: gira intorno al giocatore. Due dita: zoom e spostati. Doppio tocco: torna al centro. Il modello è più pesante da scaricare la prima volta, poi resta salvato.','One finger: orbit around the player. Two fingers: zoom and move. Double tap: recenter. The model takes longer to download the first time, then it stays saved.')}</p></section>`}
function r3Src(id,src,ok){return new Promise((res,rej)=>{if(ok())return res();let s=document.getElementById(id);
 if(!s){s=document.createElement('script');s.id=id;s.src=src;s.async=true;document.head.appendChild(s)}s.addEventListener('load',()=>res());s.addEventListener('error',()=>rej(new Error('load '+src)))})}
function r3Script(k){return r3Src('r3s_'+k,R3B+'model/roles/'+k+'.js',()=>window.ROLE3D&&window.ROLE3D[k])}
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
async function r3Heads(){await r3Src('r3s_heads',R3B+'model/hair/heads.js',()=>window.HAIRHEAD);return window.HAIRHEAD}
function r3Unz(b64){const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));return new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const R3SINK=0;
function r3CovInit(){if(R3.covU)return;const THREE=R3.three,t=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1,THREE.RGBAFormat);t.needsUpdate=true;R3.covU={value:t};R3.hcU={value:new THREE.Color(0,0,0)};R3.hEy={value:0}}
function r3Scalp(g0,map,mix,HD){
 const P=g0.attributes.position.array,UV=g0.attributes.uv.array,nv=P.length/3,[cx,cy,cz,rx,ry,rz]=HD.e,N=32,ys=Array.from({length:N},()=>[]);
 const az=i=>{let a=Math.atan2((P[i*3]-cx)/rx,(P[i*3+2]-cz)/rz)/(2*Math.PI)*N;if(a<0)a+=N;return Math.floor(a)%N};
 for(let i=0;i<nv;i++){if(mix[i]<.5)continue;const qx=(P[i*3]-cx)/rx,qz=(P[i*3+2]-cz)/rz;if(Math.hypot(qx,qz)>1.45)continue;ys[az(i)].push(P[i*3+1])}
 let hl=ys.map(a=>{if(a.length<6)return NaN;a.sort((x,y)=>x-y);return a[Math.floor(a.length*.12)]});
 // fill gaps, keep the front hairline from dipping onto the forehead, smooth around the head
 for(let k=0;k<N;k++)if(isNaN(hl[k])){let l=k,r=k,dl=0,dr=0;do{l=(l+N-1)%N;dl++}while(isNaN(hl[l])&&dl<N);do{r=(r+1)%N;dr++}while(isNaN(hl[r])&&dr<N);hl[k]=isNaN(hl[l])?cy:(hl[l]*dr+hl[r]*dl)/(dl+dr)}
 for(let k=0;k<N;k++){const ang=k/N*2*Math.PI,front=Math.max(0,Math.cos(ang)),back=Math.max(0,-Math.cos(ang));hl[k]=Math.max(hl[k],cy-ry*(.85-1.1*front))-.05*back*back-.014*(1-front-back)-.02*front*front}
 for(let it=0;it<3;it++)hl=hl.map((v,k)=>(hl[(k+N-1)%N]+2*v+hl[(k+1)%N])/4);
 // skin colour: forehead/temple texels a little below the front hairline, median of the skin-looking ones
 let sk=HD.sk.slice();
 try{const img=map.image,cw=Math.min(1024,img.width),ch=Math.round(img.height*cw/img.width),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
  const c2=cv.getContext('2d',{willReadFrequently:true});c2.drawImage(img,0,0,cw,ch);const px=c2.getImageData(0,0,cw,ch).data,S=[];
  for(let i=0;i<nv;i++){if(mix[i]>0)continue;const qx=(P[i*3]-cx)/rx,qz=(P[i*3+2]-cz)/rz;if(qz<.55||Math.abs(qx)>.6||Math.hypot(qx,qz)>1.3)continue;const h=hl[az(i)],y=P[i*3+1];if(y>h-.006||y<h-.03||y<HD.ey+.03)continue;
   const u=UV[i*2],v=UV[i*2+1];if(!(u>=0&&u<=1&&v>=0&&v<=1))continue;const o=(Math.min(ch-1,Math.floor(v*ch))*cw+Math.min(cw-1,Math.floor(u*cw)))*4;S.push([px[o],px[o+1],px[o+2]])}
  if(S.length>8){const L=c=>.3*c[0]+.59*c[1]+.11*c[2];S.sort((a,b)=>L(a)-L(b));const T=S.slice(Math.floor(S.length*.35),Math.floor(S.length*.85)).filter(c=>c[0]>c[2]);
   if(T.length>4)sk=[0,1,2].map(j=>Math.round(T.reduce((a,c)=>a+c[j],0)/T.length))}}catch(e){}
 let skB=sk;
 try{const img=map.image,cw=Math.min(1024,img.width),ch=Math.round(img.height*cw/img.width),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
  const c2=cv.getContext('2d',{willReadFrequently:true});c2.drawImage(img,0,0,cw,ch);const px=c2.getImageData(0,0,cw,ch).data,S=[];
  for(let i=0;i<nv;i++){if(mix[i]>0)continue;const qx=(P[i*3]-cx)/rx,qz=(P[i*3+2]-cz)/rz;if(qz>-.45||Math.hypot(qx,qz)>1.35)continue;const h=hl[az(i)],y=P[i*3+1];if(y>h-.025||y<h-.07)continue;
   const u=UV[i*2],v=UV[i*2+1];if(!(u>=0&&u<=1&&v>=0&&v<=1))continue;const o=(Math.min(ch-1,Math.floor(v*ch))*cw+Math.min(cw-1,Math.floor(u*cw)))*4;S.push([px[o],px[o+1],px[o+2]])}
  if(S.length>8){const L=c=>.3*c[0]+.59*c[1]+.11*c[2];S.sort((a,b)=>L(a)-L(b));const T=S.slice(Math.floor(S.length*.35),Math.floor(S.length*.85)).filter(c=>c[0]>c[2]);
   if(T.length>4)skB=[0,1,2].map(j=>Math.round(T.reduce((a,c)=>a+c[j],0)/T.length))}}catch(e){}
 return{hl:Float32Array.from(hl),sk,skB}}
async function r3Bald(k){const ck='bald_'+k;r3CovInit();if(R3.cache[ck])return R3.cache[ck];const THREE=R3.three,M=await r3Geom(k),HD=(await r3Heads())[k];
 const bits=new Uint8Array(await r3Unz(HD.m)),[cx,cy,cz,rx,ry,rz]=HD.e,g0=M.g,pos=g0.attributes.position.array.slice(),nor=g0.attributes.normal.array.slice(),nv=pos.length/3,mix=new Float32Array(nv);
 await r3Src('r3b_'+k,R3B+'model/hair/bald_'+k+'.js',()=>window.HAIRBALD&&window.HAIRBALD[k]);const BD=window.HAIRBALD[k],bq=new Uint16Array(await r3Unz(BD.p));
 let n=0;for(let i=0;i<nv;i++){if(!(bits[i>>3]>>(i&7)&1))continue;mix[i]=1;for(let c=0;c<3;c++)pos[i*3+c]=BD.lo[c]+bq[n*3+c]/65535*(BD.hi[c]-BD.lo[c]);n++}
 /* the flattened old-hair shell lies exactly on the real scalp and z-fights with it (dark strand lines): sink it 2 mm under the scalp */
 const SC=r3Scalp(g0,M.mat.map,mix,HD);{const N=32;for(let i=0;i<nv;i++){if(!mix[i])continue;const X=pos[i*3]-cx,Y=pos[i*3+1]-cy,Z=pos[i*3+2]-cz;let a=Math.atan2(X/rx,Z/rz)/(2*Math.PI)*N;if(a<0)a+=N;
  if(Z/rz>.5&&pos[i*3+1]<SC.hl[Math.floor(a)%N]-.02)continue;const L=Math.hypot(X,Y,Z)||1,k=1-R3SINK/L;pos[i*3]=cx+X*k;pos[i*3+1]=cy+Y*k;pos[i*3+2]=cz+Z*k}}
 const ix=g0.index.array,acc=new Float32Array(nv*3);for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];if(!(mix[a]||mix[b]||mix[c]))continue;
  const ux=pos[b*3]-pos[a*3],uy=pos[b*3+1]-pos[a*3+1],uz=pos[b*3+2]-pos[a*3+2],vx=pos[c*3]-pos[a*3],vy=pos[c*3+1]-pos[a*3+1],vz=pos[c*3+2]-pos[a*3+2],fx=uy*vz-uz*vy,fy=uz*vx-ux*vz,fz=ux*vy-uy*vx;
  for(const p of [a,b,c]){acc[p*3]+=fx;acc[p*3+1]+=fy;acc[p*3+2]+=fz}}
 for(let i=0;i<nv;i++){if(!mix[i])continue;const qx=(pos[i*3]-cx)/rx,qy=(pos[i*3+1]-cy)/ry,qz=(pos[i*3+2]-cz)/rz;let nx,ny,nz;
  nx=qx/rx;ny=qy/ry*(qy>0?1:.35);nz=qz/rz;const l=Math.hypot(nx,ny,nz)||1;nor[i*3]=nx/l;nor[i*3+1]=ny/l;nor[i*3+2]=nz/l}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('uv',g0.attributes.uv);g.setAttribute('skinMix',new THREE.BufferAttribute(mix,1));g.setIndex(g0.index);
 const skS=SC.sk,skin=new THREE.Color().setRGB(skS[0]/255,skS[1]/255,skS[2]/255,THREE.SRGBColorSpace),mat=M.mat.clone();
 /* Scalp under the chosen hairstyle. Everything above the model's own hairline (per-angle profile from its hair footprint),
    plus the flattened old-hair shell and any leftover painted hair near the hairline, becomes skin sampled from the forehead,
    darkened toward the new hair's colour where that hairstyle covers the scalp (coverage map). Normals there follow a smooth
    head ellipsoid, so no seams or strand lines catch the light. Brows and face stay untouched. */
 const GL=`uniform float hlY[32];uniform vec4 hEl;uniform float hCy;uniform float hBrow;
float hlAt(vec3 p){vec2 q=vec2((p.x-hEl.x)/hEl.z,(p.z-hEl.y)/hEl.w);float a=atan(q.x,q.y)/6.2831853*32.;if(a<0.)a+=32.;int i0=int(floor(a));float f=fract(a);return mix(hlY[i0-(i0/32)*32],hlY[(i0+1)-((i0+1)/32)*32],f);}
float faceX(vec3 p){vec2 q=vec2((p.x-hEl.x)/hEl.z,(p.z-hEl.y)/hEl.w);return step(.45,q.y)*(1.-smoothstep(hBrow-.004,hBrow+.006,p.y));}
float scalpM(vec3 p){vec2 q=vec2((p.x-hEl.x)/hEl.z,(p.z-hEl.y)/hEl.w);float h=hlAt(p);return smoothstep(h-.005,h+.007,p.y)*(1.-smoothstep(1.2,1.42,length(q)));}
`;
 const skinB=new THREE.Color().setRGB(SC.skB[0]/255,SC.skB[1]/255,SC.skB[2]/255,THREE.SRGBColorSpace);
 mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{skinCol:{value:skin},skinColB:{value:skinB},hlY:{value:SC.hl},covT:R3.covU,hairC:R3.hcU,hEl:{value:new THREE.Vector4(HD.e[0],HD.e[2],HD.e[3],HD.e[5])},hCy:{value:HD.e[1]},hBrow:{value:HD.ey+.03}});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float skinMix;\nvarying float vSkin;\nvarying vec3 vBP;\n'+GL)
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{float w=max(scalpM(position),skinMix*(1.-faceX(position))*smoothstep(hCy-.03,hCy+.005,position.y));vec3 en=normalize(vec3((position.x-hEl.x)/(hEl.z*hEl.z),(position.y-hCy)/(hEl.z*hEl.z),(position.z-hEl.y)/(hEl.w*hEl.w)));objectNormal=normalize(mix(objectNormal,en,w));}')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvSkin=skinMix;vBP=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 skinCol;\nuniform vec3 skinColB;\nuniform sampler2D covT;\nuniform vec3 hairC;\nvarying float vSkin;\nvarying vec3 vBP;\nfloat vSk2;\n'+GL)
   .replace('#include <map_fragment>',`#include <map_fragment>
{float hA=hlAt(vBP),fx=faceX(vBP);vec2 qq=vec2((vBP.x-hEl.x)/hEl.z,(vBP.z-hEl.y)/hEl.w);
 vec3 skC=mix(skinColB,skinCol,smoothstep(-.5,.5,qq.y));float Lt=dot(diffuseColor.rgb,vec3(.3,.59,.11)),Ls=dot(skC,vec3(.3,.59,.11));
 float hz=(1.-smoothstep(.3*Ls,.62*Ls,Lt))*smoothstep(hA-.08,hA-.055,vBP.y)*(1.-fx)*(1.-smoothstep(1.12,1.3,length(qq)));
 vSk2=max(max(vSkin*(1.-fx),scalpM(vBP)),hz);
 vec3 dq=normalize(vec3((vBP.x-hEl.x)/hEl.z,(vBP.y-hCy)/hEl.z,(vBP.z-hEl.y)/hEl.w));
 float cov=texture2D(covT,vec2(atan(dq.x,dq.z)/6.2831853+.5,asin(clamp(dq.y,-1.,1.))/3.14159265+.5)).r;cov*=smoothstep(hA-.002,hA+.012,vBP.y);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(skC,hairC,cov),vSk2);}`)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,vSk2));')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.62,vSk2);')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,0.,vSk2);')};
 mat.customProgramCacheKey=()=>'bald3';return R3.cache[ck]={g,mat,h:M.h,HD,skin,skS,SC}}
async function r3Hair(h,k){const ck='hair_'+h+'_'+k+'_'+r3TonePick();const THREE=R3.three;r3CovInit();if(R3.cache[ck])return r3HairUse(R3.cache[ck]);const B=await r3Bald(k);
 if(!R3.cache['hraw_'+h])await r3Src('r3h_'+h,R3B+'model/hair/'+h+'.js',()=>window.HAIR3D&&window.HAIR3D[h]);
 let D=R3.cache['hraw_'+h];if(!D){const b64=window.HAIR3D[h];const bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));window.HAIR3D[h]=null;
  const dv=new DataView(bin.buffer),hl=dv.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(bin.subarray(4,4+hl)));
  const raw=new Uint8Array(await new Response(new Blob([bin.subarray(4+hl)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const nv=H.nv,ni=H.ni;let p=0;const q=new Uint16Array(raw.buffer.slice(p,p+nv*6));p+=nv*6;const oc=new Int8Array(raw.buffer.slice(p,p+nv*2));p+=nv*2;const co=raw.slice(p,p+nv*3);p+=nv*3;const sm=raw.slice(p,p+nv);p+=nv;const zz=new Uint32Array(raw.buffer.slice(p,p+ni*4));
  const idx=new Uint32Array(ni);let acc=0;for(let i=0;i<ni;i++){const v=zz[i];acc+=(v>>>1)^-(v&1);idx[i]=acc}
  D=R3.cache['hraw_'+h]={H,q,oc,co,sm,idx}}
 const {H,q,oc,co,sm,idx}=D,nv=H.nv,[arx,arz,acz,atop]=H.A,[cx,cy,cz,rx,ry,rz]=B.HD.e,sx=rx/arx,sz=rz/arz,sa=(sx+sz)/2,mtop=cy+ry,ey=B.HD.ey,sy=Math.max(.75*sa,Math.min(sa,(H.k||0)*(mtop-ey)||sa)),f=H.inf,cut=ey+.012,fz=cz+.3*rz;
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)},sk=r3Tint(B.skS||B.HD.sk,k);
 for(let i=0;i<nv;i++){const x=H.lo[0]+q[i*3]/65535*(H.hi[0]-H.lo[0]),y=H.lo[1]+q[i*3+1]/65535*(H.hi[1]-H.lo[1]),z=H.lo[2]+q[i*3+2]/65535*(H.hi[2]-H.lo[2]);
  let X=x*sx,Y=(y-atop)*sy+mtop,Z=(z-acz)*sz+cz;pos[i*3]=cx+X*f;pos[i*3+1]=cy+(Y-cy)*f;pos[i*3+2]=cz+(Z-cz)*f;
  let a=oc[i*2]/127,b=oc[i*2+1]/127,c=1-Math.abs(a)-Math.abs(b);if(c<0){const oa=a;a=(1-Math.abs(b))*Math.sign(oa||1);b=(1-Math.abs(oa))*Math.sign(b||1)}a/=sx;b/=sy;c/=sz;const l=Math.hypot(a,b,c)||1;nor[i*3]=a/l;nor[i*3+1]=b/l;nor[i*3+2]=c/l;
  const r=co[i*3],gg=co[i*3+1],bb=co[i*3+2],s=sm[i]/255,sh=.84*Math.min(1,(r+gg+bb)/3/H.lref);
  col[i*3]=lin(r+(sk[0]*sh-r)*s);col[i*3+1]=lin(gg+(sk[1]*sh-gg)*s);col[i*3+2]=lin(bb+(sk[2]*sh-bb)*s)}
 const low=i=>pos[i*3+1]<cut&&pos[i*3+2]>fz;let n=0;const ix=new Uint32Array(idx.length);for(let t=0;t<idx.length;t+=3){const a=idx[t],b=idx[t+1],c=idx[t+2];if(low(a)||low(b)||low(c))continue;ix[n++]=a;ix[n++]=b;ix[n++]=c}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(ix.subarray(0,n),1));
 const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,side:THREE.DoubleSide});
 const CW=64,CH=32,cnt=new Float32Array(CW*CH),hc=[0,0,0];let hn=0;const ecy=cy;
 for(let i=0;i<nv;i++){if(sm[i]>100)continue;const X=(pos[i*3]-cx)/rx,Y=(pos[i*3+1]-ecy)/rx,Z=(pos[i*3+2]-cz)/rz,L=Math.hypot(X,Y,Z);if(L<.6||L>1.55)continue;
  const u=Math.atan2(X,Z)/(2*Math.PI)+.5,v=Math.asin(Math.max(-1,Math.min(1,Y/L)))/Math.PI+.5,w=L<1.3?1:(1.55-L)/.25;cnt[Math.min(CH-1,Math.floor(v*CH))*CW+Math.min(CW-1,Math.floor(u*CW))]+=w;
  if(L<1.35){hc[0]+=col[i*3];hc[1]+=col[i*3+1];hc[2]+=col[i*3+2];hn++}}
 let cv2=cnt;for(let it=0;it<3;it++){const o=new Float32Array(CW*CH);for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){let a=0,n=0;for(let dy=-1;dy<=1;dy++){const yy=y+dy;if(yy<0||yy>=CH)continue;for(let dx=-1;dx<=1;dx++){a+=cv2[yy*CW+(x+dx+CW)%CW]*(dx||dy?1:2);n+=dx||dy?1:2}}o[y*CW+x]=a/n}cv2=o}
 const nz=[...cv2].filter(v=>v>.05).sort((a,b)=>a-b),ref=(nz[Math.floor(nz.length*.5)]||1)*.3,cov=new Uint8Array(CW*CH*4);
 for(let j=0;j<CW*CH;j++){const c=1-Math.exp(-cv2[j]/ref);cov[j*4]=cov[j*4+1]=cov[j*4+2]=Math.round(255*Math.min(1,c*1.05));cov[j*4+3]=255}
 const covT=new THREE.DataTexture(cov,CW,CH,THREE.RGBAFormat);covT.magFilter=covT.minFilter=THREE.LinearFilter;covT.wrapS=THREE.RepeatWrapping;covT.needsUpdate=true;
 const hcl=hn?hc.map(v=>v/hn*.62):[.02,.015,.012];
 /* scalp cap: a smooth head-shaped shell just under the scalp, coloured skin→hair by this style's coverage. It fills the
    cracks between the flattened old-hair strands (which otherwise show the inside of the head as dark lines). */
 {const SC=B.SC,N=32,skl=r3Tint(B.skS||B.HD.sk,k).map(v=>lin(v)),SU=48,SV=26,sc=.982,cp=[],cn=[],cc=[],keep=[];
  const hlA=(x,z)=>{let a=Math.atan2((x-cx)/rx,(z-cz)/rz)/(2*Math.PI)*N;if(a<0)a+=N;const i0=Math.floor(a)%N,f=a-Math.floor(a);return SC.hl[i0]*(1-f)+SC.hl[(i0+1)%N]*f};
  const covAt=(X,Y,Z)=>{const L=Math.hypot(X,Y,Z)||1,u=Math.atan2(X,Z)/(2*Math.PI)+.5,v=Math.asin(Math.max(-1,Math.min(1,Y/L)))/Math.PI+.5,x=u*CW-.5,y=v*CH-.5,x0=Math.floor(x),y0=Math.max(0,Math.min(CH-1,Math.floor(y))),y1=Math.min(CH-1,y0+1),fx=x-x0,fy=Math.max(0,Math.min(1,y-y0)),g=(xx,yy)=>cov[(yy*CW+((xx%CW)+CW)%CW)*4]/255;
   return (g(x0,y0)*(1-fx)+g(x0+1,y0)*fx)*(1-fy)+(g(x0,y1)*(1-fx)+g(x0+1,y1)*fx)*fy};
  for(let j=0;j<=SV;j++){const th=j/SV*Math.PI;for(let i=0;i<=SU;i++){const ph=i/SU*2*Math.PI,ux=Math.sin(th)*Math.sin(ph),uy=Math.cos(th),uz=Math.sin(th)*Math.cos(ph);
   const s2=sc-.035*Math.max(0,uz)*Math.max(0,1-uy)-.07*Math.max(0,.5-uy),x=cx+ux*rx*s2,y=cy+uy*ry*s2,z=cz+uz*rz*s2,h=hlA(x,z);cp.push(x,y,z);const nx=ux/rx,ny=uy/ry,nz=uz/rz,nl=Math.hypot(nx,ny,nz);cn.push(nx/nl,ny/nl,nz/nl);
   const cv=covAt((x-cx)/rx,(y-cy)/rx,(z-cz)/rz)*Math.max(0,Math.min(1,(y-h+.002)/.014));cc.push(...[0,1,2].map(q=>(skl[q]*(1-cv)+hcl[q]*cv)*.92));keep.push(y>h-.016+.024*Math.max(0,uz)&&uy>-.1)}}
  const ci=[];for(let j=0;j<SV;j++)for(let i=0;i<SU;i++){const a=j*(SU+1)+i,b=a+1,c=a+SU+1,d=c+1;if(keep[a]&&keep[b]&&keep[c])ci.push(a,c,b);if(keep[b]&&keep[c]&&keep[d])ci.push(b,c,d)}
  const P2=new Float32Array(nv*3+cp.length),N2=new Float32Array(nv*3+cn.length),C2=new Float32Array(nv*3+cc.length);P2.set(pos);P2.set(cp,nv*3);N2.set(nor);N2.set(cn,nv*3);C2.set(col);C2.set(cc,nv*3);
  const I2=new Uint32Array(n+ci.length);I2.set(ix.subarray(0,n));for(let t=0;t<ci.length;t++)I2[n+t]=ci[t]+nv;
  g.setAttribute('position',new THREE.BufferAttribute(P2,3));g.setAttribute('normal',new THREE.BufferAttribute(N2,3));g.setAttribute('color',new THREE.BufferAttribute(C2,3));g.setIndex(new THREE.BufferAttribute(I2,1))}
 return r3HairUse(R3.cache[ck]={g,mat,scalp:H.sc,covT,hcl,ey:ecy})}
function r3HairUse(HM){if(HM&&HM.covT){R3.covU.value=HM.covT;R3.hcU.value.setRGB(HM.hcl[0],HM.hcl[1],HM.hcl[2]);R3.hEy.value=HM.ey}return HM}
/* tattoo sleeves: user-supplied black & white sleeve drawings, unwrapped offline into model/tattoo/t*.jpg and wrapped
   around each arm in the shader along a shoulder–elbow–wrist line (model/tattoo/arms.js). White = skin, black = ink. */
const R3T=[['','Nessuno','None'],['t1','Galassia','Galaxy'],['t2','Leone','Lion'],['t3','Geometrico','Geometric']],R3TA=[['dx','Braccio destro','Right arm'],['sx','Braccio sinistro','Left arm'],['b','Entrambe','Both']];
const R3S=[['','Nessuna','None'],['k','Nera','Black'],['w','Bianca','White']];
function r3ShirtPick(){const v=C.shirt3d||'';return R3S.some(x=>x[0]===v)?v:''}
function r3SetShirt(v){C.shirt3d=v;save();document.querySelectorAll('.r3shirt button').forEach((b,i)=>b.classList.toggle('on',R3S[i][0]===v));r3TatApply()}
function r3TightPick(){const v=C.tights3d||'';return R3S.some(x=>x[0]===v)?v:''}
function r3SetTight(v){C.tights3d=v;save();const tl=document.querySelector('.r3tl');tl&&(tl.style.display=v?'':'none');document.querySelectorAll('.r3tight button').forEach((b,i)=>b.classList.toggle('on',R3S[i][0]===v));r3TatApply()}
const R3BG=[['','Di serie','As is'],['b','Togli entrambe','Remove both'],['dx','Togli destra','Remove right'],['sx','Togli sinistra','Remove left']],R3TL=[['b','Entrambe','Both'],['dx','Gamba destra','Right leg'],['sx','Gamba sinistra','Left leg']];
function r3BgPick(){const v=C.base3d||'';return R3BG.some(x=>x[0]===v)?v:''}
function r3SetBg(v){C.base3d=v;save();document.querySelectorAll('.r3bg button').forEach((b,i)=>b.classList.toggle('on',R3BG[i][0]===v));r3TatApply()}
function r3TlPick(){const v=C.tleg3d||'b';return R3TL.some(x=>x[0]===v)?v:'b'}
function r3SetTl(v){C.tleg3d=v;save();document.querySelectorAll('.r3tl button').forEach((b,i)=>b.classList.toggle('on',R3TL[i][0]===v));r3TatApply()}
/* headband: a ring built to each model's measured head outline (model/tattoo/headband.js), printed with the user's headband texture (crown at the front) */
const R3HB=[['','Nessuna','None'],['y','Fascia','Headband']];
function r3HbPick(){return C.hb3d==='y'?'y':''}
function r3SetHb(v){C.hb3d=v;save();document.querySelectorAll('.r3hb button').forEach((b,i)=>b.classList.toggle('on',R3HB[i][0]===v));r3HbApply(R3.view)}
/* the band presses the hair: while it is on, hair under the band is pushed in beneath it, easing out above and below */
function r3Squeeze(g,B,R,hg,ey,on,E){if(!g)return;const pa=g.attributes.position,a=pa.array;
 if(!on){const q=g.userData.sq;if(q){for(let i=0;i<q.idx.length;i++){const j=q.idx[i];a[j*3]=q.p[i*3];a[j*3+1]=q.p[i*3+1];a[j*3+2]=q.p[i*3+2]}g.userData.sq=null;pa.needsUpdate=true;g.attributes.normal&&g.userData.sqn&&(g.attributes.normal.array.set(g.userData.sqn),g.attributes.normal.needsUpdate=true,g.userData.sqn=null)}return}
 if(g.userData.sq)return;const [cx,cz]=B.c,half=hg/2,fall=.028,idx=[],p=[];
 for(let j=0,n=a.length/3;j<n;j++){const x=a[j*3],y=a[j*3+1],z=a[j*3+2];if(y<ey-.005)continue;const dx=x-cx,dz=z-cz,r=Math.hypot(dx,dz);if(r>.25||r<1e-5)continue;
  const dd=y-(B.y0+B.t*(cz-z)),d=Math.abs(dd),fl=dd<0?fall*2.6:fall;if(d>half+fl)continue;const th=Math.atan2(dx,dz),Rt=R(th)-.0015;if(r<=Rt)continue;
  let s=(d-half)/fl;s=s<=0?0:s>=1?1:s*s*(3-2*s);let nr=Rt+(r-Rt)*s;
  if(E&&dd<0){const sx=dx/r,sz=dz/r,qy=(y-E[1])/E[4],k2=Math.max(0,1-qy*qy),sk=Math.sqrt(k2)/Math.hypot(sx/E[3],sz/E[5])+.006;let w=(d-half)/.03;w=w<=0?0:w>=1?1:w*w*(3-2*w);nr=Math.min(r,Rt+(Math.max(sk,.0)-Rt)*w)}if(nr>=r-1e-6)continue;idx.push(j);p.push(x,y,z);a[j*3]=cx+dx/r*nr;a[j*3+2]=cz+dz/r*nr}
 g.userData.sq={idx,p};pa.needsUpdate=true}
async function r3HbApply(v){if(!v)return;const want=r3HbPick()==='y';
 if(!want){if(v.band){v.pivot.remove(v.band);v.band=null}r3Squeeze(v.mesh.geometry,0,0,0,0,false);v.hmesh&&r3Squeeze(v.hmesh.geometry,0,0,0,0,false);return}if(v.band)return;
 const THREE=R3.three;await r3Src('r3t_hb',R3B+'model/tattoo/headband.js',()=>window.HEADBAND);await r3Heads();const B=window.HEADBAND[v.k],HD=window.HAIRHEAD[v.k];if(!B||R3.view!==v||v.band||r3HbPick()!=='y')return;
 R3.hbtex=R3.hbtex||await new THREE.TextureLoader().loadAsync(R3B+'model/tattoo/headband.jpg');R3.hbtex.colorSpace=THREE.SRGBColorSpace;R3.hbtex.anisotropy=4;if(R3.view!==v||v.band||r3HbPick()!=='y')return;
 const orig=v.vk.endsWith('|'),NB=B.b.length,Rr=B.b.map((b,i)=>orig?b+.45*(B.o[i]-b):b),[cx,cz]=B.c,R=a=>{let f=(a+Math.PI)/(2*Math.PI)*NB-.5;f=((f%NB)+NB)%NB;const i=Math.floor(f),t=f-i;return Rr[i]*(1-t)+Rr[(i+1)%NB]*t};
 let per=0;for(let i=0;i<NB;i++)per+=B.b[i]*2*Math.PI/NB;const hg=per*.085,th=.004,S=160;
 r3Squeeze(v.mesh.geometry,B,R,hg,HD.ey,true);if(v.hmesh){const hg2=v.hmesh.geometry;const was=!!hg2.userData.sq;r3Squeeze(hg2,B,R,hg,-9,true,HD.e);if(!was&&hg2.userData.sq&&hg2.userData.sq.idx.length){hg2.userData.sqn=hg2.attributes.normal.array.slice();hg2.computeVertexNormals()}}
 const prof=[];const rad=.0035;prof.push([0,hg/2,0]);for(let j=0;j<=4;j++){const a=Math.PI/2*j/4;prof.push([th-rad+Math.sin(a)*rad,hg/2-rad+Math.cos(a)*rad,null])}
 for(let j=1;j<=8;j++)prof.push([th,hg/2-rad-(hg-2*rad)*j/8,null]);for(let j=1;j<=4;j++){const a=Math.PI/2*j/4;prof.push([th-rad+Math.cos(a)*rad,-hg/2+rad-Math.sin(a)*rad,null])}prof.push([0,-hg/2,1]);
 const np=prof.length,pos=[],uv=[],ix=[];
 for(let i=0;i<=S;i++){const a=-Math.PI+2*Math.PI*i/S,r=R(a),sx=Math.sin(a),sz=Math.cos(a);
  for(let j=0;j<np;j++){const [dr,dy]=prof[j],x=cx+sx*(r+dr),z=cz+sz*(r+dr),y=B.y0+B.t*(cz-z)+dy;pos.push(x,y,z);uv.push(i/S,Math.min(1,Math.max(0,.5+dy/hg)))}}
 for(let i=0;i<S;i++)for(let j=0;j<np-1;j++){const a=i*np+j,b=(i+1)*np+j;ix.push(a,b,a+1,b,b+1,a+1)}
 for(let i=0;i<S;i++){const a=i*np,b=(i+1)*np;ix.push(a,a+np-1,b,b,a+np-1,b+np-1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:R3.hbtex,roughness:.92,metalness:0,side:THREE.DoubleSide}));m.scale.copy(v.mesh.scale);v.band=m;v.pivot.add(m)}
/* sneakers (user-supplied models, simplified to vertex colors): fitted over each foot's original shoe (model/shoes/feet.js), mirrored for the other foot */
const R3SH=[['','Originali','Original'],['bred','Nere e rosse','Black & red'],['white','Bianche','White'],['pine','Verdi','Green']];
function r3ShoePick(){const v=C.shoe3d||'';return R3SH.some(x=>x[0]===v)?v:''}
function r3SetShoe(v){C.shoe3d=v;save();document.querySelectorAll('.r3shoe button').forEach((b,i)=>b.classList.toggle('on',R3SH[i][0]===v));r3ShoeApply(R3.view)}
async function r3ShoeGeom(key){R3.shoeG=R3.shoeG||{};if(R3.shoeG[key])return R3.shoeG[key];const THREE=R3.three;await r3Src('r3sh_'+key,R3B+'model/shoes/'+key+'.js',()=>window.SHOE3D&&window.SHOE3D[key]);
 const bin=Uint8Array.from(atob(window.SHOE3D[key]),c=>c.charCodeAt(0));window.SHOE3D[key]=null;const dv=new DataView(bin.buffer),hl=dv.getUint32(0,true),H=JSON.parse(new TextDecoder().decode(bin.subarray(4,4+hl)));
 const raw=new Uint8Array(await new Response(new Blob([bin.subarray(4+hl)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());const nv=H.nv,ni=H.ni;let p=0;
 const q=new Uint16Array(raw.buffer.slice(p,p+nv*6));p+=nv*6;const oc=new Int8Array(raw.buffer.slice(p,p+nv*2));p+=nv*2;const co=raw.slice(p,p+nv*3);p+=nv*3;const zz=new Uint32Array(raw.buffer.slice(p,p+ni*4));
 const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),idx=new Uint32Array(ni),xc=(H.lo[0]+H.hi[0])/2,zc=(H.lo[2]+H.hi[2])/2,lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
 for(let i=0;i<nv;i++){pos[i*3]=H.lo[0]+q[i*3]/65535*(H.hi[0]-H.lo[0])-xc;pos[i*3+1]=q[i*3+1]/65535*(H.hi[1]-H.lo[1]);pos[i*3+2]=H.lo[2]+q[i*3+2]/65535*(H.hi[2]-H.lo[2])-zc;
  let a=oc[i*2]/127,b=oc[i*2+1]/127,c=1-Math.abs(a)-Math.abs(b);if(c<0){const oa=a;a=(1-Math.abs(b))*Math.sign(oa||1);b=(1-Math.abs(oa))*Math.sign(b||1)}const l=Math.hypot(a,b,c)||1;nor[i*3]=a/l;nor[i*3+1]=b/l;nor[i*3+2]=c/l;
  col[i*3]=lin(co[i*3]);col[i*3+1]=lin(co[i*3+1]);col[i*3+2]=lin(co[i*3+2])}
 let acc=0;for(let i=0;i<ni;i++){const v=zz[i];acc+=(v>>>1)^-(v&1);idx[i]=acc}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(idx,1));
 return R3.shoeG[key]={g,La:H.hi[0]-H.lo[0],Ha:H.hi[1]-H.lo[1],Wa:H.hi[2]-H.lo[2],mat:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:0})}}
/* shrink the original shoes a little so they stay inside the sneakers */
function r3FootSqueeze(g,F,on){if(!g)return;const pa=g.attributes.position,a=pa.array;
 if(!on){const q=g.userData.fsq;if(q){for(let i=0;i<q.idx.length;i++){const j=q.idx[i];a[j*3]=q.p[i*3];a[j*3+1]=q.p[i*3+1];a[j*3+2]=q.p[i*3+2]}g.userData.fsq=null;pa.needsUpdate=true}return}
 if(g.userData.fsq)return;const idx=[],p=[];
 for(const sd of ['R','L']){const f=F[sd],top=f.H+.05,ax=f.ax[0],az=f.ax[1];
  for(let j=0,n=a.length/3;j<n;j++){const y=a[j*3+1];if(y>top)continue;const x=a[j*3],z=a[j*3+2];if((x>0)!==(sd==='R'))continue;const dx=x-f.c2[0],dz=z-f.c2[1];if(Math.hypot(dx,dz)>f.L*.75)continue;
   let t=(top-y)/.05;t=t<=0?0:t>=1?1:t*t*(3-2*t);const al=dx*ax+dz*az,pe=-dx*az+dz*ax,ka=1-.27*t,kp=1-.42*t,nal=al*ka,npe=pe*kp;
   idx.push(j);p.push(x,y,z);a[j*3]=f.c2[0]+nal*ax-npe*az;a[j*3+2]=f.c2[1]+nal*az+npe*ax;a[j*3+1]=y*(1-.3*t)}}
 g.userData.fsq={idx,p};pa.needsUpdate=true}
async function r3ShoeApply(v){if(!v)return;const key=r3ShoePick();if(v.shoes&&v.shoes.key===key)return;if(v.shoes){v.pivot.remove(v.shoes);v.shoes=null}if(!key){r3FootSqueeze(v.mesh.geometry,0,false);return}
 const THREE=R3.three;await r3Src('r3sh_feet',R3B+'model/shoes/feet.js',()=>window.FEET3D);const S=await r3ShoeGeom(key),F=window.FEET3D[v.k];if(R3.view!==v||r3ShoePick()!==key||v.shoes||!F)return;
 r3FootSqueeze(v.mesh.geometry,F,true);const grp=new THREE.Group();grp.scale.copy(v.mesh.scale);grp.key=key;
 for(const sd of ['R','L']){const f=F[sd],u=new THREE.Vector3(-f.ax[0],0,-f.ax[1]).normalize(),up=new THREE.Vector3(0,1,0),w=new THREE.Vector3(-u.z,0,u.x),mir=sd==='L'?-1:1;
  const sx=f.L*.95/S.La,sy=f.H*.88/S.Ha,sz=f.W*.98/S.Wa,m=new THREE.Mesh(S.g,S.mat);m.matrixAutoUpdate=false;
  m.matrix.makeBasis(u.clone().multiplyScalar(sx),up.clone().multiplyScalar(sy),w.clone().multiplyScalar(sz*mir));m.matrix.setPosition(f.c2[0],-.002,f.c2[1]);grp.add(m)}
 v.shoes=grp;v.pivot.add(grp)}
const R3SL=[['','Nessuna','None'],['sl_white','Bianca','White'],['sl_red','Rossa','Red']];
function r3SlPick(){const t=C.sl3d||{};return{d:R3SL.some(x=>x[0]===t.d)?t.d:'',a:R3TA.some(x=>x[0]===t.a)?t.a:'dx'}}
function r3SetSl(d,a){const t=r3SlPick();if(d!==null)t.d=d;if(a!==null)t.a=a;C.sl3d=t;save();document.querySelectorAll('.r3sl button').forEach((b,i)=>b.classList.toggle('on',R3SL[i][0]===t.d));
 document.querySelectorAll('.r3sla button').forEach((b,i)=>b.classList.toggle('on',R3TA[i][0]===t.a));const ar=document.querySelector('.r3sla');ar&&(ar.style.display=t.d?'':'none');r3TatApply()}
/* skin tones: reference colours from the light model and the user's olive/ebony models; skin pixels are multiplied by target/base (keeps all shading) */
const R3TONE=[['','Originale','Original',null],['light','Chiara','Light',[238,162,138]],['olive','Olivastra','Olive',[145,91,57]]];
const R3BASE={guard_a:[148,83,52],guard_b:[238,162,138],forward_a:[102,56,35],power_a:[114,68,43],center_a:[84,49,32]};
function r3TonePick(){const v=C.tone3d||'';return R3TONE.some(x=>x[0]===v)?v:''}
function r3Lin(v){v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}
function r3ToneRatio(k){const t=R3TONE.find(x=>x[0]===r3TonePick()),b=R3BASE[k];if(!t||!t[3]||!b)return null;return t[3].map((v,i)=>r3Lin(v)/Math.max(r3Lin(b[i]),1e-4))}
function r3Tint(rgb,k){const r=r3ToneRatio(k);if(!r)return rgb;return rgb.map((v,i)=>{let l=r3Lin(v)*r[i];l=Math.min(1,l);return Math.round(255*(l<=.0031308?l*12.92:1.055*Math.pow(l,1/2.4)-.055))})}
function r3SetTone(v){C.tone3d=v;save();document.querySelectorAll('.r3tone button').forEach((b,i)=>b.classList.toggle('on',R3TONE[i][0]===v));R3.force=R3.force||(r3Auto()?1:0);r3Mount()}
/* small tattoos from the user's flash sheets: hands, wrist, face, neck (decal atlas model/tattoo/decals.png) and a leg sleeve (leg1.jpg) */
const R3DR={"hand_l": [0.0, 0.0, 0.19531, 0.61121], "hand_r": [0.19824, 0.0, 0.38867, 0.61121], "wrist": [0.3916, 0.0, 0.4917, 0.50551], "star": [0.49463, 0.0, 0.54004, 0.09651], "dreamer": [0.54297, 0.0, 0.74512, 0.10294], "cross": [0.74805, 0.0, 0.78906, 0.14062], "accent": [0.79199, 0.0, 0.85205, 0.10478], "wire": [0.0, 0.61673, 0.41357, 0.72702], "eagle": [0.4165, 0.61673, 0.73535, 0.98713], "mmxxii": [0.73828, 0.61673, 0.81445, 0.96967], "dreamer2": [0.81738, 0.61673, 0.93994, 0.74724]};
const R3DG=[['Mani','Hands',[['hl','Mano sinistra','Left hand'],['hr','Mano destra','Right hand'],['wr','Polso','Wrist']]],
 ['Viso','Face',[['st','Stella','Star'],['dm','Dreamer','Dreamer'],['cr','Croce','Cross'],['ac','Zigomo','Cheekbone'],['jw','Filo spinato','Barbed wire']]],
 ['Collo','Neck',[['eg','Aquila','Eagle'],['mx','MMXXII','MMXXII'],['d2','DREAMER','DREAMER'],['wg','Ali (nuca)','Wings (nape)']]],
 ['Gamba','Leg',[['ll','Gamba sinistra','Left leg'],['lr','Gamba destra','Right leg']]]];
function r3DecOn(k){return !!(C.dec3d&&C.dec3d[k])}
function r3TogDec(k){C.dec3d=C.dec3d||{};C.dec3d[k]=!C.dec3d[k];save();document.querySelectorAll('.r3dec button[data-k="'+k+'"]').forEach(b=>b.classList.toggle('on',!!C.dec3d[k]));r3TatApply()}
function r3DecRows(){return R3DG.map(([it,en,list])=>`<div class="r3hl">${R3L('Tatuaggi · '+it,'Tattoos · '+en)}</div><div class="r3dec">${list.map(([k,i2,e2])=>`<button data-k="${k}" class="${r3DecOn(k)?'on':''}" onclick="r3TogDec('${k}')">${R3L(i2,e2)}</button>`).join('')}</div>`).join('')}
async function r3DecApply(v,U){const THREE=R3.three,any=R3DG.some(g=>g[2].some(x=>r3DecOn(x[0])));if(!any){U.dhOn.value.set(0,0);U.dcN.value=0;U.jw.value.w=0;U.wrOn.value.set(0,0);U.lgOn.value.set(0,0);return}
 await r3Src('r3t_anch',R3B+'model/tattoo/anchors.js',()=>window.TATANCH);const AN=window.TATANCH[v.k];if(!AN||R3.view!==v)return;
 if(!R3.dtex){R3.dtex=await new THREE.TextureLoader().loadAsync(R3B+'model/tattoo/decals.png');R3.dtex.generateMipmaps=false;R3.dtex.minFilter=THREE.LinearFilter}
 if(!R3.lgtex&&(r3DecOn('ll')||r3DecOn('lr'))){R3.lgtex=await new THREE.TextureLoader().loadAsync(R3B+'model/tattoo/leg1.jpg');R3.lgtex.generateMipmaps=false;R3.lgtex.minFilter=THREE.LinearFilter;R3.lgtex.wrapS=THREE.RepeatWrapping}
 if(R3.view!==v)return;U.dTex.value=R3.dtex;U.lgTex.value=R3.lgtex||R3.dtex;const R4=a=>new THREE.Vector4(a[0],a[1],a[2],a[3]);
 /* hands: R = +x = character left (lion), L = -x = right (compass) */
 [['R','hl','hand_l'],['L','hr','hand_r']].forEach(([sd,k,rk],i)=>{const h=AN['h'+sd];U.dhC.value[i].fromArray(h.c);U.dhU.value[i].fromArray(h.u);U.dhV.value[i].fromArray(h.v);U.dhN.value[i].fromArray(h.n);U.dhS.value[i].set(h.hu*1.05,h.hv*1.02);U.dhR.value[i].copy(R4(R3DR[rk]))});
 U.dhOn.value.set(r3DecOn('hl')?1:0,r3DecOn('hr')?1:0);
 const H=AN.head,r=H.r,rf=r*1.25,rn=r*.62,ey=H.ey,ch=H.ch,ny=H.ny,list=[];
 const add=(k,rk,tc,th,yc,yh,ax,az,rmax,rot)=>{if(r3DecOn(k))list.push([tc,th,yc,yh,R3DR[rk],ax,az,rmax,rot?1:0])};
 add('st','star',-.95,.0065/r,ey+.02,.0065,H.c[0],H.c[1],r*1.6);add('dm','dreamer',.33,.021/rf,ey+.027,.0058,H.c[0],H.c[1],r*1.6);
 add('cr','cross',-.36,.0042/rf,ey-.022,.0085,H.c[0],H.c[1],r*1.6);add('ac','accent',.62,.0085/rf,ey-.029,.0075,H.c[0],H.c[1],r*1.6);
 const nh=Math.max(.03,ch-ny),nyc=(ny+ch)/2;
 add('mx','mmxxii',1.5,nh*.42*.33/rn,nyc,nh*.42,0,H.nz,rn*1.9);add('d2','dreamer2',-1.5,nh*.42*.5/rn,nyc,nh*.42,0,H.nz,rn*1.9,1);
 add('eg','eagle',0,1.05,nyc-.004,nh*.48,0,H.nz,rn*1.9);add('wg','eagle',Math.PI,1.15,ny+.03,.045,0,H.nz,rn*2.2);
 U.dcN.value=list.length;list.forEach((d,i)=>{U.dcA.value[i].set(d[0],d[1],d[2],d[3]);U.dcR.value[i].copy(R4(d[4]));U.dcC.value[i].set(d[5],d[6],d[7],d[8])});
 U.jw.value.set(H.c[0],H.c[1],ey-.01,r3DecOn('jw')?r:0);U.jwR.value.set(ch+.004,ey-.045,0,0);
 U.wrR.value.copy(R4(R3DR.wrist));U.wrOn.value.set(0,r3DecOn('wr')?1:0);
 ['gR','gL'].forEach((g,j)=>AN[g].forEach((p,i)=>U.lgP.value[j*8+i].set(p[0],p[1],p[2])));U.lgOn.value.set(r3DecOn('ll')?1:0,r3DecOn('lr')?1:0)}
const R3BD=[['','Originale','Original'],['sh','Rasata','Shaved'],['stb','Leggera','Stubble'],['gt','Pizzetto','Goatee'],['md','Corta','Medium'],['fl','Folta','Full']];
function r3BdPick(){const v=C.beard3d||'';return R3BD.some(x=>x[0]===v)?v:''}
function r3SetBd(v){C.beard3d=v;save();document.querySelectorAll('.r3bd button').forEach((b,i)=>b.classList.toggle('on',R3BD[i][0]===v));r3TatApply()}
async function r3BdApply(v,U){const i=R3BD.findIndex(x=>x[0]===r3BdPick());if(i<=0){U.bdSt.value=0;return}
 await r3Src('r3t_anch',R3B+'model/tattoo/anchors.js',()=>window.TATANCH);const AN=window.TATANCH[v.k];if(!AN||R3.view!==v)return;const H=AN.head,HD=(await r3Heads())[v.k],sk=r3Tint(HD.sk,v.k);
 U.bdH.value.set(H.c[0],H.c[1],H.ey,H.ch);U.bdR.value=H.r;U.bdSk.value.setRGB(sk[0]/255,sk[1]/255,sk[2]/255,R3.three.SRGBColorSpace);U.bdSt.value=i}
function r3TatPick(){const t=C.tat3d||{};return{d:R3T.some(x=>x[0]===t.d)?t.d:'',a:R3TA.some(x=>x[0]===t.a)?t.a:'b'}}
function r3TatRows(){const t=r3TatPick();return `<div class="r3hl">${R3L('Barba','Beard')}</div><div class="r3dec r3bd">${R3BD.map(([v,it,en])=>`<button class="${v===r3BdPick()?'on':''}" onclick="r3SetBd('${v}')">${R3L(it,en)}</button>`).join('')}</div>
 <div class="r3hl">${R3L('Tonalità della pelle','Skin tone')}</div><div class="segc r3pick r3tone">${R3TONE.map(([v,it,en])=>`<button class="${v===r3TonePick()?'on':''}" onclick="r3SetTone('${v}')">${R3L(it,en)}</button>`).join('')}</div>
 <div class="r3hl">${R3L('Shooting sleeve','Shooting sleeve')}</div><div class="segc r3pick r3sl">${R3SL.map(([v,it,en])=>`<button class="${v===r3SlPick().d?'on':''}" onclick="r3SetSl('${v}',null)">${R3L(it,en)}</button>`).join('')}</div>
 <div class="segc r3pick r3sla" style="${r3SlPick().d?'':'display:none'}">${R3TA.map(([a,it,en])=>`<button class="${a===r3SlPick().a?'on':''}" onclick="r3SetSl(null,'${a}')">${R3L(it,en)}</button>`).join('')}</div>
 <div class="r3hl">${R3L('Scarpe','Shoes')}</div><div class="segc r3pick r3shoe">${R3SH.map(([v,it,en])=>`<button class="${v===r3ShoePick()?'on':''}" onclick="r3SetShoe('${v}')">${R3L(it,en)}</button>`).join('')}</div>
 <div class="r3hl">${R3L('Fascia per la testa','Headband')}</div><div class="segc r3pick r3hb">${R3HB.map(([v,it,en])=>`<button class="${v===r3HbPick()?'on':''}" onclick="r3SetHb('${v}')">${R3L(it,en)}</button>`).join('')}</div>
 <div class="r3hl">${R3L('Maglia termica','Compression shirt')}</div><div class="segc r3pick r3shirt">${R3S.map(([v,it,en])=>`<button class="${v===r3ShirtPick()?'on':''}" onclick="r3SetShirt('${v}')">${R3L(it,en)}</button>`).join('')}</div>
 <div class="r3hl">${R3L('Calzamaglia 3/4','3/4 tights')}</div><div class="segc r3pick r3tight">${R3S.map(([v,it,en])=>`<button class="${v===r3TightPick()?'on':''}" onclick="r3SetTight('${v}')">${R3L(it,en)}</button>`).join('')}</div>
 <div class="segc r3pick r3tl" style="${r3TightPick()?'':'display:none'}">${R3TL.map(([v,it,en])=>`<button class="${v===r3TlPick()?'on':''}" onclick="r3SetTl('${v}')">${R3L(it,en)}</button>`).join('')}</div>
 <div class="r3hl">${R3L('Calzamaglia di serie','Built-in leggings')}</div><div class="segc r3pick r3bg">${R3BG.map(([v,it,en])=>`<button class="${v===r3BgPick()?'on':''}" onclick="r3SetBg('${v}')">${R3L(it,en)}</button>`).join('')}</div>
 <div class="r3hl">${R3L('Tatuaggi','Tattoos')}</div><div class="segc r3pick r3tat">${R3T.map(([d,it,en])=>`<button class="${d===t.d?'on':''}" onclick="r3SetTat('${d}',null)">${R3L(it,en)}</button>`).join('')}</div>
 <div class="segc r3pick r3arm" style="${t.d?'':'display:none'}">${R3TA.map(([a,it,en])=>`<button class="${a===t.a?'on':''}" onclick="r3SetTat(null,'${a}')">${R3L(it,en)}</button>`).join('')}</div>${r3DecRows()}`}
function r3SetTat(d,a){const t=r3TatPick();if(d!==null)t.d=d;if(a!==null)t.a=a;C.tat3d=t;save();
 document.querySelectorAll('.r3tat button').forEach((b,i)=>b.classList.toggle('on',R3T[i][0]===t.d));document.querySelectorAll('.r3arm button').forEach((b,i)=>b.classList.toggle('on',R3TA[i][0]===t.a));
 const ar=document.querySelector('.r3arm');ar&&(ar.style.display=t.d?'':'none');r3TatApply()}
async function r3TatU(k){R3.tatU=R3.tatU||{};if(R3.tatU[k])return R3.tatU[k];const THREE=R3.three;
 await r3Src('r3t_arms',R3B+'model/tattoo/arms.js',()=>window.TATARMS);const A=window.TATARMS[k],HD=(await r3Heads())[k],V=(a,b,c)=>Array.isArray(a)?new THREE.Vector3(a[0],a[1],a[2]):new THREE.Vector3(a||0,b||0,c||0),g=v=>Math.pow(v/255,1/1);
 const sk=HD.sk;return R3.tatU[k]={tS:{value:[V(A.R.S),V(A.L.S)]},tE:{value:[V(A.R.E),V(A.L.E)]},tW:{value:[V(A.R.W),V(A.L.W)]},tR:{value:[A.R.r,A.L.r]},
  tTex:{value:null},slOn:{value:new THREE.Vector2(0,0)},bdSt:{value:0},bdH:{value:new THREE.Vector4()},bdR:{value:.08},bdSk:{value:new THREE.Color()},dTex:{value:null},lgTex:{value:null},dhC:{value:[V(0,0,0),V(0,0,0)]},dhU:{value:[V(0,0,0),V(0,0,0)]},dhV:{value:[V(0,0,0),V(0,0,0)]},dhN:{value:[V(0,0,0),V(0,0,0)]},dhS:{value:[new THREE.Vector2(),new THREE.Vector2()]},dhR:{value:[new THREE.Vector4(),new THREE.Vector4()]},dhOn:{value:new THREE.Vector2()},
  dcA:{value:Array.from({length:10},()=>new THREE.Vector4())},dcR:{value:Array.from({length:10},()=>new THREE.Vector4())},dcC:{value:Array.from({length:10},()=>new THREE.Vector4())},dcN:{value:0},jw:{value:new THREE.Vector4()},jwR:{value:new THREE.Vector4()},
  wrOn:{value:new THREE.Vector2()},wrR:{value:new THREE.Vector4()},lgP:{value:Array.from({length:16},()=>new THREE.Vector3())},lgOn:{value:new THREE.Vector2()},skR:{value:new THREE.Vector3(1,1,1)},skOn:{value:0},slTex:{value:null},tOn:{value:new THREE.Vector2(0,0)},shOn:{value:0},tiOn:{value:0},tiLeg:{value:new THREE.Vector2(1,1)},bgOff:{value:new THREE.Vector2(0,0)},bgY:{value:new THREE.Vector2(A.G.blo||0,A.G.bhi||0)},bgA:{value:new THREE.Vector4(...(A.G.axR||[0,0,0,0]))},bgB:{value:new THREE.Vector4(...(A.G.axL||[0,0,0,0]))},bgR:{value:new THREE.Vector4(...(A.G.arR||[0,0]),...(A.G.arL||[0,0]))},bgSk:{value:new THREE.Color().setRGB(...(A.G.bsk||sk).map(v=>v/255),THREE.SRGBColorSpace)},tiCol:{value:new THREE.Color(0,0,0)},tiTrim:{value:new THREE.Color(0,0,0)},tiG:{value:new THREE.Vector3(A.G.hem,A.G.cr+.1,A.G.xm)},shN:{value:new THREE.Vector2(A.N.ny,A.N.nz)},shCol:{value:new THREE.Color(0,0,0)},shTrim:{value:new THREE.Color(0,0,0)},tMode:{value:0},tSkin:{value:new THREE.Vector2(g(sk[1])/g(sk[0]),g(sk[2])/g(sk[0]))},tSkV:{value:Math.max(sk[0],sk[1],sk[2])/255}}}
const R3BDV=`uniform float bdSt;uniform vec4 bdH;uniform float bdR;uniform vec3 bdSk;\nfloat bdHash(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}
float bdN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(bdHash(i),bdHash(i+vec3(1,0,0)),f.x),mix(bdHash(i+vec3(0,1,0)),bdHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(bdHash(i+vec3(0,0,1)),bdHash(i+vec3(1,0,1)),f.x),mix(bdHash(i+vec3(0,1,1)),bdHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* beard region in head-cylinder coords (angle around the head axis, height): 1 stubble, 2 goatee+moustache, 3 medium, 4 full; edges jittered by noise */
float bdMask(vec3 p,float st){vec2 d=p.xz-bdH.xy;float r=length(d);if(r>bdR*1.7||r<1e-4)return 0.;float th=atan(d.x,d.y),a=abs(th);float ey=bdH.z,ch=bdH.w,F=ey-ch;
 if(a>1.6||p.y>ey-.002||p.y<ch-.09)return 0.;float ym=ch+.36*F,yn=ch+.53*F,jt=(bdN(p*260.)-.5)*.006,e=.005;
 float yj=ch+.004+(ey-.045-ch)*pow(min(a/1.65,1.),1.6);float lips=smoothstep(.39,.33,a)*smoothstep(ym-.0105,ym-.0085,p.y)*(1.-smoothstep(ym+.004,ym+.006,p.y));float m=0.;
 float mb=ym+.003-.007*smoothstep(.18,.44,a),mt=yn-.004-.006*smoothstep(.12,.44,a);
 float mu=(1.-smoothstep(.42,.47,a+jt*8.))*smoothstep(mb-.002,mb+.002,p.y)*(1.-smoothstep(mt-.003+jt,mt+.001+jt,p.y));
 if(st<1.5||st>2.5){float ext=st>3.5?.034:(st>2.5?.02:.013);float top=ym+.004+(ey-.012-ym-.004)*smoothstep(.3,1.3,a)+(st>3.5?.007:0.)+jt;
  float lo=yj-ext*(1.-.6*smoothstep(1.,1.5,a))+jt*1.5;m=smoothstep(lo-e,lo+e,p.y)*(1.-smoothstep(top-e,top+e*.6,p.y));
  m=max(m,mu);m*=1.-smoothstep(1.15,1.52,a+jt*6.)*(st>3.5?.2:.7);}
 else{float wv=.2+.18*smoothstep(yj-.012,ym-.008,p.y)+jt*4.;float c1=(1.-smoothstep(wv-.03,wv+.02,a))*smoothstep(yj-.017+jt,yj-.009+jt,p.y)*(1.-smoothstep(ym-.009,ym-.005,p.y));
  float cn=smoothstep(.27,.32,a)*(1.-smoothstep(.41,.46,a))*smoothstep(ym-.013,ym-.009,p.y)*(1.-smoothstep(mb,mb+.004,p.y));m=max(c1,max(mu,cn));}
 return clamp(m,0.,1.)*(1.-lips);}\n`;
const R3TGL=`
uniform vec3 tS[2];uniform vec3 tE[2];uniform vec3 tW[2];uniform float tR[2];uniform sampler2D tTex;uniform vec2 tOn;uniform float tMode;uniform vec2 tSkin;uniform float tSkV;varying vec3 vMP;
float shM=0.;uniform float bdSt;uniform vec4 bdH;uniform float bdR;uniform vec3 bdSk;
float bdHash(vec3 q){return fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);}
float bdN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(bdHash(i),bdHash(i+vec3(1,0,0)),f.x),mix(bdHash(i+vec3(0,1,0)),bdHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(bdHash(i+vec3(0,0,1)),bdHash(i+vec3(1,0,1)),f.x),mix(bdHash(i+vec3(0,1,1)),bdHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* beard region in head-cylinder coords (angle around the head axis, height): 1 stubble, 2 goatee+moustache, 3 medium, 4 full; edges jittered by noise */
float bdMask(vec3 p,float st){vec2 d=p.xz-bdH.xy;float r=length(d);if(r>bdR*1.7||r<1e-4)return 0.;float th=atan(d.x,d.y),a=abs(th);float ey=bdH.z,ch=bdH.w,F=ey-ch;
 if(a>1.6||p.y>ey-.002||p.y<ch-.09)return 0.;float ym=ch+.36*F,yn=ch+.53*F,jt=(bdN(p*260.)-.5)*.006,e=.005;
 float yj=ch+.004+(ey-.045-ch)*pow(min(a/1.65,1.),1.6);float lips=smoothstep(.39,.33,a)*smoothstep(ym-.0105,ym-.0085,p.y)*(1.-smoothstep(ym+.004,ym+.006,p.y));float m=0.;
 float mb=ym+.003-.007*smoothstep(.18,.44,a),mt=yn-.004-.006*smoothstep(.12,.44,a);
 float mu=(1.-smoothstep(.42,.47,a+jt*8.))*smoothstep(mb-.002,mb+.002,p.y)*(1.-smoothstep(mt-.003+jt,mt+.001+jt,p.y));
 if(st<1.5||st>2.5){float ext=st>3.5?.034:(st>2.5?.02:.013);float top=ym+.004+(ey-.012-ym-.004)*smoothstep(.3,1.3,a)+(st>3.5?.007:0.)+jt;
  float lo=yj-ext*(1.-.6*smoothstep(1.,1.5,a))+jt*1.5;m=smoothstep(lo-e,lo+e,p.y)*(1.-smoothstep(top-e,top+e*.6,p.y));
  m=max(m,mu);m*=1.-smoothstep(1.15,1.52,a+jt*6.)*(st>3.5?.2:.7);}
 else{float wv=.2+.18*smoothstep(yj-.012,ym-.008,p.y)+jt*4.;float c1=(1.-smoothstep(wv-.03,wv+.02,a))*smoothstep(yj-.017+jt,yj-.009+jt,p.y)*(1.-smoothstep(ym-.009,ym-.005,p.y));
  float cn=smoothstep(.27,.32,a)*(1.-smoothstep(.41,.46,a))*smoothstep(ym-.013,ym-.009,p.y)*(1.-smoothstep(mb,mb+.004,p.y));m=max(c1,max(mu,cn));}
 return clamp(m,0.,1.)*(1.-lips);}
uniform sampler2D dTex;uniform sampler2D lgTex;uniform vec3 dhC[2];uniform vec3 dhU[2];uniform vec3 dhV[2];uniform vec3 dhN[2];uniform vec2 dhS[2];uniform vec4 dhR[2];uniform vec2 dhOn;
uniform vec4 dcA[10];uniform vec4 dcR[10];uniform vec4 dcC[10];uniform float dcN;uniform vec4 jw;uniform vec4 jwR;uniform vec2 wrOn;uniform vec4 wrR;uniform vec3 lgP[16];uniform vec2 lgOn;
float dInk(vec4 r,float a,float b){vec2 uv=vec2(mix(r.x,r.z,a*.5+.5),1.-mix(r.w,r.y,b*.5+.5));return 1.-texture2D(dTex,uv).r;}
float decals(vec3 p){float ik=0.;
 for(int i=0;i<2;i++){if((i==0?dhOn.x:dhOn.y)<.5)continue;vec3 q=p-dhC[i];float a=dot(q,dhU[i])/dhS[i].x,b=dot(q,dhV[i])/dhS[i].y,h=dot(q,dhN[i]);
  if(abs(a)<1.&&abs(b)<1.&&h>-.013&&h<.02)ik=max(ik,dInk(dhR[i],a,-b));}
 for(int i=0;i<10;i++){if(float(i)>=dcN)break;vec4 A=dcA[i],C=dcC[i];vec2 d=p.xz-C.xy;float r=length(d);if(r>C.z||r<1e-4)continue;float th=atan(d.x,d.y);float dt=mod(th-A.x+3.14159265,6.2831853)-3.14159265;
  float a=dt/A.y,b=(p.y-A.z)/A.w;if(abs(a)<1.&&abs(b)<1.){if(C.w>.5){float t=a;a=-b;b=t;}ik=max(ik,dInk(dcR[i],a,b));}}
 if(jw.w>0.){vec2 d=p.xz-jw.xy;float r=length(d);if(r<jw.w*1.7&&p.y<jw.z){float th=atan(d.x,d.y);float a=th/1.65;if(abs(a)<1.){float yj=jwR.x+(jwR.y-jwR.x)*pow(abs(a),1.6);float b=(p.y-yj)/.0065;if(abs(b)<1.)ik=max(ik,dInk(jwR.zwzw*0.+vec4(0.0,0.61673,0.41357,0.72702),a,b));}}}
 return ik;}
float wrInk(vec3 p,vec3 S,vec3 E,vec3 W,float R,float sg){vec3 a1=E-S;float l1=length(a1);vec3 a2=W-E;float l2=length(a2);vec3 d2=a2/l2;float t2=dot(p-E,d2);
 if(t2<0.||t2>l2-.008)return 0.;vec3 c=E+d2*t2;float D=length(p-c);if(D>R*1.3)return 0.;float s=(l1+t2)/(l1+l2);float s0=.74,s1=.985;if(s<s0)return 0.;
 vec3 lat=vec3(sg,0.,0.);vec3 rf=normalize(lat-dot(lat,d2)*d2);vec3 fr=cross(d2,rf);if(fr.z<0.)fr=-fr;vec3 w=p-c;float ph=atan(dot(w,rf),dot(w,fr));float a=-sg*ph/.95;if(abs(a)>1.)return 0.;
 float b=1.-2.*(s-s0)/(s1-s0);return dInk(wrR,a,b);}
float lgInk(vec3 p){float sg=p.x>0.?1.:-1.;if((sg>0.?lgOn.x:lgOn.y)<.5)return 0.;int o=sg>0.?0:8;
 for(int i=0;i<7;i++){vec3 A=lgP[o+i],B=lgP[o+i+1];if(p.y<A.y||p.y>B.y)continue;float t=(p.y-A.y)/(B.y-A.y);vec2 c=mix(A.xz,B.xz,t);vec2 w=p.xz-c;if(length(w)>.12)return 0.;
  float ph=atan(w.y,sg*w.x);float u=.5-sg*ph/3.6;float al=1.-smoothstep(.43,.5,abs(u-.5));float v=(p.y-lgP[o].y)/(lgP[o+7].y-lgP[o].y);
  return (1.-texture2D(lgTex,vec2(u,v)).r)*al;}return 0.;}
uniform vec3 skR;uniform float skOn;uniform vec2 slOn;uniform sampler2D slTex;float bgM=0.;varying vec3 vBgN;varying float vBgW;uniform float tiOn;uniform vec2 tiLeg;uniform vec2 bgOff;uniform vec2 bgY;uniform vec4 bgA;uniform vec4 bgB;uniform vec4 bgR;uniform vec3 bgSk;uniform vec3 tiG;uniform vec3 tiCol;uniform vec3 tiTrim;uniform float shOn;uniform vec2 shN;uniform vec3 shCol;uniform vec3 shTrim;
float shArm(vec3 p,vec3 S,vec3 E,float R){vec3 a=E-S;float l=length(a);vec3 d=a/l;float t=dot(p-S,d);float D=length(p-S-d*clamp(t,0.,l));
 if(D>R*1.15)return -1.;float e=.52*l;return t<e?(t>e-.011?2.:1.):0.;}
vec4 slCol(vec3 p,vec3 S,vec3 E,vec3 W,float R,float sg){
 vec3 a1=E-S;float l1=length(a1);vec3 d1=a1/l1;float t1=dot(p-S,d1);vec3 c1=S+d1*clamp(t1,0.,l1);float D1=length(p-c1);
 vec3 a2=W-E;float l2=length(a2);vec3 d2=a2/l2;float t2=dot(p-E,d2);vec3 c2=E+d2*clamp(t2,0.,l2);float D2=length(p-c2);
 if(t2>l2-.008)return vec4(0.);float s;vec3 c;vec3 d;float D;if(D1<D2){s=clamp(t1,0.,l1)/(l1+l2);c=c1;d=d1;D=D1;}else{s=(l1+clamp(t2,0.,l2))/(l1+l2);c=c2;d=d2;D=D2;}
 float s0=.2;if(s<s0||D>R*1.3)return vec4(0.);vec3 lat=vec3(sg,0.,0.);vec3 rf=normalize(lat-dot(lat,d)*d);vec3 fr=cross(d,rf);if(fr.z<0.)fr=-fr;vec3 w=p-c;
 float u=atan(dot(w,rf),dot(w,fr))/6.2831853+.5;float v=.045+(s-s0)/(1.-s0)*.925;return vec4(texture2D(slTex,vec2(u,1.-v)).rgb,1.);}
float tatInk(vec3 p,vec3 S,vec3 E,vec3 W,float R,float sg){
 vec3 a1=E-S;float l1=length(a1);vec3 d1=a1/l1;float t1=dot(p-S,d1);vec3 c1=S+d1*clamp(t1,0.,l1);float D1=length(p-c1);
 vec3 a2=W-E;float l2=length(a2);vec3 d2=a2/l2;float t2=dot(p-E,d2);vec3 c2=E+d2*clamp(t2,0.,l2);float D2=length(p-c2);
 if(t1<-.03||t2>l2-.012)return 0.;
 float s;vec3 c;vec3 d;float D;if(D1<D2){s=clamp(t1,0.,l1)/(l1+l2);c=c1;d=d1;D=D1;}else{s=(l1+clamp(t2,0.,l2))/(l1+l2);c=c2;d=d2;D=D2;}
 if(D>R)return 0.;
 vec3 lat=vec3(sg,0.,0.);vec3 rf=normalize(lat-dot(lat,d)*d);vec3 fr=cross(d,rf);if(fr.z<0.)fr=-fr;vec3 w=p-c;float ph=atan(dot(w,fr),dot(w,rf));
 float u;float al=1.;if(tMode>.5){u=fract(.25-sg*ph/6.2831853);}else{u=.5-sg*ph/3.6;al=1.-smoothstep(.43,.5,abs(u-.5));}
 float ink=1.-texture2D(tTex,vec2(u,1.-clamp(s,0.,1.))).r;ink=smoothstep(.12,.9,ink);
 return ink*al*(1.-smoothstep(.8,1.,D/R))*smoothstep(-.03,0.,t1)*(1.-smoothstep(l2-.03,l2-.012,t2));}
`;
function r3TatInject(sh,U){Object.assign(sh.uniforms,U);
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+R3BDV+'varying vec3 vMP;varying vec3 vBgN;varying float vBgW;uniform vec2 bgOff;uniform vec2 bgY;uniform vec4 bgA;uniform vec4 bgB;uniform vec4 bgR;').replace('#include <begin_vertex>',`#include <begin_vertex>
{float st=bdSt-1.;if(st>2.5){float bm=bdMask(transformed,st);bm=bm*bm*(3.-2.*bm);bm*=bm;transformed+=normalize(objectNormal)*bm*(st>3.5?.0055+.0028*bdN(transformed*320.):.0022+.0008*bdN(transformed*420.));}}vMP=transformed;vBgW=0.;vBgN=vec3(0.,0.,1.);{vec3 p=transformed;float sd=p.x>0.?bgOff.x:bgOff.y;vec4 ax=p.x>0.?bgA:bgB;vec2 ar=p.x>0.?bgR.xy:bgR.zw;float dy=p.y-bgY.x;
 vec3 rd=vec3(p.x-ax.x-ax.z*dy,0.,p.z-ax.y-ax.w*dy);float dl=length(rd);float rr=max(ar.x+ar.y*dy,ar.x);
 if(sd>.5&&dl<rr*1.6+.01&&dl>1e-4){vBgW=smoothstep(-.08,-.045,dy)*(1.-smoothstep(.02,.034,dy));vBgN=normalize(normalMatrix*(rd/dl));}}`);
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+R3TGL).replace('#include <map_fragment>',`#include <map_fragment>
 if(tOn.x+tOn.y>0.){vec3 sc=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(1./2.2));float skm=1.-smoothstep(.07,.17,length(vec2(sc.g/sc.r,sc.b/sc.r)-tSkin));
  float ik=0.;if(tOn.x>0.)ik=max(ik,tatInk(vMP,tS[0],tE[0],tW[0],tR[0],1.));if(tOn.y>0.)ik=max(ik,tatInk(vMP,tS[1],tE[1],tW[1],tR[1],-1.));
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.05,.055,.07)+vec3(.004,.005,.008),ik*skm*.95);}
 if(dhOn.x+dhOn.y+dcN+jw.w+wrOn.x+wrOn.y+lgOn.x+lgOn.y>0.){vec3 sc7=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(1./2.2));float sk7=1.-smoothstep(.1,.2,length(vec2(sc7.g/sc7.r,sc7.b/sc7.r)-tSkin));
  float k7=decals(vMP);if(wrOn.x>0.)k7=max(k7,wrInk(vMP,tS[0],tE[0],tW[0],tR[0],1.));if(wrOn.y>0.)k7=max(k7,wrInk(vMP,tS[1],tE[1],tW[1],tR[1],-1.));k7=max(k7,lgInk(vMP));
  k7=smoothstep(.12,.85,k7);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.05,.055,.07)+vec3(.004,.005,.008),k7*sk7*.95);}
 if(slOn.x+slOn.y>0.){vec3 c5=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(1./2.2));float mx5=max(c5.r,max(c5.g,c5.b)),mn5=min(c5.r,min(c5.g,c5.b));float sk5=smoothstep(.09,.17,(mx5-mn5)/max(mx5,.02))*step(c5.b,c5.r)*smoothstep(.3*tSkV,.5*tSkV,mx5);
  vec4 q=vec4(0.);if(slOn.x>0.)q=slCol(vMP,tS[0],tE[0],tW[0],tR[0],1.);if(q.a<.5&&slOn.y>0.)q=slCol(vMP,tS[1],tE[1],tW[1],tR[1],-1.);
  if(q.a>.5){diffuseColor.rgb=mix(diffuseColor.rgb,q.rgb,sk5);shM=max(shM,sk5);}}
 if(shOn>.5){vec3 sc2=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(1./2.2));float mx=max(sc2.r,max(sc2.g,sc2.b)),mn=min(sc2.r,min(sc2.g,sc2.b));float sk2=smoothstep(.09,.17,(mx-mn)/max(mx,.02))*step(sc2.b,sc2.r)*smoothstep(.3*tSkV,.5*tSkV,mx);
  vec3 p=vMP;float a1=shArm(p,tS[0],tE[0],tR[0]),a2=shArm(p,tS[1],tE[1],tR[1]);float ny=shN.x+(p.z<shN.y?.012:-.014);float on=0.,tr=0.;
  if(a1>=0.||a2>=0.){float a=max(a1,a2);on=a>.5?1.:0.;tr=a>1.5?1.:0.;}
  else if(p.y<ny&&p.y>tS[0].y-.6&&abs(p.x)<abs(tS[0].x)+.03){on=1.;tr=p.y>ny-.01?1.:0.;}
  float m=on*sk2;shM=m;diffuseColor.rgb=mix(diffuseColor.rgb,mix(shCol,shTrim,tr),m);}
 if(bgOff.x+bgOff.y>0.){vec3 p=vMP;float sd=p.x>0.?bgOff.x:bgOff.y;vec4 ax=p.x>0.?bgA:bgB;vec2 ar=p.x>0.?bgR.xy:bgR.zw;float dy=p.y-bgY.x;float rr=max(ar.x+ar.y*dy,ar.x);float dl=length(p.xz-vec2(ax.x+ax.z*dy,ax.y+ax.w*dy));
  float rf=mix(1.55,1.08,smoothstep(bgY.y-.06,bgY.y-.02,p.y));if(sd>.5&&p.y>bgY.x-.14&&p.y<bgY.y+.05&&dl<rr*rf+.006){
  vec3 c4=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(1./2.2));float mx4=max(c4.r,max(c4.g,c4.b)),mn4=min(c4.r,min(c4.g,c4.b));
  float fab=1.-smoothstep(.09,.17,(mx4-mn4)/max(mx4,.02))*step(c4.b,c4.r)*smoothstep(.3*tSkV,.5*tSkV,mx4);fab=max(fab,smoothstep(-.14,-.015,dy));diffuseColor.rgb=mix(diffuseColor.rgb,bgSk*.84,fab);shM=max(shM,fab);bgM=max(bgM,fab);}}
 if(tiOn>.5){vec3 sc3=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(1./2.2));float mx3=max(sc3.r,max(sc3.g,sc3.b)),mn3=min(sc3.r,min(sc3.g,sc3.b));float sk3=smoothstep(.09,.17,(mx3-mn3)/max(mx3,.02))*step(sc3.b,sc3.r)*smoothstep(.3*tSkV,.5*tSkV,mx3);
  vec3 p=vMP;if(p.y>tiG.x&&p.y<tiG.y&&abs(p.x)<tiG.z&&(p.x>0.?tiLeg.x:tiLeg.y)>.5){float m3=sk3;shM=max(shM,m3);diffuseColor.rgb=mix(diffuseColor.rgb,p.y<tiG.x+.013?tiTrim:tiCol,m3);}}
 if(bdSt>.5){vec3 p=vMP;vec2 d=p.xz-bdH.xy;float rr=length(d),ey=bdH.z,ch=bdH.w,F=ey-ch;float a=abs(atan(d.x,d.y));float ym=ch+.36*F,yn=ch+.53*F;
  if(rr<bdR*1.7&&a<1.6&&p.y<yn+.004&&p.y>ch-.09&&!(a<.37&&p.y>ym-.0095&&p.y<ym+.0055)){vec3 c8=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(1./2.2));float br=max(c8.r,max(c8.g,c8.b));
   float hr=1.-smoothstep(.38*tSkV,.6*tSkV,br);diffuseColor.rgb=mix(diffuseColor.rgb,bdSk*(.82+.18*bdHash(floor(p*400.))),hr);}
  float st=bdSt-1.;if(st>.5){float m=bdMask(p,st);if(m>0.){
   float sx=p.x*1300.,sz=p.z*1300.;float strand=bdHash(floor(vec3(sx,p.y*260.+bdHash(floor(vec3(sx,0.,sz)))*7.,sz)));float fine=bdHash(floor(p*1500.));float curl=bdN(p*900.);
   vec3 dk=vec3(.014,.010,.008),br=vec3(.05,.034,.024);vec3 hc=mix(dk,br,strand*strand*.8+curl*.2);
   if(st<1.5){float dot2=step(.38,fine)*(.55+.45*strand);float al=m*dot2*.7;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.22+dk,al);}
   else{float dens=st<2.5?.92:(st<3.5?.86:.97);float cov=smoothstep(0.,.55,m);
    float al=clamp(cov*(dens-.25*(1.-strand)*(1.-m)),0.,1.);vec3 under=diffuseColor.rgb*mix(1.,.3,smoothstep(0.,.4,m));
    diffuseColor.rgb=mix(under,hc*(st>3.5?.85+.3*curl:1.),al);}
   shM=max(shM,m*.85);}}}
 if(skOn>.5){vec3 c6=pow(max(diffuseColor.rgb,vec3(1e-4)),vec3(1./2.2));float m6=(1.-smoothstep(.13,.24,length(vec2(c6.g/c6.r,c6.b/c6.r)-tSkin)))*smoothstep(.1*tSkV,.25*tSkV,c6.r)*smoothstep(-.01,.02,c6.r-c6.b);diffuseColor.rgb*=mix(vec3(1.),skR,m6);}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.72,shM);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,max(shM*.7,bgM)));normal=normalize(mix(normal,normalize(vBgN),vBgW*bgM));')}
const R3TM=new WeakSet();function r3TatMat(mat,U,key){if(R3TM.has(mat))return mat;R3TM.add(mat);const prev=mat.onBeforeCompile;mat.onBeforeCompile=(sh,r)=>{prev&&prev.call(mat,sh,r);r3TatInject(sh,U)};mat.customProgramCacheKey=()=>key;mat.needsUpdate=true;return mat}
async function r3TatApply(){const v=R3.view;if(!v||!v.tu)return;const t=r3TatPick(),THREE=R3.three,U=v.tu;
 /* compression undershirt (short sleeves) painted on the visible skin from the neck to mid upper arm, under the tank top */
 const shv=r3ShirtPick();U.shOn.value=shv?1:0;if(shv==='k'){U.shCol.value.setRGB(.014,.014,.016);U.shTrim.value.setRGB(.2,.2,.21)}else if(shv==='w'){U.shCol.value.setRGB(.78,.78,.8);U.shTrim.value.setRGB(.32,.32,.34)}
 /* 3/4 compression tights painted on the visible leg skin from the shorts down to mid-calf */
 /* R / +x = the character's left */const tl=r3TlPick(),bg=r3BgPick();U.tiLeg.value.set(tl==='sx'||tl==='b'?1:0,tl==='dx'||tl==='b'?1:0);U.bgOff.value.set(bg==='sx'||bg==='b'?1:0,bg==='dx'||bg==='b'?1:0);
 const tr=r3ToneRatio(v.k);U.skOn.value=tr?1:0;if(tr)U.skR.value.set(tr[0],tr[1],tr[2]);
 r3DecApply(v,U);r3BdApply(v,U);
 const sl=r3SlPick();if(!sl.d)U.slOn.value.set(0,0);else{R3.sltex=R3.sltex||{};let st=R3.sltex[sl.d];if(!st){st=await new THREE.TextureLoader().loadAsync(R3B+'model/tattoo/'+sl.d+'.jpg');st.colorSpace=THREE.SRGBColorSpace;st.wrapS=THREE.RepeatWrapping;st.generateMipmaps=false;st.minFilter=THREE.LinearFilter;R3.sltex[sl.d]=st}
  if(R3.view!==v)return;U.slTex.value=st;U.slOn.value.set(sl.a==='sx'||sl.a==='b'?1:0,sl.a==='dx'||sl.a==='b'?1:0)}
 const tiv=r3TightPick();U.tiOn.value=tiv?1:0;if(tiv==='k'){U.tiCol.value.setRGB(.014,.014,.016);U.tiTrim.value.setRGB(.2,.2,.21)}else if(tiv==='w'){U.tiCol.value.setRGB(.78,.78,.8);U.tiTrim.value.setRGB(.32,.32,.34)}
 if(!t.d){U.tOn.value.set(0,0);return}
 R3.ttex=R3.ttex||{};let tx=R3.ttex[t.d];if(!tx){tx=await new THREE.TextureLoader().loadAsync(R3B+'model/tattoo/'+t.d+'.jpg');tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;tx.magFilter=THREE.LinearFilter;tx.wrapS=THREE.RepeatWrapping;R3.ttex[t.d]=tx}
 if(r3TatPick().d!==t.d||R3.view!==v)return;U.tTex.value=tx;U.tMode.value=t.d==='t1'?1:0;
 /* R = +x arm = the character's left */U.tOn.value.set(t.a==='sx'||t.a==='b'?1:0,t.a==='dx'||t.a==='b'?1:0)}
/* 3D bust snapshot used in place of the 2D portrait next to the attributes (C.p3d, with the look signature in C.p3dK) */
function r3Sig(){return JSON.stringify([C.role,r3Pick(),r3HairPick(),r3TonePick(),C.tat3d||0,C.dec3d||0,C.shirt3d||0,C.tights3d||0,C.tleg3d||0,C.base3d||0,C.hb3d||0,C.shoe3d||0,C.sl3d||0,C.beard3d||0,3])}
function r3Snap(v){if(!v||R3.view!==v||!C)return;try{const THREE=R3.three,r=v.r,cam=v.cam,H=ROLES[myRole()].h/100,sz=new THREE.Vector2();r.getSize(sz);const pr=r.getPixelRatio(),fov=cam.fov,asp=cam.aspect,yaw=v.pivot.rotation.y;
 r.setPixelRatio(1);r.setSize(256,256,false);cam.aspect=1;cam.fov=24;cam.updateProjectionMatrix();v.pivot.rotation.y=.32;cam.position.set(0,H*.9,1.02);cam.lookAt(0,H*.895,0);r.render(v.sc,cam);
 let url=r.domElement.toDataURL('image/webp',.86);if(!url.startsWith('data:image/webp'))url=r.domElement.toDataURL('image/png');
 /* full body for the player card */
 let urlB='';try{r.setSize(200,320,false);cam.aspect=200/320;cam.fov=24;cam.updateProjectionMatrix();const dB=H*.6/Math.tan(12*Math.PI/180);cam.position.set(0,H*.5,dB);cam.lookAt(0,H*.5,0);r.render(v.sc,cam);
  urlB=r.domElement.toDataURL('image/webp',.86);if(!urlB.startsWith('data:image/webp'))urlB=r.domElement.toDataURL('image/png')}catch(e){}r.setPixelRatio(pr);r.setSize(sz.x,sz.y,false);cam.aspect=asp;cam.fov=fov;cam.updateProjectionMatrix();v.pivot.rotation.y=yaw;
 if(url&&url.length>2000){C.p3d=url;if(urlB&&urlB.length>2000)C.p3dB=urlB;C.p3dK=r3Sig();save()}}catch(e){console.error(e)}}
function r3SnapSoon(v,ms){clearTimeout(R3.snapT);R3.snapT=setTimeout(()=>{const w=v||R3.view;if(!w)return;Promise.resolve(w.ready).then(()=>{setTimeout(()=>{r3Snap(w);if(w.bg)r3BgDone(w)},120)})},ms||700)}
/* when a card needs the bust and no 3D view is open, mount a hidden one, snapshot it and close it */
function r3BgDone(v){if(R3.view===v)r3Stop();const b=document.getElementById('r3v');if(b&&b.dataset.bg)b.remove();R3.force=R3.bgPrevForce||0;R3.bgBusy=0;if(typeof render==='function'&&ui.screen!=='look')render()}
function r3BgSnap(){if(R3.bgBusy||R3.view||!C||document.getElementById('r3v'))return;const sg=r3Sig();R3.bgTry=R3.bgTry||{};if((R3.bgTry[sg]=(R3.bgTry[sg]||0)+1)>2)return;if(!window.DecompressionStream)return;R3.bgBusy=1;R3.bgPrevForce=R3.force;R3.force=1;
 const b=document.createElement('div');b.id='r3v';b.dataset.bg='1';b.style.cssText='position:fixed;left:-2000px;top:0;width:256px;height:256px;opacity:0;pointer-events:none';document.body.appendChild(b);
 r3Mount().then(()=>{const v=R3.view;if(v&&v.box===b){v.bg=1;r3SnapSoon(v,300)}else{b.remove();R3.force=R3.bgPrevForce||0;R3.bgBusy=0}}).catch(()=>{b.remove();R3.bgBusy=0})}
function r3Bust(cls){if(!C)return'';const ok=C.p3d&&C.p3dK===r3Sig();if(!ok)setTimeout(r3BgSnap,50);return C.p3d?`<div class="${cls} p3dw"><img alt="" src="${C.p3d}"></div>`:''}
function r3Stop(){const v=R3.view;if(!v)return;cancelAnimationFrame(v.raf);v.ro&&v.ro.disconnect();v.r.dispose();v.r.domElement.remove();R3.view=null}
function r3Zoom(d){const v=R3.view;if(v){v.zoom=Math.max(.55,Math.min(7,v.zoom*(d>0?1.22:1/1.22)));v.idle=0;v.free=1}}
function r3Crt(){try{return localStorage.getItem('hb_r3crt')==='1'}catch(e){return false}}
function r3CrtT(){const on=!r3Crt();try{localStorage.setItem('hb_r3crt',on?'1':'0')}catch(e){}const o=document.getElementById('r3crt'),b=document.getElementById('r3crtB');o&&o.classList.toggle('on',on);b&&b.classList.toggle('on',on)}
function r3Auto(){try{return localStorage.getItem('hb_r3auto')==='1'}catch(e){return false}}
function r3Go(){try{localStorage.setItem('hb_r3auto','1')}catch(e){}const a=document.getElementById('r3ask');if(a)a.outerHTML=`<div class="r3load" id="r3load">${R3L('Carico il modello 3D…','Loading the 3D model…')}</div>`;R3.force=1;r3Mount()}
async function r3Mount(){if(!C)return;const bgb=document.querySelector('#r3v[data-bg]'),box0=document.getElementById('r3v');if(bgb&&box0!==bgb){if(R3.view&&R3.view.box===bgb)r3Stop();bgb.remove();R3.bgBusy=0;R3.force=R3.bgPrevForce||R3.force}const box=document.getElementById('r3v');if(!box){r3Stop();return}if(!r3Auto()&&!R3.force)return;const k=r3Pick(),hs=r3HairPick(),vk=k+'|'+r3TonePick()+'|'+hs;if(R3.view&&R3.view.box===box&&R3.view.vk===vk)return;const keep=R3.view&&R3.view.box===box?{yaw:R3.view.yaw,zoom:R3.view.zoom,pitch:R3.view.pitch,tg:R3.view.tg,free:R3.view.free}:null;r3Stop();
 const ld=document.getElementById('r3load');
 try{if(!R3.three)R3.three=await import('./arena3pt/three.module.min.js');const THREE=R3.three;
  if(keep&&!document.getElementById('r3load'))box.insertAdjacentHTML('afterbegin',`<div class="r3load" id="r3load">${R3L('Cambio i capelli…','Changing the hair…')}</div>`);
  const M=hs?await r3Bald(k):await r3Geom(k),HM=hs?await r3Hair(hs,k):null;if(!document.body.contains(box)||r3HairPick()!==hs||r3Pick()!==k||vk!==k+'|'+r3TonePick()+'|'+hs)return;const ld2=document.getElementById('r3load');ld2&&ld2.remove();
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(1.6,devicePixelRatio||1));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;box.prepend(r.domElement);
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff6e8,0x2a3a30,1.35));const kl=new THREE.DirectionalLight(0xffffff,2.4);kl.position.set(1.6,3,2.6);sc.add(kl);const rl=new THREE.DirectionalLight(0xbfd8ff,1.1);rl.position.set(-2.2,2,-2);sc.add(rl);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(.75,48),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28}));fl.rotation.x=-Math.PI/2;sc.add(fl);
  const H=ROLES[myRole()].h/100,s=H/M.h;if(hs){const sc0=HM.scalp;M.skin.copy(sc0?new THREE.Color().setRGB(sc0[0]/255,sc0[1]/255,sc0[2]/255,THREE.SRGBColorSpace):(()=>{const t=r3Tint(M.HD.sk,k);return new THREE.Color().setRGB(t[0]/255,t[1]/255,t[2]/255,THREE.SRGBColorSpace)})())}
  const TU=await r3TatU(k);if(!document.body.contains(box))return;r3TatMat(M.mat,TU,hs?'bald+tat':'tat');
  const mesh=new THREE.Mesh(M.g,M.mat);mesh.scale.setScalar(s);const pivot=new THREE.Group();pivot.add(mesh);let hmesh=null;if(HM){hmesh=new THREE.Mesh(HM.g,HM.mat);hmesh.scale.setScalar(s);pivot.add(hmesh)}sc.add(pivot);
  const cam=new THREE.PerspectiveCamera(28,1,.05,30);const v=R3.view={box,k,vk,tu:TU,mesh,hmesh,r,sc,cam,pivot,raf:0,yaw:keep?keep.yaw:.5,zoom:keep?keep.zoom:1,pitch:keep&&keep.pitch!=null?keep.pitch:.03,tg:keep&&keep.tg?keep.tg:[0,H*.52,0],free:keep?keep.free:0,drag:null,last:performance.now(),idle:0};v.ready=Promise.all([r3TatApply(),r3HbApply(v),r3ShoeApply(v)]).catch(e=>console.error(e)).then(()=>r3SnapSoon(v,400));
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;r.setSize(w,h,false);r.domElement.style.width='100%';r.domElement.style.height='100%';cam.aspect=w/h;cam.updateProjectionMatrix()};size();
  if(window.ResizeObserver){v.ro=new ResizeObserver(size);v.ro.observe(box)}
  const el=r.domElement;el.style.touchAction='none';const pts=new Map();let pd=0,pm=null,lastTap=0,btn=0;
  /* free camera: 1 finger orbits (yaw + pitch), 2 fingers pinch-zoom and pan, double tap recenters; mouse: drag orbit, right/shift drag pan, wheel zoom */
  const clampT=()=>{const t=v.tg;t[0]=Math.max(-.7,Math.min(.7,t[0]));t[1]=Math.max(.02,Math.min(H*1.02,t[1]));t[2]=Math.max(-.6,Math.min(.6,t[2]))};
  const pan=(dx,dy)=>{const k=(4.2/v.zoom)*2*Math.tan(cam.fov*Math.PI/360)/Math.max(1,el.clientHeight),cp=Math.cos(v.pitch),sp=Math.sin(v.pitch);
   v.tg[0]-=dx*k;v.tg[1]+=dy*k*cp;v.tg[2]+=dy*k*sp;clampT();v.free=1};
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);btn=e.button;v.idle=0;
   if(pts.size===1){const now=performance.now();if(now-lastTap<300){v.tg=[0,H*.52,0];v.zoom=1;v.pitch=.03;v.free=0}lastTap=now}pm=null});
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const pr=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);const dx=e.clientX-pr[0],dy=e.clientY-pr[1];
   if(pts.size===1){if(btn===2||e.shiftKey)pan(dx,dy);else{v.yaw+=dx*.011;v.pitch=Math.max(-1.2,Math.min(1.35,v.pitch+dy*.008));if(Math.abs(dy)>1)v.free=1}}
   else if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    if(pd)v.zoom=Math.max(.55,Math.min(7,v.zoom*d/pd));if(pm)pan((m[0]-pm[0]),(m[1]-pm[1]));pd=d;pm=m;v.free=1}v.idle=0});
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2){pd=0;pm=null}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{e.preventDefault();r3Zoom(e.deltaY<0?1:-1)},{passive:false});
  const loop=now=>{const dt=Math.min(.05,(now-v.last)/1000);v.last=now;v.idle+=dt;if(v.idle>2.5&&!v.free&&!document.body.classList.contains('noanim'))v.yaw+=dt*.35;
   pivot.rotation.y=v.yaw;const dist=4.2/v.zoom,t=v.tg,cp=Math.cos(v.pitch),sp=Math.sin(v.pitch);cam.position.set(t[0],t[1]+dist*sp,t[2]+dist*cp);cam.lookAt(t[0],t[1],t[2]);
   /* full rate while touched, half rate while auto-turning, ~10 fps when still (async loads still show up), nothing when scrolled away */
   v.fc=(v.fc||0)+1;const auto=v.idle>2.5&&!v.free&&!document.body.classList.contains('noanim');
   if(v.vis!==false&&(v.idle<=2.5||(auto?v.fc%2===0:v.fc%6===0)||v.dirty)){r.render(sc,cam);v.dirty=0}v.raf=requestAnimationFrame(loop)};
  try{const io=new IntersectionObserver(es=>{v.vis=es[0].isIntersecting});io.observe(box);v.io=io}catch(e){}
  v.raf=requestAnimationFrame(loop)}
 catch(e){console.error(e);if(ld)ld.textContent=R3L('Non riesco a caricare il modello 3D su questo dispositivo.','Cannot load the 3D model on this device.')}}
/* hooks: card on the appearance step, viewer mounted after each render */
/* the appearance step is only the 3D player: no 2D figure, colors or accessories */
function r3Soon(){return`<section class="card r3c"><div class="row2"><h3>${R3L('Il tuo giocatore in 3D','Your player in 3D')}</h3><span class="pill">${roleTag(myRole())} · ${(ROLES[myRole()].h/100).toFixed(2).replace('.',P.lang==='it'?',':'.')} m</span></div>
 <div class="r3v"><div class="r3ask"><b style="color:#fff;font-size:17px">${R3L('Modello 3D in arrivo','3D model coming soon')}</b><small>${R3L('Il modello per questo ruolo non è ancora pronto: puoi andare avanti e iniziare la carriera.','The model for this position is not ready yet: you can go ahead and start your career.')}</small></div></div></section>`}
(function(){if(typeof scLook!=='function'||typeof render!=='function')return;scLook=function(){C.look=normLook(C.look);const cr=C.phase==='look';
  return`${hdr(t('lookT'),!cr)}${r3Card()||r3Soon()}${actions(`<button class="btn pri full" id="lookDone" onclick="lookDone()">${cr?t('toWheels'):t('save')}</button>`)}`};
 const _r=render;render=function(){const o=_r.apply(this,arguments);setTimeout(r3Mount,30);return o}})();

/* the attributes card shows the 3D bust instead of the 2D portrait once a snapshot exists */
(function(){if(typeof card!=='function')return;const _c=card;card=function(){const h=_c.apply(this,arguments);try{const b=r3Bust('pcav');if(!b)return h;return h.replace(/<svg class="av pcav"[\s\S]*?<\/svg>/,b)}catch(e){return h}};
 const wrap=n=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){const p=f.apply(this,arguments);Promise.resolve(p).then(()=>{const v=R3.view;if(v&&!v.bg)r3SnapSoon(v,900)});return p}};
 ['r3TatApply','r3HbApply','r3ShoeApply'].forEach(wrap)})();

/* expose state to the 3-point arena iframe (lexical globals are not window properties) */
window.r3Ctx=()=>({C:typeof C!=='undefined'?C:null,ROLES:typeof ROLES!=='undefined'?ROLES:null,P:typeof P!=='undefined'?P:null,myRole:typeof myRole==='function'?myRole:null});
/* build the customised character as a skinned, animated model (used by the 3-point contest):
   detailed body + customisation shader, skin weights and retargeted clips from model/rig/<k>.js; hair, headband and shoes ride on the bones */
async function r3BuildRig(){const k=r3Pick();if(!k)return null;const THREE=R3.three;
 await r3Src('r3rig_'+k,R3B+'model/rig/'+k+'.js',()=>window.RIG3D&&window.RIG3D[k]);const RG=window.RIG3D[k];
 const hs=r3HairPick(),M=hs?await r3Bald(k):await r3Geom(k),HM=hs?await r3Hair(hs,k):null,g=M.g;
 const sw=new Uint8Array(await r3Unz(RG.sw)),nv=RG.nv;if(g.attributes.position.count!==nv)throw new Error('rig/vertex mismatch');
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Uint16Array.from(sw.subarray(0,nv*4)),4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(Float32Array.from(sw.subarray(nv*4,nv*8),x=>x/255),4));
 const G=new THREE.Group(),arm=new THREE.Object3D();arm.matrixAutoUpdate=false;arm.matrix.fromArray(RG.arm);arm.matrix.decompose(arm.position,arm.quaternion,arm.scale);arm.matrixAutoUpdate=true;G.add(arm);
 const bones=RG.joints.map(j=>{const b=new THREE.Bone();b.name=j.n;b.position.fromArray(j.t);b.quaternion.fromArray(j.r);b.scale.fromArray(j.s);return b});
 RG.joints.forEach((j,i)=>(j.p<0?arm:bones[j.p]).add(bones[i]));
 const mesh=new THREE.SkinnedMesh(g,M.mat);mesh.frustumCulled=false;G.add(mesh);G.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones),mesh.matrixWorld);
 let hmesh=null;if(HM){hmesh=new THREE.Mesh(HM.g,HM.mat);G.add(hmesh)}
 const U=await r3TatU(k);r3TatMat(M.mat,U,hs?'bald+tat':'tat');
 if(hs){const sc0=HM.scalp,t=r3Tint(M.HD.sk,k);M.skin.copy(sc0?new THREE.Color().setRGB(sc0[0]/255,sc0[1]/255,sc0[2]/255,THREE.SRGBColorSpace):new THREE.Color().setRGB(t[0]/255,t[1]/255,t[2]/255,THREE.SRGBColorSpace))}
 const v={k,vk:k+'|'+r3TonePick()+'|'+hs,tu:U,mesh,hmesh,pivot:G,rig:1};R3.view=v;
 await r3TatApply();await r3HbApply(v);await r3ShoeApply(v);R3.view=null;
 const by=n=>bones.find(b=>b.name===n);G.updateMatrixWorld(true);
 const head=by('Head');if(hmesh)head.attach(hmesh);if(v.band)head.attach(v.band);
 if(v.shoes){[...v.shoes.children].forEach((m,i)=>{by(i===0?'LeftFoot':'RightFoot').attach(m)});G.remove(v.shoes)}
 const clips=RG.clips.map(c=>{const T=c.t.length,q=new Float32Array(Uint8Array.from(atob(c.q),x=>x.charCodeAt(0)).buffer),hp=new Float32Array(Uint8Array.from(atob(c.hp),x=>x.charCodeAt(0)).buffer),NJ=RG.joints.length,tr=[];
  RG.joints.forEach((j,ji)=>{const vals=new Float32Array(T*4);for(let f=0;f<T;f++)for(let e=0;e<4;e++)vals[f*4+e]=q[(f*NJ+ji)*4+e];tr.push(new THREE.QuaternionKeyframeTrack(j.n+'.quaternion',c.t,vals))});
  tr.push(new THREE.VectorKeyframeTrack(RG.joints[0].n+'.position',c.t,hp));return new THREE.AnimationClip(c.name,c.t[T-1],tr)});
 return{scene:G,clips,h:(ROLES[myRole()]||{h:195}).h/100}}
window.r3BuildRig=r3BuildRig;

/* the player card shows your own 3D player (full body) instead of the flat figure */
(function(){if(typeof fullBody!=='function')return;const _fb3=fullBody;fullBody=function(){try{if(!C||!r3Models())return _fb3();const ok=C.p3dB&&C.p3dK===r3Sig();if(!ok)setTimeout(r3BgSnap,60);
 if(C.p3dB)return`<img class="pfig pfig3d" alt="" src="${C.p3dB}">`}catch(e){}return _fb3()}})();
