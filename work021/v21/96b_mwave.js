/* 0.21.10：胴は7つの節ごとに形を保ったまま動き、節のつなぎ目だけで曲がる・伸び縮みする（関節を無視したうねりをやめる）。
   0.21.9：頭と顔（目より少し後ろから先）は形を崩さず、首の位置の動きをそのまま受けて一体で動く（頭の中はうねらない）。
   0.21.8 #2：ムシャメ（新デザイン）の芋虫らしい動き。新デザインは体が1つのメッシュなので、頂点を体の軸に沿って動かす。
   ・しっぽ→頭へ伝わる波で、体の節が順番に伸び縮みし、背中が順番に盛り上がる（腹と足は地面から離さない）
   ・頭は少し前へ伸び、後ろの体が追いつく
   ・向きを変えると、しっぽ側が遅れてしなる
   ・止まっている時も小さく呼吸するように動く。1体ごとに位相をずらす（同期しない）
   体・輪郭・目・胞子は同じ式で動かし、大あごと菌の柄は付け根ごと同じだけ動かす（部品が離れない）。移動速度・当たり判定は変えない */
const MW={};
{const GLSL=`uniform float uMwP;uniform float uMwA;uniform float uMwB;uniform vec4 uMwR;
vec3 mwR(vec3 p){float L=uMwR.y-uMwR.x;float u=clamp((p.z-uMwR.x)/L,0.,1.);float ph=6.2832*1.35*u-uMwP;float s=sin(ph);
 float up=smoothstep(uMwR.z+.06*L,uMwR.z+.3*L,p.y);float hump=pow(max(0.,s),2.);
 vec3 d=vec3(0.);d.z=uMwA*L*(.045*s+.05*smoothstep(.7,1.,u)*max(0.,sin(uMwP*.5+1.)));d.y=uMwA*L*(.075*hump*up)+(p.y-uMwR.z)*uMwA*.07*s*up;
 d.x=uMwB*L*.42*pow(1.-u,2.);return d;}
uniform float uMwN;uniform float uMwY;
/* 0.21.10：節ごとに形を保って動く（節の中は一体、つなぎ目だけで曲がる・伸び縮みする） */
const float ZS0=-.773;const float DZ=.1436;const float NS=7.;
vec3 mwSeg(vec3 p){float f=(p.z-ZS0)/DZ;float k=clamp(floor(f),0.,NS);float fr=clamp(f-k,0.,1.);float j=fr>.5?min(k+1.,NS):max(k-1.,0.);float dj=fr>.5?1.-fr:fr;
 float w=.5*(1.-smoothstep(0.,.3,dj));vec3 a=mwR(vec3(0.,uMwY,ZS0+(k+.5)*DZ));vec3 b=mwR(vec3(0.,uMwY,ZS0+(j+.5)*DZ));return mix(a,b,w);}
vec3 mwD(vec3 p){float L=uMwR.y-uMwR.x;float h=smoothstep(uMwN-.1*L,uMwN,p.z);vec3 dr=mwR(vec3(0.,uMwY,uMwN));return mix(mwSeg(p),dr,h);}
`;
 MW.uni=e=>e._mw||(e._mw={uMwP:{value:Math.random()*30},uMwA:{value:.4},uMwB:{value:0},uMwR:{value:new THREE.Vector4(0,1,0,0)},uMwN:{value:.42},uMwY:{value:.3}});
 MW.mat=(m,U)=>{const prev=m.onBeforeCompile,pk=m.customProgramCacheKey;m.onBeforeCompile=(sh,r)=>{if(prev)prev.call(m,sh,r);for(const k in U)sh.uniforms[k]=U[k];
   sh.vertexShader=GLSL+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=mwD(transformed);')};m.customProgramCacheKey=()=>(pk?pk.call(m):'')+'|mw';m.needsUpdate=true;return m};
 /* 体の軸の範囲（root基準）。頭は +z */
 MW.dR=(U,p)=>{const R=U.uMwR.value,L=R.y-R.x,u=Math.min(1,Math.max(0,(p.z-R.x)/L)),ph=6.2832*1.35*u-U.uMwP.value,s=Math.sin(ph),A=U.uMwA.value,sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},up=sm(R.z+.06*L,R.z+.3*L,p.y),hump=Math.pow(Math.max(0,s),2);
  return new THREE.Vector3(U.uMwB.value*L*.42*Math.pow(1-u,2),A*L*(.075*hump*up)+(p.y-R.z)*A*.07*s*up,A*L*(.045*s+.05*sm(.7,1,u)*Math.max(0,Math.sin(U.uMwP.value*.5+1))))};
 MW.seg=(U,p)=>{const ZS0=-.773,DZ=.1436,NS=7,Y=U.uMwY.value,f=(p.z-ZS0)/DZ,k=Math.min(NS,Math.max(0,Math.floor(f))),fr=Math.min(1,Math.max(0,f-k)),j=fr>.5?Math.min(k+1,NS):Math.max(k-1,0),dj=fr>.5?1-fr:fr,t=Math.min(1,dj/.3),w=.5*(1-t*t*(3-2*t));
  const a=MW.dR(U,new THREE.Vector3(0,Y,ZS0+(k+.5)*DZ)),b=MW.dR(U,new THREE.Vector3(0,Y,ZS0+(j+.5)*DZ));return a.lerp(b,w)};
 MW.dOf=(U,p)=>{const R=U.uMwR.value,L=R.y-R.x,N=U.uMwN.value,t=Math.min(1,Math.max(0,(p.z-(N-.1*L))/(.1*L))),h=t*t*(3-2*t),a=MW.seg(U,p);if(h<=0)return a;const b=MW.dR(U,new THREE.Vector3(0,U.uMwY.value,N));return a.lerp(b,h)};
 const setup=e=>{if(!e||!e._m2||e._mwOk)return;e._mwOk=1;const U=MW.uni(e),M=e._m2,root=M.root;const bb=MU.geo.body.boundingBox||(MU.geo.body.computeBoundingBox(),MU.geo.body.boundingBox);U.uMwR.value.set(bb.min.z,bb.max.z,bb.min.y,0);{const eg=MU.geo.eye;if(!eg.boundingBox)eg.computeBoundingBox();const L=bb.max.z-bb.min.z;U.uMwN.value=eg.boundingBox.min.z-.15*L;U.uMwY.value=(bb.min.y+bb.max.y)*.5}
  const cl=new Map();for(const c of root.children){if(!c.isMesh||!c.material)continue;let m=c.material;if(m===e.mat){MW.mat(m,U);continue}let k=cl.get(m);if(!k){k=MW.mat(m.clone(),U);if(m.onBeforeCompile&&m!==OUT){}cl.set(m,k)}c.material=k}
  e._mwM=[...cl.values()];for(const g of [...M.jaws,...M.fg]){g.pv.userData.p0=g.pv.position.clone()}};
 {const _b=MU.build;MU.build=function(e){const r=_b.apply(this,arguments);try{setup(e)}catch(x){console.warn('MW',x)}return r}}
 /* 撃破時は材質を片づける */{const _k=killEnemyMesh;killEnemyMesh=function(e){const r=_k.apply(this,arguments);if(e&&e._mwM&&!(e.m&&e.m.parent)){for(const m of e._mwM)try{m.dispose()}catch(x){}e._mwM=null}return r}}
 V21F.push(dt=>{dt=Math.min(dt||0,.05);const L=[];if(G&&G.enemies)L.push(...G.enemies);if(typeof HF!=='undefined')for(const d of HF.dying)L.push(d.e);if(state==='zukan'&&typeof ZK!=='undefined'&&ZK&&ZK.en)L.push(ZK.en);
  for(const e of L){if(!e||!e._m2)continue;if(!e._mwOk)setup(e);const U=e._mw;if(!U)continue;
   const live=G&&state==='play'&&e.hp>0;const vx=(e.x-(e._mx??e.x)),vz=(e.z-(e._mz??e.z));e._mx=e.x;e._mz=e.z;const sp=dt>0?Math.hypot(vx,vz)/dt:0;e._msp=(e._msp||0)+((live?sp:0)-(e._msp||0))*Math.min(1,dt*6);
   const mv=Math.min(1,e._msp/Math.max(.5,(e.T&&e.T.spd)||2));const atk=e.st==='wind'?1:0;
   /* 位相：動く速さに合わせて波が進む（止まると遅い呼吸） */if(live||state==='zukan')U.uMwP.value+=dt*(2.2+9.5*mv+atk*3);
   U.uMwA.value+=((.32+.68*mv+(e.st==='wind'?.3:0))-U.uMwA.value)*Math.min(1,dt*5);
   /* 向きの変化：しっぽが遅れる */const ry=e.m.rotation.y,dr=Math.atan2(Math.sin(ry-(e._mry??ry)),Math.cos(ry-(e._mry??ry)));e._mry=ry;const tr=dt>0?dr/dt:0;U.uMwB.value+=((Math.max(-1,Math.min(1,-tr*.35)))-U.uMwB.value)*Math.min(1,dt*4);
   for(const g of [...e._m2.jaws,...e._m2.fg]){const p0=g.pv.userData.p0;if(p0)g.pv.position.copy(p0).add(MW.dOf(U,p0))}}})}
