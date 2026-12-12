/* ---------- 0.21.1 #17：命中感と撃破後の回収 ----------
   ・命中時の全身の白・ピンク発光をやめ、当たった側だけの小さな火花と輪、敵の短いひるみ（つぶれ＋のけぞり）に
   ・撃破後は0.4秒で崩れ、紫のもやがほどけて消える（回収物は従来どおり同時に出る）
   ・回収物は少し弧を描いて主人公へ。吸い込んだ瞬間に主人公がふくらみ、ゲージが光る
   攻撃力・敵体力・回収量・レベルアップ条件は変えない（見た目だけ） */
const HF={pool:null,N:420,i:0,hits:[],dying:[],orbSide:new WeakMap(),lastExp:null,pulse:0,hs:new Map()};
{const geo=new THREE.BufferGeometry(),P=new Float32Array(HF.N*3),Cc=new Float32Array(HF.N*3),Sz=new Float32Array(HF.N);
 for(let i=0;i<HF.N;i++)P[i*3+1]=-99;
 geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('color',new THREE.BufferAttribute(Cc,3));geo.setAttribute('sz',new THREE.BufferAttribute(Sz,1));
 const mat=new THREE.ShaderMaterial({uniforms:{map:{value:glow},uPR:{value:R.getPixelRatio()}},vertexShader:'attribute float sz;varying vec3 vC;uniform float uPR;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=sz*uPR*420.0/max(1.0,-mv.z);}',
  fragmentShader:'uniform sampler2D map;varying vec3 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC*t.a,t.a);}',vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
 const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=8;S.add(pts);
 HF.pool={pts,P,Cc,Sz,life:new Float32Array(HF.N),max:new Float32Array(HF.N),v:new Float32Array(HF.N*3),s0:new Float32Array(HF.N),col:new Float32Array(HF.N*3),grav:new Float32Array(HF.N)}}
HF.emit=(x,y,z,vx,vy,vz,life,size,c,grav)=>{const p=HF.pool,i=HF.i;HF.i=(HF.i+1)%HF.N;p.P[i*3]=x;p.P[i*3+1]=y;p.P[i*3+2]=z;p.v[i*3]=vx;p.v[i*3+1]=vy;p.v[i*3+2]=vz;p.life[i]=life;p.max[i]=life;p.s0[i]=size;p.col[i*3]=c[0];p.col[i*3+1]=c[1];p.col[i*3+2]=c[2];p.grav[i]=grav||0};
/* 命中：敵の表面の、主人公側の点に火花 */
HF.hit=e=>{const T=e.T||{r:.5},p=G.p;let dx=p.x-e.x,dz=p.z-e.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;const r=(T.r||.5)*.85,x=e.x+dx*r,z=e.z+dz*r,y=.35+(T.r||.5)*.7;
 HF.emit(x,y,z,0,0,0,.13,1.25,[1,.86,.5]);HF.emit(x,y,z,0,0,0,.2,.7,[1,.55,.25]);
 for(let k=0;k<5;k++){const a=Math.atan2(dz,dx)+(Math.random()-.5)*2.2,s=2.5+Math.random()*2.5;HF.emit(x,y,z,Math.cos(a)*s,1+Math.random()*2.2,Math.sin(a)*s,.22+Math.random()*.12,.28,[1,.78,.38],9)}
 HF.react(e,dx,dz)};
HF.react=(e,dx,dz)=>{e._hr={t:0,dx,dz}};
/* 一時的な見た目の変化：次のフレームで元に戻してから掛け直す（ゲーム側の値は上書きしない） */
/* 0.21.6 #1：一時的な拡大・ひるみは「描画の直前に掛けて、描画の直後に必ず戻す」。
   以前は前フレームの値と同じ時だけ戻していたため、他の処理が拡縮の一部（例：yだけ）を書き換えると戻らず、毎フレーム掛け算が重なって主人公が巨大化した */
HF.tmp=(o,fn)=>{if(!fn){HF.hs.delete(o);return}HF.hs.set(o,fn)};
{const _r=R.render.bind(R);R.render=function(s,c){if(!HF.hs.size||s!==S)return _r(s,c);const sv=[];for(const [o,fn] of HF.hs){sv.push([o,o.scale.clone(),o.rotation.x,o.rotation.z]);try{fn(o)}catch(x){}}try{return _r(s,c)}finally{for(const [o,sc,rx,rz] of sv){o.scale.copy(sc);o.rotation.x=rx;o.rotation.z=rz}}}}

{const _h=hitE;hitE=function(e,v,n){const r=_h.apply(this,arguments);try{if(e&&e.m&&G.time-(e._hT||-9)>.06){e._hT=G.time;HF.hit(e)}}catch(x){}return r}}
/* 撃破：崩れてから片づける */
{const _k=killEnemyMesh;killEnemyMesh=function(e){if(e&&e.hp<=0&&state==='play'&&e.m&&e.m.parent&&!e._dy){e._dy=1;if(e.ring)e.ring.visible=false;if(e.rz){for(const z of e.rz)S.remove(z.m);e.rz=null}
  const b=e.m.children[0]||e.m;HF.dying.push(HF.mkDie(e,b));return}return _k.apply(this,arguments)};
 HF.kill=_k;
 const _c=clearEntities;clearEntities=function(){HF.flush();return _c.apply(this,arguments)}}
HF.flush=()=>{for(const d of HF.dying){try{HF.kill(d.e)}catch(x){}}HF.dying.length=0;HF.hs.clear()};
V21F.push(dt=>{dt=Math.min(dt||0,.05);HF.hs.clear();HF._fid=(HF._fid||0)+1;if(!G)return;const pool=HF.pool;
 /* 1) 全身の白い命中光を消す（麻痺の黄・攻撃予兆の赤はそのまま） */
 for(const e of G.enemies){if(!e.mat||!e.mat.emissive)continue;if(e.mat.emissive.getHex()===0x999999)e.mat.emissive.setHex(0);
  const b=e.m&&e.m.children[0];if(!b)continue;
  if(e._hr){const h=e._hr;h.t+=dt;const k=h.t/.16;if(k>=1){e._hr=null;HF.tmp(b,null)}else{const w=Math.sin(k*Math.PI);HF.tmp(b,o=>{o.scale.set(o.scale.x*(1+.1*w),o.scale.y*(1-.14*w),o.scale.z*(1+.1*w));const lx=-h.dz,lz=h.dx;/* 主人公と反対へのけぞる（体の向きに合わせて回す） */const ry=e.m.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry);const back=-(h.dx*fx+h.dz*fz),side=(h.dx*Math.cos(ry)-h.dz*Math.sin(ry));o.rotation.x+= -back*.2*w;o.rotation.z+=side*.16*w})}}
  else if(HF.hs.has(b))HF.tmp(b,null)}
 /* 2) 0.21.9：体力が0になったら弾けるように短く消す（通常 約0.24秒・ボス 約1.2秒）。紫の粒は外へ勢いよく散ってすぐ溶ける。
    0.21.8 撃破：最後の一撃で体が反応 → 大きさを保ったまま輪郭から崩れ → 紫の微粒子になって散り → 空気に溶ける。通常敵は短く、ボスは重く */
 for(let i=HF.dying.length-1;i>=0;i--){const d=HF.dying[i],e=d.e;d.t+=dt;const k=Math.min(1,d.t/d.L),b=d.b;
  /* 反応：一瞬ふくらんで震える（ボスは長く重く、少し沈む） */const rk=Math.min(1,d.t/d.R),w=Math.sin(rk*Math.PI)*(1-rk*.3);
  b.scale.set(d.s0.x*(1+.07*w),d.s0.y*(1+.05*w-(d.boss?.05*k:0)),d.s0.z*(1+.07*w));b.position.y=d.y0-(d.boss?.35*k*k:.04*k);
  e.m.rotation.y=d.ry+Math.sin(d.t*(d.boss?22:46))*(d.boss?.025:.05)*(1-k);if(d.boss){e.m.rotation.z=Math.sin(d.t*9)*.03*(1-k)+.06*k*k}
  /* 崩れ：反応のあとで進む（輪郭のふちが紫に光りながら欠ける） */const dk=Math.max(0,(d.t-d.R*.6)/(d.L-d.R*.6));const dis=Math.min(1.02,Math.pow(dk,d.boss?1.1:.6)*1.02);for(const u of d.U){u.uDis.value=dis;u.uTn.value=Math.min(1,rk*.6+dk*.8)}
  /* 微粒子：崩れた量に合わせて体の表面から出る。ふわっと上へ、ゆっくり溶けて消える */
  const want=Math.floor(dis*d.NP);while(d.ne<want&&d.SP.length){const q=d.SP[(d.ne*7)%d.SP.length];d.ne++;const a=Math.random()*6.283,sp=d.boss?1.3:2.6;
   HF.emit(q[0]+(Math.random()-.5)*.1,q[1],q[2]+(Math.random()-.5)*.1,Math.cos(a)*sp*Math.random(),(d.boss?.6:1.1)+Math.random()*1.1,Math.sin(a)*sp*Math.random(),(d.boss?.8:.38)+Math.random()*(d.boss?.6:.3),(d.boss?.42:.3)+Math.random()*.2,Math.random()<.35?[.85,.45,1]:[.48,.16,.62],-(.3+Math.random()*.5))}
  if(d.t>=d.L){HF.dying.splice(i,1);if(d.B&&--d.B.ref<=0){for(const m of d.B.Ms)try{m.dispose()}catch(x){}if(HF._bt===d.B)HF._bt=null}try{HF.kill(e)}catch(x){}}}
 /* 3) 粒子の更新 */
 for(let i=0;i<HF.N;i++){if(pool.life[i]<=0){if(pool.Sz[i]){pool.Sz[i]=0;pool.P[i*3+1]=-99}continue}pool.life[i]-=dt;const u=Math.max(0,pool.life[i]/pool.max[i]);pool.v[i*3+1]-=pool.grav[i]*dt;
  pool.P[i*3]+=pool.v[i*3]*dt;pool.P[i*3+1]+=pool.v[i*3+1]*dt;pool.P[i*3+2]+=pool.v[i*3+2]*dt;pool.Sz[i]=pool.s0[i]*(pool.grav[i]>0?u:(.6+.4*Math.sin(u*Math.PI)));const a=u;pool.Cc[i*3]=pool.col[i*3]*a;pool.Cc[i*3+1]=pool.col[i*3+1]*a;pool.Cc[i*3+2]=pool.col[i*3+2]*a}
 const ga=pool.pts.geometry.attributes;ga.position.needsUpdate=ga.color.needsUpdate=ga.sz.needsUpdate=true;pool.pts.material.uniforms.uPR.value=R.getPixelRatio();
 /* 4) 回収物：弧を描いて寄る */
 const p=G.p;if(p&&G.orbs){for(const o of G.orbs){if(o.hp||o.en)continue;const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz)||.01;const att=d<MG()||G.phase==='collect';if(!att)continue;let s=HF.orbSide.get(o);if(s===undefined){s=Math.random()<.5?-1:1;HF.orbSide.set(o,s)}const k=Math.min(1,(d-.5)/2.5);if(k>0){o.x+=(-dz/d)*s*7*k*dt;o.z+=(dx/d)*s*7*k*dt}}
  /* 5) 吸い込みの同期：主人公のふくらみとゲージの光 */
  if(HF.lastExp!=null&&p.exp>HF.lastExp&&state==='play'){HF.pulse=.18;const el=document.getElementById('expI');if(el&&el.parentNode){const bx=el.parentNode;bx.classList.remove('v21x');void bx.offsetWidth;bx.classList.add('v21x')}}HF.lastExp=p.exp;
  const hero=[PM.n0,PM.u2,PM.f3].find(g=>g&&g.visible);if(hero){if(HF.pulse>0){HF.pulse-=dt;const w=Math.sin(Math.max(0,HF.pulse)/.18*Math.PI);HF.tmp(hero,o=>{o.scale.multiplyScalar(1+.07*w)})}else if(HF.hs.has(hero))HF.tmp(hero,null)}}});
{const st=document.createElement('style');st.textContent='@keyframes v21x{0%{filter:brightness(1.9) saturate(1.3)}100%{filter:none}}.v21x{animation:v21x .32s ease-out}';document.head.appendChild(st)}

