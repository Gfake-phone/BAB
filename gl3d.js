/* Hoop Builder — real 3D renderer for the minigames (WebGL 1, no libraries).
   It draws the same scene the minigames describe in G3.sc (players, ball, hoop, cones…) with
   articulated players, lighting, floor reflections, ball physics, particles and sound. */
const GL3={ok:null,on:false,cv:null,gl:null,pr:null,loc:{},mesh:{},tex:{},atlas:{},jer:{},vp:null,eye:[0,0,0],W:360,H:240,dpr:1,
 st:new WeakMap(),parts:[],fx:[],shake:{t:0,a:0},netT:-9,rimT:-9,hype:-9,lastLock:-9,ballR:null,prevB:null,dribPh:0};

/* ---------- small matrix library (column-major Float32Array(16)) ---------- */
const M4={
 id:()=>{const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m},
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o},
 T(x,y,z){const m=M4.id();m[12]=x;m[13]=y;m[14]=z;return m},
 S(x,y,z){const m=M4.id();m[0]=x;m[5]=y==null?x:y;m[10]=z==null?x:z;return m},
 RX(a){const m=M4.id(),c=Math.cos(a),s=Math.sin(a);m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},
 RY(a){const m=M4.id(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m},
 RZ(a){const m=M4.id(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m},
 ch(...ms){return ms.reduce((a,b)=>M4.mul(a,b))},
 pt(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]},
 persp(fy,as,n,f){const m=new Float32Array(16),t=1/Math.tan(fy/2);m[0]=t/as;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m},
 look(e,c,u){const f=v3n(v3s(c,e)),s=v3n(v3x(f,u)),uu=v3x(s,f),m=M4.id();
  m[0]=s[0];m[4]=s[1];m[8]=s[2];m[1]=uu[0];m[5]=uu[1];m[9]=uu[2];m[2]=-f[0];m[6]=-f[1];m[10]=-f[2];
  m[12]=-v3d(s,e);m[13]=-v3d(uu,e);m[14]=v3d(f,e);return m},
 /* align the -y axis with the segment a→b (for limbs), length scaled */
 seg(a,b,rx,rz){const d=v3s(b,a),L=Math.hypot(d[0],d[1],d[2])||1e-6,y=[-d[0]/L,-d[1]/L,-d[2]/L];let x=Math.abs(y[1])<.95?v3n(v3x([0,1,0],y)):v3n(v3x([1,0,0],y));const z=v3x(x,y);
  const m=M4.id();m[0]=x[0]*rx;m[1]=x[1]*rx;m[2]=x[2]*rx;m[4]=y[0]*L;m[5]=y[1]*L;m[6]=y[2]*L;m[8]=z[0]*rz;m[9]=z[1]*rz;m[10]=z[2]*rz;m[12]=a[0];m[13]=a[1];m[14]=a[2];return m},
 nrm(m){const a=m[0],b=m[1],c=m[2],d=m[4],e=m[5],f=m[6],g=m[8],h=m[9],i=m[10],A=e*i-f*h,B=-(d*i-f*g),Cc=d*h-e*g,det=a*A+b*B+c*Cc||1e-9;
  return new Float32Array([A/det,B/det,Cc/det,-(b*i-c*h)/det,(a*i-c*g)/det,-(a*h-b*g)/det,(b*f-c*e)/det,-(a*f-c*d)/det,(a*e-b*d)/det])}};
const hex3=h=>{const c=hx(h.length===4?'#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:h.slice(0,7));return[c[0]/255,c[1]/255,c[2]/255]};

/* ---------- shaders ---------- */
const VS=`attribute vec3 aP;attribute vec3 aN;attribute vec2 aU;uniform mat4 uVP,uM;uniform mat3 uNM;varying vec3 vN,vW;varying vec2 vU;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=uNM*aN;vU=aU;gl_Position=uVP*w;}`;
const FS=`precision mediump float;uniform vec3 uCol,uEye,uFogC;uniform sampler2D uTex;uniform float uUseTex,uSpec,uShin,uAlpha,uEmis,uRim,uFlat;uniform vec4 uUVr;uniform vec2 uUVo;
varying vec3 vN,vW;varying vec2 vU;
void main(){vec3 base=uCol;float a=uAlpha;
 if(uUseTex>.5){vec4 t=texture2D(uTex,uUVr.xy+vU*uUVr.zw+uUVo);base*=t.rgb;a*=t.a;}
 if(a<.01)discard;
 vec3 N=normalize(vN);vec3 V=normalize(uEye-vW);
 vec3 L=normalize(vec3(.3,1.,.45));float d=max(dot(N,L),0.);
 vec3 L2=normalize(vec3(-.6,.55,.9));float d2=max(dot(N,L2),0.);
 float hemi=N.y*.5+.5;vec3 amb=mix(vec3(.22,.17,.14),vec3(.50,.53,.62),hemi);
 float spot=1.-smoothstep(7.,17.,length(vW.xz-vec2(0.,5.5)));
 vec3 H=normalize(L+V);float s=pow(max(dot(N,H),0.),uShin)*uSpec;
 float rim=pow(1.-max(dot(N,V),0.),2.5)*uRim;
 vec3 lit=base*(amb+vec3(1.,.95,.86)*d*.95+vec3(.55,.62,.8)*d2*.38)*mix(.5,1.08,spot)+vec3(s)*mix(.4,1.,spot)+vec3(.75,.85,1.)*rim;
 vec3 c=mix(lit,base,uEmis);c=mix(c,base,uFlat);
 float fog=clamp((length(uEye-vW)-14.)/22.,0.,1.);c=mix(c,uFogC,fog*.75);
 gl_FragColor=vec4(c,a);}`;

function gl3Supported(){if(GL3.ok!=null)return GL3.ok;try{const c=document.createElement('canvas'),g=c.getContext('webgl',{antialias:true})||c.getContext('experimental-webgl');GL3.ok=!!g;
 if(g){GL3.cv=c;GL3.gl=g;gl3Setup()}}catch(e){GL3.ok=false}return GL3.ok}
function gl3Setup(){const gl=GL3.gl,sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link');
 GL3.pr=p;gl.useProgram(p);['aP','aN','aU'].forEach(k=>GL3.loc[k]=gl.getAttribLocation(p,k));
 ['uVP','uM','uNM','uCol','uEye','uFogC','uTex','uUseTex','uSpec','uShin','uAlpha','uEmis','uRim','uFlat','uUVr','uUVo'].forEach(k=>GL3.loc[k]=gl.getUniformLocation(p,k));
 GL3.ext=gl.getExtension('OES_element_index_uint');GL3.aniso=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 gl.uniform1i(GL3.loc.uTex,0);gl.uniform3fv(GL3.loc.uFogC,[.05,.06,.1]);
 GL3.white=texFromCanvas((()=>{const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,4,4);return c})());
 buildMeshes();buildArenaTex()}

/* ---------- meshes ---------- */
function mkMesh(P,N,U,I,mode){const gl=GL3.gl,b=a=>{const o=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,o);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return o};
 const big=P.length/3>65535,ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,big?new Uint32Array(I):new Uint16Array(I),gl.STATIC_DRAW);
 return{p:b(P),n:b(N),u:b(U),i:ib,c:I.length,t:big?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,mode:mode==null?gl.TRIANGLES:mode}}
function gSphere(nu=24,nv=16,uvf,rot){const P=[],N=[],U=[],I=[];for(let j=0;j<=nv;j++){const v=j/nv,ph=v*Math.PI;for(let i=0;i<=nu;i++){const u=i/nu,th=u*Math.PI*2,x=Math.sin(ph)*Math.cos(th)*(rot?-1:1),y=Math.cos(ph),z=Math.sin(ph)*Math.sin(th)*(rot?-1:1);
  P.push(x,y,z);N.push(x,y,z);U.push(...(uvf?uvf(x,y,z,u,v):[u,v]))}}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,a+1,b,b+1)}return[P,N,U,I]}
/* cylinder along -y from 0 to -1, radius r0 at top and r1 at bottom; u=.5 faces -x (side 'R') or +x (side 'L') */
function gCyl(r0,r1,n=18,caps=true,side='R',cuv=[.5,.5]){const P=[],N=[],U=[],I=[],sl=(r0-r1);for(let j=0;j<=1;j++){const y=-j,r=j?r1:r0;for(let i=0;i<=n;i++){const th=i/n*Math.PI*2,c=Math.cos(th),s=Math.sin(th),x=side==='L'?-c:c,z=side==='L'?s:-s;
  P.push(x*r,y,z*r);const l=Math.hypot(1,sl);N.push(x/l,-sl/l,z/l);U.push(i/n,j)}}
 for(let i=0;i<n;i++){I.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2)}
 if(caps)[[0,r0,1],[-1,r1,-1]].forEach(([y,r,ny])=>{const c0=P.length/3;P.push(0,y,0);N.push(0,ny,0);U.push(...cuv);for(let i=0;i<=n;i++){const th=i/n*Math.PI*2;P.push(Math.cos(th)*r,y,-Math.sin(th)*r);N.push(0,ny,0);U.push(...cuv)}
  for(let i=0;i<n;i++)I.push(c0,c0+1+i,c0+2+i)});return[P,N,U,I]}
function gBox(){const P=[],N=[],U=[],I=[],F=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
 F.forEach(([n,u,v])=>{const b=P.length/3;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,c])=>{P.push(n[0]*.5+u[0]*a*.5+v[0]*c*.5,n[1]*.5+u[1]*a*.5+v[1]*c*.5,n[2]*.5+u[2]*a*.5+v[2]*c*.5);N.push(...n);U.push((a+1)/2,(1-c)/2)});I.push(b,b+1,b+2,b,b+2,b+3)});return[P,N,U,I]}
