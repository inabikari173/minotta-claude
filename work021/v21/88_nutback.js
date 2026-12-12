/* 0.21.10：通常カメラの後ろ姿で原因を調べ直した。殻の外側の色が明るい黄土色（種子のクリーム色とほぼ同じ明るさ）で、
   後ろから見えるのは殻の外側だけなので、種子と見分けがつかず「殻が消えた」ように見えていた（正面では殻の内側の暗い面とふちが見えるので目立つ）。
   殻の外側の色を、はっきりしたナッツの茶色（下ほど少し暗い）に変えた。形は 0.21.8 のまま。
   0.21.8 #5：ナッツの後ろ姿で下の殻が見えなくなる件。
   原因：殻は種子より7%だけ外にある薄いカップで、ゲームのカメラ（上から約50°）で背面を見ると、すぐ上の種子のふくらみに隠れて細い線しか残らない
   （正面は殻のふちがV字に下がっているので、殻の内側と縁が見えて目立つ）。欠損・裏面・透明化・地面への埋まりはなし。
   対応：殻の背面側だけ、ふちへ向かって少し外へ反らせ、厚みの帯も同じだけ外へ出す（正面の形と顔はそのまま）。本編・図鑑・カットインで同じ形。 */
{const flare=(x,y,z,top)=>{const r=Math.hypot(x,z)||1,th=Math.atan2(x,z),b=Math.max(0,-Math.cos(th));const t=Math.max(0,Math.min(1,y/(top||.5)));const l=.075*Math.pow(b,.8)*Math.pow(t,1.6);return [x+x/r*l,y+.07*Math.pow(b,1.1)*Math.pow(t,2),z+z/r*l]};
 const fixNut=root=>{if(!root||root.userData.nb)return;root.userData.nb=1;const done=new Set();
  root.traverse(o=>{if(!o.isMesh||!o.geometry||done.has(o.geometry))return;const m=o.material,g=o.geometry,P=g.attributes.position;
   const isShell=m&&m.map&&m.vertexColors&&m.side===THREE.DoubleSide&&g.index&&g.attributes.uv&&g.type!=='LatheGeometry';
   const isRim=m&&m.isMeshBasicMaterial&&m.color&&m.color.getHex()===0x8a4a1c;
   if(!isShell&&!isRim)return;done.add(g);
   if(isShell){const NV=30,cols=Math.round(P.count/(NV+1));for(let i=0;i<cols;i++){const top=P.getY(i*(NV+1)+NV);for(let j=0;j<=NV;j++){const v=i*(NV+1)+j;const q=flare(P.getX(v),P.getY(v),P.getZ(v),top);P.setXYZ(v,q[0],q[1],q[2])}}}
   else{for(let v=0;v<P.count;v++){const y=P.getY(v);const q=flare(P.getX(v),y,P.getZ(v),y);P.setXYZ(v,q[0],q[1],q[2])}}
   if(isShell&&g.attributes.color){const C=g.attributes.color;for(let v=0;v<C.count;v++){const y=P.getY(v),k=Math.max(0,Math.min(1,(y+.1)/.5));C.setXYZ(v,.56+.1*k,.34+.07*k,.16+.04*k)}C.needsUpdate=true}
   P.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()})};
 const run=()=>{try{if(typeof NUT2!=='undefined'&&NUT2)fixNut(NUT2);if(PM&&PM.g)fixNut(PM.g)}catch(x){console.warn('NUTBACK',x)}};
 run();setTimeout(run,0);V21F.push(()=>{if(PM&&PM.g&&!PM.g.userData.nb)run()});window.__nutback=run}
