/* ==== 0.21 #1 進入禁止の境界：緑の丸い玉の列をやめ、不規則に広がる苔の群落へ。苔の内側のふち＝当たり判定の線 ==== */
{const LV=LK.tr&&LK.tr.leaves,HB=LK.tr&&LK.tr.hb,M=new THREE.Matrix4(),edge=(x,z)=>Math.max(Math.abs(x)-AX,Math.abs(z)-AZ);
 /* 外周の生け垣の玉と、そこに付いた花・小石を出さない（st1の切り替えより前に0にしておく） */
 const BU=[];if(LV){const v=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();for(let i=LK.tr.nLeaves;i<LV.count;i++){LV.getMatrixAt(i,M);M.decompose(v,q,sc);if(edge(v.x,v.z)<=-1.2&&sc.x>.01)BU.push([v.x,v.z,sc.x]);LV.setMatrixAt(i,Z0)}LV.instanceMatrix.needsUpdate=true}/* 場内の茂みの玉も、同じ位置の低い苔のかたまりにする */
 if(HB){for(let i=0;i<HB.count;i++){HB.getMatrixAt(i,M);if(edge(M.elements[12],M.elements[14])>-1.2)HB.setMatrixAt(i,Z0)}HB.instanceMatrix.needsUpdate=true}
 const hs=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)};
 const nz=(x,z)=>Math.sin(x*.37+z*.11)*.5+Math.sin(x*.13-z*.41+1.3)*.35+Math.sin((x+z)*.9+.7)*.15;
 const BX=AX-.5,BZ=AZ-.5,RC=1.6;/* 当たり判定の四角（角は少し丸める） */
 const per=[];{const segs=[[[-BX+RC,-BZ],[BX-RC,-BZ],[0,-1]],[[BX,-BZ+RC],[BX,BZ-RC],[1,0]],[[BX-RC,BZ],[-BX+RC,BZ],[0,1]],[[-BX,BZ-RC],[-BX,-BZ+RC],[-1,0]]];const cen=[[BX-RC,-BZ+RC],[BX-RC,BZ-RC],[-BX+RC,BZ-RC],[-BX+RC,-BZ+RC]],a0=[-Math.PI/2,0,Math.PI/2,Math.PI];
  segs.forEach(([a,b,n],k)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.ceil(L/.4);for(let i=0;i<N;i++){const t=i/N;per.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,n[0],n[1]])}
   const c=cen[k];for(let i=0;i<6;i++){const an=a0[k]+i/6*Math.PI/2;per.push([c[0]+Math.cos(an)*RC,c[1]+Math.sin(an)*RC,Math.cos(an),Math.sin(an)])}})}
 const DS=[-.12,.05,.3,.65,1.1,1.6,2.2,2.9,3.6,4.3];
 const MC=[new THREE.Color(0x4a6630),new THREE.Color(0x587636),new THREE.Color(0x66843c),new THREE.Color(0x40592a)],SO=new THREE.Color(0x5a4632);
 const build=(base)=>{const pos=[],col=[],idx=[];const NP=per.length,ND=DS.length;
  for(let i=0;i<NP;i++){const [px,pz,nx,nzv]=per[i];const n1=nz(px,pz),wid=3.3+1.1*n1;
   for(let j=0;j<ND;j++){let d=DS[j];if(j===0)d-=.12*(.5+.5*Math.sin(px*1.7+pz*2.3));/* 内側のふちは少しだけ不ぞろい（判定の線から内へは最大0.25） */
    const u=Math.min(1,Math.max(0,(d+.12)/wid)),x=px+nx*d,z=pz+nzv*d;
    const lump=.5+.5*Math.sin(x*1.9+z*.7)*Math.cos(z*1.6-x*.4),pk=.32+.28*n1+.22*lump+.12*hs(Math.round(x*2),Math.round(z*2));
    const prof=j===0?0:Math.min(1,u/.12)**.7*(u>.75?Math.max(0,1-(u-.75)/.25)**1.5:1);const y=base(x,z)+.015+pk*prof;
    pos.push(x,y,z);const c=MC[(Math.floor(hs(Math.floor(x*.8),Math.floor(z*.8))*4))%4].clone().lerp(MC[(i+j)%4],.3);if(pk*prof<.12&&hs(x,z)<.5)c.lerp(SO,.55);c.multiplyScalar(.82+.28*Math.min(1,pk*prof*2));col.push(c.r,c.g,c.b)}}
  for(let i=0;i<NP;i++){const i2=(i+1)%NP;for(let j=0;j<ND-1;j++){const a=i*ND+j,b=i2*ND+j,c=a+1,d=b+1;idx.push(a,c,b,b,c,d)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);{const uv=[];for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*.35,pos[i+2]*.35);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))}g.computeVertexNormals();return g};
 const mT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#c8c8c8';x.fillRect(0,0,128,128);let q=5;const r=()=>(q=(q*9301+49297)%233280)/233280;
  for(let i=0;i<2600;i++){const v=150+Math.floor(r()*105);x.fillStyle=`rgb(${v},${v},${v})`;const s=1+r()*2.2;x.beginPath();x.arc(r()*128,r()*128,s,0,6.283);x.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);return t})();
 const mM=new THREE.MeshLambertMaterial({vertexColors:true,map:mT});
 const flat=new THREE.Mesh(build(()=>0),mM),hill=new THREE.Mesh(build((x,z)=>s1H(x,z)),mM);[flat,hill].forEach(m=>{m.receiveShadow=true;S.add(m)});
 /* 大中小の苔のかたまり（共有の形1つ・インスタンス）。密度に差をつけ、塊になる所とまばらな所を作る */
 const cg=new THREE.SphereGeometry(1,14,6,0,6.2832,0,1.9);{const P=cg.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=1+.12*Math.sin(x*5+z*3)+.08*Math.sin(y*7+x*2);P.setXYZ(i,x*k,Math.max(-.2,y)*k,z*k)}cg.computeVertexNormals()}
 const cm=new THREE.MeshLambertMaterial({color:0xffffff,map:mT});const L=[];let sd=91;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
 for(let i=0;i<per.length;i+=1){const [px,pz,nx,nzv]=per[i];const dens=.5+.5*Math.sin(px*.21+pz*.17+1.1);if(rnd()>.25+dens*.55)continue;const n=1+Math.floor(rnd()*2.5*dens);
  for(let k=0;k<n;k++){const d=.25+rnd()*3.2,s=(.22+rnd()*.5)*(rnd()<.15?1.8:1)*(d<.6?.7:1),tx=-nzv,tz=nx,o=(rnd()-.5)*.8;const x=px+nx*d+tx*o,z=pz+nzv*d+tz*o;L.push([x,z,s,rnd()])}}
 for(const [x,z,s] of BU){L.push([x,z,s*.75,.5]);const n=2+Math.floor(rnd()*3);for(let k=0;k<n;k++){const an=rnd()*6.28,d=s*(.5+rnd()*.7);L.push([x+Math.cos(an)*d,z+Math.sin(an)*d,s*(.25+rnd()*.35),rnd()])}}
 const mkC=(base)=>{const im=new THREE.InstancedMesh(cg,cm,L.length),o=new THREE.Object3D(),c=new THREE.Color();L.forEach(([x,z,s,r],i)=>{o.position.set(x,base(x,z)+.05,z);o.scale.set(s*(1+r*.5),s*(.35+r*.25),s*(1+(1-r)*.4));o.rotation.set(0,r*6.28,0);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.copy(MC[Math.floor(r*4)%4]).multiplyScalar(.9+r*.2))});im.castShadow=false;im.receiveShadow=true;S.add(im);return im};
 const cF=mkC(()=>0),cH=mkC((x,z)=>s1H(x,z));
 V21F.push(()=>{const on=!!ST1.on;hill.visible=cH.visible=on;flat.visible=cF.visible=!on});}