function gTorus(R,r,nu=40,nv=10){const P=[],N=[],U=[],I=[];for(let j=0;j<=nv;j++){const ph=j/nv*Math.PI*2;for(let i=0;i<=nu;i++){const th=i/nu*Math.PI*2,cx=Math.cos(th),cz=Math.sin(th),x=(R+r*Math.cos(ph))*cx,y=r*Math.sin(ph),z=(R+r*Math.cos(ph))*cz;
  P.push(x,y,z);N.push(Math.cos(ph)*cx,Math.sin(ph),Math.cos(ph)*cz);U.push(i/nu,j/nv)}}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,a+1,b,b+1)}return[P,N,U,I]}
function gPlane(){return[[-.5,0,-.5,.5,0,-.5,.5,0,.5,-.5,0,.5],[0,1,0,0,1,0,0,1,0,0,1,0],[0,0,1,0,1,1,0,1],[0,2,1,0,3,2]]}
function gQuad(){return[[-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],[0,0,1,0,0,1,0,0,1,0,0,1],[0,1,1,1,1,0,0,0],[0,1,2,0,2,3]]}
function gCone(n=16){const P=[0,1,0],N=[0,1,0],U=[.5,0],I=[];for(let i=0;i<=n;i++){const th=i/n*Math.PI*2;P.push(Math.cos(th),0,Math.sin(th));N.push(Math.cos(th)*.9,.45,Math.sin(th)*.9);U.push(i/n,1)}
 for(let i=1;i<=n;i++)I.push(0,i,i+1);return[P,N,U,I]}
/* the head: planar UVs, the face on the front half of the atlas cell, the back of the head on the other */
const headUV=(x,y,z)=>z>=0?[.125+x*.125*.98,.25-y*.25*.98]:[.375-x*.125*.98,.25-y*.25*.98];
/* the net: a mesh of lines from the rim down to a narrower bottom ring; vertices are moved every frame */
function gNet(){const n=16,rows=5,P=[],N=[],U=[],I=[];for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){P.push(0,0,0);N.push(0,1,0);U.push(i/n,j/rows)}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=j*n+i,b=(j+1)*n+(i+(j%2?1:0))%n,c=(j+1)*n+(i+n-(j%2?0:1))%n;I.push(a,b,a,c)}
 for(let i=0;i<n;i++)I.push(rows*n+i,rows*n+(i+1)%n);GL3.netN={n,rows};return[P,N,U,I]}
function buildMeshes(){const gl=GL3.gl,m=GL3.mesh,mk=(k,g,mode)=>m[k]=mkMesh(g[0],g[1],g[2],g[3],mode);
 mk('sph',gSphere());mk('head',gSphere(32,22,(x,y,z)=>headUV(x,y,z),1));mk('box',gBox());mk('pl',gPlane());mk('quad',gQuad());mk('cone',gCone());
 mk('rim',gTorus(.2286,.011,48,10));mk('tor',gTorus(1,.12,28,8));mk('cylR',gCyl(1,1,18,true,'R'));mk('cylL',gCyl(1,1,18,true,'L'));
 mk('limbR',gCyl(1,.8,16,true,'R'));mk('limbL',gCyl(1,.8,16,true,'L'));mk('jer',gCyl(1,.84,22,true,'R',[.1,.5]));mk('cyl',gCyl(1,1,22,true,'R'));
 const ng=gNet();GL3.netPos=new Float32Array(ng[0].length);m.net=mkMesh(ng[0],ng[1],ng[2],ng[3],gl.LINES);m.net.dyn=1}

/* ---------- textures ---------- */
function texFromCanvas(c,o={}){const gl=GL3.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);const pot=(c.width&(c.width-1))===0&&(c.height&(c.height-1))===0;
 if(pot&&o.mip!==false){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(GL3.aniso)gl.texParameterf(gl.TEXTURE_2D,GL3.aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)}
 else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const wr=pot&&o.rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);return t}
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
function rndS(seed){let k=seed||7;return()=>(k=(k*16807)%2147483647)/2147483647}
function buildArenaTex(){const T=GL3.tex;
 /* hardwood: planks with grain and colour variation */
 {const[c,x]=cnv(1024,1024),r=rndS(11);x.fillStyle='#c98f55';x.fillRect(0,0,1024,1024);
  for(let i=0;i<64;i++){const w=16;for(let y=0;y<1024;){const L=90+r()*260,h=24+r()*18;x.fillStyle=`hsl(${27+r()*6},${48+r()*14}%,${50+r()*12}%)`;x.fillRect(i*w,y,w-1,L);
    x.strokeStyle='rgba(90,50,20,.10)';for(let g=0;g<3;g++){x.beginPath();x.moveTo(i*w+2+r()*12,y);x.bezierCurveTo(i*w+r()*16,y+L*.3,i*w+r()*16,y+L*.6,i*w+2+r()*12,y+L);x.stroke()}
    x.fillStyle='rgba(60,30,10,.35)';x.fillRect(i*w,y+L-1,w,1.2);y+=L}}
  x.fillStyle='rgba(60,30,10,.25)';for(let i=0;i<64;i++)x.fillRect(i*16+15,0,1,1024);T.wood=texFromCanvas(c,{rep:1})}
 /* crowd on the stands */
 {const[c,x]=cnv(1024,512),r=rndS(5),cols=['#d93a3a','#2f6fe0','#f2c230','#ffffff','#1d2533','#3ddc84','#8e44ad','#e67e22','#7f8c8d','#c0392b'],skin=['#f1c7a0','#d9a273','#a8693f','#6e4127','#4a2c1b'];
  x.fillStyle='#11151f';x.fillRect(0,0,1024,512);
  for(let row=0;row<8;row++){const y0=row*64;x.fillStyle=row%2?'#161b27':'#131824';x.fillRect(0,y0+44,1024,20);
   for(let i=0;i<34;i++){const cx=i*30+15+(row%2?15:0)+(r()-.5)*6;if(r()<.08)continue;const sh=cols[Math.floor(r()*cols.length)],sk=skin[Math.floor(r()*skin.length)];
    x.fillStyle=sh;x.beginPath();x.ellipse(cx,y0+50,12,16,0,Math.PI,0);x.fill();x.fillRect(cx-12,y0+50,24,14);
    x.fillStyle=sk;x.beginPath();x.arc(cx,y0+26,8,0,Math.PI*2);x.fill();if(r()<.5){x.fillStyle='#1b1410';x.beginPath();x.arc(cx,y0+23,8,Math.PI,0);x.fill()}
    if(r()<.12){x.fillStyle=r()<.5?'#fff':'#ffd277';x.fillRect(cx-14,y0+4,28,16);x.fillStyle='#d93a3a';x.fillRect(cx-10,y0+9,20,3)}
    if(r()<.15){x.fillStyle=sk;x.fillRect(cx-16,y0+8,5,26);x.fillRect(cx+11,y0+8,5,26)}}}
  T.crowd=texFromCanvas(c,{rep:1})}
 /* blob shadow and soft particle */
 {const[c,x]=cnv(128,128),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.55,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);T.blob=texFromCanvas(c)}
 {const[c,x]=cnv(64,64),g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);T.glow=texFromCanvas(c)}
 /* basketball (and the money ball) */
 const ball=money=>{const[c,x]=cnv(512,256),r=rndS(money?3:9);
  if(money){['#d6283c','#ffffff','#2346b8','#ffffff'].forEach((k,i)=>{x.fillStyle=k;x.fillRect(i*128,0,128,256)})}else{x.fillStyle='#d4621f';x.fillRect(0,0,512,256)}
  for(let i=0;i<5000;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,200,150'},${.05+r()*.07})`;x.fillRect(r()*512,r()*256,2,2)}
  x.strokeStyle=money?'#1a1a1a':'#2a1408';x.lineWidth=5;[128,384].forEach(u=>{x.beginPath();x.moveTo(u,0);x.lineTo(u,256);x.stroke()});
  x.beginPath();x.moveTo(0,128);x.lineTo(512,128);x.stroke();
  [0,256].forEach(o=>{x.beginPath();for(let u=0;u<=256;u+=4){const y=128+Math.sin(u/256*Math.PI)*92*(o?1:-1);u?x.lineTo(o+u,y):x.moveTo(o+u,y)}x.stroke()});return texFromCanvas(c,{rep:1})};
 T.ball=ball(false);T.money=ball(true);
 /* LED boards along the court and the banner text */
 {const[c,x]=cnv(1024,64);x.fillStyle='#05070c';x.fillRect(0,0,1024,64);const g=x.createLinearGradient(0,0,1024,0);g.addColorStop(0,'#ff7a1a');g.addColorStop(.5,'#ffd277');g.addColorStop(1,'#ff7a1a');
  x.font='900 40px system-ui,sans-serif';x.textBaseline='middle';for(let i=0;i<3;i++){x.fillStyle=g;x.fillText('HOOP BUILDER',i*350+14,34);x.fillStyle='#3ddc84';x.fillText('●',i*350+310,34)}T.led=texFromCanvas(c,{rep:1})}
 /* glass of the backboard: faint reflections */
 {const[c,x]=cnv(256,128),g=x.createLinearGradient(0,0,256,128);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(.45,'rgba(255,255,255,.04)');g.addColorStop(.55,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,.03)');x.fillStyle=g;x.fillRect(0,0,256,128);T.glass=texFromCanvas(c)}}
/* jersey texture for one team/number/name: u=.75 front, u=.25 back */
function jerseyTex(cols,num,name){const k=cols.join()+'|'+num+'|'+name;if(GL3.jer[k])return GL3.jer[k];const[c,x]=cnv(512,256),c2=cols[1];
 x.fillStyle=cols[0];x.fillRect(0,0,512,256);x.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<512;i+=6)x.fillRect(i,0,2,256);
 x.fillStyle=c2;x.fillRect(0,0,512,10);[0,256].forEach(u=>{x.fillRect(u-6,0,12,256)});x.fillRect(506,0,6,256);
 x.textAlign='center';x.textBaseline='middle';x.lineWidth=5;x.strokeStyle=shade(cols[0].length===7?cols[0]:'#333333',-.35);
 x.font='900 92px system-ui,sans-serif';x.strokeText(String(num),384,120);x.fillStyle=c2;x.fillText(String(num),384,120);
 x.font='900 104px system-ui,sans-serif';x.strokeText(String(num),128,150);x.fillText(String(num),128,150);
 if(name){x.font=`800 ${name.length>8?26:32}px system-ui,sans-serif`;x.fillText(name,128,62)}
 x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,236,512,20);return GL3.jer[k]=texFromCanvas(c)}

