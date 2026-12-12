/* ---------- 0.21.6 #2：新しい輪郭の外（土手の中）に入った地面の小物・ステージの障害物を出さない ----------
   草・花・小石・落ち葉などが土手の斜面から突き出ないように、土手の範囲（輪郭の線より外、元の四角の内側）にあるものだけを隠す。
   ステージごとの岩・キノコが土手に埋まる位置に出た時は、見た目と当たり判定の両方を外す（通れる範囲は変わらない） */
{const E=window.__EDGE;if(E){const M=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),HID=new Map();
 const inBank=(x,z,m)=>Math.abs(x)<AX+.6&&Math.abs(z)<AZ+.6&&!E.inner(x,z)&&E.sd(x,z)>m;
 const pass=()=>{S.traverse(o=>{if(!o.isInstancedMesh||E.mine.has(o)||!o.count)return;let ch=0;const a=o.instanceMatrix.array;
   for(let i=0;i<o.count;i++){const k=i*16,x=a[k+12],z=a[k+14];if(a[k]===0&&a[k+5]===0&&a[k+10]===0)continue;if(inBank(x,z,-.12)){o.setMatrixAt(i,Z);ch=1;let h=HID.get(o);if(!h)HID.set(o,h=0);HID.set(o,h+1)}}if(ch)o.instanceMatrix.needsUpdate=true});
  /* ステージの障害物 */for(let i=OBS.length-1;i>=0;i--){const o=OBS[i];if(inBank(o.x,o.z,-(o.r||1)*.45)){OBS.splice(i,1);const g=(STX||[]).find(m=>Math.hypot(m.position.x-o.x,m.position.z-o.z)<.8);if(g)g.visible=false}}};
 const _s=setupStage;setupStage=function(si){const r=_s.apply(this,arguments);try{pass()}catch(x){console.warn('EDGE',x)}return r};
 E.pass=pass;E.HID=HID}}
