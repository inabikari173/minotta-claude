/* ---------- 0.21.4 #9：主人公の形の比較案（図鑑だけ。本編・タイトルは採用済みの形のまま） ----------
   図鑑のナッツ／レモンフルッツで「比較案／今の形」を切り替えられる。比較案は採用済みの色・顔・大きさ・輪郭を保ち、形の細部だけを足す。
   ナッツ：殻に段になったうろこ（ふちは少し外へ反る）、種子の上の芽の付け根をわずかにとがらせ、背中に浅い合わせ目
   レモン：皮の油点の細かいくぼみ（形のゆらぎとして）、先のとがり、へたに星形のがく、輪切りに白い皮の層と房の膜の盛り上がり */
{const altNut=()=>{const k=NUT2;NUT2=null;const g=mkNut2();NUT2=k;nutWake(g,99);const bd=g.userData.bd;
  const ms=bd.children.filter(o=>o.isMesh&&o.geometry&&o.geometry.attributes.color);const seed=ms.find(o=>o.geometry.type==='LatheGeometry'),shell=ms.find(o=>o.geometry.type!=='LatheGeometry'&&o.geometry.index&&o.geometry.attributes.uv);
  if(shell){const G=shell.geometry=shell.geometry.clone(),P=G.attributes.position,C=G.attributes.color,NV=30,NA=Math.round(P.count/(NV+1))-1;
   for(let i=0;i<=NA;i++){const th=i/NA*Math.PI*2;const top=P.getY(i*(NV+1)+NV);for(let j=0;j<=NV;j++){const v=i*(NV+1)+j,y=P.getY(v);const rows=4,t=y/top,row=Math.floor(t*rows),f=t*rows-row,off=row%2?.5:0,cols=14,u=(th/(Math.PI*2)*cols+off)%1;
     /* うろこ：各段の下ほどふくらみ（重なりの段差）、左右のふちでへこむ */const sc=Math.pow(1-f,.6)*(.55+.45*Math.sin(Math.PI*u));const lift=.028*sc+(j===NV?.012:0);const x=P.getX(v),z=P.getZ(v),r=Math.hypot(x,z)||1;P.setXYZ(v,x+x/r*lift,y,z+z/r*lift);
     const dk=.7+.3*sc;C.setXYZ(v,C.getX(v)*dk,C.getY(v)*dk,C.getZ(v)*dk)}}G.computeVertexNormals();for(const c of shell.children)if(c.geometry===shell.geometry)c.geometry=G;else if(c.isMesh)c.geometry=G}
  if(seed){const G=seed.geometry=seed.geometry.clone(),P=G.attributes.position,C=G.attributes.color;for(let v=0;v<P.count;v++){const x=P.getX(v),y=P.getY(v),z=P.getZ(v),th=Math.atan2(x,z),r=Math.hypot(x,z);let k=1;if(y>.82)k-=.18*Math.pow((y-.82)/.18,1.6);/* 上をわずかにとがらせる */
    const back=Math.exp(-Math.pow((Math.abs(th)-Math.PI)/.05,2))*(y>.25&&y<.95?1:0);k-=.012*back;/* 背中の合わせ目 */P.setXYZ(v,x*k,y,z*k);const d=1-.22*back;C.setXYZ(v,C.getX(v)*d,C.getY(v)*d,C.getZ(v)*d)}G.computeVertexNormals();for(const c of seed.children)if(c.isMesh)c.geometry=G}
  for(const o of bd.children)if(o.isMesh&&o.material&&o.material.isMeshBasicMaterial&&o.material.color&&o.material.color.getHex()===0x8a4a1c)o.scale.set(1.04,1,1.04);/* 殻の厚みの帯もうろこに合わせて外へ */
  g.userData.alt=1;return g};
 const altLemon=()=>{const src=PM.f3;const g=src.clone(true);g.visible=true;g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.set(1,1,1);g.traverse(o=>o.visible=true);
  const body=g.children.find(o=>o.isMesh&&o.geometry.type==='LatheGeometry'&&o.geometry.attributes.color&&o.material.isMeshToonMaterial);
  if(body){const G=body.geometry.clone(),P=G.attributes.position;G.computeBoundingBox();const y0=G.boundingBox.min.y,y1=G.boundingBox.max.y,h=y1-y0;let q=3;const R=()=>(q=(q*16807)%2147483647)/2147483647;const D=[];for(let k=0;k<0;k++){/* 0.21.5：皮のくぼみは胴の中央の凹凸に見えたため外した */const a=R()*6.283,yy=y0+h*(.08+R()*.84);D.push([a,yy])}
   for(let v=0;v<P.count;v++){const x=P.getX(v),y=P.getY(v),z=P.getZ(v),th=Math.atan2(x,z),r=Math.hypot(x,z);if(r<1e-4)continue;let dd=0;for(const [a,yy] of D){const da=Math.abs(((th-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*r,dy=y-yy;const e=da*da+dy*dy;if(e<.003)dd+=.016*(1-e/.003)}
    let k=1-dd/r;const t=(y-y0)/h;if(t<.1)k*=1-.25*(1-t/.1)*(1-t/.1);/* 先のとがり */P.setXYZ(v,x*k,y,z*k)}G.computeVertexNormals();body.geometry=G;for(const c of body.children)if(c.isMesh)c.geometry=G;
   /* へたの星形のがく */const cal=new THREE.Group();const cm=TM(0x5a8a2a);for(let k=0;k<5;k++){const a=k/5*6.283,m=new THREE.Mesh(new THREE.SphereGeometry(1,8,5),cm);m.scale.set(.05,.012,.026);m.position.set(Math.sin(a)*.045,0,Math.cos(a)*.045);m.rotation.y=a+Math.PI/2;cal.add(m)}cal.position.set(0,y1+body.position.y-.01,0);g.add(cal)}
  /* 輪切り：白い皮の層（ふちの内側）と、房の膜を少し盛り上げる */
  g.traverse(o=>{if(!o.isMesh)return;if(o.geometry.type==='CylinderGeometry'&&o.material.color&&o.material.color.getHex()===0xfff4c8){const p=o.parent;const w=new THREE.Mesh(new THREE.TorusGeometry(.86,.035,6,48),TM(0xfff6e0));w.rotation.x=Math.PI/2;w.position.copy(o.position);p.add(w);
     for(let k=0;k<10;k++){const a=k/10*6.283,m=new THREE.Mesh(new THREE.BoxGeometry(.018,.016,.32),TM(0xfff2c0));m.position.set(o.position.x+Math.sin(a)*.66,o.position.y+.062,o.position.z+Math.cos(a)*.66);m.rotation.y=a;p.add(m);const m2=m.clone();m2.position.y=o.position.y-.062;p.add(m2)}}});
  g.userData.alt=1;g.userData.t=0;return g};
 const lemonAnim=(dt,mode,g)=>{g.userData.t+=dt;const t=g.userData.t;g.position.y=.04*Math.sin(t*2.2)}
 const _p=zkPick;zkPick=function(i){const r=_p.apply(this,arguments);try{const Z=ZK;if(!Z)return r;const [k,v]=ZKL[i],hz=k==='hero'&&v===3/* 0.21.5：ナッツは元の縦すじの形に決定（比較案は外した） */,seg=$('zkNut');
   seg.children[0].textContent=hz?'比較案':'新デザイン';if(hz){$('zkNutR').style.display='';const dg=$('zkDsg');dg.style.display='';dg.textContent=Z.foeNew?'表示中：形の比較案（図鑑だけ・未採用）':'表示中：今の形（ゲームと同じ）';dg.className=Z.foeNew?'nw':''}
   if(hz&&Z.foeNew){const alt=v===0?altNut():altLemon();Z.nut2=alt;Z.anim=v===0?null:lemonAnim;if(v!==0&&Z.mode==='wake')Z.mode='idle';cutPut({kind:'hero',obj:alt});const sv=cutSub;if(sv){sv.obj.rotation.set(0,0,0);sv.hm=0;sv.wm=0}CS.background=zkBg;$('zkTag').textContent='主人公・形の比較案（未採用）'}
   zkSeg()}catch(x){console.warn('CMP',x)}return r}}