/* ---------- the player's look as a texture atlas (face, back of the head, tattooed limbs) ---------- */
function lookAtlas(L,cols,expr){L=normLook(L);const key=JSON.stringify(L)+'|'+cols.join()+'|'+(expr||'');const A=GL3.atlas;if(A[key])return A[key];
 const sk=SKIN[L.skin]||SKIN[3],ink=TINK[L.tc]||TINK[0],T=L.tat||noTat();
 const ph=document.createElement('canvas');ph.width=ph.height=4;const px=ph.getContext('2d');px.fillStyle=sk;px.fillRect(0,0,4,4);
 const o=A[key]={tex:texFromCanvas(ph,{mip:false}),ready:false};
 const f=headSVG(L,cols,true,expr,{noEars:1,flat:1}),b=headSVG(L,cols,false,null,{noEars:1,flat:1});
 const strip=(i,d,lower)=>{let g=`<rect x="${512+i*64}" y="0" width="64" height="512" fill="${sk}"/>`;if(!d||d==='none')return g;
  if(d==='sleeve')return g+`<g transform="translate(${512+i*64} 0) scale(3.2 17.1)" opacity=".85">${tatD(d,ink,L.num)}</g>`;
  if(lower!==(i>=4))return g;return g+`<g transform="translate(${512+i*64+16} 70) scale(1.6 11.5)" opacity=".85">${tatD(d,ink,L.num)}</g>`};
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="512" viewBox="0 0 1024 512"><rect width="512" height="512" fill="${sk}"/>
<g transform="scale(6.4 5.333) translate(-30 -18)">${f.H}</g><g transform="translate(256 0) scale(6.4 5.333) translate(-30 -18)">${b.H}</g>
${strip(0,T.ra,false)}${strip(1,T.ra==='sleeve'?'sleeve':'none',true)}${strip(2,T.la,false)}${strip(3,T.la==='sleeve'?'sleeve':'none',true)}
${strip(4,T.rl==='sleeve'?'sleeve':'none',false)}${strip(5,T.rl,true)}${strip(6,T.ll==='sleeve'?'sleeve':'none',false)}${strip(7,T.ll,true)}
<rect x="0" y="256" width="512" height="256" fill="${sk}"/></svg>`;
 const im=new Image();im.onload=()=>{const[c,x]=cnv(1024,512);x.drawImage(im,0,0,1024,512);if(!GL3.gl)return;GL3.gl.deleteTexture(o.tex);o.tex=texFromCanvas(c);o.ready=true};
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);return o}
const STRIP=i=>[.5+i*.0625,0,.0625,1];

/* ---------- poses: [spine, R shoulder pitch/roll/elbow, L shoulder pitch/roll/elbow, R hip pitch/roll/knee, L hip pitch/roll/knee] ---------- */
const POSE={stand:[.04,.12,.13,.3,.12,.13,.3,.02,.05,.06,.02,.05,.06],
 guard:[.36,.55,1.05,.55,.55,1.05,.55,.72,.24,1.2,.72,.24,1.2],
 shoot:[-.06,2.72,.08,.45,2.42,.38,1.05,.12,.05,.22,.12,.05,.22],
 jump:[-.06,2.95,.14,.12,2.95,.14,.12,.38,.06,.8,.14,.06,.45],
 catch:[.2,1.25,.22,.55,1.25,.22,.55,.42,.1,.7,.42,.1,.7],
 dunk:[.12,3.02,.06,.04,1.35,.72,.7,.22,.06,1.45,.72,.06,1.05],
 dribble:[.3,.5,.28,.55,.85,.38,1.25,.58,.16,.95,.58,.16,.95],
 run:[.3,.3,.12,1.4,.3,.12,1.4,.3,.05,.6,.3,.05,.6],
 post:[.4,.9,.7,1.0,.9,.7,1.0,.7,.25,1.1,.7,.25,1.1]};
const DIM={hip:1.0,pel:.11,torso:.52,sh:.205,ua:.31,fa:.28,th:.49,sn:.47,neck:.075};
function poseFor(p,dt,now){const base=(POSE[p.pose]||POSE.stand).slice(),st=GL3.st.get(p)||(GL3.st.set(p,{a:base.slice(),yaw:null,ph:0,px:p.x,pz:p.z,sp:0}),GL3.st.get(p));
 const v=Math.hypot(p.x-st.px,p.z-st.pz)/Math.max(dt,1e-3);st.px=p.x;st.pz=p.z;st.sp+= (Math.min(v,9)-st.sp)*Math.min(1,dt*8);
 const run=p.pose==='run'||(st.sp>.6&&p.y<.05&&['dribble','stand','catch'].includes(p.pose));
 if(run){st.ph+=dt*(5+st.sp*1.6);const s=Math.sin(st.ph),c=Math.cos(st.ph),amp=Math.min(1,.35+st.sp*.18);
  base[7]=.2+.75*s*amp;base[9]=.35+.9*Math.max(0,-c)*amp+.2;base[10]=.2-.75*s*amp;base[12]=.35+.9*Math.max(0,c)*amp+.2;
  if(p.pose!=='dribble'){base[1]=.15-.75*s*amp;base[4]=.15+.75*s*amp}base[0]=Math.max(base[0],.22+.05*amp)}
 if(p.pose==='dribble'||(p===G3.sc.pl[G3.sc.ball.hold]&&G3.sc.ball.mode==='dribble')){const k=Math.abs(Math.sin(now*6.5));base[1]=.35+k*.45;base[3]=.35+k*.5}
 if(p.pose==='guard'){const w=Math.sin(now*3+p.x)*.08;base[2]+=w;base[5]-=w}
 const k=1-Math.exp(-dt*(p.pose==='shoot'||p.pose==='jump'||p.pose==='dunk'?20:12));for(let i=0;i<13;i++)st.a[i]+=(base[i]-st.a[i])*k;return st}
/* forward kinematics in player space (feet on y=0 when standing), model scaled to height p.h */
function skel(p,st){const a=st.a,J={};const P=M4.T(0,DIM.hip,0),spine=M4.ch(P,M4.RX(a[0]));
 const leg=(sx,h0,h1,kn)=>{const hip=M4.ch(P,M4.T(sx*DIM.pel,-.02,0),M4.RZ(sx*h1*.6),M4.RX(-h0)),knee=M4.ch(hip,M4.T(0,-DIM.th,0),M4.RX(kn)),ank=M4.ch(knee,M4.T(0,-DIM.sn,0),M4.RX(-(kn-h0)+clamp(p.y/.3,0,1)*.55));
  return{hip,knee,ank,hp:M4.pt(hip,[0,0,0]),kp:M4.pt(knee,[0,0,0]),ap:M4.pt(ank,[0,0,0])}};
 J.R=leg(-1,a[7],a[8],a[9]);J.L=leg(1,a[10],a[11],a[12]);
 const minY=Math.min(J.R.ap[1],J.L.ap[1])-.085;J.off=-minY*(1-clamp(p.y/.3,0,1));
 const arm=(sx,pi,ro,el)=>{const sh=M4.ch(spine,M4.T(sx*DIM.sh,DIM.torso-.05,0),M4.RZ(sx*ro),M4.RX(-pi)),elb=M4.ch(sh,M4.T(0,-DIM.ua,0),M4.RX(-el)),hand=M4.ch(elb,M4.T(0,-DIM.fa,0));
  return{sh,elb,hand,sp:M4.pt(sh,[0,0,0]),ep:M4.pt(elb,[0,0,0]),hp:M4.pt(hand,[0,-.06,.01])}};
 J.rA=arm(-1,a[1],a[2],a[3]);J.lA=arm(1,a[4],a[5],a[6]);J.spine=spine;J.head=M4.ch(spine,M4.T(0,DIM.torso+DIM.neck+.11,0),M4.RX(-a[0]*.5),M4.S(1.08));return J}

/* ---------- drawing ---------- */
const HC={};const col3=c=>typeof c==='string'?(HC[c]||(HC[c]=hex3(c))):c;
function dm(m,M,o){const gl=GL3.gl,L=GL3.loc;if(GL3.mir)M=M4.mul(GL3.mir,M);
 if(GL3.lm!==m){GL3.lm=m;gl.bindBuffer(gl.ARRAY_BUFFER,m.p);gl.vertexAttribPointer(L.aP,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.n);gl.vertexAttribPointer(L.aN,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.u);gl.vertexAttribPointer(L.aU,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i)}
 gl.uniformMatrix4fv(L.uM,false,M);gl.uniformMatrix3fv(L.uNM,false,M4.nrm(M));gl.uniform3fv(L.uCol,col3(o.c||'#ffffff'));
 if(o.t){if(GL3.lt!==o.t){gl.bindTexture(gl.TEXTURE_2D,o.t);GL3.lt=o.t}gl.uniform1f(L.uUseTex,1);gl.uniform4fv(L.uUVr,o.uv||[0,0,1,1]);gl.uniform2fv(L.uUVo,o.uo||[0,0])}else gl.uniform1f(L.uUseTex,0);
 gl.uniform1f(L.uSpec,o.s==null?.08:o.s);gl.uniform1f(L.uShin,o.sh||16);gl.uniform1f(L.uAlpha,(o.a==null?1:o.a)*(GL3.mir?GL3.mirA:1));gl.uniform1f(L.uEmis,o.e||0);gl.uniform1f(L.uRim,o.r==null?.14:o.r);gl.uniform1f(L.uFlat,o.f||0);
 gl.drawElements(m.mode,m.c,m.t,0)}
const MM=(...a)=>M4.ch(...a);

/* where each player looks */
function yawTarget(p,sc){const me=sc.pl[0],cam=sc.cam.p;let tx,tz;
 if(p.pose==='guard'&&!p.me){let best=null,bd=1e9;sc.pl.forEach(q=>{if(q===p||q.hide||q.cols[0]===p.cols[0])return;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;best=q}});if(best&&bd<4){tx=best.x;tz=best.z}}
 if(tx==null){if(p.view==='back'){tx=RIM[0];tz=RIM[2]}else if(p.me||p===me){tx=cam[0];tz=cam[2]}else{tx=me.x;tz=me.z}}
 return Math.atan2(tx-p.x,tz-p.z)}
const wrapA=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a};
function prepPlayer(p,sc,dt,now){const st=poseFor(p,dt,now),tg=yawTarget(p,sc);
 if(st.yaw==null)st.yaw=tg;else{let d=wrapA(tg-st.yaw);if(Math.abs(d)>2.7)d=Math.abs(d)*(st.spin||1);if(Math.abs(d)>.01){st.spin=Math.sign(d)}st.yaw+=d*(1-Math.exp(-dt*(p.pose==='dunk'||p.pose==='jump'?11:8)))}
 const J=skel(p,st),s=p.h/1.905,W=MM(M4.T(p.x,p.y+J.off*s,p.z),M4.RY(st.yaw),M4.S(s));
 return{p,st,J,W,s,rh:M4.pt(W,J.rA.hp),lh:M4.pt(W,J.lA.hp),fw:[Math.sin(st.yaw),0,Math.cos(st.yaw)],rt:[-Math.cos(st.yaw),0,Math.sin(st.yaw)]}}
/* hair volume for the styles a texture alone can't carry */
function drawHair(H,L,hc){const o={c:hc,s:.18,sh:24,r:.1},sp=(x,y,z,a,b,c)=>dm(GL3.mesh.sph,MM(H,M4.T(x,y,z),M4.S(a,b,c)),o);const h=L.hair;
 if(h==='afro')sp(0,.07,-.03,.158,.138,.145);
 else if(h==='bun'){sp(0,.105,-.075,.052,.048,.052);sp(0,.08,-.03,.1,.06,.1)}
 else if(h==='mohawk')sp(0,.105,-.015,.02,.055,.115);
 else if(h==='flat')dm(GL3.mesh.cyl,MM(H,M4.T(0,.165,-.008),M4.S(.098,.085,.104)),o);
 else if(h==='curly'){for(let i=0;i<11;i++){const a=i/11*Math.PI*2,r=i%2?.06:.035;sp(Math.cos(a)*r,.1+(i%3)*.008,Math.sin(a)*r-.015,.05,.04,.05)}sp(0,.11,-.01,.06,.035,.06)}
 else if(h==='spiky'){for(let i=0;i<9;i++){const a=i/9*Math.PI*2,r=i?.055:0;dm(GL3.mesh.cone,MM(H,M4.T(Math.cos(a)*r,.09,Math.sin(a)*r-.01),M4.RZ(-Math.cos(a)*r*5),M4.RX(Math.sin(a)*r*5),M4.S(.028,.075,.028)),o)}}
 else if(['twists','dreads','braids','long'].includes(h)){const n=h==='long'?9:h==='twists'?12:14,len=h==='long'?.3:h==='twists'?.11:.26,w=h==='long'?.04:h==='twists'?.02:.017;
  for(let i=0;i<n;i++){const a=Math.PI*(.05+.9*i/(n-1)),x=Math.cos(a)*.1,z=-Math.sin(a)*.1;
   if(h==='twists'){dm(GL3.mesh.cyl,MM(H,M4.T(x*.9,.07+Math.sin(a)*.02,z*.9+.01),M4.RZ(x*4),M4.RX(z*4),M4.S(w,len,w)),o);continue}
   dm(GL3.mesh.cyl,MM(H,M4.T(x,.03,z),M4.RZ(-x*1.2),M4.RX(z*1.8),M4.S(w,len,w)),o)}
  if(h==='twists')for(let i=0;i<8;i++){const a=i/8*Math.PI*2;dm(GL3.mesh.cyl,MM(H,M4.T(Math.cos(a)*.05,.15,Math.sin(a)*.05-.01),M4.S(w,.06,w)),o)}}}
function drawPlayer(D,alpha){const{p,J,W}=D,L=normLook(p.look),cols=p.cols,c1=cols[0],c2=cols[1],sk=SKIN[L.skin]||SKIN[3],hc=HAIRC[L.hc]||HAIRC[0],
 shoe=L.shoe===5?c2:SHOES[L.shoe]||'#ffffff',A=lookAtlas(L,cols,null),m=GL3.mesh,a=alpha==null?p.a==null?1:p.a:alpha,
 S=(x,y,z)=>M4.S(x,y==null?x:y,z==null?x:z),T=M4.T;
 const skn={c:'#ffffff',t:A.tex,s:.22,sh:22,r:.18,a},skc={c:sk,s:.22,sh:22,r:.18,a},
  sx=(M,uv)=>Object.assign({},skn,{uv}),dr=(mesh,M,o)=>dm(mesh,MM(W,M),o);
 const P=T(0,DIM.hip,0),Hd=J.head;
 /* legs: thighs, knees, shins, socks, shoes */
 [[J.R,'limbR',4,1],[J.L,'limbL',6,-1]].forEach(([g,lm,si,sd])=>{
  dr(m[lm],MM(g.hip,S(.088,DIM.th,.086)),sx(0,STRIP(si)));dr(m.sph,MM(g.knee,S(.068,.07,.068)),skc);
  dr(m[lm],MM(g.knee,S(.066,DIM.sn,.066)),sx(0,STRIP(si+1)));dr(m.sph,MM(g.knee,T(0,-.15,-.012),S(.062,.12,.064)),skc);
  if(hasAcc(L,'knee'))dr(m.sph,MM(g.knee,T(0,.0,.012),S(.07,.08,.07)),{c:'#15181e',s:.3,sh:30,a});
  dr(m.cyl,MM(g.knee,T(0,-DIM.sn*.6,0),S(.058,DIM.sn*.42,.058)),{c:'#f4f4f2',s:.05,a});
  dr(m.cyl,MM(g.knee,T(0,-DIM.sn*.62,0),S(.06,.02,.06)),{c:c2,a});
  dr(m.sph,MM(g.ank,T(0,-.035,.045),S(.066,.056,.14)),{c:shoe,s:.35,sh:40,a});
  dr(m.sph,MM(g.ank,T(0,-.072,.046),S(.07,.02,.148)),{c:'#f2f2f2',s:.1,a});
  dr(m.sph,MM(g.ank,T(sd*-.04,-.022,.05),S(.012,.02,.07)),{c:shoe===c2?c1:c2,a});
  /* short legs over the thighs */
  dr(m.cyl,MM(g.hip,T(0,.03,0),S(.108,DIM.th*.52,.11)),{c:c1,s:.12,a});
  dr(m.cyl,MM(g.hip,T(sd*-.104,.03,0),S(.008,DIM.th*.52,.035)),{c:c2,a})});
 /* pelvis and waistband */
 dr(m.cyl,MM(P,T(0,.09,0),S(.2,.2,.135)),{c:c1,s:.12,a});dr(m.cyl,MM(P,T(0,.1,0),S(.203,.03,.138)),{c:c2,a});
 /* torso: the jersey (a tank top), with skin shoulders */
 dr(m.jer,MM(J.spine,T(0,DIM.torso+.03,0),S(.215,DIM.torso+.13,.14)),{c:'#ffffff',t:jerseyTex(cols,p.num,p.name||''),s:.14,sh:18,a});
 dr(m.cyl,MM(J.spine,T(0,DIM.torso+DIM.neck+.04,0),S(.054,.15,.054)),skc);
 if(hasAcc(L,'chain'))dr(m.tor,MM(J.spine,T(0,DIM.torso+.005,.035),M4.RX(.45),S(.075,.3,.07)),{c:'#ffd56a',s:1,sh:60,a});
 /* arms */
 [[J.rA,'limbR',0,1],[J.lA,'limbL',2,-1]].forEach(([g,lm,si,sd])=>{
  dr(m.sph,MM(g.sh,T(0,-.015,0),S(.085,.09,.08)),skc);
  dr(m[lm],MM(g.sh,S(.07,DIM.ua,.068)),sx(0,STRIP(si)));dr(m.sph,MM(g.elb,S(.055)),skc);
  dr(m[lm],MM(g.elb,S(.058,DIM.fa,.056)),sx(0,STRIP(si+1)));
  dr(m.sph,MM(g.hand,T(0,-.05,.005),S(.045,.065,.032)),skc);
  if(sd>0&&hasAcc(L,'sleeve')){dr(m[lm],MM(g.sh,T(0,-.02,0),S(.068,DIM.ua*.95,.068)),{c:c2,s:.2,a});dr(m[lm],MM(g.elb,S(.058,DIM.fa*.9,.058)),{c:c2,s:.2,a})}
  if(hasAcc(L,'wrist'))dr(m.cyl,MM(g.elb,T(0,-DIM.fa*.72,0),S(.054,.065,.054)),{c:c2,a})});
 /* head */
 dr(m.head,MM(Hd,S(.105,.125,.115)),Object.assign({},skn,{uv:[0,0,1,1],s:.18}));
 [-1,1].forEach(e=>{dr(m.sph,MM(Hd,T(e*.102,.0,-.008),S(.02,.034,.018)),skc);if(e<0&&hasAcc(L,'earring'))dr(m.sph,MM(Hd,T(e*.105,-.032,-.002),S(.009)),{c:'#ffd56a',s:1,sh:60,a})});
 dr(m.sph,MM(Hd,T(0,-.022,.105),S(.019,.03,.022)),{c:shade(sk,-.04),s:.25,sh:20,a});
 drawHair(MM(W,Hd),L,hc)}

/* ---------- arena ---------- */
M4.basis=(a,b,c,t)=>{const m=M4.id();m[0]=a[0];m[1]=a[1];m[2]=a[2];m[4]=b[0];m[5]=b[1];m[6]=b[2];m[8]=c[0];m[9]=c[1];m[10]=c[2];m[12]=t[0];m[13]=t[1];m[14]=t[2];return m};
M4.rot=(ax,an)=>{const[x,y,z]=v3n(ax),c=Math.cos(an),s=Math.sin(an),t=1-c,m=M4.id();
 m[0]=t*x*x+c;m[1]=t*x*y+s*z;m[2]=t*x*z-s*y;m[4]=t*x*y-s*z;m[5]=t*y*y+c;m[6]=t*y*z+s*x;m[8]=t*x*z+s*y;m[9]=t*y*z-s*x;m[10]=t*z*z+c;return m};
const quadM=(p0,p1,p3,to=[0,2,7])=>{const a=v3s(p1,p0),b=v3s(p3,p0),c=[p0[0]+(a[0]+b[0])/2,p0[1]+(a[1]+b[1])/2,p0[2]+(a[2]+b[2])/2];let n=v3n(v3x(a,b));if(v3d(n,v3s(to,c))<0)n=n.map(x=>-x);return M4.basis(a,b,n,c)};
function lineMesh(polys,w){const P=[],N=[],U=[],I=[];polys.forEach(pl=>{for(let i=0;i<pl.length-1;i++){const a=pl[i],b=pl[i+1],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2,e=w/2/l,k=P.length/3;
  const ax=a[0]-dx*e,az=a[2]-dz*e,bx=b[0]+dx*e,bz=b[2]+dz*e;P.push(ax+nx,0,az+nz,ax-nx,0,az-nz,bx-nx,0,bz-nz,bx+nx,0,bz+nz);N.push(0,1,0,0,1,0,0,1,0,0,1,0);U.push(0,0,0,0,0,0,0,0);I.push(k,k+1,k+2,k,k+2,k+3)}});return mkMesh(P,N,U,I)}
function courtLines(){const a0=Math.atan2(4.55-1.575,6.6),cl=pts=>pts.concat([pts[0]]);
 return lineMesh([cl(quad(-7.5,0,7.5,14.3)),cl(quad(-2.45,0,2.45,5.8)),arc3(0,5.8,1.8,0,Math.PI*2,40),arc3(0,1.575,1.25,0,Math.PI,22),
  [[6.6,0,0],[6.6,0,4.55]].concat(arc3(0,1.575,7.24,a0,Math.PI-a0,56)).concat([[-6.6,0,4.55],[-6.6,0,0]]),arc3(0,14.3,1.8,Math.PI,Math.PI*2,24),arc3(0,14.3,.6,Math.PI,Math.PI*2,14),
  [[-.9,0,1.2],[.9,0,1.2]],...[2.1,3.0,3.9,4.8].flatMap(z=>[[[2.45,0,z],[2.65,0,z]],[[-2.45,0,z],[-2.65,0,z]]])],.055)}
/* the net as thin camera-facing ribbons, rebuilt every frame */
function netInit(){const gl=GL3.gl,{n,rows}=GL3.netN,seg=[];for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=j*n+i;seg.push([a,(j+1)*n+(i+(j%2?1:0))%n],[a,(j+1)*n+(i+n-(j%2?0:1))%n])}
 for(let i=0;i<n;i++)seg.push([i,(i+1)%n]);GL3.netSeg=seg;const I=[];seg.forEach((s,k)=>I.push(k*4,k*4+1,k*4+2,k*4,k*4+2,k*4+3));
 const b=()=>gl.createBuffer(),m={p:b(),n:b(),u:b(),i:b(),c:I.length,t:gl.UNSIGNED_SHORT,mode:gl.TRIANGLES};gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,m.u);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(seg.length*8),gl.STATIC_DRAW);GL3.mesh.netq=m;GL3.netV=new Float32Array(seg.length*12);GL3.netNo=new Float32Array(seg.length*12);GL3.netPt=[]}
function netUpdate(now,eye){const{n,rows}=GL3.netN,b=G3.sc.ball,sh=GL3.rimDy||0,pts=GL3.netPt,tN=now-GL3.netT,wob=tN<1.4?Math.exp(-tN*3.2):0;
 for(let j=0;j<=rows;j++){const t=j/rows;for(let i=0;i<n;i++){const an=(i+(j%2)*.5)/n*Math.PI*2;let r=.2286-t*.095+(j?wob*.05*Math.sin(tN*22+j)*t:0),y=3.05-t*.43+sh-(j?wob*.09*t*Math.sin(tN*14+i*.3):0);
  let p=[RIM[0]+Math.cos(an)*r,y,RIM[2]+Math.sin(an)*r];
  if(b&&b.show&&j){const d=v3s(p,b.p),l=Math.hypot(d[0],d[1],d[2]);if(l<.155){const k=.155/(l||1e-3);p=[b.p[0]+d[0]*k,b.p[1]+d[1]*k,b.p[2]+d[2]*k]}}
  pts[j*n+i]=p}}
 const V=GL3.netV,No=GL3.netNo,w=.0075;GL3.netSeg.forEach(([ia,ib],k)=>{const a=pts[ia],c=pts[ib],d=v3s(c,a),v=v3n(v3s(eye,a)),s=v3n(v3x(d,v)),o=k*12;
  const q=[[a[0]-s[0]*w,a[1]-s[1]*w,a[2]-s[2]*w],[a[0]+s[0]*w,a[1]+s[1]*w,a[2]+s[2]*w],[c[0]+s[0]*w,c[1]+s[1]*w,c[2]+s[2]*w],[c[0]-s[0]*w,c[1]-s[1]*w,c[2]-s[2]*w]];
  q.forEach((P,m)=>{V[o+m*3]=P[0];V[o+m*3+1]=P[1];V[o+m*3+2]=P[2];No[o+m*3]=v[0];No[o+m*3+1]=v[1];No[o+m*3+2]=v[2]})});
 const gl=GL3.gl,m=GL3.mesh.netq;gl.bindBuffer(gl.ARRAY_BUFFER,m.p);gl.bufferData(gl.ARRAY_BUFFER,V,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,m.n);gl.bufferData(gl.ARRAY_BUFFER,No,gl.DYNAMIC_DRAW);GL3.lm=null}
function drawStands(now){const m=GL3.mesh,T=GL3.tex,hy=now-GL3.hype<2.5?Math.abs(Math.sin(now*9))*.012*(1-(now-GL3.hype)/2.5):0;
 const cr={c:'#a9b0c2',t:T.crowd,s:0,r:0,uo:[0,hy]};
 dm(m.quad,quadM([-14,.95,-3.7],[14,.95,-3.7],[-14,8.5,-9.6]),Object.assign({uv:[0,0,1.5,1.25]},cr));
 [-1,1].forEach(s=>{dm(m.quad,quadM([s*11,.95,-3.7],[s*11,.95,21],[s*16.8,8.5,-3.7]),Object.assign({uv:[0,0,1.3,1.25]},cr));
  dm(m.quad,quadM([s*10.95,0,-3.7],[s*10.95,0,21],[s*10.95,.95,-3.7]),{c:'#0d111a',s:.1});
  dm(m.quad,quadM([s*9.55,.04,s>0?-1:15],[s*9.55,.04,s>0?15:-1],[s*9.55,.78,s>0?-1:15]),{c:'#ffffff',t:T.led,uv:[0,0,1.6,1],uo:[now*.06*s,0],e:.9,r:0})});
 dm(m.quad,quadM([-14,0,-3.72],[14,0,-3.72],[-14,.95,-3.72]),{c:'#0d111a',s:.1});
 dm(m.quad,quadM([-8.5,.04,-2.45],[8.5,.04,-2.45],[-8.5,.82,-2.45]),{c:'#ffffff',t:T.led,uv:[0,0,1.7,1],uo:[-now*.05,0],e:.9,r:0});
 dm(m.box,MM(M4.T(0,.41,-2.52),M4.S(17.1,.86,.1)),{c:'#090b10'})}
function drawFloor(sc){const m=GL3.mesh,T=GL3.tex;
 dm(m.pl,MM(M4.T(0,-.002,8.5),M4.S(24,1,27)),{c:'#5e4130',t:T.wood,uv:[0,0,3.8,4.3],s:.25,sh:30,a:.9});
 dm(m.pl,MM(M4.T(0,0,7.15),M4.S(15.2,1,14.6)),{c:'#ffffff',t:T.wood,uv:[0,0,2.4,2.3],s:.45,sh:48,a:.84});
 const tc=sc.tc||'#2f5d50';dm(m.pl,MM(M4.T(0,.002,2.9),M4.S(4.9,1,5.8)),{c:tc,s:.35,sh:40,a:.82});
 dm(m.sph,MM(M4.T(0,.0025,14.3),M4.S(1.8,.0005,1.8)),{c:tc,s:.35,sh:40,a:.75});
 dm(m.lines||(m.lines=courtLines()),M4.T(0,.0045,0),{c:'#fbf7ef',s:.3,sh:40,a:.95})}
function drawHoop(sc,tr){const m=GL3.mesh,tc=sc.tc||'#2f5d50',dy=GL3.rimDy||0,by=dy*.35,B=(x,y,z,a,b,c,o)=>dm(m.box,MM(M4.T(x,y,z),M4.S(a,b,c)),o);
 if(tr){dm(m.quad,MM(M4.T(0,3.435+by,1.22),M4.S(1.83,1.07,1)),{c:'#d6e6ff',t:GL3.tex.glass,a:.32,s:1.2,sh:90,r:.05});return}
 B(0,.45,-1.6,1.25,.9,1.7,{c:'#1d2533',s:.2});B(0,.93,-1.6,1.27,.07,1.72,{c:tc,s:.25});
 B(0,1.75,-1.05,.24,1.7,.24,{c:tc,s:.25});B(0,3.05,-1.05,.16,1.1,.16,{c:'#59606d',s:.5,sh:40});
 B(0,3.62+by,.05,.14,.14,2.2,{c:'#59606d',s:.5,sh:40});
 dm(m.box,MM(M4.seg([0,2.75,-1.05],[0,3.58+by,.85],.09,.09),M4.T(0,-.5,0)),{c:'#59606d',s:.5,sh:40});
 B(0,3.3+by,1.17,.62,.5,.05,{c:'#3b414c',s:.4});
 const fr={c:'#f1f4f8',s:.5,sh:40};B(0,3.97+by,1.22,1.88,.05,.045,fr);B(0,2.9+by,1.22,1.88,.05,.045,fr);B(-.915,3.435+by,1.22,.05,1.12,.045,fr);B(.915,3.435+by,1.22,.05,1.12,.045,fr);
 B(0,2.86+by,1.22,1.9,.07,.1,{c:tc,s:.2});
 const sq={c:'#ffffff',e:.25};B(0,3.05+by,1.226,.62,.04,.012,sq);B(0,3.5+by,1.226,.62,.04,.012,sq);B(-.295,3.275+by,1.226,.04,.49,.012,sq);B(.295,3.275+by,1.226,.04,.49,.012,sq);
 B(0,3.05+dy,1.29,.12,.04,.14,{c:'#ff5a1f',s:.8,sh:50});
 dm(m.rim,M4.T(RIM[0],RIM[1]+dy,RIM[2]),{c:'#ff5a1f',s:1.1,sh:64,r:.1})}
function drawBall(P,money,R){dm(GL3.mesh.sph,MM(M4.T(P[0],P[1],P[2]),R||M4.id(),M4.S(.12)),{c:'#ffffff',t:money?GL3.tex.money:GL3.tex.ball,s:.32,sh:26,r:.12})}
function drawProps(sc,now){const m=GL3.mesh;
 sc.cones.forEach(k=>{const a=k.dim?.35:1;dm(m.cone,MM(M4.T(k.x,0,k.z),M4.S(.2,.46,.2)),{c:'#ff7a1a',s:.3,a});dm(m.cyl,MM(M4.T(k.x,.27,k.z),M4.S(.105,.07,.105)),{c:'#ffffff',a});
  dm(m.box,MM(M4.T(k.x,.015,k.z),M4.S(.46,.03,.46)),{c:'#e8661a',a})});
 sc.rack.forEach(r=>{dm(m.box,MM(M4.T(r.p[0],.42,r.p[2]),M4.S(.06,.84,.06)),{c:'#8a919c',s:.6,sh:40});dm(m.box,MM(M4.T(r.p[0],.82,r.p[2]),M4.S(.28,.04,.28)),{c:'#8a919c',s:.6,sh:40});drawBall(r.p,r.money)});
 if(sc.pole){const q=sc.pole;dm(m.cyl,MM(M4.T(q.x,q.top+.05,q.z),M4.S(.025,q.top+.05,.025)),{c:'#e8ecf2',s:.6,sh:40});
  for(let y=q.y0;y<=q.top+.001;y+=.1)dm(m.box,MM(M4.T(q.x,y,q.z),M4.S(.14,.012,.012)),{c:'#e8ecf2',e:.3});
  dm(m.box,MM(M4.T(q.x,q.tgt,q.z),M4.S(.5,.035,.05)),{c:'#3ddc84',e:.85});dm(m.box,MM(M4.T(q.x,q.cur,q.z),M4.S(.36,.03,.04)),{c:'#ffd277',e:.85})}
 if(sc.fin!=null)for(let x=-7.3;x<7.5;x+=.8)dm(m.box,MM(M4.T(x+.2,.006,sc.fin),M4.S(.42,.008,.09)),{c:'#ffffff',e:.9})}
function drawGlows(sc,now){const m=GL3.mesh,gl=GL3.gl;gl.depthMask(false);
 sc.rings.forEach(r=>{const k=.6+.4*Math.sin(now*7);dm(m.tor,MM(M4.T(r.x,.02,r.z),M4.S(r.r||.55,.08,r.r||.55)),{c:r.col||'#7af0a8',e:1,a:.55+.45*k})});
 sc.bands.forEach(k=>{dm(m.quad,quadM(k.pts[0],k.pts[1],k.pts[3],sc.cam.p),{c:'#3ddc84',e:1,a:.28+.1*Math.sin(now*8)})});
 gl.depthMask(true)}
/* soft blob shadows under players and the ball */
function drawShadows(D,sc){const m=GL3.mesh,gl=GL3.gl,o={c:'#ffffff',t:GL3.tex.blob,e:1,r:0,s:0};gl.depthMask(false);
 D.forEach(d=>{const p=d.p,k=Math.max(.3,1-p.y/1.8);dm(m.pl,MM(M4.T(p.x,.008,p.z),M4.S(1.05*d.s,1,1.05*d.s)),Object.assign({},o,{a:.55*k*(p.a==null?1:p.a)}));
  [d.J.R.ap,d.J.L.ap].forEach(f=>{const w=M4.pt(d.W,f);if(w[1]<.25)dm(m.pl,MM(M4.T(w[0],.009,w[2]),M4.S(.36,1,.36)),Object.assign({},o,{a:.5*(1-w[1]/.25)}))})});
 const b=sc.ball;if(b.show)dm(m.pl,MM(M4.T(b.p[0],.01,b.p[2]),M4.S(.34+b.p[1]*.05)),Object.assign({},o,{a:.6*Math.max(.12,1-b.p[1]/4)}));
 sc.rack.forEach(r=>dm(m.pl,MM(M4.T(r.p[0],.01,r.p[2]),M4.S(.4)),Object.assign({},o,{a:.4})));
 gl.depthMask(true)}

/* ---------- particles ---------- */
function burst(p,n,kind){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,u=Math.random(),sp=kind==='conf'?1+Math.random()*2:1.5+Math.random()*3.5;
 GL3.parts.push({p:p.slice(),v:kind==='conf'?[Math.cos(a)*sp,Math.random()*1.5,Math.sin(a)*sp]:[Math.cos(a)*sp*(1-u*.5),1+u*3,Math.sin(a)*sp*(1-u*.5)],
  t:0,L:kind==='conf'?3+Math.random()*1.5:.6+Math.random()*.6,k:kind,c:kind==='conf'?pick(['#ff4d6d','#ffd277','#3ddc84','#4da3ff','#ffffff','#b06bff']):pick(['#fff3c4','#ffd277','#ffb347','#ffffff']),
  s:kind==='conf'?.07+Math.random()*.05:.06+Math.random()*.08,r:Math.random()*6,w:(Math.random()-.5)*14})}if(GL3.parts.length>700)GL3.parts.splice(0,GL3.parts.length-700)}
function partsUpdate(dt){GL3.parts=GL3.parts.filter(q=>{q.t+=dt;if(q.t>q.L)return false;const g=q.k==='conf'?1.6:7;q.v[1]-=g*dt;if(q.k==='conf'){q.v[0]*=.985;q.v[2]*=.985;if(q.v[1]<-1.2)q.v[1]=-1.2}
 q.p[0]+=q.v[0]*dt;q.p[1]+=q.v[1]*dt;q.p[2]+=q.v[2]*dt;q.r+=q.w*dt;if(q.p[1]<.02){q.p[1]=.02;q.v=[0,0,0];q.w=0}return true})}
function drawParts(){if(!GL3.parts.length)return;const gl=GL3.gl,m=GL3.mesh.quad,c=G3.cam;gl.depthMask(false);
 GL3.parts.forEach(q=>{const f=1-q.t/q.L;if(q.k==='conf'){const r=M4.rot([Math.sin(q.r),1,Math.cos(q.r*.7)],q.r);dm(m,MM(M4.T(...q.p),r,M4.S(q.s,q.s*.6,1)),{c:q.c,e:.55,a:Math.min(1,f*3),r:0,s:.6,sh:30})}});
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
 GL3.parts.forEach(q=>{if(q.k==='conf')return;const f=1-q.t/q.L,s=q.s*(.6+f);dm(m,M4.basis(c.r.map(x=>x*s),c.u.map(x=>x*s),c.f.map(x=>-x),q.p),{c:q.c,t:GL3.tex.glow,e:1,a:f,r:0,s:0})});
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true)}

/* ---------- the ball follows the real hands ---------- */
function attachBall(sc,D,now){const b=sc.ball;if(b.hold==null||!b.show)return;const d=D.find(x=>x.p===sc.pl[b.hold]);if(!d)return;
 const m=b.mode||'hip',f=d.fw,r=d.rt,rh=d.rh,lh=d.lh,mid=[(rh[0]+lh[0])/2,(rh[1]+lh[1])/2,(rh[2]+lh[2])/2],s=d.s;
 if(m==='hip')b.p=[rh[0]+r[0]*.09*s+f[0]*.04,rh[1]+.04,rh[2]+r[2]*.09*s+f[2]*.04];
 else if(m==='dribble'){const k=Math.abs(Math.sin(now*6.5)),top=rh[1]-.17;b.p=[rh[0]+f[0]*.06+r[0]*.03,.12+(top-.12)*k,rh[2]+f[2]*.06+r[2]*.03]}
 else if(m==='up')b.p=[mid[0]+f[0]*.06,mid[1]+.11*s,mid[2]+f[2]*.06];
 else if(m==='chest')b.p=[mid[0]+f[0]*.13,mid[1]+.02,mid[2]+f[2]*.13];
 else if(m==='dunk')b.p=[rh[0]+f[0]*.05,rh[1]+.12*s,rh[2]+f[2]*.05]}
function ballSpin(b,dt){const pv=GL3.bPrev;GL3.bPrev=b.p.slice();if(!GL3.ballR)GL3.ballR=M4.id();if(!pv)return;const d=v3s(b.p,pv),l=Math.hypot(d[0],d[2]);
 if(l>1e-4&&l<1.5){const ax=[d[2],0,-d[0]],k=b.hold==null&&b.p[1]>.3?-.6:1;GL3.ballR=M4.mul(M4.rot(ax,l/.12*k),GL3.ballR)}
 else if(b.hold==null&&Math.abs(d[1])>1e-3)GL3.ballR=M4.mul(M4.rot([1,0,0],-Math.abs(d[1])/.12*.4),GL3.ballR)}

/* ---------- sound (synthesised, no files) ---------- */
const SND={ctx:null,nb:null,amb:null,last:0};
function sndInit(){if(SND.ctx)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;SND.ctx=new A();const n=SND.ctx.sampleRate*2,b=SND.ctx.createBuffer(1,n,SND.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;SND.nb=b}catch(e){SND.ctx=null}}
document.addEventListener('pointerdown',()=>{sndInit();if(SND.ctx&&SND.ctx.state==='suspended')SND.ctx.resume()},{capture:true,passive:true});
const sndOn=()=>(typeof P==='undefined'||P.snd!==0)&&SND.ctx&&SND.ctx.state==='running';
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function tone(type,f0,f1,dur,peak,t,dest){const c=SND.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);env(g,t,.004,peak,dur);o.connect(g);g.connect(dest||c.destination);o.start(t);o.stop(t+dur+.05)}
function noise(ft,f0,f1,q,dur,peak,t,att=.004){const c=SND.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.nb;s.loop=true;f.type=ft;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 env(g,t,att,peak,dur);s.connect(f);f.connect(g);g.connect(c.destination);s.start(t,Math.random()*1.5);s.stop(t+att+dur+.05)}
function snd(k,v=1){if(!sndOn())return;const c=SND.ctx,t=c.currentTime+.005;
 if(k==='bounce'){tone('sine',150,52,.13,.55*v,t);noise('lowpass',900,300,.7,.05,.25*v,t)}
 else if(k==='clank'){[[640,.3],[1510,.2],[2470,.14],[3330,.08]].forEach(([f,d])=>tone('sine',f,f*.985,d,.12*v,t));noise('highpass',3000,2000,.7,.03,.2*v,t)}
 else if(k==='board'){tone('triangle',230,110,.14,.35*v,t);noise('bandpass',1100,600,1.2,.09,.3*v,t)}
 else if(k==='swish'){noise('bandpass',2200,5200,1.4,.26,.32*v,t,.03);noise('highpass',5000,7000,.7,.12,.08*v,t+.05,.02)}
 else if(k==='dunk'){tone('sine',85,34,.45,.9*v,t);snd('clank',1.4);noise('lowpass',600,200,.7,.25,.4*v,t)}
 else if(k==='whoosh'){noise('bandpass',350,1500,2,.28,.16*v,t,.08)}
 else if(k==='cheer'){[[900,1300,.6],[1800,2400,.35],[500,700,.5]].forEach(([a,b,p])=>noise('bandpass',a,b,.9,1.9*v,.2*p*v,t,.22));for(let i=0;i<6;i++)tone('sawtooth',1800+Math.random()*1200,2600,.08,.012*v,t+.1+Math.random()*.9)}
 else if(k==='groan'){noise('bandpass',620,260,2.2,1.1,.2*v,t,.15);noise('bandpass',380,200,2,1.0,.14*v,t+.05,.2)}}
function ambience(on){if(!SND.ctx)return;const c=SND.ctx;
 if(on&&!SND.amb&&sndOn()){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.nb;s.loop=true;f.type='bandpass';f.frequency.value=650;f.Q.value=.6;g.gain.setValueAtTime(0.0001,c.currentTime);g.gain.linearRampToValueAtTime(.05,c.currentTime+.6);
  s.connect(f);f.connect(g);g.connect(c.destination);s.start();SND.amb={s,g}}
 else if((!on||!sndOn())&&SND.amb){const a=SND.amb;SND.amb=null;try{a.g.gain.cancelScheduledValues(c.currentTime);a.g.gain.setValueAtTime(a.g.gain.value,c.currentTime);a.g.gain.linearRampToValueAtTime(0.0001,c.currentTime+.4);a.s.stop(c.currentTime+.5)}catch(e){}}}
setInterval(()=>ambience(G3.gl&&performance.now()-(GL3.lastF||0)<400),300);
const FB_UP=['mgSwish','mgMake','mgSlam','mgFinish','mgDime','mgRej','mgGrab2','mgOk'],FB_DN=['mgClank','mgRimOut','mgFail'];
function fbHook(k){if(!G3.gl)return;if(FB_UP.includes(k)){GL3.hype=performance.now()/1000;snd('cheer',k==='mgSlam'?1.3:1)}else if(FB_DN.includes(k))snd('groan');else if(k==='mgAir')snd('whoosh',1.2)}

/* ---------- generic ball events: through the net, rim, glass, floor ---------- */
function ballEvents(sc,now,dt){const b=sc.ball,pv=GL3.prevB;if(!b.show||GL3.prevBall!==b){GL3.prevBall=b;GL3.prevB=b.show?b.p.slice():null;GL3.pvy=0;return}
 GL3.prevB=b.p.slice();if(!pv)return;const h=Math.hypot(b.p[0]-RIM[0],b.p[2]-RIM[2]),vy=b.p[1]-pv[1];
 if(pv[1]>2.98&&b.p[1]<=2.98&&h<.21&&now-GL3.netT>.6){GL3.netT=now;const dk=sc.pl.find(p=>p.pose==='dunk'&&p.y>.4);
  if(dk){GL3.rimT=now;GL3.rimA=.07;GL3.shake={t:now,a:.09};snd('dunk');burst([RIM[0],3.0,RIM[2]],70,'spark');burst([RIM[0],6,RIM[2]+2],170,'conf');GL3.hype=now}
  else{snd('swish');burst([RIM[0],2.95,RIM[2]],26,'spark')}}
 if(Math.hypot(h-.2286,b.p[1]-3.05)<.145&&now-GL3.clT>.2){GL3.clT=now;if(now-GL3.rimT>.3){GL3.rimT=now;GL3.rimA=.014}snd('clank',.9)}
 if(b.p[2]<1.37&&b.p[2]>1.2&&pv[2]>b.p[2]&&Math.abs(b.p[0])<.95&&b.p[1]>2.85&&b.p[1]<4&&now-GL3.bdT>.3){GL3.bdT=now;snd('board')}
 if(b.p[1]<.3&&((GL3.pvy<-1e-4&&vy>=0)||(pv[1]>.125&&b.p[1]<=.125))&&now-GL3.flT>.1){GL3.flT=now;snd('bounce',b.hold!=null?.55:Math.min(1,-GL3.pvy/dt/5+.25))}
 GL3.pvy=vy}

/* ---------- real ball physics for jump shots ---------- */
function simShot(a,T,H){const g=9.8,br=.12,R=.2286,tr=.011,dt=1/240,vy0=Math.sqrt(2*g*Math.max(.3,H-a[1])),t=vy0/g+Math.sqrt(2*Math.max(.05,H-T[1])/g);
 let p=a.slice(),v=[(T[0]-a[0])/t,vy0,(T[2]-a[2])/t];const F=[p.slice()];let made=false,rim=false,fl=0,firstFl=-1;
 for(let i=1;i<240*3.4;i++){v[1]-=g*dt;p=[p[0]+v[0]*dt,p[1]+v[1]*dt,p[2]+v[2]*dt];
  const dx=p[0]-RIM[0],dz=p[2]-RIM[2],h=Math.hypot(dx,dz)||1e-6,q=[RIM[0]+dx/h*R,RIM[1],RIM[2]+dz/h*R],n=v3s(p,q),d=Math.hypot(n[0],n[1],n[2]);
  if(d<br+tr){const u=n.map(x=>x/d);p=[q[0]+u[0]*(br+tr),q[1]+u[1]*(br+tr),q[2]+u[2]*(br+tr)];const vn=v3d(v,u);if(vn<0){v=v.map((x,k)=>(x-1.55*vn*u[k])*.9)}rim=true}
  if(p[2]-br<1.235&&p[2]>1.0&&v[2]<0&&Math.abs(p[0])<.915&&p[1]>2.9&&p[1]<3.97){p[2]=1.235+br;v[2]=-v[2]*.6;v[0]*=.9;v[1]*=.9}
  if(h<.2&&p[1]<3.02&&p[1]>2.55){v=v.map(x=>x*.985);v[0]-=dx*3*dt;v[2]-=dz*3*dt}
  if(!made&&F.length&&p[1]<=2.95&&p[1]+v[1]*-dt>2.95&&h<.2)made=true;
  if(p[1]<br){p[1]=br;v[1]=-v[1]*.7;v[0]*=.86;v[2]*=.86;fl++;if(firstFl<0)firstFl=F.length}
  if(p[2]<-.8&&v[2]<0){v[2]=-v[2]*.4}if(Math.abs(p[0])>9.5)v[0]=-v[0]*.5;
  if(i%4===0)F.push(p.slice());if(fl>=4)break}
 return{F,made,rim,firstFl}}
function shotPhys(me,hit,per,done){const sc=G3.sc,b=sc.ball,u=towardRim(me.x,me.z),dist=Math.hypot(me.x-RIM[0],me.z-RIM[2]);
 b.hold=sc.pl.indexOf(me);b.mode='up';me.pose='shoot';tw(560,p=>{me.y=Math.sin(p*Math.PI)*.42});
 later(()=>{if(sc.ball!==b)return;const a=b.p.slice();let res=null;
  for(let k=0;k<90&&!res;k++){const r=hit?(per?Math.random()*.035:.02+Math.random()*.1):.13+Math.random()*.2,an=hit?Math.random()*Math.PI*2:Math.atan2(u[1],u[0])+(Math.random()<.5?0:Math.PI)+(Math.random()-.5)*1.6,
    H=Math.max(a[1],3.05)+.95+dist*.075+(Math.random()-.5)*.3,s=simShot(a,[RIM[0]+Math.cos(an)*r,3.05+.03,RIM[2]+Math.sin(an)*r],H);
   if(s.made===hit&&(!per||!s.rim)&&s.firstFl>0)res=s}
  if(!res){b.hold=null;GL3.fallback=1;return _shotFlight2(me,hit,done)}
  b.hold=null;snd('whoosh',.5);const F=res.F,dur=F.length/60*1000/1.1,cut=Math.min(F.length-1,res.firstFl+9),tCut=cut/F.length*dur,t0=performance.now(),tk=G3.tok;let called=false;
  const st=()=>{if(tk!==G3.tok||sc.ball!==b||G3.sc!==sc)return;const e=performance.now()-t0,f=Math.min(F.length-1,e/dur*F.length),i=Math.floor(f),k=f-i,A=F[i],B=F[Math.min(F.length-1,i+1)];
   b.p=[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k];if(!called&&e>=tCut){called=true;done(hit)}if(i<F.length-1)requestAnimationFrame(st);else if(!called){called=true;done(hit)}};requestAnimationFrame(st);
  later(()=>{if(me.pose==='shoot')me.pose='stand'},500)},170)}
/* the old scripted flight (used only if no physical shot matches the outcome) */
function _shotFlight2(me,hit,done){const sc=G3.sc,b=sc.ball,u=towardRim(me.x,me.z),dist=Math.hypot(me.x-RIM[0],me.z-RIM[2]),a=b.p.slice(),apex=Math.max(a[1],3.05)+.9+dist*.07,d=520+dist*42;
 if(hit)fly(a,[RIM[0]-u[0]*.02,3.14,RIM[2]-u[1]*.02],apex,d,()=>{tw(220,p=>b.p=[RIM[0],3.14-.6*p,RIM[2]],()=>fly(b.p.slice(),[RIM[0]-u[0]*.7,.12,RIM[2]-u[1]*.7],2.5,380,()=>done(true)))});
 else{const side=(R()-.5)*.3,e=[RIM[0]-u[0]*.24-u[1]*side,3.12,RIM[2]-u[1]*.24+u[0]*side];fly(a,e,apex,d,()=>fly(e,[RIM[0]-u[0]*2.6+(R()-.5)*2.4,.12,RIM[2]-u[1]*2.6+(R()-.5)*1.5],3.9,560,()=>done(false)))}
 later(()=>{if(me.pose==='shoot')me.pose='stand'},500)}

/* ---------- the frame ---------- */
function gl3Render(){const sc=G3.sc,gl=GL3.gl;if(!sc||!gl)return;const now=performance.now()/1000,dt=clamp(now-(GL3.t0||now),1/240,.05);GL3.t0=now;GL3.lastF=performance.now();
 if(!GL3.mesh.netq)netInit();
 let cp=sc.cam.p.slice(),ct=sc.cam.t.slice();const sk=GL3.shake,st=now-sk.t;if(st<.6){const k=sk.a*(1-st/.6);cp=cp.map(x=>x+(Math.random()-.5)*k);ct=ct.map(x=>x+(Math.random()-.5)*k*.6)}
 camSet(cp,ct);const W=G3.W,H=G3.H,fy=2*Math.atan(H/2/G3.F);
 GL3.vp=M4.mul(M4.persp(fy,W/H,.12,90),M4.look(cp,ct,[0,1,0]));GL3.lm=null;GL3.lt=null;
 gl.viewport(0,0,GL3.cv.width,GL3.cv.height);gl.clearColor(.05,.06,.1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.useProgram(GL3.pr);[GL3.loc.aP,GL3.loc.aN,GL3.loc.aU].forEach(l=>gl.enableVertexAttribArray(l));gl.activeTexture(gl.TEXTURE0);
 gl.uniformMatrix4fv(GL3.loc.uVP,false,GL3.vp);gl.uniform3fv(GL3.loc.uEye,cp);
 const D=sc.pl.filter(p=>!p.hide).map(p=>prepPlayer(p,sc,dt,now)),b=sc.ball;attachBall(sc,D,now);ballSpin(b,dt);ballEvents(sc,now,dt);
 const rt=now-GL3.rimT;GL3.rimDy=rt<1.2?-(GL3.rimA||0)*Math.exp(-rt*5)*Math.cos(rt*38):0;
 netUpdate(now,cp);partsUpdate(dt);
 GL3.mir=null;drawStands(now);
 /* mirror image on the glossy floor */
 GL3.mir=M4.S(1,-1,1);GL3.mirA=1;D.forEach(d=>drawPlayer(d));if(b.show)drawBall(b.p,b.money,GL3.ballR);drawHoop(sc);drawProps(sc,now);GL3.mir=null;
 drawFloor(sc);drawShadows(D,sc);
 drawHoop(sc);drawProps(sc,now);D.forEach(d=>drawPlayer(d));if(b.show)drawBall(b.p,b.money,GL3.ballR);
 gl.depthMask(false);dm(GL3.mesh.netq,M4.id(),{c:'#ffffff',a:.92,e:.35,s:0,r:0});gl.depthMask(true);
 drawHoop(sc,true);drawGlows(sc,now);drawParts()}

/* ---------- hooks into the minigame renderer (2D stays as the fallback) ---------- */
const _g3init=g3init,_g3render=g3render,_shotFlight=shotFlight;
g3init=function(){const old=document.getElementById('cv3');if(!old)return;const use=(typeof P==='undefined'||P.r3d!==0)&&gl3Supported();
 if(!use){G3.gl=0;return _g3init()}
 const cv=GL3.cv;if(old!==cv){cv.id='cv3';old.replaceWith(cv)}const w=Math.round(cv.parentNode.clientWidth||360),h=Math.round(w*.68),d=Math.min(2,window.devicePixelRatio||1);
 cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.width=w+'px';cv.style.height=h+'px';Object.assign(G3,{cv,ctx:null,W:w,H:h,F:w*.74,gl:1});
 GL3.parts=[];GL3.prevBall=null;GL3.netT=-9;GL3.rimT=-9;GL3.shake={t:-9,a:0};GL3.t0=0;if(!G3.raf)g3loop()};
g3render=function(){if(G3.gl){try{gl3Render()}catch(e){console.error(e);G3.gl=0;GL3.ok=false;const cv=document.createElement('canvas');cv.id='cv3';GL3.cv.replaceWith(cv);_g3init()}}else _g3render()};
shotFlight=function(me,hit,per,done){return G3.gl?shotPhys(me,hit,per,done):_shotFlight(me,hit,per,done)};
function sndToggle(){P.snd=P.snd===0?1:0;try{store.set(PK,P)}catch(e){}sndInit();if(SND.ctx&&SND.ctx.state==='suspended')SND.ctx.resume();sndIcon();if(P.snd)snd('swish')}
function sndIcon(){const b=document.getElementById('mgsnd');if(b)b.textContent=typeof P!=='undefined'&&P.snd===0?'🔇':'🔊'}
document.addEventListener('DOMContentLoaded',sndIcon);