/* 0.21.8 撃破の崩れ：敵ごとに材質を複製し、世界座標のノイズで欠けていく（元の材質・ほかの敵には影響しない） */
HF.DIS='uniform float uDis;uniform float uTn;uniform float uNs;varying vec3 vWD;float dh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
HF.disMat=(m,ns,U)=>{const c=m.clone();const prev=m.onBeforeCompile,pk=m.customProgramCacheKey;const u={uDis:{value:0},uTn:{value:0},uNs:{value:ns}};U.push(u);
 c.onBeforeCompile=(sh,r)=>{if(prev)prev.call(c,sh,r);sh.uniforms.uDis=u.uDis;sh.uniforms.uTn=u.uTn;sh.uniforms.uNs=u.uNs;
  sh.vertexShader='varying vec3 vWD;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWD=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=HF.DIS+sh.fragmentShader.replace(/}\s*$/,'{float n=dn(vWD*uNs)*.72+dn(vWD*uNs*3.1)*.28;if(n<uDis)discard;float ed=smoothstep(uDis+.09,uDis,n)*step(.001,uDis);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.30,.10,.36),uTn*.55);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.82,.42,1.0),ed);}\n}')};
 c.customProgramCacheKey=()=>(pk?pk.call(m):'')+'|dis';return c};
