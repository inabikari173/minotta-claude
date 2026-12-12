/* ---------- 0.21.1 #17：命中感と撃破後の回収 ----------
   ・命中時の全身の白・ピンク発光をやめ、当たった側だけの小さな火花と輪、敵の短いひるみ（つぶれ＋のけぞり）に
   ・撃破後は0.4秒で崩れ、紫のもやがほどけて消える（回収物は従来どおり同時に出る）
   ・回収物は少し弧を描いて主人公へ。吸い込んだ瞬間に主人公がふくらみ、ゲージが光る
   攻撃力・敵体力・回収量・レベルアップ条件は変えない（見た目だけ） */
const HF={pool:null,N:160,i:0,hits:[],dying:[],orbSide:new WeakMap(),lastExp:null,pulse:0,hs:new Map()};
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
  const b=e.m.children[0]||e.m;HF.dying.push({e,t:0,b,s0:b.scale.clone(),y0:b.position.y,ry:e.m.rotation.y});return}return _k.apply(this,arguments)};
 HF.kill=_k;
 const _c=clearEntities;clearEntities=function(){HF.flush();return _c.apply(this,arguments)}}
HF.flush=()=>{for(const d of HF.dying){try{HF.kill(d.e)}catch(x){}}HF.dying.length=0;HF.hs.clear()};
V21F.push(dt=>{dt=Math.min(dt||0,.05);HF.hs.clear();if(!G)return;const pool=HF.pool;
 /* 1) 全身の白い命中光を消す（麻痺の黄・攻撃予兆の赤はそのまま） */
 for(const e of G.enemies){if(!e.mat||!e.mat.emissive)continue;if(e.mat.emissive.getHex()===0x999999)e.mat.emissive.setHex(0);
  const b=e.m&&e.m.children[0];if(!b)continue;
  if(e._hr){const h=e._hr;h.t+=dt;const k=h.t/.16;if(k>=1){e._hr=null;HF.tmp(b,null)}else{const w=Math.sin(k*Math.PI);HF.tmp(b,o=>{o.scale.set(o.scale.x*(1+.1*w),o.scale.y*(1-.14*w),o.scale.z*(1+.1*w));const lx=-h.dz,lz=h.dx;/* 主人公と反対へのけぞる（体の向きに合わせて回す） */const ry=e.m.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry);const back=-(h.dx*fx+h.dz*fz),side=(h.dx*Math.cos(ry)-h.dz*Math.sin(ry));o.rotation.x+= -back*.2*w;o.rotation.z+=side*.16*w})}}
  else if(HF.hs.has(b))HF.tmp(b,null)}
 /* 2) 崩れ：つぶれて沈み、もやがほどける */
 for(let i=HF.dying.length-1;i>=0;i--){const d=HF.dying[i],e=d.e;d.t+=dt;const k=Math.min(1,d.t/.5),b=d.b;
  const sq=k<.25?k/.25:1;b.scale.set(d.s0.x*(1+.25*sq)*(1-.85*Math.max(0,k-.35)/.65),d.s0.y*(1-.6*sq)*(1-.8*Math.max(0,k-.35)/.65),d.s0.z*(1+.25*sq)*(1-.85*Math.max(0,k-.35)/.65));b.position.y=d.y0-.12*k;e.m.rotation.y=d.ry+Math.sin(d.t*40)*.06*(1-k);
  if(Math.random()<dt*40*(1-k)){const r=(e.T&&e.T.r||.5),a=Math.random()*6.283;HF.emit(e.x+Math.cos(a)*r*.6,.2+Math.random()*r,e.z+Math.sin(a)*r*.6,Math.cos(a)*.4,.9+Math.random()*.8,Math.sin(a)*.4,.5,.5,[.32,.1,.36],-.6)}
  if(k>=1){HF.dying.splice(i,1);try{HF.kill(e)}catch(x){}}}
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
