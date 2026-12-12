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
 const DS=[-.12,.04,.3,.6,.9,1.2,1.5,1.8,2.3,2.9,3.6,4.3];
 const SOD=new THREE.Color(0x3e2e20);
 /* 0.21.1 #1：境界は「土手」。判定の線から内側へは出ず、線の上で土が立ち上がり、上は苔。四隅も丸くつながる（三角の隙間なし） */
 const bW=(x,z)=>x===undefined?0:Math.sin(x*.23+z*.31+1.3)*Math.cos(x*.17-z*.29)+.35*Math.sin(x*.61-z*.47);/* 0.21.3 #1：土手の立ち上がりの長さを場所ごとに変え、ふちを直線に見せない */
 const bankH=(d,u,pk,x,z)=>{if(d<=0)return 0;const rise=Math.min(1,d/(1.6*(1+.32*bW(x,z)))),r2=rise*rise*(3-2*rise);const top=.75+.3*pk;return top*r2*(u>.8?Math.max(0,1-(u-.8)/.2)**1.4:1)};
 const MC=[new THREE.Color(0x4a6630),new THREE.Color(0x587636),new THREE.Color(0x66843c),new THREE.Color(0x40592a)],SO=new THREE.Color(0x5a4632);
 const build=(base)=>{const pos=[],col=[],idx=[];const NP=per.length,ND=DS.length;
  for(let i=0;i<NP;i++){const [px,pz,nx,nzv]=per[i];const n1=nz(px,pz),wid=3.3+1.1*n1;
   for(let j=0;j<ND;j++){let d=DS[j];if(j===0)d-=.12*(.5+.5*Math.sin(px*1.7+pz*2.3));/* 内側のふちは少しだけ不ぞろい（判定の線から内へは最大0.25） */
    const u=Math.min(1,Math.max(0,(d+.12)/wid)),x=px+nx*d,z=pz+nzv*d;
    const lump=.5+.5*Math.sin(x*1.9+z*.7)*Math.cos(z*1.6-x*.4),pk=.32+.28*n1+.22*lump+.12*hs(Math.round(x*2),Math.round(z*2));
    const y=base(x,z)+.015+bankH(d,u,pk,x,z);const sw=1+.32*bW(x,z),soil=d<1.75*sw;
    pos.push(x,y,z);const c=MC[(Math.floor(hs(Math.floor(x*.8),Math.floor(z*.8))*4))%4].clone().lerp(MC[(i+j)%4],.3);if(soil){/* 内側の斜面は土：ゆるい地層の縞と、根元の湿った暗さ */const yy=y-base(x,z);c.copy(SO).lerp(SOD,.35+.35*Math.sin(yy*22+px*.3)*.5+.15*hs(Math.round(x*3),Math.round(z*3)));if(d>1.35*sw)c.lerp(MC[1],(d-1.35*sw)/(.4*sw)*.85);c.multiplyScalar(.78+.3*Math.min(1,yy/.6))}else c.multiplyScalar(.85+.2*pk);col.push(c.r,c.g,c.b)}}
  for(let i=0;i<NP;i++){const i2=(i+1)%NP;for(let j=0;j<ND-1;j++){const a=i*ND+j,b=i2*ND+j,c=a+1,d=b+1;idx.push(a,c,b,b,c,d)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);{const uv=[];for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*.35,pos[i+2]*.35);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))}g.computeVertexNormals();{const N=g.attributes.normal;let sy=0;for(let k=0;k<N.count;k++)sy+=N.getY(k);if(sy<0){const I=g.index.array;for(let k=0;k<I.length;k+=3){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t}g.index.needsUpdate=true;g.computeVertexNormals()}}/* 面の向きが下向きだと暗く見えるため、上向きにそろえる */return g};
 const mT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#c8c8c8';x.fillRect(0,0,128,128);let q=5;const r=()=>(q=(q*9301+49297)%233280)/233280;
  for(let i=0;i<2600;i++){const v=150+Math.floor(r()*105);x.fillStyle=`rgb(${v},${v},${v})`;const s=1+r()*2.2;x.beginPath();x.arc(r()*128,r()*128,s,0,6.283);x.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);return t})();
 const mM=new THREE.MeshLambertMaterial({vertexColors:true,map:mT});
 const flat=new THREE.Mesh(build(()=>0),mM),hill=new THREE.Mesh(build((x,z)=>s1H(x,z)),mM);[flat,hill].forEach(m=>{m.receiveShadow=true;S.add(m)});
 /* 大中小の苔のかたまり（共有の形1つ・インスタンス）。密度に差をつけ、塊になる所とまばらな所を作る */
 const cg=new THREE.SphereGeometry(1,10,5,0,6.2832,0,1.9);{const P=cg.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=1+.12*Math.sin(x*5+z*3)+.08*Math.sin(y*7+x*2);P.setXYZ(i,x*k,Math.max(-.2,y)*k,z*k)}cg.computeVertexNormals()}
 const cm=new THREE.MeshLambertMaterial({color:0xffffff,map:mT});const L=[];let sd=91;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
 for(let i=0;i<per.length;i+=1){const [px,pz,nx,nzv]=per[i];const dens=.5+.5*Math.sin(px*.21+pz*.17+1.1);if(rnd()>.25+dens*.55)continue;const n=1+Math.floor(rnd()*2.5*dens);
  for(let k=0;k<n;k++){const d=1.9+rnd()*2,s=(.22+rnd()*.5)*(rnd()<.15?1.8:1)*(d<.6?.7:1),tx=-nzv,tz=nx,o=(rnd()-.5)*.8;const x=px+nx*d+tx*o,z=pz+nzv*d+tz*o;L.push([x,z,s*.85,rnd(),d])}}
 if(0)for(const [x,z,s] of BU){/* 0.21.1 #15：場内の丸いかたまりの列（旧生け垣の位置）は出さない */L.push([x,z,s*.75,.5]);const n=2+Math.floor(rnd()*3);for(let k=0;k<n;k++){const an=rnd()*6.28,d=s*(.5+rnd()*.7);L.push([x+Math.cos(an)*d,z+Math.sin(an)*d,s*(.25+rnd()*.35),rnd()])}}
 const mkC=(base)=>{const im=new THREE.InstancedMesh(cg,cm,L.length),o=new THREE.Object3D(),c=new THREE.Color();L.forEach(([x,z,s,r,dd],i)=>{o.position.set(x,base(x,z)+(dd?bankH(dd,dd/3.8,.5)-.06:.05),z);o.scale.set(s*(1+r*.5),s*(.35+r*.25),s*(1+(1-r)*.4));o.rotation.set(0,r*6.28,0);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.copy(MC[Math.floor(r*4)%4]).multiplyScalar(.9+r*.2))});im.castShadow=false;im.receiveShadow=true;S.add(im);return im};
 const cF=mkC(()=>0),cH=mkC((x,z)=>s1H(x,z));
 /* 根：土手の上から内側の斜面を這い下りて、判定の線の手前で地面にもぐる。穴の近くには出さない。1つのメッシュにまとめる */
 const nearH=(x,z,r)=>typeof SP!=='undefined'&&SP.some(h=>Math.hypot(x-h[0],z-h[1])<r);
 const RT=[];if(0)for(let i=0;i<per.length;i+=3){/* 根は見た目が細い脚のようになったため出さない（ステージ1には元の太い根がある） */const [px,pz,nx,nzv]=per[i];if(rnd()>.4||nearH(px,pz,4))continue;const tx=-nzv,tz=nx,w=(rnd()-.5)*2.4,w2=(rnd()-.5)*1.6;RT.push({px,pz,nx,nzv,tx,tz,w,w2,r:.07+rnd()*.06})}
 const rootGeo=(base)=>{const gs=[];for(const q of RT){const pts=[];for(let k=0;k<=8;k++){const t=k/8,d=3.9-t*4.0,o=q.w*(1-t)+q.w2*Math.sin(t*3.1),x=q.px+q.nx*d+q.tx*o,z=q.pz+q.nzv*d+q.tz*o;const h=bankH(Math.max(0,d),Math.max(0,d)/3.8,.55)+(t<.9?.04:-.06);pts.push(new THREE.Vector3(x,base(x,z)+h,z))}
   const tg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),14,q.r,6,false);const R0=tg.attributes.position,cnt=R0.count;/* 先細り */const ring=7;for(let k=0;k<cnt;k++){const seg=Math.floor(k/ring)/14,c=pts[Math.min(8,Math.round(seg*8))];const f=1-.55*seg;R0.setXYZ(k,c.x+(R0.getX(k)-c.x)*f,c.y+(R0.getY(k)-c.y)*f,c.z+(R0.getZ(k)-c.z)*f)}gs.push(tg)}
  if(!gs.length)return null;let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),I=[];let o=0;for(const g of gs){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);for(const v of g.index.array)I.push(v+o);o+=g.attributes.position.count}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(I);g.computeVertexNormals();return g};
 const mR=new THREE.MeshLambertMaterial({color:0x5c3f27,map:mT});const rF=rootGeo(()=>0),rH=rootGeo((x,z)=>s1H(x,z));const rmF=rF&&new THREE.Mesh(rF,mR),rmH=rH&&new THREE.Mesh(rH,mR);[rmF,rmH].forEach(m=>{if(m){m.castShadow=true;m.receiveShadow=true;S.add(m)}});
 /* 石：丸い・角のある・平たい・欠けた石を土手に半分埋める（場内には置かない。根と重ならない） */
 const SG=typeof s1Peb==='function'?[s1Peb(2,31,{chip:true}),s1Peb(1,32,{ang:true,chip:true}),s1Peb(2,33,{flat:true,chip:true}),s1Peb(1,34,{ang:true,flat:true})]:[];
 const SL=SG.map(()=>[]);const roots2=RT.map(q=>[q.px+q.nx*1.2,q.pz+q.nzv*1.2]);
 for(let i=1;i<per.length;i+=2){const [px,pz,nx,nzv]=per[i];if(rnd()>.28||nearH(px,pz,3.5))continue;const d=.5+rnd()*2.8,o=(rnd()-.5)*.8,x=px+nx*d-nzv*o,z=pz+nzv*d+nx*o;if(roots2.some(r=>Math.hypot(r[0]-x,r[1]-z)<1))continue;const v=Math.floor(rnd()*SG.length),s=.25+rnd()*.45*(rnd()<.2?2:1);SL[v].push([x,z,s,rnd()*6.28,d])}
 const mS=new THREE.MeshLambertMaterial({vertexColors:true});const PCs=[0x8d877c,0x9a8f7a,0x7e8084,0x8f7868,0x86827a];
 const mkS=(base)=>SG.map((g,v)=>{const L2=SL[v];if(!L2.length)return null;const im=new THREE.InstancedMesh(g,mS,L2.length),o=new THREE.Object3D(),c=new THREE.Color();L2.forEach(([x,z,s,ry,d],i)=>{o.position.set(x,base(x,z)+bankH(d,d/3.8,.5)-s*.18,z);o.scale.set(s,s,s*.9);o.rotation.set((rnd()-.5)*.3,ry,(rnd()-.5)*.3);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHex(PCs[i%5]))});im.castShadow=true;im.receiveShadow=true;S.add(im);return im}).filter(Boolean);
 const sF=mkS(()=>0),sH=mkS((x,z)=>s1H(x,z));
 /* 0.21.3 #1：土手のふもと（場内側）に、こぼれた土・小石・落ち葉のかけらをまばらに置き、判定の線のまっすぐさを見せない（高さ0.1未満で当たり判定なし） */
 const spH=(()=>{let q=91;const r=()=>(q=(q*16807)%2147483647)/2147483647;const L=[];for(let i=0;i<per.length;i+=1){if(r()<.55)continue;const [px,pz,nx,nzv]=per[i];const n=2+Math.floor(r()*4);for(let k=0;k<n;k++){const d=-(.1+Math.pow(r(),1.6)*1.2),tx=-nzv,tz=nx,o=(r()-.5)*1.8,x=px+nx*d+tx*o,z=pz+nzv*d+tz*o;if(SP.some(h=>Math.hypot(h[0]-x,h[1]-z)<3))continue;L.push([x,z,(.1+r()*.28)*(1+d*.4),r()])}}
  const g=new THREE.SphereGeometry(1,8,4,0,6.2832,0,1.5708);const m=new THREE.MeshLambertMaterial({vertexColors:false});const im=new THREE.InstancedMesh(g,m,L.length),o=new THREE.Object3D(),c=new THREE.Color();
  L.forEach(([x,z,sc,rv],i)=>{o.position.set(x,s1H(x,z)-.02,z);o.scale.set(sc*(1+rv*.5),sc*(.35+.4*rv),sc*(.7+rv*.5));o.rotation.set(0,rv*6.28,0);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHex(0x7a5c40).lerp(SO,rv*.7).multiplyScalar(.95+rv*.25))});im.receiveShadow=true;S.add(im);return im})();
 const mossVis=()=>{const on=!!ST1.on;hill.visible=cH.visible=spH.visible=on;flat.visible=cF.visible=!on;if(rmH)rmH.visible=on;if(rmF)rmF.visible=!on;for(const m of sH)m.visible=on;for(const m of sF)m.visible=!on};V21F.push(mossVis);{const _t=st1Tick;st1Tick=function(dt){const r=_t(dt);mossVis();return r}}/* st1 の表示切り替えの後にも掛け直す */}
