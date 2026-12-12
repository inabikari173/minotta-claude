/* ---------- 0.21.6 #5：ムシャメの新デザイン（0.17.8 で図鑑だけに出していた形）をゲームに入れる ----------
   ・本編・図鑑・初登場のカットインは、すべて mkEnemy('basic') の同じ個体（同じ形）を使う
   ・軽量化：図鑑の見本は毎フレーム体の頂点を作り直していた（約3千頂点×2）。ゲームでは止めた形を1回だけ作り、
     動かない部品は「体（頂点色1材質）」「輪郭」「目（光を受けない材質）」「光る胞子」の4つにまとめて全個体で形を共有する。
     動く部品は大あご2本と、こぶの菌の柄だけ（各1メッシュ）。凹凸用の模様画像は省く（見た目の差はほぼない）
   ・こぶの光る菌糸は体と同じ形の一部だけを取り出した重ね描き（加算）で残す。ための赤み・しびれの黄色など、体の材質の光（予兆・状態）はそのまま体全体に出る
   ・能力・数値・攻撃方法・当たり判定・移動は変えない（mkEnemy の中身の見た目だけを入れ替える）
   ・旧デザインとの比較は開発版の図鑑だけ（会社提示版では比較の切替を出さない） */
const MU={old:false};
{const V=THREE.Vector3;
 /* 見本を1体作り、止めた姿勢で部品を集める */
 /* 軽い版の見本：同じ作り方で、体の分割と小さな球・管の分割だけを減らす（形の輪郭はそのまま） */
 const RP=[['const N=80,M=36','const N=48,M=24'],['new THREE.SphereGeometry(1,18,12)','new THREE.SphereGeometry(1,12,8)'],['new THREE.SphereGeometry(1,20,14)','new THREE.SphereGeometry(1,12,9)'],['new THREE.SphereGeometry(1,20,12)','new THREE.SphereGeometry(1,12,8)'],
  ['new THREE.SphereGeometry(1,20,10,0,6.283,0,1.2)','new THREE.SphereGeometry(1,12,6,0,6.283,0,1.2)'],['new THREE.SphereGeometry(.034,12,10)','new THREE.SphereGeometry(.034,8,6)'],['new THREE.SphereGeometry(1,12,10)','new THREE.SphereGeometry(1,8,6)'],
  ['new THREE.SphereGeometry(1,18,10,0,6.283,0,1.4)','new THREE.SphereGeometry(1,10,6,0,6.283,0,1.4)'],['new THREE.SphereGeometry(.022,10,8)','new THREE.SphereGeometry(.022,6,5)'],['new THREE.SphereGeometry(1,8,6)','new THREE.SphereGeometry(1,5,4)'],
  ['n=14,m=rs||8','n=8,m=Math.min(6,rs||8)'],['if(MUSH2)return MUSH2;',''],['MUSH2=g;return g}','return g}']];
 let SRC=mkMush2.toString();for(const [a,b] of RP)SRC=SRC.split(a).join(b);
 const src=eval('('+SRC+')')();const u=src.userData;
 u.A.lift=0;u.A.push=0;u.A.hump=0;u.A.wig=0;u.A.yaw=0;u.A.br=1;u.A.ph=0;u.upd();u.place();
 for(const j of u.jaws)j.pv.rotation.y=j.sg*.1;for(const e of u.eyes)e.lid.rotation.x=-.55;
 src.updateMatrixWorld(true);
 const bdInv=new THREE.Matrix4().copy(u.bd.matrixWorld).invert();
 const jawSet=new Set(u.jaws.map(j=>j.pv)),fungSet=new Set(u.fung.map(f=>f.pv));
 const acc=()=>({p:[],n:[],c:[],i:[]});
 const body=acc(),out=acc(),eye=acc(),spore=acc();let glow=null;
 const jaw=u.jaws.map(()=>({b:acc(),o:acc()})),fung=u.fung.map(()=>({b:acc(),o:acc(),sp:acc()}));
 const W=new THREE.Color(1,1,1);
 const sort=(o,rel,dst)=>{const m=o.material,g=o.geometry;if(!g||!g.attributes.normal){g&&g.computeVertexNormals()}
  const mm=new THREE.Matrix4().multiplyMatrices(rel,o.matrixWorld);
  if(m===OUT)FA.add(dst.o,g,mm,W);
  else if(m===u.mSp)FA.add(dst.sp,g,mm,W);
  else if(m.isMeshBasicMaterial)FA.add(dst.e,g,mm,m.color);
  else{const cA=g.attributes.color,mc=m.color||W;if(cA){const tmp=new THREE.Color();let k=0;const P=g.attributes.position.count;const cols=[];for(let i=0;i<P;i++)cols.push(new THREE.Color(cA.getX(i)*mc.r,cA.getY(i)*mc.g,cA.getZ(i)*mc.b));FA.add(dst.b,g,mm,()=>cols[k++])}else FA.add(dst.b,g,mm,mc)}};
 /* 体のこぶの光（体の材質の発光画像）：画像の明るい所に当たる三角形だけを取り出す */
 const pickGlow=o=>{const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,UV=g.attributes.uv,I=g.index.array,img=o.material.emissiveMap&&o.material.emissiveMap.image;if(!img)return;
  const cx=img.getContext('2d'),dat=cx.getImageData(0,0,img.width,img.height).data,lum=(s,t)=>{const x=Math.min(img.width-1,Math.max(0,s*img.width|0)),y=Math.min(img.height-1,Math.max(0,(1-t)*img.height|0)),q=(y*img.width+x)*4;return dat[q]+dat[q+1]+dat[q+2]};
  const p=[],n=[],uv=[],map=new Map(),ix=[];const v=new V(),nn=new V(),mm=new THREE.Matrix4().multiplyMatrices(bdInv,o.matrixWorld),nm=new THREE.Matrix3().getNormalMatrix(mm);
  const id=i=>{if(map.has(i))return map.get(i);v.fromBufferAttribute(P,i).applyMatrix4(mm);nn.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();v.addScaledVector(nn,.0015);p.push(v.x,v.y,v.z);n.push(nn.x,nn.y,nn.z);uv.push(UV.getX(i),UV.getY(i));const k=p.length/3-1;map.set(i,k);return k};
  for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2];let L=0;for(const q of[a,b,c])L=Math.max(L,lum(UV.getX(q),UV.getY(q)));const cs=(UV.getX(a)+UV.getX(b)+UV.getX(c))/3,ct=(UV.getY(a)+UV.getY(b)+UV.getY(c))/3;L=Math.max(L,lum(cs,ct));if(L>24)ix.push(id(a),id(b),id(c))}
  if(!ix.length)return;const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));gg.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setIndex(ix);
  glow={g:gg,m:new THREE.MeshBasicMaterial({map:o.material.emissiveMap,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}};
 const walk=(o,rel,dst,top)=>{if(o!==top&&jawSet.has(o)){const k=u.jaws.findIndex(j=>j.pv===o),r=new THREE.Matrix4().copy(o.matrixWorld).invert();o.children.forEach(c=>walk(c,r,{b:jaw[k].b,o:jaw[k].o,e:eye,sp:spore},o));return}
  if(o!==top&&fungSet.has(o)){const k=u.fung.findIndex(f=>f.pv===o),r=new THREE.Matrix4().copy(o.matrixWorld).invert();o.children.forEach(c=>walk(c,r,{b:fung[k].b,o:fung[k].o,e:eye,sp:fung[k].sp},o));return}
  if(o.isMesh&&o.visible){if(o.material&&o.material.emissiveMap&&o.material.vertexColors)pickGlow(o);sort(o,rel,dst)}
  for(const c of o.children)walk(c,rel,dst,top)};
 walk(u.bd,bdInv,{b:body,o:out,e:eye,sp:spore},u.bd);
 /* つなぎ目のない体の輪郭：体のメッシュの輪郭（OUT）も上で out に入る */
 const mk=a=>a.p.length?FA.fin(a):null;
 const geo={body:mk(body),out:mk(out),eye:mk(eye),spore:mk(spore),jaw:jaw.map(j=>({b:mk(j.b),o:mk(j.o)})),fung:fung.map(f=>({b:mk(f.b),o:mk(f.o),sp:mk(f.sp)}))};
 /* 動く部品の付け根（bd から見た位置・向き） */
 const piv=o=>{const m=new THREE.Matrix4().multiplyMatrices(bdInv,o.matrixWorld),p=new V(),q=new THREE.Quaternion(),s=new V();m.decompose(p,q,s);return{p,q}};
 const jawP=u.jaws.map(j=>{const r=piv(j.pv);j.pv.rotation.y=0;j.pv.updateMatrixWorld(true);const r0=piv(j.pv);return{p:r0.p,q:r0.q,sg:j.sg}});
 const fungP=u.fung.map(f=>piv(f.pv));
 /* 大きさ：前の形と同じ長さ（頭からしっぽまで約1.64）にそろえる */
 const bb=new THREE.Box3();geo.body.computeBoundingBox();bb.copy(geo.body.boundingBox);const SC=1.64/(bb.max.z-bb.min.z),ZO=-(bb.min.z*SC)-.94;
 const mEye=new THREE.MeshBasicMaterial({vertexColors:true});
 const mSp=u.mSp;
 MU.geo=geo;MU.SC=SC;MU.ZO=ZO;
 /* 敵1体分の見た目を作る。体の材質は敵ごとの e.mat（予兆・状態の光がそのまま出る） */
 MU.build=e=>{if(!e||e.type!=='basic'||e._mu||MU.old)return;e._mu=1;const mat=e.mat;mat.vertexColors=true;mat.color.setHex(0xffffff);mat.needsUpdate=true;
  for(const sg of e.segs||[])sg.visible=false;
  const root=new THREE.Group();root.scale.setScalar(SC);root.position.z=ZO;e.bd.add(root);
  const bm=new THREE.Mesh(geo.body,mat);bm.castShadow=true;bm.receiveShadow=true;root.add(bm);root.add(new THREE.Mesh(geo.out,OUT));if(geo.eye)root.add(new THREE.Mesh(geo.eye,mEye));if(geo.spore)root.add(new THREE.Mesh(geo.spore,mSp));
  if(glow)root.add(new THREE.Mesh(glow.g,glow.m));
  const jaws=jawP.map((j,k)=>{const pv=new THREE.Group();pv.position.copy(j.p);pv.quaternion.copy(j.q);const q0=j.q.clone();const g=geo.jaw[k];if(g.b){const m=new THREE.Mesh(g.b,mat);m.castShadow=true;pv.add(m)}if(g.o)pv.add(new THREE.Mesh(g.o,OUT));root.add(pv);return{pv,q0,sg:j.sg}});
  const fg=fungP.map((f,k)=>{const pv=new THREE.Group();pv.position.copy(f.p);pv.quaternion.copy(f.q);const g=geo.fung[k];if(g.b){const m=new THREE.Mesh(g.b,mat);pv.add(m)}if(g.o)pv.add(new THREE.Mesh(g.o,OUT));if(g.sp)pv.add(new THREE.Mesh(g.sp,mSp));root.add(pv);return{pv,q0:f.q.clone()}});
  e._m2={root,jaws,fg}};
 /* 動き：大あごの開閉（ための間は大きく開き、攻撃でかみ合わせる）と、菌の柄の遅れたゆれ。毎フレーム元の向きから作り直す */
 const qa=new THREE.Quaternion(),ex=new THREE.Euler();
 MU.anim=(e,t)=>{const M=e._m2;if(!M)return;let jaw=.1+Math.sin(t*4)*.04;
  if(e.st==='wind'){const k=1-e.t/(e.T.wind||1);jaw=.1+.62*Math.min(1,k*1.3)}else if(e.st==='rec'){const q=Math.max(0,(e.t-((e.T.rec||1)-.18))/.18);jaw=q>0?-.1+.2*(1-q):.1}else if(e.st==='chase')jaw=.15+Math.sin(t*9)*.06;
  for(const j of M.jaws){ex.set(0,j.sg*jaw,0);qa.setFromEuler(ex);j.pv.quaternion.copy(j.q0).multiply(qa)}
  const sway=e.st==='chase'?Math.sin(t*11)*.18:Math.sin(t*1.6)*.08;
  M.fg.forEach((f,k)=>{ex.set(sway*(1+k*.3),0,Math.sin(t*2.1+k)*.06);qa.setFromEuler(ex);f.pv.quaternion.copy(f.q0).multiply(qa)})};
 {const _mk=mkEnemy;mkEnemy=function(){const e=_mk.apply(this,arguments);try{MU.build(e)}catch(x){console.warn('MU',x)}return e}}
 V21F.push(()=>{const t=performance.now()/1000;if(G&&G.enemies)for(const e of G.enemies)if(e._m2)MU.anim(e,t+(e.x||0));if(state==='zukan'&&ZK&&ZK.en&&ZK.en._m2)MU.anim(ZK.en,t)});
 /* 光る胞子の明滅（共有材質なので全個体まとめて1回） */
 V21F.push(()=>{const t=performance.now()/1000;mSp.emissive.setRGB(.5+.15*Math.sin(t*2.2),.1,.38)});
 /* 図鑑：新デザインは本編と同じ個体を出す（図鑑だけの見本は使わない）。開発版だけ「前の形」に切り替えて比べられる */
 const _zo=zkOpen;zkOpen=function(){const r=_zo.apply(this,arguments);if(ZK){ZK.foeNew=false;ZK.mu2=true}return r};
 const _zp=zkPick;zkPick=function(i){const Z=ZK;let r;if(Z){MU.old=!!(ZK_DEV&&Z.mu2===false);Z.foeNew=false}try{r=_zp.apply(this,arguments)}finally{MU.old=false}
  try{const dz=ZKL[i]&&ZKL[i][1]==='basic',nw=Z.mu2!==false;$('zkNutR').style.display=dz&&ZK_DEV?'':'none';const seg=$('zkNut');seg.children[0].textContent='新デザイン';seg.children[1].textContent='前の形';
   for(const b of seg.children)b.classList.toggle('on',+b.dataset.v===(nw?1:0));const dg=$('zkDsg');dg.style.display=dz&&ZK_DEV?'':'none';dg.textContent=nw?'表示中：新デザイン（ゲームと同じ）':'表示中：前の形（開発版の比較用）';dg.className=nw?'nw':'';
   if(dz)$('zkTag').textContent='敵'}catch(x){}return r};
 const _zs=zkSeg;zkSeg=function(){const r=_zs.apply(this,arguments);try{if(ZK)for(const b of $('zkNut').children)b.classList.toggle('on',+b.dataset.v===(ZK.mu2!==false?1:0))}catch(x){}return r};
 $('zkNut').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!ZK)return;e.stopImmediatePropagation();ZK.mu2=b.dataset.v==='1';ZK.foeNew=false;zkPick(ZK.i)},true);
 /* 見本の個体は図鑑の旧処理用に残すが、場面には出さない */
 }