HF.mkDie=(e,b)=>{const boss=e.type==='boss',r=(e.T&&e.T.r)||.5;const many=HF.dying.length>18;
 const d={e,t:0,b,s0:b.scale.clone(),y0:b.position.y,ry:e.m.rotation.y,boss,L:boss?1.2:(many?.2:.24),R:boss?.3:.05,U:[],Ms:[],SP:[],ne:0,NP:boss?150:(many?7:Math.round(14+r*12))};
 const ns=Math.max(1.4,4.2/Math.max(.4,r));/* 同じ瞬間に倒れた敵は崩れの材質を共有（大量撃破でも材質を増やさない） */const bk=(HF._fid||0)+(boss?'b':many?'m':'n');let B=HF._bt&&HF._bt.k===bk?HF._bt:null;if(!B){B=HF._bt={k:bk,mm:new Map(),U:[],Ms:[],ref:0}}B.ref++;d.B=B;d.U=B.U;d.Ms=B.Ms;const mm=B.mm;e.m.updateMatrixWorld(true);const v=new THREE.Vector3();
 e.m.traverse(o=>{if(o.isSprite||o.isPoints){o.visible=false;return}if(!o.isMesh||!o.material||Array.isArray(o.material))return;if(o.material.isShaderMaterial){o.visible=false;return}
  let c=mm.get(o.material);if(!c){if(B.mm.size&&[...B.mm.values()].includes(o.material)){c=o.material}else{c=HF.disMat(o.material,ns,d.U);mm.set(o.material,c);d.Ms.push(c)}}o.material=c;
  const P=o.geometry&&o.geometry.attributes.position;if(P&&o.material.side!==THREE.BackSide&&d.SP.length<60){const n=Math.min(8,Math.ceil(P.count/40));for(let j=0;j<n;j++){v.fromBufferAttribute(P,Math.floor(Math.random()*P.count)).applyMatrix4(o.matrixWorld);if(v.y>.02)d.SP.push([v.x,v.y,v.z])}}});
 if(!d.SP.length)d.SP.push([e.x,.4+r*.5,e.z]);return d};

