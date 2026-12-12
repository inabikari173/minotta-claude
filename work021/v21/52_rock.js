/* ---------- 0.21.3 #15：ステージ2〜6の岩（切り株の位置にある障害物）を自然な石に ----------
   ・同じ形の白い岩が列に並んで見えていた → 丸い・角のある・平たい・欠けた石の4種を混ぜ、色は土になじむ灰茶、下側は湿って暗く、上に苔
   ・見た目の大きさ・向き・傾き・沈み具合を少しずつばらつかせ、列に見えにくくする。根元に小石を1〜2個（当たり判定なし）
   ・当たり判定（位置と半径）・通り道・敵の出現穴からの距離は変えない */
{const RG=typeof s1Peb==='function'?[s1Peb(2,41,{chip:true}),s1Peb(1,42,{ang:true,chip:true}),s1Peb(2,43,{flat:true,chip:true,moss:1}),s1Peb(1,44,{ang:true,flat:true}),s1Peb(2,45,{moss:1})]:null;
 const gP=typeof s1Peb==='function'?s1Peb(1,46,{chip:true}):null;
 const mR=seeThru(new THREE.MeshPhongMaterial({vertexColors:true,color:0xc4baa8,shininess:22,specular:0x1c1c1c}));let q=11;const R=()=>(q=(q*16807)%2147483647)/2147483647;
 const fix=si=>{if(!RG||!si)return;q=11+si*101;let n=0;for(const g of STX){if(!g.isGroup)continue;const rk=g.children.find(o=>o.isMesh&&o.material===mRockS);if(!rk||g.userData.rk2)continue;g.userData.rk2=1;
   const v=(n++*3+Math.floor(R()*5))%RG.length,fl=v===2||v===3,s=rk.scale.clone(),k=.9+R()*.22;rk.geometry=RG[v];rk.material=mR;rk.scale.set(s.x*k,(fl?.9:1.45)*k,s.z*k*(.85+R()*.3));rk.position.y=fl?.12:.3;rk.rotation.set((R()-.5)*.14,R()*6.28,(R()-.5)*.14);
   for(const c of rk.children)if(c.material===OUT){c.geometry=RG[v]}
   const moss=g.children.find(o=>o.isMesh&&o!==rk&&o.geometry===geoSL);if(moss)moss.visible=false;/* 苔は石の上面の色（moss）で表す */
   if(gP){const m=Math.floor(R()*2)+1;for(let j=0;j<m;j++){const a=R()*6.28,d=s.x*(1.05+R()*.25),p=new THREE.Mesh(gP,mR),z=.16+R()*.14;p.scale.set(z,z*.8,z*(.8+R()*.4));p.position.set(Math.cos(a)*d,.02,Math.sin(a)*d);p.rotation.y=R()*6;g.add(p)}}}};
 const _s=setupStage;setupStage=function(si){const r=_s.apply(this,arguments);try{fix(si)}catch(x){console.warn('RK',x)}return r}}
/* 場内に散らばる古い白い岩・小石（ステージ2〜6で見える）も同じ石の形と色に（数・位置・大きさはそのまま） */
{if(typeof s1Peb==='function'&&typeof LK!=='undefined'&&LK.old){const G=[s1Peb(2,51,{chip:true}),s1Peb(1,52,{ang:true,chip:true}),s1Peb(2,53,{flat:true,chip:true})],M=seeThru(new THREE.MeshPhongMaterial({vertexColors:true,color:0xc4baa8,shininess:22,specular:0x1c1c1c}));
 for(const m of LK.old){if(!m||!m.isMesh)continue;const v=geoRocks.indexOf(m.geometry);if(v<0)continue;m.geometry=G[v];m.material=M;m.castShadow=true}}}
/* 0.21.3 #12・#15：ステージごとの重なりを消す（ステージ2〜6）
   ・ステージの岩（切り株の位置）の中に入りこむ、場内の散らばった石・小石は、そのステージだけ表示しない
   ・出現穴（そのステージで使う穴）の上を通る古い根は、そのステージだけ表示しない
   当たり判定・数値は変えない（見た目の小物だけ） */
{const hid=[],M4=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),P=new THREE.Vector3();
 const pass=si=>{for(const [m,i,mat] of hid){if(i<0)m.visible=mat;else{m.setMatrixAt(i,mat);m.instanceMatrix.needsUpdate=true}}hid.length=0;if(!si)return;
  const O=OBS.filter(o=>o.g),H=SP.filter((h,i)=>HOK.has(i));
  for(const m of LK.old){if(!m||!m.isInstancedMesh)continue;for(let i=0;i<m.count;i++){m.getMatrixAt(i,M4);P.setFromMatrixPosition(M4);const sr=Math.max(Math.hypot(M4.elements[0],M4.elements[1],M4.elements[2]),Math.hypot(M4.elements[8],M4.elements[9],M4.elements[10]));if(O.some(o=>Math.hypot(o.x-P.x,o.z-P.z)<o.r*.85+sr*.35)){hid.push([m,i,M4.clone()]);m.setMatrixAt(i,Z);m.instanceMatrix.needsUpdate=true}}}
  for(const m of LK.roots||[]){if(!m.visible)continue;m.updateMatrixWorld();const A=m.geometry.attributes.position,v=new THREE.Vector3();for(let i=0;i<A.count;i+=5){v.fromBufferAttribute(A,i).applyMatrix4(m.matrixWorld);if(H.some(h=>Math.hypot(h[0]-v.x,h[1]-v.z)<2.2)){hid.push([m,-1,true]);m.visible=false;break}}}};
 const _s=setupStage;setupStage=function(si){const r=_s.apply(this,arguments);try{pass(si)}catch(x){console.warn('RK2',x)}return r}}
/* 石の上の苔のかたまり（場内の古い苔付きの岩）：明るすぎる黄緑の玉に見えたため、落ち着いた苔の色にし、低く平たく */
{if(typeof LK!=='undefined'&&LK.old){const M4=new THREE.Matrix4(),F=new THREE.Matrix4().makeScale(1,.55,1);for(const m of LK.old){if(!m||!m.isInstancedMesh||m.geometry!==geoSL)continue;m.material=m.material.clone();m.material.color.setHex(0x5c7038);for(let i=0;i<m.count;i++){m.getMatrixAt(i,M4);M4.multiply(F);m.setMatrixAt(i,M4)}m.instanceMatrix.needsUpdate=true}}}
