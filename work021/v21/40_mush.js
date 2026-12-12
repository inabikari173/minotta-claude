var MU2={};
/* ==== 0.21 #6 自然なキノコ：傘・軸・厚み・根元・接地を自然に。2〜5本の群れ、落ち着いた色、背景物なので輪郭線なし ==== */
{const lath=(pr,n)=>new THREE.LatheGeometry(pr.map(([r,y])=>new THREE.Vector2(r,y)),n);
 /* 軸：根元がふくらみ土に埋まる。上へ細く、傘の下で少し広がる。下は土で汚れた色 */
 const gS=(()=>{const g=lath([[0,-.04],[1.45,-.04],[1.3,.07],[1.0,.2],[.86,.5],[.84,.85],[.92,.98],[0,1]],10),P=g.attributes.position,cl=[];
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(z,x),k=1+.06*Math.sin(a*3+y*5);P.setXYZ(i,x*k,y,z*k);const t=Math.max(0,Math.min(1,y));const c=t<.15?.55+t*2.2:.9+.1*t;cl.push(c,c*.96,c*.88)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.computeVertexNormals();return g})();
 /* 傘：中央が少し盛り上がり、ふちは厚みがあって内側へ巻く。裏はひだの色で暗い */
 const gC=(()=>{const g=lath([[0,.5],[.4,.45],[.72,.31],[.93,.12],[1.02,-.02],[.94,-.07],[.62,-.03],[.25,-.01],[0,-.01]].reverse(),14),P=g.attributes.position,cl=[];
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z),w=1+.05*Math.sin(a*5)+.03*Math.sin(a*11);P.setXYZ(i,x*w,y+.03*Math.sin(a*3)*r,z*w);
   const under=y<-.005&&r<.97;const c=under?[.6,.53,.44]:[1-.12*(1-y*2)*.5,1-.12*(1-y*2)*.6,1-.12*(1-y*2)*.8];cl.push(...c)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.computeVertexNormals();return g})();
 const mS=seeThru(new THREE.MeshLambertMaterial({vertexColors:true})),mC=seeThru(new THREE.MeshLambertMaterial({vertexColors:true}));
 const CAP=[0xd9c7a3,0xb08a5e,0x8f8170,0xc29a52,0xeee2c4,0x9a7650,0xcdb48c],STEM=[0xeee6d2,0xe2d6bc,0xd8cbb0];
 const R=(()=>{let a=777;return()=>{a=(a*9301+49297)%233280;return a/233280}})(),rs2=(a,b)=>a+R()*(b-a);
 /* 古いキノコ（色つきの傘・白い点・ひだ）を消す：行列を0に */
 const zero=im=>{for(let i=0;i<im.count;i++)im.setMatrixAt(i,Z0);im.instanceMatrix.needsUpdate=true;im.userData.v21dead=1};
 const p0=im=>{const m=new THREE.Matrix4();im.getMatrixAt(0,m);return new THREE.Vector3().setFromMatrixPosition(m)};
 const near=(v,p,d)=>p&&Math.hypot(v.x-p[0],v.y-p[1],v.z-p[2])<d;
 S.children.forEach(o=>{if(!o.isInstancedMesh||!o.count)return;const g=o.geometry;if(g===geoStem||g===geoCap||g===geoGill){zero(o);return}const v=p0(o);
  if((o.count===LK.st.length&&near(v,LK.st[0].p,.05))||(o.count===LK.cp.length&&near(v,LK.cp[0].p,.05))||(o.count===LK.ms.length&&near(v,LK.ms[0].p,.05))||(o.count===LK.mc.length&&near(v,LK.mc[0].p,.05)))zero(o);
  else if(g===geoSL&&o.count===LK.cp.length*5&&near(v,LK.cp[0].p,LK.cp[0].s[0]*1.2))zero(o)});
 /* 群れをつくる：主のキノコ（当たり判定のある大きいものは同じ位置・同じ大きさ）＋小さな仲間1〜4本 */
 const SL=[],CL=[];const okAt=(x,z)=>!SP.some(h=>Math.hypot(x-h[0],z-h[1])<3.2)&&!(typeof OBS!=="undefined"&&OBS.some(b=>b.r<2.5&&Math.hypot(x-b.x,z-b.z)<b.r+.35));/* 0.21.1：穴の縁・石の当たり判定と重ならない */
 const one=(x,z,s,lean,ry,ci)=>{const h=1.35*s*rs2(.85,1.15),rad=.2*s*rs2(.8,1.2),cr=.9*s*rs2(.85,1.12),open=rs2(.55,1);
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(lean*Math.cos(ry),0,lean*Math.sin(ry)));
  SL.push({m:new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),q,new THREE.Vector3(rad,h,rad)),c:STEM[ci%STEM.length]});
  const top=new THREE.Vector3(0,h*.97,0).applyQuaternion(q).add(new THREE.Vector3(x,0,z));const q2=q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rs2(-.12,.12),R()*6.28,rs2(-.12,.12))));
  CL.push({m:new THREE.Matrix4().compose(top,q2,new THREE.Vector3(cr,cr*open*.9,cr)),c:CAP[ci%CAP.length]})};
 const cluster=(x,z,s,main)=>{const ry=R()*6.28,ci=Math.floor(R()*CAP.length);one(x,z,s,rs2(.03,.12),ry,ci);const n=1+Math.floor(R()*(main?4:3));
  for(let k=0;k<n;k++){const a=ry+k*1.9+rs2(-.5,.5),d=s*rs2(.45,.95),ss=s*rs2(.22,.55),cx=x+Math.cos(a)*d,cz=z+Math.sin(a)*d;if(!okAt(cx,cz))continue;one(cx,cz,ss,rs2(.08,.3),a,ci+(R()<.3?1:0))}};
 /* 主の位置は軸の位置に合わせる */
 LK.st.forEach(q=>{const s=q.s[1]/1.5;cluster(q.p[0],q.p[2],s,s>1.5)});LK.ms.forEach(q=>{const s=q.s[1]/.44;cluster(q.p[0],q.p[2],s*.9,false)});
 const mk=(geo,mat,L)=>{const im=new THREE.InstancedMesh(geo,mat,L.length),c=new THREE.Color();L.forEach((it,i)=>{im.setMatrixAt(i,it.m);im.setColorAt(i,c.setHex(it.c))});im.castShadow=true;im.receiveShadow=true;S.add(im);return im};
 const imS=mk(gS,mS,SL),imC=mk(gC,mC,CL);window.__v21mush=[imS,imC];MU2.gS=gS;MU2.gC=gC;MU2.CAP=CAP;MU2.STEM=STEM;
 /* ステージ3の「身を隠せるキノコ」も同じ作りに（当たり判定はそのまま） */
 const _s1=st1Stage;st1Stage=function(si){_s1(si);for(const g of STX){if(!g.isGroup||!g.children.some(c=>c.geometry===geoGill))continue;const sz=g.children.find(c=>c.geometry===geoStem).scale.y/1.5;while(g.children.length)g.remove(g.children[0]);
   const sl=[],cl=[];const sv=[SL.length,CL.length];cluster(0,0,sz,true);const L1=SL.splice(sv[0]),L2=CL.splice(sv[1]);const a=mk(gS,mS,L1),b=mk(gC,mC,L2);S.remove(a);S.remove(b);g.add(a,b);
   const bl=new THREE.Mesh(geoPl0b,mBlob);bl.rotation.x=-Math.PI/2;bl.position.y=.025;bl.scale.set(sz*2.4,sz*2.4,1);g.add(bl)}}}
