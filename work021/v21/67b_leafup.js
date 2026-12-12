/* 0.21.8：レモンの頭の葉が体にささって見える件。葉の広い面を上へ向け（中央の葉脈はうしろ斜め上へ約20°）、つけ根を少し上げて体から離す。
   本編・図鑑・カットインは同じ PM.f3 を使うので、すべて同じ形になる */
{const pv=PM.lemonLeaf,tilt=pv&&pv.children[0];if(tilt){try{
 PM.f3.updateMatrixWorld(true);const V=THREE.Vector3;
 const qp=new THREE.Quaternion();pv.getWorldQuaternion(qp);const qpi=qp.clone().invert();const fq=new THREE.Quaternion();PM.f3.getWorldQuaternion(fq);
 const upW=new V(0,1,0).applyQuaternion(fq);/* f3の上方向（世界） */const up=upW.applyQuaternion(qpi).normalize();/* pv基準の上 */
 const X=new V(1,0,0).applyQuaternion(tilt.quaternion);/* 今の葉脈の向き（pv基準） */
 const h=X.clone().addScaledVector(up,-X.dot(up));if(h.lengthSq()<1e-4)h.set(1,0,0);h.normalize();
 const a=20*Math.PI/180,nx=h.clone().multiplyScalar(Math.cos(a)).addScaledVector(up,Math.sin(a)).normalize();
 const nz=up.clone().addScaledVector(nx,-up.dot(nx)).normalize(),ny=nz.clone().cross(nx).normalize();
 const M=new THREE.Matrix4().makeBasis(nx,ny,nz);tilt.quaternion.setFromRotationMatrix(M);tilt.position.addScaledVector(up,.05);
 }catch(x){console.warn('LEAFUP',x)}}}
