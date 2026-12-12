/* ---------- 0.21.1 #3：敵キャラB（ガラドン）の造形を作り直す（今の形：炭色の重い殻・骨色のとげ・青緑のすじ・殻の下の赤い5つ目・8本脚） ----------
   ・殻は球の拡大ではなく、ふちが張り出したドーム（回転体）。甲殻の板の継ぎ目と、中央の青緑のすじ
   ・とげは根元にふくらみ（台座）をつけて殻から生やす。殻の下に暗い腹と、くさび形の頭・左右の大あご
   ・脚は2節（もも・すね）で地面をつかむ
   ・部品数 38 → 5（殻と体・輪郭・目・脚・脚の輪郭）。能力・数値・判定・攻撃・予兆はそのまま */
{const {add,fin,outl,mt}=FA,C=h=>new THREE.Color(h),V=THREE.Vector3;
 const SH=C(0x3a3846),SH2=C(0x2c2a36),SEAM=C(0x1e1c26),RID=C(0x6a8a88),RIM=C(0x464258),BEL=C(0x26222e),HEAD=C(0x3a2a3a),BONE=C(0xe8e2cc),BONE2=C(0xb8ae98),LEG=C(0x2e2434);
 const prof=[[0,1.12],[.3,1.09],[.56,1.0],[.76,.86],[.9,.7],[.99,.53],[1.05,.4],[1.08,.31],[1.03,.26],[.9,.27],[.6,.22],[0,.2]].reverse().map(([r,y])=>new THREE.Vector2(r,y));
 const gShell=new THREE.LatheGeometry(prof,36),gS=new THREE.SphereGeometry(1,14,10),gSs=new THREE.SphereGeometry(1,8,6),gCn=new THREE.ConeGeometry(1,1,7);
 const a={p:[],n:[],c:[],i:[]},ol={p:[],n:[],c:[],i:[]};
 const sm=mt([0,0,-.08],[.98,1,1.05]);
 const shellCol=(v,n)=>{const c=SH.clone().lerp(C(0x56526a),Math.max(0,n.y)*.35);const z=v.z;if(v.y<.34)c.lerp(RIM,.6);return c};
 add(a,gShell,sm,shellCol);add(ol,gShell,sm,SH);
 /* 中央の青緑のすじ：殻の背に沿った細い稜 */{const P=[];for(let k=0;k<=10;k++){const z=-.8+k*.155,u=z/1.08;P.push(new V(0,.2+.93*Math.sqrt(Math.max(0,1-u*u))+.01,z*1.02-.08))}const tg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),16,.05,6,false);add(a,tg,mt([0,0,0],[1,1,1]),(v,n)=>RID.clone().multiplyScalar(.8+.3*Math.max(0,n.y)));add(ol,tg,mt([0,0,0],[1,1,1]),RID)}
 /* 腹：殻の下の暗い体 */add(a,gS,mt([0,.22,-.05],[.82,.2,.9]),(v,n)=>BEL.clone().multiplyScalar(.9+.2*Math.max(0,n.y)));
 /* とげ：元と同じ位置・向き。根元の台座つき */
 for(const [sx,sz] of[[-.45,-.35],[.45,-.35],[-.38,.3],[.4,.32],[0,-.75],[-.6,0],[.6,0]]){const hy=.5+.62*Math.sqrt(Math.max(0,1-(sx/.98)**2-((sz+.08)/1.05)**2));
  const rz=-sx*.9,rx=sz*.7;add(a,gSs,mt([sx,hy-.01,sz],[.13,.06,.13],[rx,0,rz]),SH2);add(a,gCn,mt([sx,hy+.09,sz],[.1,.3,.1],[rx,0,rz]),(v,n)=>BONE2.clone().lerp(BONE,Math.min(1,Math.max(0,(v.y-hy)/.25))))}
 /* 頭：殻の前の下から出るくさび形。大あご2本は前へ曲がる */
 add(a,gS,mt([0,.34,.84],[.44,.3,.36]),(v,n)=>HEAD.clone().multiplyScalar(.85+.25*Math.max(0,n.y)));add(ol,gS,mt([0,.34,.84],[.44,.3,.36]),HEAD);
 add(a,gS,mt([0,.5,.78],[.48,.1,.32],[.2,0,0]),SH2)/* 頭の上のひさし（殻のふち） */;
 for(const s of[-1,1]){add(a,gCn,mt([s*.17,.2,1.16],[.06,.24,.06],[Math.PI/2+.25,0,-s*.55]),BONE2);add(a,gSs,mt([s*.16,.22,1.06],[.07,.06,.07]),HEAD)}
 const body=fin(a),bodyO=outl(fin(ol),.03);
 /* 目：殻の下から赤い5つの目がのぞく（1つの形にまとめる） */
 const e={p:[],n:[],c:[],i:[]};for(let k=0;k<5;k++)add(e,gSs,mt([(k-2)*.11,.46+Math.abs(k-2)*-.02,1.16],[.052,.052,.035]),C(0xffffff));const eyes=fin(e);eyes.deleteAttribute('color');
 /* 脚：もも（上へ）→すね（下へ）の2節。8本を1つにまとめる */
 const lg={p:[],n:[],c:[],i:[]},lo={p:[],n:[],c:[],i:[]};
 for(const s of[-1,1])for(const t of[-.5,-.15,.2,.5]){const P=[new V(s*.8,.24,t),new V(s*1.22,.5,t*1.12),new V(s*1.38,.24,t*1.2),new V(s*1.44,.02,t*1.25)];
  const tg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),10,.05,6,false);{const R=tg.attributes.position;/* 先細り */for(let k=0;k<R.count;k++){const seg=Math.floor(k/7)/10,c=new THREE.CatmullRomCurve3(P).getPoint(seg),f=1-.45*seg;R.setXYZ(k,c.x+(R.getX(k)-c.x)*f,c.y+(R.getY(k)-c.y)*f,c.z+(R.getZ(k)-c.z)*f)}tg.computeVertexNormals()}
  add(lg,tg,new THREE.Matrix4(),(v,n)=>LEG.clone().multiplyScalar(.85+.3*Math.max(0,n.y)));add(lo,tg,new THREE.Matrix4(),LEG);add(lg,gSs,mt([P[1].x,P[1].y,P[1].z],[.07,.065,.07]),LEG)/* ひざ */}
 const legs=fin(lg),legsO=outl(fin(lo),.022);
 const mLeg=TM(0xffffff);mLeg.vertexColors=true;
 FA.B={body,bodyO,eyes,legs,legsO,mLeg}}
