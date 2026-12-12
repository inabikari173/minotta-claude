/* ==== 0.21 #12 出現穴の土：内側から押し上げられて破れた地面 / #7 常に出ている闇のオーラ ==== */
const HR={H:[],k:[],ug:null};
{const PI2=Math.PI*2,hr=(s)=>{let a=s*9301+49297;return()=>{a=(a*9301+49297)%233280;return a/233280}};
 /* 古い飾り（土の粒・めくれた芝・岩・根の切れ端・倒れた草）を出さない：行列を0にしておけば showHoles もそのまま使える */
 for(const b of HBI){b.M=b.M.map(()=>Z0.clone());b.l.forEach((it,i)=>b.im.setMatrixAt(i,Z0));b.im.instanceMatrix.needsUpdate=true}
 for(const m of CKM)if(m&&m.material)m.material.visible=false;for(const c of CGL)if(c&&c.gm)c.gm.visible=false;/* 黒い割れ線の絵は使わない（段差・影・紫の内光で見せる） */
 for(const m of CRM)if(m&&m.material){m.material.opacity=.45;m.material.userData.v21=1}
 const CRD=new THREE.Color(0x1a0a1e),pos=[],col=[],nrm=[],aH=[],aI=[],idx=[],ranges=[];const C=new THREE.Color();
 const push=(v,c,h,inn)=>{pos.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b);aH.push(h);aI.push(inn);return pos.length/3-1};
 const soilTop=new THREE.Color(0x6b4a2e),soilDk=new THREE.Color(0x4a3220),layA=new THREE.Color(0x7a5636),layB=new THREE.Color(0x3a2618),inner=new THREE.Color(0x24140e),crumb=new THREE.Color(0x5c3e26),gnd=new THREE.Color(0x6e5038);
 const M4=new THREE.Matrix4(),O=new THREE.Object3D();
 SP.forEach(([hx,hz],hi)=>{const i0=idx.length,R=hr(hi*7.31+2.2),sd=hi*1.7+.3,rot=hi*2.1;O.position.set(hx,0,hz);O.rotation.set(-Math.PI/2,0,rot);O.updateMatrix();M4.copy(O.matrix);
  const k0=a=>1.05*(1+.22*Math.sin(a*3+sd)+.12*Math.sin(a*5+sd*2.3)+.08*Math.sin(a*2-sd));/* 穴の外側の輪郭と同じ形 */
  const nb=3+Math.floor(R()*2),bigA=[],cr=[];/* 0.21.9：ひびと土塊は穴のまわりに均等に（ゆらぎは間隔の半分まで）＝片側に寄らない */const b0=R()*PI2;for(let k=0;k<nb;k++)bigA.push(b0+(k+(R()-.5)*.45)*PI2/nb);const nc=4+Math.floor(R()*3),c0=R()*PI2;for(let k=0;k<nc;k++)cr.push(c0+(k+(R()-.5)*.5)*PI2/nc);
  const ad=(a,b)=>{let d=Math.abs(a-b)%PI2;return d>Math.PI?PI2-d:d};
  const Hf=a=>{let h=.15+.07*Math.sin(a*4+sd*1.3)+.05*Math.sin(a*9+sd*.7)+.03*Math.sin(a*17+sd);for(const b of bigA)h+=.42*Math.max(0,1-ad(a,b)/.75)**1.6;for(const c of cr)h*=1-.9*Math.max(0,1-ad(a,c)/.13);return Math.max(.015,h)};
  const Wf=a=>.75+.35*Math.sin(a*2+sd)+(bigA.some(b=>ad(a,b)<.6)?.35:0);
  const N=48,RS=[0,.1,.2,.42,.7,1];const ring=[];
  for(let j=0;j<RS.length;j++){ring[j]=[];for(let i=0;i<N;i++){const a=i/N*PI2,r0=k0(a)*.9,u=RS[j],w=Wf(a),H=Hf(a);
    const r=r0+(j===0?-.02:u*w*.62),y=j===0?.008:j===1?H*.92:j===2?H:H*Math.pow(Math.cos(Math.min(1,(u-.2)/.8)*Math.PI/2),1.7)*(j===RS.length-1?0:1);
    const v=new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r*.85,y).applyMatrix4(M4);
    let c;if(j===0)c=inner;else if(j===1){c=C.clone().copy(H>.18?layB:soilDk).lerp(layA,.25*Math.sin(a*7)+.25)}else if(j===2)c=soilDk;else c=C.clone().copy(soilDk).lerp(gnd,u);
    ring[j][i]=push(v,c,hi,j===0?1:j===1?.7:j===2?.35:Math.max(0,.25-u*.25))}}
  for(let j=0;j<RS.length-1;j++)for(let i=0;i<N;i++){const a=ring[j][i],b=ring[j][(i+1)%N],c=ring[j+1][i],d=ring[j+1][(i+1)%N];idx.push(a,c,b,b,c,d)}
  /* 内側から押し上げられた大きな土塊（2〜3個）：厚みのある板が外へ傾く。上面は表土、断面は層の色 */
  const clod=(a,dist,s,tilt)=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;const rr=hr(a*13+hi);
   for(let q=0;q<p.count;q++){const x=p.getX(q),y=p.getY(q),z=p.getZ(q),n=1+.22*(rr()-.5);p.setXYZ(q,x*n*1.0,y*n*.42,z*n*.8)}
   const ob=new THREE.Object3D(),r0=k0(a)*.9+dist;ob.position.set(Math.cos(a)*r0,Math.sin(a)*r0*.85,.06+s*.18);ob.rotation.set(0,0,0);
   const m=new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeRotationY(-tilt)).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2));ob.updateMatrix();
   const T=new THREE.Matrix4().makeTranslation(ob.position.x,ob.position.y,ob.position.z).multiply(m).multiply(new THREE.Matrix4().makeScale(s,s,s));
   const ng=g;const P=ng.attributes.position;const base=pos.length/3;
   for(let q=0;q<P.count;q++){const ly=P.getY(q);const v=new THREE.Vector3(P.getX(q),ly,P.getZ(q)).applyMatrix4(T).applyMatrix4(M4);
    const c=ly>.25?C.clone().copy(soilTop).lerp(soilDk,rr()*.3):C.clone().copy((Math.floor((ly+.5)*7)%2)?layA:layB).lerp(soilDk,.35);push(v,c,hi,ly<-.1?.4:0)}
   for(let q=0;q<P.count;q++)idx.push(base+q)};
  bigA.forEach((b,k)=>{clod(b+(R()-.5)*.3,.1+R()*.08,.5+R()*.22,.85+R()*.4);if(R()<.9)clod(b+.45+(R()-.5)*.2,.3+R()*.15,.24+R()*.1,.4+R()*.35);if(R()<.6)clod(b-.4+(R()-.5)*.2,.45+R()*.2,.16+R()*.08,.3+R()*.3)});
  /* 周りへ崩れた小さな土粒（少量） */
  const cg=new THREE.IcosahedronGeometry(1,0),CP=cg.attributes.position;
  for(let k=0;k<26;k++){const a=R()*PI2,r=k0(a)*.9+.4+Math.pow(R(),1.4)*1.9,s=.04+R()*.09*(1-.4*R()),T=new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r*.85,s*.5),new THREE.Quaternion().setFromEuler(new THREE.Euler(R()*3,R()*3,R()*3)),new THREE.Vector3(s,s*.7,s));const base=pos.length/3;
   for(let q=0;q<CP.count;q++){push(new THREE.Vector3(CP.getX(q),CP.getY(q),CP.getZ(q)).applyMatrix4(T).applyMatrix4(M4),crumb,hi,0)}for(let q=0;q<CP.count;q++)idx.push(base+q)}
  /* 大きく割れた方向：縁の切れ目から外へ伸びる浅い溝（奥は紫の内光） */
  cr.forEach(c=>{const L=1.1+R()*1.1,r0=k0(c)*.9+.05,steps=7,base=pos.length/3;for(let s=0;s<=steps;s++){const t=s/steps,r=r0+t*L,w=.11*(1-t*.75),a=c+Math.sin(t*5+hi)*.04;
    const px=Math.cos(a)*r,py=Math.sin(a)*r*.85,nx=-Math.sin(a),ny=Math.cos(a)*.85;
    /* 0.21.9：ひびに深さ。両側のふちを盛り上げ、内側の壁は下へ向かって暗く、いちばん奥の細い筋だけ紫に光る（V字の谷に見える） */
    const lip=.075*(1-t*.55),wl=w*1.25;[[-wl*1.9,.008,0,.1],[-wl,lip,1,.25],[-wl*.38,.022,2,.35],[0,.003,3,1.7*(1-t*.6)],[wl*.38,.022,2,.35],[wl,lip,1,.25],[wl*1.9,.008,0,.1]].forEach(([o,y,k,gi])=>{push(new THREE.Vector3(px+nx*o,py+ny*o,y+.006).applyMatrix4(M4),k===3?inner:k===2?CRD:k===1?soilDk:soilDk,hi,gi)})}
   for(let s=0;s<steps;s++)for(let q=0;q<6;q++){const a=base+s*7+q,b=a+1,c2=a+7,d=a+8;idx.push(a,c2,b,b,c2,d)}});
  ranges[hi]=[i0,idx.length]});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aH',new THREE.Float32BufferAttribute(aH,1));g.setAttribute('aI',new THREE.Float32BufferAttribute(aI,1));
 HR.all=idx;HR.ranges=ranges;g.setIndex(idx.slice());g.computeVertexNormals();
 const uK={value:new Array(SP.length).fill(0)},uT={value:0};HR.uK=uK;HR.uT=uT;
 const mat=new THREE.MeshLambertMaterial({vertexColors:true});
 mat.onBeforeCompile=sh=>{sh.uniforms.uK=uK;sh.uniforms.uT=uT;sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>\nattribute float aH;attribute float aI;uniform float uK[${SP.length}];varying float vGl;`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvGl=aI*uK[int(aH+.5)];`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGl;uniform float uT;').replace('vec3 outgoingLight = ','totalEmissiveRadiance+=vec3(.46,.1,.6)*vGl*(.8+.2*sin(uT*2.2));vec3 outgoingLight = ')};
 const mesh=new THREE.Mesh(g,mat);mesh.receiveShadow=true;mesh.castShadow=false;S.add(mesh);HR.mesh=mesh;
 /* 0.21.9：穴の上へあふれるオーラを追加（下の HR.plume）。
   闇のオーラ：穴ごとの円盤（1回の描画）。内側から漏れる黒紫、地面に沿う影のゆらぎ、周りの土へ弱い紫 */
 const ap=[],aa=[],ah=[],ai=[];SP.forEach(([x,z],hi)=>{const s=2.9,b=ap.length/3;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v])=>{ap.push(x+u*s,.03,z+v*s);aa.push(u,v);ah.push(hi)});ai.push(b,b+2,b+1,b,b+3,b+2)});
 const ag=new THREE.BufferGeometry();ag.setAttribute('position',new THREE.Float32BufferAttribute(ap,3));ag.setAttribute('uv2',new THREE.Float32BufferAttribute(aa,2));ag.setAttribute('aH',new THREE.Float32BufferAttribute(ah,1));ag.setIndex(ai);
 const am=new THREE.ShaderMaterial({uniforms:{uK,uT},transparent:true,depthWrite:false,vertexShader:`attribute vec2 uv2;attribute float aH;uniform float uK[${SP.length}];varying vec2 vU;varying float vK;varying float vS;void main(){vU=uv2;vK=uK[int(aH+.5)];vS=aH*1.37;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT;varying vec2 vU;varying float vK;varying float vS;
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(12.9,78.2)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(12.9,78.2)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(12.9,78.2)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
  void main(){if(vK<.003)discard;float r=length(vU)*mix(1.2,.92,clamp(vK-.5,0.,1.));if(r>1.)discard;float ang=atan(vU.y,vU.x);
   float fl=n2(vec2(ang*2.2+vS,r*3.-uT*.35))*.6+n2(vec2(ang*5.+vS*2.,r*6.-uT*.6))*.4;
   float rr=r+(fl-.5)*.12;
   float inner=smoothstep(.42,.22,rr);float halo=smoothstep(1.,.35,rr)*smoothstep(.18,.4,rr);
   vec3 dark=vec3(.07,.02,.09),pur=vec3(.42,.14,.5);
   float aDark=inner*.3+halo*.2*(.55+.45*fl);float fillA=smoothstep(.5,.15,rr)*(.75+.2*fl);float aPur=halo*smoothstep(.75,.38,rr)*(.35+.65*fl);
   vec3 c=mix(dark,pur,clamp(aPur*1.4,0.,.7));vec3 fillC=mix(vec3(.13,.02,.2),vec3(.36,.08,.5),fl*smoothstep(.5,.0,rr));float a=clamp((aDark+aPur*.3)*vK,0.,.5);float fa=clamp(fillA*min(1.,vK*1.8),0.,.85);c=mix(c,fillC,fa/(fa+a+1e-4));gl_FragColor=vec4(c,max(a,fa));}`});
 const amesh=new THREE.Mesh(ag,am);amesh.renderOrder=3;amesh.frustumCulled=false;S.add(amesh);HR.aura=amesh;
 /* 0.21.9：穴からあふれて立ちのぼるオーラ。穴ごとに上へ広がる筒（1回の描画）。下から上へ流れる煙のような濃い紫で、上ほど薄く消える。光らせず、地面の暗さになじませる */
 {const pp=[],pu=[],ph=[],pi=[],NA=20,NH=6;SP.forEach(([x,z],hi)=>{const b=pp.length/3;for(let j=0;j<=NH;j++){const t=j/NH,r=.85+.55*t*t,y=.05+2.3*t;for(let a=0;a<=NA;a++){const an=a/NA*6.283;pp.push(x+Math.cos(an)*r,y,z+Math.sin(an)*r);pu.push(a/NA,t);ph.push(hi)}}
   for(let j=0;j<NH;j++)for(let a=0;a<NA;a++){const q=b+j*(NA+1)+a,w=q+NA+1;pi.push(q,w,q+1,w,w+1,q+1)}});
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));pg.setAttribute('uv2',new THREE.Float32BufferAttribute(pu,2));pg.setAttribute('aH',new THREE.Float32BufferAttribute(ph,1));pg.setIndex(pi);
  const pm=new THREE.ShaderMaterial({uniforms:{uK,uT},transparent:true,depthWrite:false,side:THREE.DoubleSide,
   vertexShader:`attribute vec2 uv2;attribute float aH;uniform float uK[${SP.length}];varying vec2 vU;varying float vK;varying float vS;varying float vF;void main(){vU=uv2;vK=uK[int(aH+.5)];vS=aH*2.31;vec4 mv=modelViewMatrix*vec4(position,1.);float an=uv2.x*6.2832;vec3 nw=normalize(normalMatrix*vec3(cos(an),0.,sin(an)));vF=abs(dot(nw,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform float uT;varying vec2 vU;varying float vK;varying float vS;varying float vF;
   float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(12.9,78.2)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(12.9,78.2)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(12.9,78.2)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
   void main(){if(vK<.003)discard;float t=vU.y;float u=vU.x*6.;
    float w=n2(vec2(u+vS+sin(t*3.+uT*.7)*.4,t*2.6-uT*.9))*.65+n2(vec2(u*2.1-vS,t*5.-uT*1.5))*.35;
    float a=smoothstep(.38,.78,w)*smoothstep(0.,.08,t)*pow(1.-t,1.6)*.55*min(1.,vK*1.5)*smoothstep(.05,.55,vF);if(a<.01)discard;
    vec3 c=mix(vec3(.1,.02,.15),vec3(.34,.08,.46),smoothstep(.55,.9,w)*(1.-t*.6));gl_FragColor=vec4(c,a);}`});
  const pmesh=new THREE.Mesh(pg,pm);pmesh.renderOrder=4;pmesh.frustumCulled=false;S.add(pmesh);HR.plume=pmesh;HR.plPer=NH*NA*6}
 const _sh=showHoles;showHoles=function(set){_sh(set);const ix=[];set.forEach(i=>{const r=HR.ranges[i];if(r)for(let q=r[0];q<r[1];q++)ix.push(HR.all[q])});HR.mesh.geometry.setIndex(ix);for(let i=0;i<SP.length;i++)if(!set.has(i)){uK.value[i]=0;HR.k[i]=0}};
 /* 強さ：有効な穴は常に基礎の強さ。出現直前・出現中（HG.k）は明るさ・広がり・脈動を強め、出たあとは基礎へ戻る。役目を終えた穴（HG.sp）は消える */
 V21F.push(dt=>{uT.value+=dt;const t=uT.value,on=G&&(state==='play'||state==='paused'||state==='levelup'||state==='cutin'||state==='resuming'||state==='down');
  for(let i=0;i<SP.length;i++){const h=HG[i];if(!h||!HOK.has(i)){uK.value[i]=0;continue}const sp=h.sp||0,act=h.k||0;
   const target=on?(.55+act*(.5+.2*Math.sin(t*6+i)))*(1-sp):0;HR.k[i]=(HR.k[i]||0)+(target-(HR.k[i]||0))*Math.min(1,dt*3);uK.value[i]=HR.k[i]}
  /* 0.21.11 軽量化（見た目は同じ）：見えていない穴（強さ0）のオーラ・立ちのぼるオーラは描く対象から外す。全部0なら描かない */
  {let key='';for(let i=0;i<SP.length;i++)key+=uK.value[i]>.003?'1':'0';if(key!==HR._ak){HR._ak=key;for(const [m,per] of [[HR.aura,6],[HR.plume,HR.plPer]]){if(!m||!per)continue;const full=m.userData.fullIx||(m.userData.fullIx=Array.from(m.geometry.index.array));const ix=[];for(let i=0;i<SP.length;i++)if(key[i]==='1')for(let q=i*per;q<(i+1)*per;q++)ix.push(full[q]);m.geometry.setIndex(ix);m.visible=ix.length>0}}}})}
/* 出現直前のもやを少し広げる（明るい発光は使わない） */
window.__HOLE=()=>({SP,HOK:[...HOK]});
