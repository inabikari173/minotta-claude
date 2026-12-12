/* ---------- 0.21.3 #15：ステージ2〜6にも、ステージ1と同じ森の床（土・落ち葉・根・石・苔の土手・キノコ）を使う ----------
   ・見た目の設定（光・輪郭・陰影の段）もステージ1と同じにする
   ・そのステージだけにある岩（通り道を作る列）・キノコの中に入りこむ床の小物（石・砂利・落ち葉・草）は、そのステージの間だけ表示しない
   ・当たり判定・通り道・出現穴・数値は変えない */
{const _a=applyLook;applyLook=function(on){return _a.call(this,on||!cfg.oldLook)};
 const hid=[],M4=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),P=new THREE.Vector3();
 const pass=si=>{const ch=new Set();for(const [m,i,mat] of hid){m.setMatrixAt(i,mat);ch.add(m)}hid.length=0;
  if(si&&ST1.on){const O=OBS.filter(o=>!OBS0.includes(o));for(const m of ST1.chunks||[]){if(!m.isInstancedMesh)continue;const b=m.userData.bb;if(b&&!O.some(o=>o.x+o.r+3>b[0]&&o.x-o.r-3<b[2]&&o.z+o.r+3>b[1]&&o.z-o.r-3<b[3]))continue;
    for(let i=0;i<m.count;i++){m.getMatrixAt(i,M4);const e=M4.elements;const sr=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]));if(sr<1e-5)continue;P.setFromMatrixPosition(M4);if(O.some(o=>Math.hypot(o.x-P.x,o.z-P.z)<o.r*.9+Math.min(sr,1.2)*.5)){hid.push([m,i,M4.clone()]);m.setMatrixAt(i,Z);ch.add(m)}}}}
  for(const m of ch)m.instanceMatrix.needsUpdate=true};
 const _s=setupStage;setupStage=function(si){const r=_s.apply(this,arguments);try{pass(si)}catch(x){console.warn('FL',x)}return r};
 window.__FL={hid}}