/* 0.21.8：崩れの材質の下ごしらえ（最初の撃破で処理が止まらないよう、プレイ開始時に各種類1体ぶんを先に用意しておく） */
HF.prewarm=()=>{if(HF._pw)return;HF._pw=1;try{const sc=new THREE.Group(),U=[],Ms=[];sc.position.set(0,-300,0);
 for(const t of Object.keys(ET)){let e;try{e=mkEnemy(t,0,0)}catch(x){continue}S.remove(e.m);if(e.ring)S.remove(e.ring);if(t==='boss'){try{const e2=mkEnemy(t,0,0);S.remove(e2.m);if(e2.ring)S.remove(e2.ring);finDeco(e2);e2.m.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&!o.material.isShaderMaterial){const c=HF.disMat(o.material,2,U);Ms.push(c);o.material=c}});sc.add(e2.m)}catch(x){}}
  e.m.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&!o.material.isShaderMaterial){const c=HF.disMat(o.material,2,U);Ms.push(c);o.material=c}});sc.add(e.m)}
 S.add(sc);R.compile(S,C);S.remove(sc);HF._pwM=Ms;}catch(x){console.warn('PREWARM',x)}};
V21F.push(()=>{if(!HF._pw&&G&&state==='play'){if(!HF._pwT)HF._pwT=performance.now();else if(performance.now()-HF._pwT>600)HF.prewarm()}});
window.__R=R;
