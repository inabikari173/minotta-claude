/* ---------- 0.21.1 #8：形態B（レモン）の口の表情 ----------
   元の口（体に沿う細い弧）を「通常」に使い、ほかの表情の口を体の表面に沿わせて作る（表面へ光線を当てて貼る）。
   HX が表情を切り替えた時に s.mx(表情) で入れ替える。今後の主人公も同じ方法で口を足せる：HX.mouthSet(モデル, 体のメッシュ, 元の口の部品) */
HX.mouthSet=(g,body,orig,o)=>{const s=g&&g.userData.hx;if(!s||!body||!orig||!orig.length)return;o=o||{};
 const tube=orig.find(m=>m.geometry&&m.geometry.type==='TubeGeometry')||orig[0],par=tube.parent,mat=tube.material,rad=(tube.geometry.parameters&&tube.geometry.parameters.radius)||.01;
 g.updateMatrixWorld(true);tube.geometry.computeBoundingBox();const c=new THREE.Vector3();tube.geometry.boundingBox.getCenter(c);tube.localToWorld(c);par.worldToLocal(c);
 const ray=new THREE.Raycaster(),pw=new THREE.Vector3(),dir=new THREE.Vector3();
 /* par の座標で (x,y) の真正面から体へ光線を当て、表面の点（少し浮かせる）を返す */
 const proj=(x,y,lift)=>{pw.set(c.x+x,c.y+y,c.z+3);par.localToWorld(pw);dir.set(0,0,-1).transformDirection(par.matrixWorld);ray.set(pw,dir);const h=ray.intersectObject(body,false)[0];if(!h)return new THREE.Vector3(c.x+x,c.y+y,c.z);const p=par.worldToLocal(h.point.clone());const n=h.face?h.face.normal.clone().transformDirection(body.matrixWorld).transformDirection(new THREE.Matrix4().copy(par.matrixWorld).invert()):new THREE.Vector3(0,0,1);return p.addScaledVector(n,lift)};
 const line=(pts,r)=>{const P=pts.map(([x,y])=>proj(x,y,.008));const gm=new THREE.Group();const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),Math.max(8,pts.length*3),r||rad,6,false),mat);gm.add(t);for(const e of[P[0],P[P.length-1]]){const b=new THREE.Mesh(new THREE.SphereGeometry(r||rad,8,6),mat);b.position.copy(e);gm.add(b)}return gm};
 const fill=(pts,inner)=>{/* 閉じた形：中を暗く塗り、ふちを線で囲む。inner は舌の色 */const sh=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));const sg=new THREE.ShapeGeometry(sh,6);const P=sg.attributes.position;for(let i=0;i<P.count;i++){const v=proj(P.getX(i),P.getY(i),.006);P.setXYZ(i,v.x,v.y,v.z)}sg.computeVertexNormals();
  const gm=new THREE.Group();const fm=new THREE.Mesh(sg,HX.mMaw||(HX.mMaw=new THREE.MeshBasicMaterial({color:0x5a1a0c})));gm.add(fm);
  if(inner){const ts=new THREE.Shape(inner.map(([x,y])=>new THREE.Vector2(x,y)));const tg=new THREE.ShapeGeometry(ts,4);const Q=tg.attributes.position;for(let i=0;i<Q.count;i++){const v=proj(Q.getX(i),Q.getY(i),.008);Q.setXYZ(i,v.x,v.y,v.z)}gm.add(new THREE.Mesh(tg,HX.mTng||(HX.mTng=new THREE.MeshBasicMaterial({color:0xd8604a}))))}
  const ring=pts.concat([pts[0]]);gm.add(line(ring,rad*.8));return gm};
 const arc=(w,h,n)=>{const a=[];n=n||12;for(let i=0;i<=n;i++){const u=i/n;a.push([(u-.5)*w,-Math.sin(u*Math.PI)*h])}return a};
 const ell=(w,h,y0,n)=>{const a=[];n=n||18;for(let i=0;i<n;i++){const t=i/n*Math.PI*2;a.push([Math.cos(t)*w/2,(y0||0)+Math.sin(t)*h/2])}return a};
 const dsh=(w,h)=>{/* D形：上はほぼ平ら、下が丸い */const a=[];const n=14;for(let i=0;i<=n;i++){const u=i/n;a.push([(u-.5)*w,-.004+Math.sin(u*Math.PI)*.006])}for(let i=n;i>=0;i--){const u=i/n;a.push([(u-.5)*w*.96,-Math.sin(u*Math.PI)*h])}return a};
 const W=o.w||.13,M={
  attack:fill(dsh(W*.62,W*.3)),
  hurt:line([[-.055,-.004],[-.033,.012],[-.011,-.008],[.011,.012],[.033,-.008],[.055,.01]]),
  joy:fill(dsh(W*.95,W*.5),ell(W*.4,W*.16,-W*.32)),
  crisis:line(arc(W*.6,-W*.16)),
  grow:fill(ell(W*.42,W*.5,-.01)),
  down:fill(ell(W*.34,W*.26,-.008))};
 for(const k in M){M[k].visible=false;M[k].traverse(x=>{if(x.isMesh)x.renderOrder=tube.renderOrder||1});par.add(M[k])}
 s.mouthAlt=M;s.mx=ex=>{const alt=M[ex];for(const m of orig)m.visible=!alt;for(const k in M)M[k].visible=k===ex}};
/* 形態B（レモン）：元の口＝体に沿うチューブと両端の玉（同じ材質・口の近く） */
{const f=PM.f3;if(f&&f.userData.hx){const body=f.children[0];let tube=null,bz=-9;f.traverse(x=>{if(x.isMesh&&x.parent===f&&x.geometry&&x.geometry.type==='TubeGeometry'&&x.geometry.parameters.radius<.02){x.geometry.computeBoundingBox();const c=new THREE.Vector3();x.geometry.boundingBox.getCenter(c);if(c.z>bz){bz=c.z;tube=x}}});
 if(tube){tube.geometry.computeBoundingBox();const c=new THREE.Vector3();tube.geometry.boundingBox.getCenter(c);const orig=[tube];tube.parent.children.forEach(x=>{if(x!==tube&&x.isMesh&&x.material===tube.material&&x.position.distanceTo(c)<.12)orig.push(x)});
  HX.mouthSet(f,body,orig,{w:.16})}}}
