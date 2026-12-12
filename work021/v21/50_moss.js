/* ==== 0.21 #1 進入禁止の境界：緑の丸い玉の列をやめ、不規則に広がる苔の群落へ。苔の内側のふち＝当たり判定の線 ==== */
{const LV=LK.tr&&LK.tr.leaves,HB=LK.tr&&LK.tr.hb,M=new THREE.Matrix4(),edge=(x,z)=>Math.max(Math.abs(x)-AX,Math.abs(z)-AZ);
 /* 外周の生け垣の玉と、そこに付いた花・小石を出さない（st1の切り替えより前に0にしておく） */
 const BU=[];if(LV){const v=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();for(let i=LK.tr.nLeaves;i<LV.count;i++){LV.getMatrixAt(i,M);M.decompose(v,q,sc);if(edge(v.x,v.z)<=-1.2&&sc.x>.01)BU.push([v.x,v.z,sc.x]);LV.setMatrixAt(i,Z0)}LV.instanceMatrix.needsUpdate=true}/* 場内の茂みの玉も、同じ位置の低い苔のかたまりにする */
 if(HB){for(let i=0;i<HB.count;i++){HB.getMatrixAt(i,M);if(edge(M.elements[12],M.elements[14])>-1.2)HB.setMatrixAt(i,Z0)}HB.instanceMatrix.needsUpdate=true}
 const hs=(x,z)=>{const v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)};
 const nz=(x,z)=>Math.sin(x*.37+z*.11)*.5+Math.sin(x*.13-z*.41+1.3)*.35+Math.sin((x+z)*.9+.7)*.15;
 /* ==== 0.21.6 #2・#3：進入禁止の境界を作り直す ====
   ・通れる範囲の輪郭そのものを変える：四角（角丸）の線から、場所ごとに内側へくびれる所（最大約5）と、外へ張り出して元の線まで戻る所を作る。
     くびれの位置・幅・深さはばらばら（等間隔・同じ形の繰り返しにしない）。出現穴のまわりはくびれさせない
   ・当たり判定はこの輪郭の線そのもの（主人公・敵・回収物・種）。見た目の土手のふもと＝判定の線
   ・土手は輪郭からの距離で高さを決める一枚の地形（折れ・重なりなし）。くびれた所ほど高く、手前（カメラ側）は低め
   ・苔は土手の上面の色と起伏として地形と一体に作る（別の苔の玉を置かない＝浮く苔なし）。苔と土のさかいめは暗くして接地を見せる
   ・くびれの上には大きな根・岩の山・幹を置き、高さと密度で通れないことを示す（どれも判定の線より外側に置く） */
 const BX=AX-.5,BZ=AZ-.5,RC=3.2;
 /* 1) 元の線（角丸の四角）を0.3おきに */
 const base=[];{const cen=[[BX-RC,-BZ+RC],[BX-RC,BZ-RC],[-BX+RC,BZ-RC],[-BX+RC,-BZ+RC]],a0=[-Math.PI/2,0,Math.PI/2,Math.PI];
  const segs=[[[-BX+RC,-BZ],[BX-RC,-BZ],[0,-1]],[[BX,-BZ+RC],[BX,BZ-RC],[1,0]],[[BX-RC,BZ],[-BX+RC,BZ],[0,1]],[[-BX,BZ-RC],[-BX,-BZ+RC],[-1,0]]];
  const raw=[];segs.forEach(([a,b,n],k)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.ceil(L/.3);for(let i=0;i<N;i++){const t=i/N;raw.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,n[0],n[1]])}
   const c=cen[k],NC=Math.ceil(RC*Math.PI/2/.3);for(let i=0;i<NC;i++){const an=a0[k]+i/NC*Math.PI/2;raw.push([c[0]+Math.cos(an)*RC,c[1]+Math.sin(an)*RC,Math.cos(an),Math.sin(an)])}});
  let s=0;raw.forEach((p,i)=>{if(i)s+=Math.hypot(p[0]-raw[i-1][0],p[1]-raw[i-1][1]);base.push([p[0],p[1],p[2],p[3],s])})}
 const NB=base.length,LT=base[NB-1][4]+.3;
 /* 2) くびれ：位置・幅・深さをばらばらに。所々は張り出し（線を外へ戻す） */
 let sd2=7351;const rn=()=>(sd2=(sd2*16807)%2147483647)/2147483647;
 const PN=[];{let s=rn()*6;while(s<LT-4){const p=base[Math.min(NB-1,Math.round(s/LT*NB))],front=p[3]>.7;const r=rn();
   if(r<.2){PN.push({s,A:-.9,W:3+rn()*3})}/* 張り出し */else{const A=(front?1.4+rn()*1.6:1.8+rn()*3.2)*(r>.85?1.2:1),W=2.6+rn()*3.4;PN.push({s,A,W})}
   s+=5.5+rn()*9.5}}
 const cdist=(a,b)=>{const d=Math.abs(a-b)%LT;return Math.min(d,LT-d)};
 const wRaw=s=>{let w=.9+.35*Math.sin(s*.11+.7)+.2*Math.sin(s*.37+2.1);for(const q of PN){const u=cdist(s,q.s)/q.W;if(u<3)w+=q.A*Math.exp(-u*u)}return Math.max(0,w)};
 const W0=base.map(p=>wRaw(p[4]));
 /* 出現穴から2.6以上はなす（もともと近い穴は、元の線より内へは寄せない） */
 for(let i=0;i<NB;i++){const [bx,bz,nx,nz2]=base[i];let w=W0[i];while(w>0){const x=bx-nx*w,z=bz-nz2*w;let ok=true;for(const h of SP){const d=Math.hypot(x-h[0],z-h[1]),d0=Math.hypot(bx-h[0],bz-h[1]);if(d<Math.min(2.6,d0)){ok=false;break}}if(ok)break;w=Math.max(0,w-.1)}W0[i]=w}
 /* なめらかに（折れ目を作らない）：2回の移動平均 */
 let WS=W0.slice();for(let it=0;it<3;it++){const o=WS.slice();for(let i=0;i<NB;i++){let a=0,n=0;for(let k=-6;k<=6;k++){a+=o[(i+k+NB)%NB];n++}WS[i]=Math.min(a/n,W0[i]+.25)}}
 /* 3) 新しい輪郭の点と外向きの向き */
 const LP=[];for(let i=0;i<NB;i++){const [bx,bz,nx,nz2]=base[i];LP.push([bx-nx*WS[i],bz-nz2*WS[i],0,0,WS[i],nx,nz2])}
 for(let i=0;i<NB;i++){const a=LP[(i-3+NB)%NB],b=LP[(i+3)%NB];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;let nx=tz,nz2=-tx;if(nx*LP[i][5]+nz2*LP[i][6]<0){nx=-nx;nz2=-nz2}LP[i][2]=nx;LP[i][3]=nz2}
 /* 輪郭からの符号付き距離（外が＋）。近くの点だけを調べる格子 */
 const GC=2,GX0=-AX-12,GZ0=-AZ-12,GW=Math.ceil((2*AX+24)/GC),GH=Math.ceil((2*AZ+24)/GC),GR=[];for(let i=0;i<GW*GH;i++)GR.push([]);
 LP.forEach((p,i)=>{const cx=Math.floor((p[0]-GX0)/GC),cz=Math.floor((p[1]-GZ0)/GC);for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){const X=cx+a,Z=cz+b;if(X>=0&&Z>=0&&X<GW&&Z<GH)GR[Z*GW+X].push(i)}});
 const near=(x,z)=>{const cx=Math.floor((x-GX0)/GC),cz=Math.floor((z-GZ0)/GC);if(cx<0||cz<0||cx>=GW||cz>=GH)return null;const L=GR[cz*GW+cx];let bi=-1,bd=1e9;for(const i of L){const p=LP[i],d=(x-p[0])*(x-p[0])+(z-p[1])*(z-p[1]);if(d<bd){bd=d;bi=i}}if(bi<0)return null;
  /* となりの点との間の線分に投影して、なめらかな距離にする */const p=LP[bi],q=LP[(bi+1)%NB],r=LP[(bi-1+NB)%NB];let best=Math.sqrt(bd),nx=p[2],nz2=p[3],w=p[4];
  for(const o of[q,r]){const ex=o[0]-p[0],ez=o[1]-p[1],l2=ex*ex+ez*ez||1;let t=((x-p[0])*ex+(z-p[1])*ez)/l2;if(t>0&&t<1){const px=p[0]+ex*t,pz=p[1]+ez*t,d=Math.hypot(x-px,z-pz);if(d<best){best=d;nx=p[2]+(o[2]-p[2])*t;nz2=p[3]+(o[3]-p[3])*t;w=p[4]+(o[4]-p[4])*t}}}
  const sg=((x-p[0])*p[2]+(z-p[1])*p[3])>=0?1:-1;return{d:best*sg,nx,nz:nz2,w,i:bi}};
 const inner=(x,z)=>Math.abs(x)<AX-7.5&&Math.abs(z)<AZ-7.5;
 const EDGE={LP,near,PN,WS,base,inner,sd:(x,z)=>{if(inner(x,z))return -9;const n=near(x,z);return n?n.d:9}};window.__EDGE=EDGE;
 /* 0.21.8 #4：境界を区間ごとに別の自然物にする（土手・根・大岩・厚い苔・崩れた土）。区間の長さ・順番は固定の乱数の種で決める（読み直しても同じ）。
   根と大岩の区間は土手を低くし、根や岩そのものが境界になる。判定の線（輪郭）は変えない */
 const SEGT=new Array(NB),SEGK=new Float32Array(NB).fill(1),SEGM=new Float32Array(NB).fill(1),SEGN=new Float32Array(NB);
 {let sd3=7741;const r3=()=>(sd3=(sd3*16807)%2147483647)/2147483647;const TY=['bank','roots','boulders','moss','soil'],SEGS=[];let i=0,last='';
  while(i<NB){let t;do{t=TY[Math.floor(r3()*TY.length)]}while(t===last);last=t;const L=t==='bank'?4+r3()*7:t==='boulders'?3+r3()*5:t==='roots'?3.5+r3()*6:2.5+r3()*5;const n=Math.max(6,Math.round(L/.3));SEGS.push({t,i0:i,i1:Math.min(NB,i+n),h:.75+r3()*.6});i+=n}
  for(const g of SEGS)for(let k=g.i0;k<g.i1;k++)SEGT[k]=g;
  const K={bank:1,roots:.3,boulders:.26,moss:.8,soil:.55},M={bank:1,roots:.5,boulders:.35,moss:3.4,soil:.5};
  const rawN=SEGT.map(g=>g.t==='roots'||g.t==='boulders'?1:g.t==='soil'?.8:0),raw=SEGT.map(g=>K[g.t]*(g.t==='bank'?g.h:1)),rawM=SEGT.map(g=>M[g.t]*(g.t==='moss'?g.h:1));for(let k=0;k<NB;k++){let a=0,b=0,c2=0;for(let o=-5;o<=5;o++){const j=(k+o+NB)%NB;a+=raw[j];b+=rawM[j];c2+=rawN[j]}SEGK[k]=a/11;SEGM[k]=b/11;SEGN[k]=c2/11}
  EDGE.SEGS=SEGS}
 /* 4) 土手の高さ（輪郭からの距離 d で決める。手前は低め、くびれた所ほど高い） */
 const bW=(x,z)=>Math.sin(x*.23+z*.31+1.3)*Math.cos(x*.17-z*.29)+.35*Math.sin(x*.61-z*.47);
 const MC=[new THREE.Color(0x4a6630),new THREE.Color(0x587636),new THREE.Color(0x66843c),new THREE.Color(0x40592a)],SO=new THREE.Color(0x5a4632),SOD=new THREE.Color(0x3e2e20),MSD=new THREE.Color(0x2c3a1c);
 const bankY=(x,z,n)=>{const d=n.d;if(d<=0)return d*.1-.02;const sw=1+.32*bW(x,z),rise=Math.min(1,d/(1.6*sw)),r2=rise*rise*(3-2*rise);
  const n1=nz(x,z),lump=.5+.5*Math.sin(x*1.9+z*.7)*Math.cos(z*1.6-x*.4),pk=.32+.28*n1+.22*lump;
  const front=Math.max(0,n.nz),side=1-.22*front*front;const top=(.85+.38*pk)*(1+.32*Math.min(1,n.w/4))*side;
  const Dend=n.w+3.8,U=(d-(Dend-1.7))/1.7,fall=U>0?Math.max(0,1-U)**1.4:1;
  /* 苔の起伏：上面だけ、地形の一部としてふくらむ */const ml=Math.max(0,Math.sin(x*2.3+z*1.1)*Math.cos(z*2.1-x*.6)+.35*Math.sin(x*4.1-z*3.7));const moss=Math.max(0,rise-.75)*4*.11*ml;
  const sk=SEGK[n.i]??1,sm2=SEGM[n.i]??1;return (top*r2*sk+moss*sm2)*fall};
 const bankC=(x,z,n,yy,c)=>{const d=n.d,sw=1+.32*bW(x,z),soil=d<1.7*sw;c.copy(MC[(Math.floor(hs(Math.floor(x*.8),Math.floor(z*.8))*4))%4]).lerp(MC[Math.floor(hs(Math.round(x*2.1),Math.round(z*2.1))*4)%4],.35);
  if(soil){c.copy(SO).lerp(SOD,.35+.35*Math.sin(yy*22+x*.3+z*.2)*.5+.15*hs(Math.round(x*3),Math.round(z*3)));if(d>1.3*sw){const k=Math.min(1,(d-1.3*sw)/(.4*sw));c.lerp(MSD,k*.6).lerp(MC[1],k*k*.7)}c.multiplyScalar(.7+.38*Math.min(1,yy/.6))/* ふもとは暗く（接地の影） */}
  else{const e=Math.min(1,(d-1.7*sw)/.5);c.lerp(MSD,(1-e)*.45);if(SEGT[n.i]&&SEGT[n.i].t==='moss')c.lerp(MC[2],.35).multiplyScalar(1.08);/* 苔のふち：薄く暗い縁で土へ */const ml=Math.sin(x*2.3+z*1.1)*Math.cos(z*2.1-x*.6);c.multiplyScalar(.82+.22*Math.max(0,ml))}
  {const sn=SEGN[n.i]||0;if(sn>0){const t2=new THREE.Color().copy(SO).lerp(SOD,.3+.3*Math.sin(x*1.7+z*2.3)*.5+.2*hs(Math.round(x*2.7),Math.round(z*2.7)));c.lerp(t2,sn*(.55+.3*Math.min(1,d/3)))}}if(d<.15)c.multiplyScalar(.75);return c};
 /* 5) 一枚の地形として作る（0.4おきの格子。土手の範囲だけ三角形を作る） */
 const ST=.4,NXg=Math.ceil((2*AX+14)/ST)+1,NZg=Math.ceil((2*AZ+14)/ST)+1,HX0=-AX-7,HZ0=-AZ-7;
 const nInfo=new Array(NXg*NZg);for(let j=0;j<NZg;j++)for(let i=0;i<NXg;i++){const x=HX0+i*ST,z=HZ0+j*ST;if(inner(x,z))continue;const n=near(x,z);if(!n)continue;if(n.d<-.7||n.d>n.w+3.8+.4)continue;nInfo[j*NXg+i]=n}
 const build=(bf)=>{const pos=[],col=[],idx=[],map=new Int32Array(NXg*NZg).fill(-1),c=new THREE.Color();
  for(let j=0;j<NZg;j++)for(let i=0;i<NXg;i++){const n=nInfo[j*NXg+i];if(!n)continue;const x=HX0+i*ST,z=HZ0+j*ST,b=bf(x,z),h=bankY(x,z,n),y=b+.015+h;map[j*NXg+i]=pos.length/3;pos.push(x,y,z);bankC(x,z,n,Math.max(0,h),c);col.push(c.r,c.g,c.b)}
  for(let j=0;j<NZg-1;j++)for(let i=0;i<NXg-1;i++){const a=map[j*NXg+i],b=map[j*NXg+i+1],cc=map[(j+1)*NXg+i],d=map[(j+1)*NXg+i+1];if(a<0||b<0||cc<0||d<0)continue;idx.push(a,cc,b,b,cc,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);{const uv=[];for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*.35,pos[i+2]*.35);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))}g.computeVertexNormals();g.computeBoundingSphere();return g};
 const mT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#c8c8c8';x.fillRect(0,0,128,128);let q=5;const r=()=>(q=(q*9301+49297)%233280)/233280;
  for(let i=0;i<2600;i++){const v=150+Math.floor(r()*105);x.fillStyle=`rgb(${v},${v},${v})`;const s=1+r()*2.2;x.beginPath();x.arc(r()*128,r()*128,s,0,6.283);x.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
 const mM=new THREE.MeshLambertMaterial({vertexColors:true,map:mT});
 const hB=(x,z)=>s1H(x,z);const flat=new THREE.Mesh(build(()=>0),mM),hill=new THREE.Mesh(build(hB),mM);[flat,hill].forEach(m=>{m.receiveShadow=true;S.add(m)});
 /* 土手の表面の高さ（置き物を地面に沿わせる・少し埋めるのに使う） */
 const surfY=(x,z,bf)=>{const n=near(x,z);return (bf||hB)(x,z)+.015+(n?bankY(x,z,n):0)};EDGE.surfY=surfY;
 /* 6) くびれの上の大きな物：岩の山・太い根・幹。どれも判定の線より外（d が半径より大きい所） */
 const SG=typeof s1Peb==='function'?[s1Peb(2,31,{chip:true,moss:1}),s1Peb(1,32,{ang:true,chip:true}),s1Peb(2,33,{flat:true,chip:true,moss:1}),s1Peb(1,34,{ang:true,flat:true}),s1Peb(2,35,{moss:1})]:[];
 /* 0.21.11：分割を1段下げた（約720面→約500面。輪郭のなめらかさは目で見て同じ）。
   0.21.9：外周の大岩は専用の形。分割を細かくし（輪郭がなめらか）、大小の凹凸と平らに割れた面を重ねてゴツゴツさせる。3種類 */
 const bigRock=(seed,tall)=>{let q=seed*48271+11;const R=()=>(q=(q*16807)%2147483647)/2147483647;const g=new THREE.IcosahedronGeometry(1,4),P=g.attributes.position,cache={};
  const cuts=[];for(let k=0;k<15;k++){const n=new THREE.Vector3(R()-.5,(R()-.25)*1.2,R()-.5).normalize();cuts.push([n,.56+R()*.2])}
  const ph=[...Array(9)].map(()=>R()*9),sy=tall?.78+R()*.12:.6+R()*.12,sz=.78+R()*.2;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),key=x.toFixed(4)+','+y.toFixed(4)+','+z.toFixed(4);let v=cache[key];if(!v){
   let r=1+.09*Math.sin(x*2.1+ph[0])*Math.cos(z*1.8+ph[1])+.05*Math.sin(y*4.3+x*3.1+ph[2])+.035*Math.sin(x*7.3+z*6.1+ph[3])*Math.cos(y*6.7+ph[4])+.018*Math.sin(x*13+y*11+z*12+ph[5]);
   let px=x*r,py=y*r,pz=z*r;for(const [n,c] of cuts){const d=px*n.x+py*n.y+pz*n.z;if(d>c){const e=(d-c)*.97;px-=n.x*e;py-=n.y*e;pz-=n.z*e}}
   py*=sy;pz*=sz;if(py<-sy*.4)py=-sy*.4+(py+sy*.4)*.3;v=cache[key]=[px,py,pz]}P.setXYZ(i,v[0],v[1],v[2])}
  g.computeVertexNormals();{const N=g.attributes.normal,acc={},kf=i=>P.getX(i).toFixed(4)+','+P.getY(i).toFixed(4)+','+P.getZ(i).toFixed(4);for(let i=0;i<P.count;i++){const k=kf(i),a=acc[k]||(acc[k]=[0,0,0]);a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i)}for(let i=0;i<P.count;i++){const a=acc[kf(i)],l=Math.hypot(...a)||1;N.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}}
  {const c=[],wet=new THREE.Color(0x5a4c3e),moss=new THREE.Color(0x667d40),w=new THREE.Color(),ax=new THREE.Vector3(R()-.5,1.4,R()-.5).normalize(),band=7+R()*6;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ny=N_(g,i);const t=(x*ax.x+y*ax.y+z*ax.z)*band;const st=.9+.07*Math.sin(t)+.05*Math.sin(t*2.7+1.3);w.setRGB(1,1,1).multiplyScalar(st*(.8+.24*Math.min(1,Math.max(0,(y+sy*.3)/(sy*.9)))));const wk=Math.min(1,Math.max(0,(-y+sy*.05)/(sy*.4)));w.lerp(wet,wk*.55);if(ny>.55&&Math.sin(x*5+z*4)>.2)w.lerp(moss,.45*(ny-.55)/.45);c.push(w.r,w.g,w.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}
  return g};
 const N_=(g,i)=>g.attributes.normal.getY(i);
 if(SG.length)SG.push(bigRock(1,0),bigRock(2,1),bigRock(3,0));const NSM=5;
 let sd4=9157;const r4=()=>(sd4=(sd4*16807)%2147483647)/2147483647;const SL=SG.map(()=>[]),RTS=[],TRK=[];
 const atS=(s,d,o)=>{const i=Math.round(((s%LT)+LT)%LT/LT*NB)%NB,p=LP[i];const tx=-p[3],tz=p[2];return[p[0]+p[2]*d+tx*o,p[1]+p[3]*d+tz*o,p]};
 const okOut=(x,z,r)=>{const n=near(x,z);return n&&n.d>r+.25&&!SP.some(h=>Math.hypot(h[0]-x,h[1]-z)<r+2.2)};
 const rock=(x,z,s,v)=>{if(!okOut(x,z,s*.95))return false;SL[SG.length>NSM&&s>=.95?NSM+v%3:v%NSM].push([x,z,s,rn()*6.28]);return true};
 PN.forEach((q,k)=>{if(q.A<1.6)return;const [cx,cz,p]=atS(q.s,0,0),front=p[3]>.7,back=p[3]<-.7;const kind=(k*7+Math.floor(rn()*3))%4;
  if(kind===0||kind===3){/* 岩の山：大きい石を中心に、大中小を寄せる */const n=3+Math.floor(rn()*3);for(let m=0;m<n;m++){const s=(m?.45+rn()*.6:1+rn()*.7)*(front?.75:1);const d=s+.4+rn()*(q.A*.6+1.2),o=(rn()-.5)*q.W*1.2;const [x,z]=atS(q.s,d,o);rock(x,z,s,Math.floor(rn()*5))}}
  if(kind===1||kind===3){/* 太い根：土手の上から斜面を這い下り、ふもとの手前で土にもぐる */const nr=1+(rn()<.25?1:0);for(let m=0;m<nr;m++){const o0=(rn()-.5)*q.W*1.4,o1=o0+(rn()-.5)*3,r=(front?.22:.3)+rn()*.18;RTS.push({s:q.s,o0,o1,r,d0:q.A+3.6,d1:.35+r})}}
  if(kind===2&&back){/* 奥の幹：太い木の根元（根の張り出し付き） */const r=1.4+rn()*.5,[x,z]=atS(q.s,r*1.8+.6+rn()*.8,(rn()-.5)*2);if(okOut(x,z,r*1.8))TRK.push([x,z,r,rn()*6.28])}});
 /* 0.21.8 #4：区間ごとの自然物。大岩の区間は大岩を並べて壁にし（高さ・大きさ・間隔をばらばらに）、ふもとに小石の群れ。根の区間は太い根を線に沿って這わせ、細い根を枝分かれさせる。崩れた土の区間は土塊 */
 const CLD=[];
 for(const g of EDGE.SEGS){const n=g.i1-g.i0;if(n<4)continue;const s0=base[g.i0][4],s1=base[Math.min(NB-1,g.i1-1)][4];
  if(g.t==='boulders'){let s=s0+.4+rn()*.4;while(s<s1-.3){const big=rn()<.7,sz=big?1.6+rn()*1.25:.7+rn()*.45;const d=sz*.97+.3+rn()*.25;const [x,z]=atS(s,d,0);if(!rock(x,z,sz,Math.floor(rn()*5))){const [x2,z2]=atS(s,d+.5,0);rock(x2,z2,sz*.85,Math.floor(rn()*5))}
    if(rn()<.45){const s2=sz*(.45+rn()*.3);const [x3,z3]=atS(s+(rn()-.5)*sz,d+sz*.9+s2,0);rock(x3,z3,s2,Math.floor(rn()*5))}
    const np=1+Math.floor(rn()*4);for(let m=0;m<np;m++){const ps=.12+rn()*.2,[x4,z4]=atS(s+(rn()-.5)*sz*1.6,ps+.32+rn()*.35,0);rock(x4,z4,ps,Math.floor(rn()*5))}
    s+=sz*(1.1+rn()*.6)}}
  else if(g.t==='roots'){const L=s1-s0,mid=(s0+s1)/2,nr=2+(rn()<.5?1:0);for(let m=0;m<nr;m++){const r=.26+rn()*.2,half=Math.min(L*.5+.6,4.2)*(.75+rn()*.25),d0=r+.42+m*(r*1.6+.35)+rn()*.25,d1=d0+(rn()-.5)*.6;/* 0.21.10：太い根も平行の束にしない（2本目からは半分ほど省き、斜めの向き・長さ・ずれをばらばらに） */const sk=m>0&&r4()<.5;if(!sk){const tl=(r4()-.5)*2.4,hl=half*(.55+r4()*.6),sh=(r4()-.5)*2.2;RTS.push({s:mid+(rn()-.5)*.8+sh,o0:-hl,o1:hl*(.7+r4()*.6),r:r*(.8+r4()*.4),d0:Math.max(r+.4,d0-tl*.5),d1:Math.max(r+.4,d1+tl*.5),par:1,wa:.2+r4()*.6,wf:1.5+r4()*3.5,wp:r4()*6.28})}else rn();
    const nb=2+Math.floor(rn()*3);for(let b=0;b<nb;b++){const o=(rn()*2-1)*half*.8,r2=.07+rn()*.06,dd=d0+(rn()<.5?-1:1)*(.3+rn()*.5),o1=(rn()-.5)*1.6,d1=Math.max(r2+.35,dd+(rn()-.2)*1.2);
     /* 0.21.10：細い根は減らして（半分ほど）ばらばらに。長さ・向き・太さ・曲がり方を1本ずつ変え、ときどき遠くまで這う長い根も */
     if(r4()<.5)continue;const lg=r4()<.25;RTS.push({s:mid+o+(r4()-.5)*1.2,o0:(r4()-.5)*.6,o1:o1*(.6+r4()*1.8)*(lg?1.8:1),r:r2*(.7+r4()*.7),d0:d0+(r4()-.5)*.3,d1:lg?d1+(r4()<.5?-1:1)*(.8+r4()*1.2):d1*(.8+r4()*.4),thin:1,wa:.15+r4()*.75,wf:1.5+r4()*5,wp:r4()*6.28})}}}
  else if(g.t==='soil'){let s=s0+.3;while(s<s1){const c=.14+rn()*.32,[x,z]=atS(s,c+.3+rn()*1.6,(rn()-.5)*.8);if(okOut(x,z,c))CLD.push([x,z,c,rn()*6.28,rn()]);s+=.35+rn()*.55}}
  else if(g.t==='moss'){if(rn()<.5){const [x,z]=atS((s0+s1)/2,1.6+rn(),0);rock(x,z,.5+rn()*.4,0)}}}
 /* 四隅：それぞれ違う物を1つずつ（三角に埋めない・同じ物を並べない） */
 {const cs=[[-1,-1,'trunk'],[1,-1,'rocks'],[-1,1,'roots'],[1,1,'stone']];for(const [sx,sz,t] of cs){const x=sx*(BX+1.6),z=sz*(BZ+1.4);
   if(t==='trunk'){if(okOut(x+sx*.6,z+sz*.6,1.7*1.8))TRK.push([x+sx*.6,z+sz*.6,1.7,1.3])}
   else if(t==='rocks'){rock(x+sx*.2,z+sz*.4,1.5,0);rock(x-sx*1.4,z+sz*1.6,.8,4);rock(x+sx*1.6,z-sz*1.2,.6,2)}
   else if(t==='roots'){const i=LP.reduce((b,p,j)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(LP[b][0]-x,LP[b][1]-z)?j:b,0);RTS.push({s:base[i][4]-2,o0:0,o1:2.5,r:.26,d0:4.4,d1:.6});RTS.push({s:base[i][4]+2.5,o0:0,o1:-2,r:.2,d0:4,d1:.55})}
   else{rock(x,z+sz*.3,1.1,3);rock(x-sx*1.6,z+sz*.8,.5,1)}}}
 /* 土手の上のまばらな石（くびれ以外にも、密度に差をつけて） */
 for(let i=0;i<NB;i+=4){if(rn()>.16)continue;const p=LP[i],d=1.8+rn()*2.2,o=(rn()-.5);const x=p[0]+p[2]*d-p[3]*o,z=p[1]+p[3]*d+p[2]*o;rock(x,z,.25+rn()*.4*(rn()<.25?2:1),Math.floor(rn()*5))}
 const mS=new THREE.MeshPhongMaterial({vertexColors:true,shininess:20,specular:0x1a1a1a});const PCs=[0x8d877c,0x9a8f7a,0x7e8084,0x8f7868,0x86827a];
 const mkS=bf=>SG.map((g,v)=>{const L2=SL[v];if(!L2.length)return null;const im=new THREE.InstancedMesh(g,mS,L2.length),o=new THREE.Object3D(),c=new THREE.Color();
   L2.forEach(([x,z,s,ry],i)=>{let y=1e9;for(let a=0;a<6;a++){const an=a/6*6.283;y=Math.min(y,surfY(x+Math.cos(an)*s*.8,z+Math.sin(an)*s*.8,bf))}y=Math.min(y,surfY(x,z,bf));/* 一番低い所に合わせ、さらに3割うめる＝すき間なし */
    o.position.set(x,y-s*.32,z);o.scale.set(s,s*(.85+hs(i,v)*.3),s*.9);o.rotation.set((hs(v,i)-.5)*.25,ry,(hs(i+3,v)-.5)*.25);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHex(PCs[(i+v)%5]))});
   im.castShadow=true;im.receiveShadow=true;S.add(im);return im}).filter(Boolean);
 const sF=mkS(()=>0),sH=mkS(hB);
 /* 崩れた土の塊（土の色、角の丸い低い塊。3割ほど土にうめる） */
 const cG=(()=>{const g=new THREE.IcosahedronGeometry(1,1),P=g.attributes.position;let q=91;const r=()=>(q=(q*16807)%2147483647)/2147483647;const m=new Map();for(let i=0;i<P.count;i++){const k=P.getX(i).toFixed(3)+P.getY(i).toFixed(3)+P.getZ(i).toFixed(3);if(!m.has(k))m.set(k,.8+r()*.4);const f=m.get(k);P.setXYZ(i,P.getX(i)*f,P.getY(i)*f*.62,P.getZ(i)*f)}g.computeVertexNormals();return g})();
 const mCl=new THREE.MeshLambertMaterial({color:0xffffff});seeThru(mCl);const CLC=[0x6a4a30,0x5a3e28,0x74543a,0x4e3624];
 const mkC=bf=>{if(!CLD.length)return null;const im=new THREE.InstancedMesh(cG,mCl,CLD.length),o=new THREE.Object3D(),c=new THREE.Color();CLD.forEach(([x,z,sz,ry,v],i)=>{let y=1e9;for(let a=0;a<5;a++){const an=a/5*6.283;y=Math.min(y,surfY(x+Math.cos(an)*sz*.8,z+Math.sin(an)*sz*.8,bf))}o.position.set(x,y-sz*.25,z);o.scale.set(sz*(1+v*.4),sz*(.8+v*.4),sz);o.rotation.set((v-.5)*.5,ry,(hs(i,7)-.5)*.5);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHex(CLC[i%4]))});im.castShadow=true;im.receiveShadow=true;S.add(im);return im};
 EDGE.ROCKS=SL.flat();EDGE.cnt={rocks:SL.reduce((a,l)=>a+l.length,0),roots:RTS.length,clods:CLD.length};const cF=mkC(()=>0),cH=mkC(hB);if(cF)sF.push(cF);if(cH)sH.push(cH);
 /* 根：表面の高さに沿わせ、太さの3割ほど土にうめる。両端は土の中へ */
 const rootGeo=bf=>{const P=[],N=[],UV=[],I=[];for(const q of RTS){const pts=[];const L0=Math.abs(q.d0-q.d1)+Math.abs(q.o1-q.o0)*.5;
   /* 0.21.9：根の輪の各点を、その場所の土手の高さに合わせて置く（斜面でも浮かず、片側だけ埋まらない＝土手に這う）。
      外の端は太く、ふもとへ向かって細く。中ほどは太さの4〜5割を土にうめ、両端は土の中へ */
   const rad=t=>q.r*(q.par?(1.3-.75*Math.pow(Math.abs(2*t-1),1.6)):(1.7-1.25*t))*(1+.12*Math.sin(t*17+q.s)+.08*Math.sin(t*41+q.o0));
   for(let k=0;k<=24;k++){const t=k/24,d=q.d0+(q.d1-q.d0)*t,o=q.o0+(q.o1-q.o0)*t+Math.sin(t*(q.wf||3.3)+(q.wp??q.s))*(q.wa??.5);const [x,z]=atS(q.s,d,o);const r=rad(t),sink=(t<.06||t>.94)?r*1.15:r*(.42+.08*Math.sin(t*9+q.s));pts.push([x,z,r,sink])}
   const cv=new THREE.CatmullRomCurve3(pts.map(([x,z,r,sk])=>new THREE.Vector3(x,surfY(x,z,bf)+r-sk,z)));const NS=44,RS=9,fr=cv.computeFrenetFrames(NS,false),b0=P.length/3;
   for(let i=0;i<=NS;i++){const t=i/NS,c=cv.getPoint(t),r=rad(t);for(let j=0;j<=RS;j++){const a=j/RS*6.283,nx=fr.normals[i].x*Math.cos(a)+fr.binormals[i].x*Math.sin(a),ny=fr.normals[i].y*Math.cos(a)+fr.binormals[i].y*Math.sin(a),nz3=fr.normals[i].z*Math.cos(a)+fr.binormals[i].z*Math.sin(a);
     const k=1+.1*Math.sin(a*3+t*23+q.s)/* 樹皮のうね */;const vx=c.x+nx*r*k,vz=c.z+nz3*r*k,sk=(t<.06||t>.94)?r*1.15:r*(.42+.08*Math.sin(t*9+q.s));P.push(vx,surfY(vx,vz,bf)+r-sk+ny*r*k*.85,vz);N.push(nx,ny,nz3);UV.push(j/RS*2,t*L0*.9)}}
   for(let i=0;i<NS;i++)for(let j=0;j<RS;j++){const a=b0+i*(RS+1)+j,b=a+RS+1;I.push(a,b,a+1,b,b+1,a+1)}}
  if(!I.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();return g};
 const mR=seeThru(TMt(0x6a4a30,texBark,.04));const rF=rootGeo(()=>0),rH=rootGeo(hB);const rmF=rF&&new THREE.Mesh(rF,mR),rmH=rH&&new THREE.Mesh(rH,mR);/* 0.21.9：土手に這わせたので、根の影は落とさない（斜面に帯状の黒い影が出ていた） */[rmF,rmH].forEach(m=>{if(m){m.castShadow=false;m.receiveShadow=true;S.add(m)}});
 /* 幹：根元の張り出しのある太い幹を、土手の上に少しうめて立てる */
 const mTk=seeThru(TMt(0x6e4c30,texBark,.05));const tkG=[],tkH=[];for(const [x,z,r,ry] of TRK){for(const [arr,bf] of[[tkG,()=>0],[tkH,hB]]){const m=new THREE.Mesh(geoTrunk,mTk);const h=9;let y=1e9;for(let a=0;a<8;a++){const an=a/8*6.283;y=Math.min(y,surfY(x+Math.cos(an)*r*1.4,z+Math.sin(an)*r*1.4,bf))}
   m.scale.set(r,h,r);m.position.set(x,y+h/2-.35,z);m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;S.add(m);arr.push(m)}}
 /* 0.21.7 P1-6：土手・石も、主人公の手前に重なる所は網目に抜く */seeThru(mM);seeThru(mS);
 EDGE.mine=new Set([flat,hill,rmF,rmH,...sF,...sH,...tkG,...tkH].filter(Boolean));
 const mossVis=()=>{const on=!!ST1.on;hill.visible=on;flat.visible=!on;if(rmH)rmH.visible=on;if(rmF)rmF.visible=!on;for(const m of sH)m.visible=on;for(const m of sF)m.visible=!on;for(const m of tkH)m.visible=on;for(const m of tkG)m.visible=!on};
 V21F.push(mossVis);{const _t=st1Tick;st1Tick=function(dt){const r=_t(dt);mossVis();return r}}
 /* 7) 当たり判定：輪郭の線から外へ出さない（主人公の中心＝線まで、敵は体の半分、回収物・種も） */
 const push=(o,rad)=>{if(inner(o.x,o.z))return 0;let moved=0;for(let it=0;it<4;it++){const n=near(o.x,o.z);if(!n)return moved;const over=n.d+rad;if(over<=0)break;o.x-=n.nx*over;o.z-=n.nz*over;moved=1}return moved};
 EDGE.push=push;
 const _up=update;update=function(dt){const r=_up.apply(this,arguments);try{if(G){const p=G.p;if(p)push(p,0);
   for(const e of G.enemies||[]){const rad=Math.min(1.1,((e.T&&e.T.r)||.5)*.6);if(push(e,rad)){if(e.m)e.m.position.set(e.x,e.m.position.y,e.z);if(e.ring)e.ring.position.set(e.x,e.ring.position.y,e.z);
    /* 0.21.7：突進が輪郭の線（土手のふもと）に当たったら、元の壁と同じくひるむ（見えない線で止まらない） */if(e.st==='dash'){e.st='stun';e.t=1.5;se('thud');addFx(e.x,e.z,0xffffff,1.6,.3);puff('g',e.x,1.1,e.z,0xfff6a0,6,2,.4,.6,2)}else if(e.st==='dashC'){e.st='stun';e.t=2;e.seq=[];se('thud');shake(.3,.16);addFx(e.x,e.z,0xffffff,3,.4);puff('g',e.x,2.2,e.z,0xfff6a0,10,2,.5,.7,2)}}}
   for(const o of G.orbs||[]){if(push(o,.55)&&o.m)o.m.position.set(o.x,o.m.position.y,o.z)}
   for(const b of G.bombs||[]){if(!inner(b.x,b.z)){const n=near(b.x,b.z);if(n&&n.d>.2)b.t=Math.min(b.t,0)}}/* 0.21.7：種以外の弾も輪郭の線で止まる */
   for(const b of G.seeds||[]){if(!inner(b.x,b.z)){const n=near(b.x,b.z);if(n&&n.d>.35)b.t=Math.min(b.t,0)}}}}catch(x){}return r};
 }
