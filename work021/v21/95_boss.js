/* ---------- 0.21.1 #3：中ボス ネグサレグモ／最終ボス ネグサレノヌシ ----------
   ・形はもともとガラドンの拡大ではなく専用（低い構え・8本脚・段の甲殻・大牙・腹の紋）。今回はその形を保ったまま、
     同じ材質の部品をまとめて1つの形にする（見た目は同じ、部品数を大きく減らす）。光る紋・脚の動き・鎌脚の発光はそのまま
   ・最終ボスの飾り（根の冠・角・小目・腹のすじ）も、付けたあとで同じようにまとめる */
FA.mergeGroup=(grp,skip)=>{const by=new Map(),outs=[];const nm=new THREE.Matrix3(),V=new THREE.Vector3();
 const take=(geo,mtx,list)=>{const g=geo.index?geo.toNonIndexed():geo,P=g.attributes.position,N=g.attributes.normal;if(!N)return false;nm.getNormalMatrix(mtx);const p=new Float32Array(P.count*3),n=new Float32Array(P.count*3);for(let k=0;k<P.count;k++){V.fromBufferAttribute(P,k).applyMatrix4(mtx);p[k*3]=V.x;p[k*3+1]=V.y;p[k*3+2]=V.z;V.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();n[k*3]=V.x;n[k*3+1]=V.y;n[k*3+2]=V.z}list.push([p,n]);return true};
 for(const c of [...grp.children]){if(!c.isMesh||skip&&skip.has(c)||!c.material||c.material===OUT||Array.isArray(c.material))continue;if(c.children.some(o=>!(o.isMesh&&o.material===OUT)))continue;if(c.geometry.attributes.uv2||c.geometry.morphAttributes&&Object.keys(c.geometry.morphAttributes).length)continue;
  c.updateMatrix();const k=c.material.uuid;if(!by.has(k))by.set(k,{m:c.material,l:[],sh:false});const B=by.get(k);if(!take(c.geometry,c.matrix,B.l))continue;B.sh=B.sh||c.castShadow;
  for(const o of c.children){o.updateMatrix();take(o.geometry,c.matrix.clone().multiply(o.matrix),outs)}grp.remove(c)}
 const build=l=>{let n=0;for(const [p] of l)n+=p.length;const P=new Float32Array(n),N=new Float32Array(n);let o=0;for(const [p,q] of l){P.set(p,o);N.set(q,o);o+=p.length}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.computeBoundingSphere();return g};
 for(const B of by.values()){if(!B.l.length)continue;const m=new THREE.Mesh(build(B.l),B.m);m.castShadow=B.sh;grp.add(m)}
 if(outs.length)grp.add(new THREE.Mesh(build(outs),OUT))};
FA.mergeBoss=e=>{const bd=e.bd,U=bd.userData,skip=new Set(U.mark||[]);
 const all=[bd];if(e.hd)all.push(e.hd);if(U.ab)all.push(U.ab);for(const lg of U.legs||[])all.push(lg);bd.children.forEach(c=>{if(c.isGroup&&!all.includes(c))all.push(c)});
 for(const G of all)FA.mergeGroup(G,skip)};
{const _mk=mkEnemy;mkEnemy=function(){const e=_mk.apply(this,arguments);try{if(e&&e.type==='boss'&&!e.bd.userData.fin)FA.mergeBoss(e)}catch(x){console.warn('FBoss',x)}return e}}
{const _fd=finDeco;finDeco=function(e){const had=e&&e.bd&&e.bd.userData.fin;const r=_fd.apply(this,arguments);try{if(!had)FA.mergeBoss(e)}catch(x){console.warn('FBossF',x)}return r}}
/* 脚を作り直す：4節を1本のなめらかな管に（節の中ほどが太く、関節で少しくびれる）。関節には甲殻の帯、腿のとげ・先の爪はそのまま。
   付け根・腿・すね・先の位置と長さは元と同じ式（動き・当たり判定は脚と無関係で変わらない） */
