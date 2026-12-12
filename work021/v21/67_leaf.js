/* ---------- 0.21.5 #9：レモン形態の頭の葉を、植物の葉らしく ----------
   形（外形・大きさ・付き方・向き）は採用済みのまま。押し出しの板（プラスチックに見えた）をやめ、
   ・中央の葉脈で浅く谷折り、ふちはゆるく波打ち、先は垂れる
   ・表と裏の2面＋薄いふち（厚み約0.01）。つけ根は細い柄
   ・色：つけ根は濃く、ふちは少し黄緑。中央の葉脈と左右に斜めの側脈を明るく。裏は白っぽい
   ・つやを抑える（ふちの光を弱く） */
{const pv=PM.lemonLeaf;const tilt=pv&&pv.children[0],old=tilt&&tilt.children.find(o=>o.isMesh);if(old){
 const lp=new THREE.Shape();lp.moveTo(0,0);lp.bezierCurveTo(.05,-.1,.26,-.15,.44,-.1);lp.bezierCurveTo(.54,-.07,.62,-.02,.68,.04);lp.bezierCurveTo(.56,.15,.34,.21,.16,.16);lp.bezierCurveTo(.05,.12,0,.05,0,0);
 const pts=lp.getPoints(80),X1=.68,NU=40,NV=20;const edge=x=>{let lo=1e9,hi=-1e9;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a.x-x)*(b.x-x)<=0&&a.x!==b.x){const y=a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);lo=Math.min(lo,y);hi=Math.max(hi,y)}}if(lo>hi){lo=hi=0}return[lo,hi]};
 /* 中心線（葉脈）：外形の中央を通り、先へ向かって少し上へ */
 const bend=(x)=>Math.sin(x/.66*Math.PI)*.045-x*x*.08;
 const pos=[],col=[],idx=[];const cB=new THREE.Color(0x3f7f26),cM=new THREE.Color(0x5aa836),cE=new THREE.Color(0x8cc04a),cV=new THREE.Color(0xa8d468),cU=new THREE.Color(0x9cc07a);
 const surf=(sideZ,under)=>{const o=pos.length/3;for(let i=0;i<=NU;i++){const u=i/NU,x=.004+u*(X1-.008),[lo,hi]=edge(x),mid=(lo+hi)/2,hw=(hi-lo)/2;for(let j=0;j<=NV;j++){const v=j/NV*2-1,y=mid+hw*v;
   const fold=.028*Math.abs(v)*Math.sin(Math.PI*Math.min(1,u*1.15))+.006*Math.sin(u*18+v*2)*Math.abs(v)*Math.abs(v);/* 谷折りとふちの波 */let z=bend(x)+fold+sideZ*(1-.7*Math.abs(v))*(1-.6*u);
   pos.push(x,y,z);const c=(under?cU:cM).clone();c.lerp(cB,Math.max(0,.35-u)*1.4);c.lerp(cE,Math.pow(Math.abs(v),3)*.5);
   if(!under){const vm=Math.exp(-Math.pow(v/.07,2))*(u<.95?1:0);/* 中央の葉脈 */const sv=((u*7-Math.abs(v)*1.1)%1+1)%1,side=Math.exp(-Math.pow((sv-.5)/.08,2))*Math.min(1,Math.abs(v)*3)*(1-Math.abs(v))*(u>.08&&u<.9?1:0);/* 側脈 */c.lerp(cV,Math.min(.85,vm*.85+side*.45))}
   col.push(c.r,c.g,c.b)}}for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=o+i*(NV+1)+j,b=a+NV+1;if(under)idx.push(a,a+1,b,b,a+1,b+1);else idx.push(a,b,a+1,b,b+1,a+1)}return o};
 const t0=surf(.006,false),b0=surf(-.006,true);
 /* ふち：表と裏の外周をつなぐ */const ring=[];for(let i=0;i<=NU;i++)ring.push([i,0]);for(let j=1;j<=NV;j++)ring.push([NU,j]);for(let i=NU-1;i>=0;i--)ring.push([i,NV]);for(let j=NV-1;j>0;j--)ring.push([0,j]);
 for(let k=0;k<ring.length;k++){const [i,j]=ring[k],[i2,j2]=ring[(k+1)%ring.length],a=t0+i*(NV+1)+j,b=t0+i2*(NV+1)+j2,c=b0+i*(NV+1)+j,d=b0+i2*(NV+1)+j2;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.MeshToonMaterial({color:0xffffff,vertexColors:true,gradientMap:grad});m.userData.ch=1;const lf=new THREE.Mesh(g,m);lf.castShadow=true;
 const og=g.clone(),OP=og.attributes.position,ON=og.attributes.normal;for(let i=0;i<OP.count;i++)OP.setXYZ(i,OP.getX(i)+ON.getX(i)*.009,OP.getY(i)+ON.getY(i)*.009,OP.getZ(i)+ON.getZ(i)*.009);lf.add(new THREE.Mesh(og,OUT));
 /* つけ根の細い柄 */const pc=new THREE.CatmullRomCurve3([new THREE.Vector3(-.03,-.005,0),new THREE.Vector3(.0,0,.004),new THREE.Vector3(.03,.002,bend(.03))]);const pt=new THREE.Mesh(new THREE.TubeGeometry(pc,6,.012,6,false),m);lf.add(pt);
 tilt.remove(old);tilt.add(lf);if(PM.nfl){const om=old.material;const k=PM.nfl.indexOf(om);m.emissive=new THREE.Color(0);m.userData.e0=0;if(k>=0)PM.nfl[k]=m;else PM.nfl.push(m)}
 try{HQ.apply(lf,{rim:.12})}catch(x){}PM.leaf2=lf}}
