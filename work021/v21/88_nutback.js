/* 0.21.8 #5：ナッツの後ろ姿で下の殻が見えなくなる件。
   原因：殻は種子より7%だけ外にある薄いカップで、ゲームのカメラ（上から約50°）で背面を見ると、すぐ上の種子のふくらみに隠れて細い線しか残らない
   （正面は殻のふちがV字に下がっているので、殻の内側と縁が見えて目立つ）。欠損・裏面・透明化・地面への埋まりはなし。
   対応：殻の背面側だけ、ふちへ向かって少し外へ反らせ、厚みの帯も同じだけ外へ出す（正面の形と顔はそのまま）。本編・図鑑・カットインで同じ形。 */
{const flare=(x,y,z,top)=>{const r=Math.hypot(x,z)||1,th=Math.atan2(x,z),b=Math.max(0,-Math.cos(th));const t=Math.max(0,Math.min(1,y/(top||.5)));const l=.075*Math.pow(b,.8)*Math.pow(t,1.6);return [x+x/r*l,y+.02*Math.pow(b,1.2)*Math.pow(t,3),z+z/r*l]};
 const fixNut=root=>{if(!root||root.userData.nb)return;root.userData.nb=1;const done=new Set();
  root.traverse(o=>{if(!o.isMesh||!o.geometry||done.has(o.geometry))return;const m=o.material,g=o.geometry,P=g.attributes.position;
   const isShell=m&&m.map&&m.vertexColors&&m.side===THREE.DoubleSide&&g.index&&g.attributes.uv&&g.type!=='LatheGeometry';
   const isRim=m&&m.isMeshBasicMaterial&&m.color&&m.color.getHex()===0x8a4a1c;
   if(!isShell&&!isRim)return;done.add(g);
   if(isShell){const NV=30,cols=Math.round(P.count/(NV+1));for(let i=0;i<cols;i++){const top=P.getY(i*(NV+1)+NV);for(let j=0;j<=NV;j++){const v=i*(NV+1)+j;const q=flare(P.getX(v),P.getY(v),P.getZ(v),top);P.setXYZ(v,q[0],q[1],q[2])}}}
   else{for(let v=0;v<P.count;v++){const y=P.getY(v);const q=flare(P.getX(v),y,P.getZ(v),y);P.setXYZ(v,q[0],q[1],q[2])}}
   P.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()})};
 const run=()=>{try{if(typeof NUT2!=='undefined'&&NUT2)fixNut(NUT2);if(PM&&PM.g)fixNut(PM.g)}catch(x){console.warn('NUTBACK',x)}};
 run();setTimeout(run,0);V21F.push(()=>{if(PM&&PM.g&&!PM.g.userData.nb)run()});window.__nutback=run}