FA.bossLegs=e=>{const U=e.bd.userData,V=(x,y,z)=>new THREE.Vector3(x,y,z);if(!U.legs)return;
 for(const lg of U.legs){const k=lg.userData.k%4,sd=lg.position.x>0?1:-1;const mats={};lg.traverse(o=>{if(o.isMesh&&o.material&&o.material!==OUT&&o.material.color)mats[o.material.color.getHex()]=o.material});
  const dark=mats[0x1c1424],band=mats[0x6a8a88],tooth=mats[0xe8e2cc];if(!dark||!band||!tooth)continue;
  const jit=Math.sin(k*2.3+sd)*.08,spread=[.6,.2,-.22,-.6][k]+jit,out=2.75-Math.abs(k-1.5)*.2+(k===0?.25:0),th=[1.2,1,.92,1.06][k]*(1+jit*.6);
  const P=[V(0,0,0),V(sd*.42,.22,Math.sin(spread)*.3),V(sd*1.3,1.25+(k===0?.12:0),Math.sin(spread)*1.15),V(sd*(out-.35),-.1,Math.sin(spread)*2.0),V(sd*out,-.75,Math.sin(spread)*2.25)];
  const R=[[.2,.16],[.17,.12],[.12,.08],[.075,.03]].map(([a,b])=>[a*th,b*th]);
  /* 関節の近くに点を足して、節はまっすぐ・関節だけ丸く */const Q=[P[0]];for(let i=0;i<4;i++){const a=P[i],b=P[i+1];Q.push(a.clone().lerp(b,.12),a.clone().lerp(b,.5),a.clone().lerp(b,.88),b.clone())}
  const cv=new THREE.CatmullRomCurve3(Q,false,'centripetal'),TS=40,RS=7,tg=new THREE.TubeGeometry(cv,TS,1,RS,false);
  const L=[0];for(let i=0;i<4;i++)L.push(L[i]+P[i+1].distanceTo(P[i]));const tot=L[4];const Pa=tg.attributes.position;
  for(let r=0;r<=TS;r++){const u=r/TS,c=cv.getPointAt(u),s=u*tot;let i=0;while(i<3&&s>L[i+1])i++;const f=(s-L[i])/(L[i+1]-L[i]);
   let rad=R[i][0]+(R[i][1]-R[i][0])*f;rad*=1+.16*Math.sin(Math.PI*Math.min(1,Math.max(0,f)))-(f<.08||f>.92?.06:0);if(i===3&&f>.85)rad*=1-(f-.85)*4;
   for(let j=0;j<=RS;j++){const v=r*(RS+1)+j;Pa.setXYZ(v,c.x+(Pa.getX(v)-c.x)*rad,c.y+(Pa.getY(v)-c.y)*rad,c.z+(Pa.getZ(v)-c.z)*rad)}}
  tg.computeVertexNormals();
  /* 付け根は体にもぐる丸み */const capS=new THREE.SphereGeometry(R[0][0]*1.05,10,8);
  for(const c of [...lg.children])lg.remove(c);
  const add=(geo,m,mat)=>{const x=new THREE.Mesh(geo,mat);if(m)x.applyMatrix4(m);x.castShadow=true;lg.add(x);const o=new THREE.Mesh(geo,OUT);if(m)o.applyMatrix4(m);o.scale.multiplyScalar(1);lg.add(o);return x};
  {const x=new THREE.Mesh(tg,dark);x.castShadow=true;lg.add(x);const og=tg.clone(),N=og.attributes.normal,Po=og.attributes.position;for(let v=0;v<Po.count;v++)Po.setXYZ(v,Po.getX(v)+N.getX(v)*.028,Po.getY(v)+N.getY(v)*.028,Po.getZ(v)+N.getZ(v)*.028);lg.add(new THREE.Mesh(og,OUT))}
  lg.add(Object.assign(new THREE.Mesh(capS,dark),{castShadow:true}));
  /* 関節の帯：管に沿って薄い輪（節の継ぎ目の甲殻） */for(let i=1;i<4;i++){const s=L[i]/tot,c=cv.getPointAt(s),t=cv.getTangentAt(s),r=R[i-1][1]*1.18,m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.05,r*.9,10,1,true),band);m.position.copy(c);m.quaternion.setFromUnitVectors(V(0,1,0),t);lg.add(m)}
  /* 腿のとげ・先の爪 */for(let j=1;j<3;j++){const q=P[1].clone().lerp(P[2],j/3),sp=new THREE.Mesh(geoCone,tooth);sp.scale.set(.035,.14,.035);sp.position.set(q.x,q.y+.1*th,q.z);sp.rotation.z=-sd*.5;lg.add(sp)}
  {const cl=new THREE.Mesh(geoCone,tooth);cl.scale.set(.05,.16,.05);cl.position.set(P[4].x,P[4].y-.04,P[4].z);cl.rotation.x=Math.PI;lg.add(cl)}}};
{const _mk=mkEnemy;mkEnemy=function(){const e=_mk.apply(this,arguments);try{if(e&&e.type==='boss'&&!e.bd.userData.lg2){e.bd.userData.lg2=1;FA.bossLegs(e);for(const lg of e.bd.userData.legs)FA.mergeGroup(lg)}}catch(x){console.warn('FBL',x)}return e}}
