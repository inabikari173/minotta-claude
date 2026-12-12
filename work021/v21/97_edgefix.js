/* ---------- 0.21.6 #2：新しい輪郭の外（土手の中）に入った地面の小物・ステージの障害物を出さない ----------
   草・花・小石・落ち葉などが土手の斜面から突き出ないように、土手の範囲（輪郭の線より外、元の四角の内側）にあるものだけを隠す。
   ステージごとの岩・キノコが土手に埋まる位置に出た時は、見た目と当たり判定の両方を外す（通れる範囲は変わらない） */
{const E=window.__EDGE;if(E){const M=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0),HID=new Map();
 const inBank=(x,z,m)=>Math.abs(x)<AX+.6&&Math.abs(z)<AZ+.6&&!E.inner(x,z)&&E.sd(x,z)>m;
 /* 0.21.10：石や岩の上に草・花を生やさない（外周の岩とステージの岩の上にある草・花・落ち葉は隠す。苔は岩の色に入っているのでそのまま） */
 const onRock=(x,z)=>{for(const r of (E.ROCKS||[]))if(Math.abs(x-r[0])<r[2]&&Math.abs(z-r[1])<r[2]&&Math.hypot(x-r[0],z-r[1])<r[2]*.92)return true;for(const o of OBS)if(o.r&&Math.hypot(x-o.x,z-o.z)<o.r*.85)return true;return false};
 const pass=()=>{S.traverse(o=>{if(!o.isInstancedMesh||E.mine.has(o)||!o.count)return;let ch=0;const a=o.instanceMatrix.array;
   for(let i=0;i<o.count;i++){const k=i*16,x=a[k+12],z=a[k+14];if(a[k]===0&&a[k+5]===0&&a[k+10]===0)continue;if(inBank(x,z,-.12)||onRock(x,z)){o.setMatrixAt(i,Z);ch=1;let h=HID.get(o);if(!h)HID.set(o,h=0);HID.set(o,h+1)}}if(ch)o.instanceMatrix.needsUpdate=true});
  /* ステージの障害物 */for(let i=OBS.length-1;i>=0;i--){const o=OBS[i];if(inBank(o.x,o.z,-(o.r||1)*.45)){OBS.splice(i,1);const g=(STX||[]).find(m=>Math.hypot(m.position.x-o.x,m.position.z-o.z)<.8);if(g)g.visible=false}}};
 /* 0.21.7 P1-10：ステージ6（熟れの丘）の岩は、開始地点を囲む等間隔の楕円の列だった（9個）。最終ボス戦の回避スペースが狭く、通れる所が読みにくい。
    4〜5個の大きさの違う岩を、外側へ不ぞろいに散らす（出現穴・ほかの障害物・輪郭から離す）。真ん中は広い戦いの場として空ける */
 const st6=si=>{if(si!==5)return;const st=STAGES[5].start;let q=5501;const R=()=>(q=(q*16807)%2147483647)/2147483647;
  const rocks=(STX||[]).filter(g=>g.isGroup&&OBS.some(o=>Math.hypot(o.x-g.position.x,o.z-g.position.z)<.9));const keep=[];
  rocks.forEach((g,i)=>{const o=OBS.find(o=>Math.hypot(o.x-g.position.x,o.z-g.position.z)<.9);const a=Math.atan2(g.position.z-st[1],g.position.x-st[0]);let ok=false;
   if(i%2===0||keep.length<2)for(let t=0;t<12&&!ok;t++){const rr=rand(15,20),aa=a+rand(-.35,.35),x=st[0]+Math.cos(aa)*rr,z=st[1]+Math.sin(aa)*rr*.8,r=o.r;
    if(E.sd(x,z)>-(r+3.2))continue;if(SP.some(h=>Math.hypot(h[0]-x,h[1]-z)<r+3))continue;if(OBS.some(b=>b!==o&&Math.hypot(b.x-x,b.z-z)<b.r+r+2.6))continue;if(keep.some(k=>Math.hypot(k.x-x,k.z-z)<6))continue;
    g.position.x=x;g.position.z=z;o.x=x;o.z=z;keep.push(o);ok=true}
   if(!ok){g.visible=false;OBS.splice(OBS.indexOf(o),1)}});E.st6=keep.length};
 const _s=setupStage;setupStage=function(si){const r=_s.apply(this,arguments);try{st6(si)}catch(x){console.warn('ST6',x)}try{pass()}catch(x){console.warn('EDGE',x)}return r};
 E.pass=pass;E.HID=HID}}