FA.rebuildB=e=>{if(!e||e.type!=='tank'||e._fa)return;e._fa=1;const D=FA.B,mat=e.mat,bd=e.bd,g=e.m;mat.vertexColors=true;mat.color.setHex(0xffffff);mat.needsUpdate=true;
 for(const c of [...bd.children])bd.remove(c);
 /* 元の脚（グループ直下の円柱）を外す。影・にごりの平面は残す */for(const c of [...g.children])if(c!==bd&&c.isMesh&&c.geometry&&c.geometry.type==='CylinderGeometry')g.remove(c);
 const m=new THREE.Mesh(D.body,mat);m.castShadow=true;m.receiveShadow=true;bd.add(m);bd.add(new THREE.Mesh(D.bodyO,OUT));const ey=new THREE.Mesh(D.eyes,mGlowE2);bd.add(ey);
 /* 0.21.6 #7：脚も体（bd）の子にする。体だけが揺れ・傾き、脚が地面側（g）に残って離れて見えていた */const l=new THREE.Mesh(D.legs,D.mLeg);l.castShadow=true;bd.add(l);bd.add(new THREE.Mesh(D.legsO,OUT))};
{const _mk=mkEnemy;mkEnemy=function(){const e=_mk.apply(this,arguments);try{FA.rebuildB(e)}catch(x){console.warn('FB',x)}return e}}
