/* =====================================================================
   0.20.0 ステージ1 再調整（ST1）
   方針：0.18.0のステージ1（キノコ・出現穴・明るさ・ライティング）を基準に戻し、次だけを足す。
   ・小さな生き物から見た森の床：主人公より大きな小石、砂利の群れ、巨大な落ち葉・小枝・種皮、水滴
   ・画面に収まらない巨大な幹、幹から伸びて分かれる根、太い落ち枝（境界・屋根）
   ・土が主役の地面（2つの大きさで模様を重ね、くり返しを目立たせない）と、動かない森の床の明暗
   ・戦場のふちのすぐ外に、越えられないと分かる盛り上がりと自然物（当たり判定の線＝見た目の線）
   消したもの：0.19.0の木漏れ日・微粒子・トーンマッピング、年輪の見える折れた木（切り株）、小さな木全体、
   戦場を横切る長い根。見た目だけで、当たり判定・敵・ゲームの中身は変えない。
   ===================================================================== */
var ST1={on:false,built:false,set:[],chunks:[],small:[],low:false,perf:false,want:true,pr:0,ready:false};
/* 描画の負荷を記録（計測表示用） */
const S1I={calls:0,tris:0};{const _r=R.render.bind(R);R.render=(sc,cam)=>{_r(sc,cam);if(sc===S){S1I.calls=R.info.render.calls;S1I.tris=R.info.render.triangles}}}
/* 画素比の上限：ステージ1の修正版では、端末の画素比が高いときに上限を下げられる（QAで変更可） */
function prMax(){const d=Math.min(devicePixelRatio||1,2);if(typeof ST1==='undefined'||!ST1||!ST1.on)return d;const c=ST1.low?1.25:ST1.pr||(d>=2?1.5:d);return Math.min(d,c)}

/* ---- 乱数（シード固定） ---- */
let s1s=20261212;const s1r=()=>(s1s=(s1s*16807)%2147483647)/2147483647,s1x=(a,b)=>a+s1r()*(b-a),s1p=a=>a[Math.floor(s1r()*a.length)];
const SV3=THREE.Vector3;
/* ---- 地面の模様：草の筆致と、土（粒・小石・細いひび）。灰色で描き、色は頂点色から ---- */
let S1T=null;function s1Tex(){if(S1T)return S1T;let q=91;const R5=()=>(q=(q*16807)%2147483647)/2147483647;
 const mk=(draw)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');draw(x,256);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const W9=(x,f)=>{for(const ox of[-256,0,256])for(const oy of[-256,0,256]){x.save();x.translate(ox,oy);f();x.restore()}};
 const GS=mk((x,N)=>{x.fillStyle='rgb(120,120,120)';x.fillRect(0,0,N,N);for(let i=0;i<40;i++){const cx=R5()*N,cy=R5()*N,r=10+R5()*30,v=R5()<.5?90:160;W9(x,()=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${v},${v},${v},.35)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)})}
  for(let i=0;i<3200;i++){const cx=R5()*N,cy=R5()*N,l=3+R5()*7,a=-Math.PI/2+(R5()-.5)*1.4,v=Math.floor(60+R5()*190),w=.8+R5()*1.3;W9(x,()=>{x.strokeStyle=`rgba(${v},${v},${v},.8)`;x.lineWidth=w;x.beginPath();x.moveTo(cx,cy);x.quadraticCurveTo(cx+Math.cos(a)*l*.5+(R5()-.5)*2,cy+Math.sin(a)*l*.5,cx+Math.cos(a)*l,cy+Math.sin(a)*l);x.stroke()})}});
 const SO=mk((x,N)=>{x.fillStyle='rgb(165,165,165)';x.fillRect(0,0,N,N);for(let i=0;i<60;i++){const cx=R5()*N,cy=R5()*N,r=8+R5()*26,v=R5()<.5?120:200;W9(x,()=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${v},${v},${v},.25)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)})}
  for(let i=0;i<2600;i++){const v=Math.floor(105+R5()*125);x.fillStyle=`rgba(${v},${v},${v},.6)`;x.fillRect(R5()*N,R5()*N,1+R5()*1.5,1+R5()*1.5)}
  for(let i=0;i<150;i++){const cx=R5()*N,cy=R5()*N,r=1.2+R5()*R5()*5,ro=R5()*3;W9(x,()=>{x.fillStyle='rgba(70,70,70,.5)';x.beginPath();x.ellipse(cx+.6,cy+r*.45,r*1.05,r*.75,ro,0,7);x.fill();const v=Math.floor(185+R5()*60);x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.ellipse(cx,cy,r,r*.7,ro,0,7);x.fill()})}
  for(let i=0;i<16;i++){let px=R5()*N,py=R5()*N,a=R5()*6.28;W9(x,()=>{x.strokeStyle='rgba(60,60,60,.4)';x.lineWidth=1;x.beginPath();x.moveTo(px,py);let qx=px,qy=py;for(let k=0;k<5;k++){a+=(R5()-.5)*1.2;qx+=Math.cos(a)*7;qy+=Math.sin(a)*7;x.lineTo(qx,qy)}x.stroke()})}});
 return S1T={GS,SO}}

/* ---- ジオメトリの道具 ---- */
function s1Merge(gs){let n=0;for(const g of gs)n+=(g.index?g.index.count:g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
 for(const g0 of gs){const g=g0.index?g0.toNonIndexed():g0;if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,nn=g.attributes.normal,c=g.attributes.color,u=g.attributes.uv;for(let i=0;i<p.count;i++,o++){P[o*3]=p.getX(i);P[o*3+1]=p.getY(i);P[o*3+2]=p.getZ(i);N[o*3]=nn.getX(i);N[o*3+1]=nn.getY(i);N[o*3+2]=nn.getZ(i);if(c){Cc[o*3]=c.getX(i);Cc[o*3+1]=c.getY(i);Cc[o*3+2]=c.getZ(i)}else{Cc[o*3]=Cc[o*3+1]=Cc[o*3+2]=1}if(u){U[o*2]=u.getX(i);U[o*2+1]=u.getY(i)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(Cc,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.computeBoundingSphere();return g}
const s1Col=(g,f)=>{const P=g.attributes.position,N=g.attributes.normal,cl=[],c=new THREE.Color();for(let i=0;i<P.count;i++){f(c,P.getX(i),P.getY(i),P.getZ(i),N?N.getY(i):0,i);cl.push(c.r,c.g,c.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));return g};
/* インスタンスを場所ごとのかたまりに分けて描く（画面外のかたまりは描かない） */
function s1Inst(geo,mat,list,o={}){const cs=o.cs||20,B={},out=[];for(const it of list){const k=Math.floor((it.p[0]+200)/cs)+'_'+Math.floor((it.p[2]+200)/cs);(B[k]||(B[k]=[])).push(it)}
 const ob=new THREE.Object3D(),col=new THREE.Color();if(!geo.boundingSphere)geo.computeBoundingSphere();for(const k in B){const L=B[k],g=new THREE.BufferGeometry();for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);if(geo.index)g.setIndex(geo.index);
  const im=new THREE.InstancedMesh(g,mat,L.length);let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],ms=0;
  L.forEach((it,i)=>{ob.position.set(it.p[0],it.p[1],it.p[2]);const s=it.s;typeof s==='number'?ob.scale.setScalar(s):ob.scale.set(s[0],s[1],s[2]);const r=it.r||[0,0,0];ob.rotation.set(r[0],r[1],r[2]);ob.updateMatrix();im.setMatrixAt(i,ob.matrix);im.setColorAt(i,col.setHex(it.c??0xffffff));ms=Math.max(ms,typeof s==='number'?s:Math.max(s[0],s[1],s[2]));for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],it.p[a]);mx[a]=Math.max(mx[a],it.p[a])}});
  const pad=geo.boundingSphere.radius*ms+.5;g.boundingSphere=new THREE.Sphere(new SV3((mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2),Math.hypot(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/2+pad);
  im.userData.bb=[mn[0]-pad,mn[2]-pad,mx[0]+pad,mx[2]+pad];ST1.chunks.push(im);if(o.small)ST1.small.push(im);
  im.castShadow=!!o.shadow;im.receiveShadow=o.recv!==false;im.visible=false;if(o.ro)im.renderOrder=o.ro;S.add(im);ST1.set.push(im);out.push(im)}return out}
function s1Mesh(geo,mat,o={}){const m=new THREE.Mesh(geo,mat);m.castShadow=!!o.shadow;m.receiveShadow=o.recv!==false;m.visible=false;S.add(m);ST1.set.push(m);if(!geo.boundingSphere)geo.computeBoundingSphere();const b=geo.boundingSphere,r=b.radius;m.userData.bb=[b.center.x-r,b.center.z-r,b.center.x+r,b.center.z+r];ST1.chunks.push(m);return m}

/* ---- 風：外周の草とシダだけ、ゆっくり非同期に揺れる。ときどき少し強い風が通る ---- */
const S1W={u:{x:0,y:0,z:0,w:0},d:{x:.83,y:.56,z:7,w:-999},t:0,next:5,on:0,amp:0};
function s1Wind(dt,cx,cz){const W=S1W;W.t+=dt;const c=cx*W.d.x+cz*W.d.y;if(!W.on){W.next-=dt;if(W.next<=0){W.on=1;W.d.w=c-26}}else{W.d.w+=8.5*dt;const k=(W.d.w-c+26)/52;W.amp=Math.sin(Math.PI*clamp(k,0,1));if(k>=1){W.on=0;W.amp=0;W.next=7+Math.random()*8}}W.u.x=ST1.low?0:W.t;W.u.y=ST1.low?0:W.amp}
function s1WindMat(k){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});const K=(k??1).toFixed(2);
 m.onBeforeCompile=sh=>{sh.uniforms.uW={value:S1W.u};sh.uniforms.uWd={value:S1W.d};sh.vertexShader='uniform vec4 uW,uWd;\n'+sh.vertexShader.replace('#include <project_vertex>',`
vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
vec3 ip=instanceMatrix[3].xyz;
#else
vec3 ip=vec3(0.);
#endif
{float hh=max(mvPosition.y-ip.y,0.);float r=fract(sin(dot(ip.xz,vec2(12.9898,78.233)))*43758.5453);float t=uW.x;float ph=r*6.2832;float amp=(.05+.07*r)*${K};
 float dd=(dot(ip.xz,uWd.xy)-uWd.w)/uWd.z;float g=uW.y*exp(-dd*dd);vec2 w=uWd.xy;float s=sin(t*(1.05+.7*r)+ph)*amp+sin(t*2.4+ph*2.3)*amp*.35;
 vec2 off=(w*(s+amp*.5+g*.3*${K})+vec2(-w.y,w.x)*sin(t*1.6+ph*1.7)*amp*.4)*hh*min(1.,hh*1.6+.25);mvPosition.xz+=off;mvPosition.y-=dot(off,off)*.35;}
mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);sh.fragmentShader=sh.fragmentShader.replace(/gl_FrontFacing/g,'true')};m.customProgramCacheKey=()=>'s1wind'+K;return m}

/* ---- 地面の高さ：0.18.0の地面（戦場内のわずかなくぼみ、外側のゆるい起伏）＋戦場のふちのすぐ外の盛り上がり＋巨大な幹の根元 ---- */
const S1TR=[/* 巨大な幹 x,z,半径 */[-31,-AZ-10.5,7],[4,-AZ-12.5,8.5],[AX*.62+4,-AZ-10.5,6.5],[-AX-10.5,AZ*.22,6.8],[AX+10.5,AZ*.3,7.2],[AX+9,-AZ*.62,5.5]];
const s1N2=(x,z)=>Math.sin(x*.09+1.3)*Math.cos(z*.11-.4)+Math.sin((x+z)*.05)*.6;
function s1OldH(x,z){const d=Math.max(Math.abs(x)-AX,Math.abs(z)-AZ);if(d<0){const n=LK.nz(x,z),n2=s1N2(x,z);return -.05*clamp(n2-.3,0,1)-.03*clamp(-n,0,1)}if(d>2.5)return (Math.sin(x*.5)*Math.cos(z*.6)*.5+.45+Math.sin(x*.21+z*.17)*.35)*clamp((d-2.5)/4,0,1);return 0}
function s1Extra(x,z){const d=Math.max(Math.abs(x)-AX,Math.abs(z)-AZ);let y=0;
 /* ふちの盛り上がり：戦場の線のすぐ外から立ち上がる。手前（カメラ側）は低く */const south=z>0&&Math.abs(z)-AZ>Math.abs(x)-AX;const amp=south?.32:.62;y+=amp*(1+.3*Math.sin(x*.7+z*.5)+.15*Math.sin(x*1.9-z*1.3))*clamp((d+.05)/1.35,0,1)**1.6*(d>3?clamp(1-(d-3)/4,.55,1):1);
 for(const [tx,tz,tr] of S1TR){const dd=Math.hypot(x-tx,z-tz)-tr;if(dd<7)y+=1.1*Math.exp(-Math.max(0,dd)/2.2)}
 for(const h of SP){const hd=Math.hypot(x-h[0],z-h[1]);if(hd<3.6)y*=clamp((hd-2.5)/1.1,0,1)}return y}
const s1H=(x,z)=>s1OldH(x,z)+s1Extra(x,z);
const s1Ed=(x,z)=>Math.max(Math.abs(x)-AX,Math.abs(z)-AZ);

/* ---- 小石：丸み、欠け、層、湿った下側、土への半埋まり（山の岩を縮めた形にしない） ---- */
function s1Peb(det,seed,o={}){let q=seed*7919+17;const R=()=>(q=(q*16807)%2147483647)/2147483647;const g=new THREE.IcosahedronGeometry(1,det),P=g.attributes.position,cache={};
 const sx=1,sy=o.flat?.24+R()*.1:.5+R()*.28,sz=o.flat?.75+R()*.2:.7+R()*.28,ph=[R()*9,R()*9,R()*9];const chip=o.chip??(R()<.6);const cn=new SV3(R()-.5,.2+R()*.5,R()-.5).normalize(),cd=.62+R()*.15;
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),key=x.toFixed(3)+','+y.toFixed(3)+','+z.toFixed(3);let p=cache[key];if(!p){let r=1+.055*Math.sin(x*1.7+ph[0])*Math.cos(z*1.9+ph[1])+.03*Math.sin(y*3.1+x*2.3+ph[2])+(o.ang?(R()-.5)*.26:0);/* 0.21.1：角のある石は頂点ごとに大きくずらし、面を平らに残す */let px=x*r,py=y*r,pz=z*r;
   /* 欠け：1か所だけ平らに割れて、角はすぐ丸まる */if(chip){const s=px*cn.x+py*cn.y+pz*cn.z;if(s>cd-.1){const e=s>cd?(s-cd)*.8+.05*(1-Math.exp(-(s-cd)*9)):.05*Math.pow((s-cd+.1)/.1,2)*.5;px-=cn.x*e;py-=cn.y*e;pz-=cn.z*e}}
   py*=sy;px*=sx;pz*=sz;if(py<-sy*.45)py=-sy*.45+(py+sy*.45)*.3;p=cache[key]=[px,py,pz]}P.setXYZ(i,p[0],p[1],p[2])}
 g.computeVertexNormals();if(!o.ang){const N=g.attributes.normal,acc={},kf=i=>P.getX(i).toFixed(3)+','+P.getY(i).toFixed(3)+','+P.getZ(i).toFixed(3);for(let i=0;i<P.count;i++){const k=kf(i),a=acc[k]||(acc[k]=[0,0,0]);a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i)}for(let i=0;i<P.count;i++){const a=acc[kf(i)],l=Math.hypot(...a)||1;N.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}}
 /* 色：層（ゆるく傾いた縞）、乾いた上側は明るく、土に近い下側は湿って暗い。ときどき苔 */const base=new THREE.Color(o.c??0xffffff),ax=new SV3(R()-.5,1.4,R()-.5).normalize(),band=8+R()*8,bp=R()*6,wet=new THREE.Color(0x5a4c3e),moss=new THREE.Color(0x667d40),mo=o.moss?.6:0;
 s1Col(g,(c,x,y,z,ny)=>{const t=(x*ax.x+y*ax.y+z*ax.z)*band+bp;const strata=.93+.07*Math.sin(t)+.05*Math.sin(t*2.7+1.3);c.copy(base).multiplyScalar(strata*(.82+.22*clamp((y+sy*.3)/(sy*.9),0,1)));const w=clamp((-y-sy*.05)/(sy*.3),0,1);if(w>0)c.lerp(wet,w*.5);if(mo&&ny>.55){const m=clamp((ny-.55)*2.4,0,1)*clamp(.4+Math.sin(x*3+ph[0])*Math.cos(z*2.6)*.8,0,1);c.lerp(moss,m*mo)}});
 g.computeBoundingSphere();return g}

/* ---- 先細りの管（根・枝）：中心線に沿って太さが変わる。下側は少し平ら。ねじれた樹皮の溝 ---- */
function s1Tube(pts,rf,o={}){const cv=new THREE.CatmullRomCurve3(pts),L=cv.getLength(),N=Math.max(8,Math.round(L*(o.dens||3))),RS=o.rs||9,P=[],U=[],idx=[],seed=o.seed||0;
 for(let i=0;i<=N;i++){const t=i/N,c=cv.getPointAt(t),tg=cv.getTangentAt(t);let sd=new SV3(-tg.z,0,tg.x);if(sd.lengthSq()<1e-6)sd.set(1,0,0);sd.normalize();const up=new SV3().crossVectors(sd,tg).normalize();const r=rf(t,c);
  for(let k=0;k<=RS;k++){const a=k/RS*6.2832,ca=Math.cos(a),sa=Math.sin(a);let rr=r*(1+.07*Math.sin(a*3+t*9+seed)+.04*Math.sin(a*7+seed*2));if(o.knot)rr*=1+o.knot(t,a);let ox=ca*rr*1.08,oy=sa*rr*.9;if(oy<-rr*.35)oy=-rr*.35+(oy+rr*.35)*.4;
   let px=c.x+sd.x*ox+up.x*oy,py=c.y+sd.y*ox+up.y*oy,pz=c.z+sd.z*ox+up.z*oy;if(o.cap1&&i===N){const j=o.cap1(a);px+=tg.x*j;py+=tg.y*j;pz+=tg.z*j}P.push(px,py,pz);U.push(k/RS+t*L*.12,t*L/1.5)}}
 for(let i=0;i<N;i++)for(let k=0;k<RS;k++){const a=i*(RS+1)+k,b=a+RS+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(idx);g.computeVertexNormals();g.userData.cv=cv;return g}

/* ---- 草・葉（外周の植物用）：細い葉、弓なりの長い葉、ロゼット、シダ ---- */
function s1Blade(pos,col,o){const {x,z,h,lean,ang,seg=4,bend=0,c0=.42,leaf=0,cup=.3}=o;const w=o.w*(leaf?1.1:1.7);const cs=Math.cos(ang),sn=Math.sin(ang),sx=-sn,sz=cs;const L=[];for(let i=0;i<=seg;i++){const t=i/seg;const ww=leaf?w*Math.pow(Math.sin(Math.PI*Math.min(1,t*.95+.05)),.75):w*Math.pow(1-t,.9);const ll=lean*t*t+bend*t*t*t;const cx=x+cs*ll,cz=z+sn*ll,y=h*t*(1-.35*(lean>h*.6?t:0))-(leaf?ll*ll*.18:0);const f=ww*cup;L.push([[cx+sx*ww,y-f*.3,cz+sz*ww],[cx,y+f*.2,cz],[cx-sx*ww,y-f*.3,cz-sz*ww],t])}
 const V=(p,t,k)=>{pos.push(...p);const b=(.18+c0*.82)+(1-(.18+c0*.82))*Math.pow(t,.8);col.push(b*k,b*k,b*k*(.9+.1*t))};
 for(let i=0;i<seg;i++){const a=L[i],b=L[i+1];V(a[0],a[3],.88);V(a[1],a[3],1);V(b[0],b[3],.88);V(a[1],a[3],1);V(b[1],b[3],1);V(b[0],b[3],.88);V(a[1],a[3],1);V(a[2],a[3],.96);V(b[1],b[3],1);V(a[2],a[3],.96);V(b[2],b[3],.96);V(b[1],b[3],1)}}
function s1MkG(f){const pos=[],col=[];f(pos,col);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<N.count;i++){const nx=N.getX(i)*.45,ny=Math.abs(N.getY(i))*.5+.6,nz=N.getZ(i)*.45,l=Math.hypot(nx,ny,nz);N.setXYZ(i,nx/l,ny/l,nz/l)}g.computeBoundingSphere();return g}

/* =================== 組み立て（タイトル画面の間に1回だけ。ゲーム開始時に重い処理をしない） =================== */
function st1Build(){if(ST1.built)return;ST1.built=true;const t0=performance.now();s1s=20261212;
 const HS=SP,nearHole=(x,z,r)=>HS.some(h=>Math.hypot(x-h[0],z-h[1])<r),st=STAGES[0].start;
 const inField=(x,z,m=0)=>Math.abs(x)<AX-m&&Math.abs(z)<AZ-m;
 const OCC=[];const free=(x,z,r)=>!OCC.some(q=>Math.hypot(x-q[0],z-q[1])<r+q[2]),occ=(x,z,r)=>OCC.push([x,z,r]);
 const texB=texBark;
 /* 材質：小石は少しつやのあるPhong（環境反射なし）、樹皮はLambert＋樹皮の模様、葉・小枝・種皮はLambert */
 const mPeb=seeThru(new THREE.MeshPhongMaterial({vertexColors:true,shininess:22,specular:0x1c1c1c}));
 const mPebS=new THREE.MeshLambertMaterial({vertexColors:true});
 const mBarkT=new THREE.MeshLambertMaterial({vertexColors:true,map:texB});
 const mBarkS=seeThru(new THREE.MeshLambertMaterial({vertexColors:true,map:texB}));
 const mLeaf=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 const mDrop=new THREE.MeshPhongMaterial({color:0xdff4ff,shininess:120,specular:0xffffff,transparent:true,opacity:.62,depthWrite:false});
 const BL=[];/* 接地の影（ぼかした丸） */
 const blob=(x,z,sx,sz,ry,y)=>BL.push({p:[x,(y??s1H(x,z))+.03,z],s:[sx,sz,1],r:[-Math.PI/2,0,ry||0]});

 /* ---------- 小石：主人公（直径約1）より大きい石を、今の当たり判定の位置に。まわりに砂利を寄せる ---------- */
 const PC=[0x8d877c,0x9a8f7a,0x7e8084,0x8f7868,0x86827a,0x9c9484];
 const gBig=[s1Peb(3,1,{chip:true}),s1Peb(1,2,{ang:true,chip:true}),s1Peb(3,3,{chip:true,moss:1,flat:true})],gMid=[s1Peb(2,4),s1Peb(1,5,{ang:true,chip:true}),s1Peb(2,6,{flat:true,chip:true})]/* 0.21.1 #15：丸い石・角のある石・平たい石・欠けた石を混ぜる */,gGrv=[s1Peb(1,7),s1Peb(1,8,{chip:true})];
 const LB=[[],[],[]],LM=[[],[],[]],LG=[[],[]];
 const bigPeb=(x,z,sx,sy,sz,ry,sink)=>{const v=Math.floor(s1r()*3),y=s1H(x,z);LB[v].push({p:[x,y-sy*(sink??.18),z],s:[sx,sy,sz],r:[s1x(-.05,.05),ry,s1x(-.05,.05)],c:s1p(PC)});occ(x,z,Math.max(sx,sz)*.85);blob(x+.15,z+.2,sx*2.5,sz*2.5,ry)};
 const midPeb=(x,z,s,ry)=>{if(nearHole(x,z,3.2))return;const v=Math.floor(s1r()*3),y=s1H(x,z),sy=s*s1x(.8,1.1);LM[v].push({p:[x,y-sy*.12,z],s:[s,sy,s*s1x(.85,1.1)],r:[s1x(-.1,.1),ry??s1r()*6.28,s1x(-.1,.1)],c:s1p(PC)});occ(x,z,s*.8);if(s>.35)blob(x+.08,z+.1,s*2.4,s*2.4,0)};
 const GC=[0x8a8478,0x7e7466,0x96897a,0x857a6c,0x6f685e];const gravel=(x,z,s)=>{if(nearHole(x,z,3))return;s=Math.max(s,.1);const v=Math.floor(s1r()*2);LG[v].push({p:[x,s1H(x,z)-s*.2,z],s:[s,s*s1x(.55,.85),s*s1x(.75,1.15)],r:[0,s1r()*6.28,0],c:s1p(GC)})};
 /* 砂利の群れ：大きな石の下手（片側）に寄り、離れるほどまばら */
 const gravelAround=(x,z,R0,n)=>{const side=s1r()*6.28;for(let k=0;k<n;k++){const a=side+s1x(-1.6,1.6)*(s1r()<.7?.6:1.6),d=R0*(1+Math.pow(s1r(),1.6)*1.4);gravel(x+Math.cos(a)*d,z+Math.sin(a)*d,s1x(.07,.24)*(1-.4*(d/R0-1)/1.4))}};
 /* 既存の大きな石（当たり判定 r=1.05）の位置と大きさに合わせる */
 for(const q of LK.stumps){if(q.moss)continue;const [x,,z]=q.p;bigPeb(x,z,1.32,s1x(.95,1.1),1.18,q.r[1],.2);for(let k=0;k<2;k++){const a=q.r[1]+s1x(-1,1)+(k?3:0),d=s1x(1.45,1.8);midPeb(x+Math.cos(a)*d,z+Math.sin(a)*d,s1x(.22,.4))}gravelAround(x,z,1.3,16)}
 /* 既存の小さな石：戦場の中は同じ大きさ（当たり判定がないので大きくしない）、外は大きくして外周の石群に */
 for(const q of LK.rock){const [x,,z]=q.p,s=Math.max(q.s[0],q.s[2]);if(nearHole(x,z,3.2))continue;const d=s1Ed(x,z);if(d<-.6){midPeb(x,z,s*.9,q.r[1]);gravelAround(x,z,s*1.1,6)}else if(d>.3){bigPeb(x,z,s*2.2,s*1.6,s*2,q.r[1],.25);gravelAround(x,z,s*2.2,8)}}
 /* 砂利だまり：戦場の中にいくつか（中央は少なめ。踏める大きさだけ） */
 for(let b=0;b<14;b++){let x,z,tries=0;do{x=s1x(-AX+3,AX-3);z=s1x(-AZ+3,AZ-3);tries++}while(tries<20&&(Math.hypot(x-st[0],z-st[1])<9||nearHole(x,z,4.2)));const n=12+Math.floor(s1r()*14),rx=s1x(1.2,2.4),rz=s1x(.8,1.6),ra=s1r()*3;for(let k=0;k<n;k++){const u=s1r()*2-1,v=s1r()*2-1;if(u*u+v*v>1)continue;const px=x+(u*rx*Math.cos(ra)-v*rz*Math.sin(ra)),pz=z+(u*rx*Math.sin(ra)+v*rz*Math.cos(ra));gravel(px,pz,s1x(.05,.17)*(1.1-Math.hypot(u,v)*.5))}if(s1r()<.6)midPeb(x+s1x(-.5,.5),z+s1x(-.5,.5),s1x(.3,.45))}

 /* ---------- 外周：戦場の線のすぐ外に、大きな小石の群れ（越えられない境界）。同じ間隔で並べない ---------- */
 const per=2*(2*AX+2*AZ);let tt=s1x(0,3);const edgeAt=(e)=>{const W2=2*AX,H2=2*AZ;if(e<W2)return[-AX+e,-AZ,0,-1];if((e-=W2)<H2)return[AX,-AZ+e,1,0];if((e-=H2)<W2)return[AX-e,AZ,0,1];e-=W2;return[-AX,AZ-e,-1,0]};
 const EPT=[];while(tt<per){const step=s1x(3.5,9);tt+=step;const [ex,ez,nx,nz]=edgeAt(tt%per);EPT.push([ex,ez,nx,nz,s1r()])}
 for(const [ex,ez,nx,nz,r] of EPT){const south=nz>0;if(r<.55){const s=south?s1x(.6,.95):s1x(.9,1.7),sx=s*s1x(1.1,1.4),sz=s*s1x(.9,1.15),out=Math.max(sx,sz)*.92+s1x(.05,.5);const x=ex+nx*out+(nz?s1x(-1.5,1.5):0),z=ez+nz*out+(nx?s1x(-1.5,1.5):0);if(nearHole(x,z,3.6)||!free(x,z,Math.max(sx,sz)*.7))continue;bigPeb(x,z,sx,s*s1x(.75,.95),sz,s1r()*6.28,.22);
   for(let k=0;k<2+Math.floor(s1r()*3);k++){const a=s1r()*6.28,d=Math.max(sx,sz)*s1x(1.05,1.5);const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(s1Ed(px,pz)>-.15)midPeb(px,pz,s1x(.3,.6))}gravelAround(x,z,Math.max(sx,sz),12)}}

 /* ---------- 巨大な幹：画面に全体が入らない太さと高さ。根元は板のように張り出す ---------- */
 const trunkGeo=(R0,H,seed)=>{let q=seed;const RN=()=>(q=(q*16807)%2147483647)/2147483647;const AS=56,YS=26,P=[],U=[],idx=[];const lobes=5+Math.floor(RN()*2),lph=RN()*6.28,lw=[];for(let k=0;k<lobes;k++)lw.push(.7+RN()*.6);
  for(let j=0;j<=YS;j++){const v=j/YS,y=-1.2+Math.pow(v,1.7)*(H+1.2);for(let i=0;i<=AS;i++){const a=i/AS*6.2832;let fl=0;for(let k=0;k<lobes;k++){const c=Math.cos(a-lph-k/lobes*6.2832);fl+=lw[k]*Math.pow(Math.max(0,c),8)}const ex=Math.exp(-Math.max(0,y)/(R0*.42));
    let r=R0*(1+.5*ex+fl*.75*ex)*(1+.035*Math.sin(a*19+y*.35+seed)+.02*Math.sin(a*41+y*.9))*(1-.12*Math.min(1,y/H));P.push(Math.cos(a)*r,y,Math.sin(a)*r);U.push(i/AS*R0*1.4,y/2.2)}}
  for(let j=0;j<YS;j++)for(let i=0;i<AS;i++){const a=j*(AS+1)+i,b=a+AS+1;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(idx);g.computeVertexNormals();
  const bk=new THREE.Color(0x6e5236),dk=new THREE.Color(0x3e2e20),moss=new THREE.Color(0x587a3a);s1Col(g,(c,x,y,z,ny)=>{c.copy(bk).multiplyScalar(.62+.38*clamp(y/6,0,1));if(y<1.4)c.lerp(dk,clamp((1.4-y)/1.6,0,1)*.6);const a=Math.atan2(z,x),m=clamp(Math.sin(a*2.3+seed)*.8+Math.sin(y*.4+a)*.4-.2,0,1)*clamp(1-y/9,0,1);if(m>0)c.lerp(moss,m*.55)});return g};
 const TRK=[];S1TR.forEach(([x,z,r],i)=>{const g=trunkGeo(r,34,i*37+11);g.translate(x,0,z);const m=s1Mesh(g,mBarkT,{shadow:false});m.userData.bb=[x-r*2.2,z-r*2.2,x+r*2.2,z+r*2.2];TRK.push([x,z,r]);occ(x,z,r*1.6)});

 /* ---------- 根：幹の根元から戦場へ。太い根から細い根へ分かれ、先は細く、土に潜る（同じ根を並べない） ---------- */
 const RG=[],RPTS=[];
 const rootFrom=(x0,z0,ang,len,r0,depth,seed)=>{const pts=[];let x=x0,z=z0,a=ang;const n=6;for(let k=0;k<=n;k++){const t=k/n;const yy=r0*(.15-.55*t)-(k===n?r0*.9:0);if(k>0&&nearHole(x,z,3.6)){/* 0.21.1 #12：根は敵の穴の手前で土に潜る（穴の上を通らない） */if(pts.length)pts[pts.length-1].y-=r0*.9;break}pts.push(new SV3(x,s1H(x,z)+yy,z));a+=s1x(-.32,.32);x+=Math.cos(a)*len/n;z+=Math.sin(a)*len/n}if(pts.length<3)return;
  const rf=(t,c)=>{let r=(r0*.12+(r0-r0*.12)*Math.pow(1-t,1.5))*(1+.06*Math.sin(t*23+seed));const d=s1Ed(c.x,c.z);if(d<-.4)r=Math.min(r,.3);return r};
  const g=s1Tube(pts,rf,{rs:9,dens:2.2,seed});RG.push(g);const cv=g.userData.cv;for(let t=0;t<=1;t+=.04){const c=cv.getPointAt(t);RPTS.push([c.x,c.z,rf(t,c)])}
  /* 根に沿った接地の影 */for(let t=.05;t<.9;t+=.08){const c=cv.getPointAt(t),tg=cv.getTangentAt(t),r=rf(t,c);blob(c.x+.1,c.z+.12,r*3.2,len/7+r,Math.atan2(tg.x,tg.z))}
  if(depth<2){const nb=depth?1:2+Math.floor(s1r()*2);for(let b=0;b<nb;b++){const t=s1x(.25,.7),c=cv.getPointAt(t),tg=cv.getTangentAt(t),sg=s1r()<.5?1:-1,ba=Math.atan2(tg.z,tg.x)+sg*s1x(.5,1.1);rootFrom(c.x,c.z,ba,len*s1x(.3,.5),rf(t,c)*.55,depth+1,seed+b*3+1)}}};
 for(const [x,z,r] of TRK){const ac=Math.atan2(-z*.7,-x*.55);const nr=3+Math.floor(s1r()*2);for(let k=0;k<nr;k++){const a=ac+(k-(nr-1)/2)*s1x(.42,.62)+s1x(-.15,.15),sx=x+Math.cos(a)*r*1.05,sz=z+Math.sin(a)*r*1.05;rootFrom(sx,sz,a,s1x(9,15),s1x(.85,1.25),0,k*7+x)}}
 const mRootG=s1Merge(RG.map(g=>{s1Col(g,(c,x,y,z)=>{const gy=s1H(x,z);c.setHex(0x6e5034).multiplyScalar(.5+.55*clamp((y-gy+.05)/.5,0,1));if(y-gy<.08)c.lerp(new THREE.Color(0x5a4630),.5)});return g}));
 s1Mesh(mRootG,mBarkT,{shadow:true});

 /* ---------- 太い落ち枝（2本）：西の境界の壁と、北東の角にかかる屋根。先細り・節・分かれ・折れ口・樹皮のはがれ・土への沈み ---------- */
 const BR=[];
 const branch=(pts,r0,r1,seed,mat,shadow)=>{const knots=[];for(let k=0;k<5;k++)knots.push([s1x(.08,.9),s1r()*6.28,s1x(.12,.28)]);
  const rf=t=>r1+(r0-r1)*Math.pow(1-t,1.1);
  const knot=(t,a)=>{let v=0;for(const [kt,ka,ks] of knots){const dt=(t-kt)*14,da=Math.atan2(Math.sin(a-ka),Math.cos(a-ka));v+=ks*Math.exp(-dt*dt-da*da*2.2)}return v};
  const g=s1Tube(pts,rf,{rs:16,dens:4,seed,knot,cap1:a=>.35*r1*(.4+.6*Math.abs(Math.sin(a*3.5+seed)))+.2*r1*Math.max(0,Math.sin(a*7+seed))});const cv=g.userData.cv;
  /* 折れ口：ぎざぎざの面（年輪の円盤にしない）。明るい木の色 */const L1=cv.getPointAt(1),T1=cv.getTangentAt(1);const capP=[],capC=[];{const RS=16;let sd=new SV3(-T1.z,0,T1.x).normalize(),up=new SV3().crossVectors(sd,T1).normalize();for(let k=0;k<RS;k++){const a0=k/RS*6.2832,a1=(k+1)/RS*6.2832;const ring=(a,f)=>{const j=(.35*r1*(.4+.6*Math.abs(Math.sin(a*3.5+seed)))+.2*r1*Math.max(0,Math.sin(a*7+seed)))*f;return new SV3().copy(L1).addScaledVector(sd,Math.cos(a)*r1*1.08*f).addScaledVector(up,Math.sin(a)*r1*.9*f).addScaledVector(T1,j+(1-f)*.12*r1)};const A=ring(a0,1),B=ring(a1,1),Cc=ring((a0+a1)/2,.45),D=new SV3().copy(L1).addScaledVector(T1,.18*r1);capP.push(A.x,A.y,A.z,B.x,B.y,B.z,Cc.x,Cc.y,Cc.z,Cc.x,Cc.y,Cc.z,B.x,B.y,B.z,D.x,D.y,D.z)}}
  const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(capP,3));cg.computeVertexNormals();s1Col(cg,(c,x,y,z)=>{c.setHex(0xc79a66).multiplyScalar(.82+.18*Math.sin(x*9+z*7))});
  s1Col(g,(c,x,y,z,ny,i)=>{const gy=s1H(x,z);c.setHex(0x705238).multiplyScalar(.6+.42*clamp((y-gy)/(r0*1.4),0,1));const peel=Math.sin(x*1.3+z*.9+seed)*Math.sin(y*2.1+x*.7);if(peel>.72&&ny>-.2)c.setHex(0xb28a5e).multiplyScalar(.9);if(y-gy<.1)c.lerp(new THREE.Color(0x4e3c2a),.55);const m=clamp((ny-.6)*2,0,1)*clamp(Math.sin(x*.8+seed)*.7+.2,0,1);if(m>0)c.lerp(new THREE.Color(0x5e7e3c),m*.6)});
  const parts=[g,cg];
  /* 小枝：親より細く、側面から。先に葉の切れはし */const tw=[];for(let k=0;k<4;k++){const t=s1x(.2,.85),c=cv.getPointAt(t),tg=cv.getTangentAt(t),sg=k%2?1:-1,ba=Math.atan2(tg.z,tg.x)+sg*s1x(.6,1.2),bl=s1x(1.6,3.2),rr=rf(t)*s1x(.18,.3),rise=s1x(.2,.9);const e=new SV3(c.x+Math.cos(ba)*bl,c.y+rise,c.z+Math.sin(ba)*bl);const m=new SV3().lerpVectors(c,e,.5);m.y+=.15;const g2=s1Tube([c.clone(),m,e],t2=>rr*(1-.75*t2),{rs:6,dens:4,seed:k});s1Col(g2,(cc)=>cc.setHex(0x6a4e34));parts.push(g2);tw.push(e)}
  const mm=s1Mesh(s1Merge(parts),mat,{shadow});BR.push(cv);return [cv,tw]};
 /* 西：境界の線にそって横たわる太い枝（内側の面が戦場の線） */
 const b1z0=-AZ+3,b1z1=AZ*.45,b1r=1.15;const [cvW,twW]=branch([new SV3(-AX-b1r+.05,b1r*.5,b1z0),new SV3(-AX-b1r-.1,b1r*.45,(b1z0*2+b1z1)/3),new SV3(-AX-b1r*.9,b1r*.32,(b1z0+b1z1*2)/3),new SV3(-AX-b1r*.62,.2,b1z1)],b1r,b1r*.45,3,mBarkT,true);
 for(let t=0;t<=1;t+=.05){const c=cvW.getPointAt(t);occ(c.x,c.z,1.3);blob(c.x+.2,c.z+.25,3.4,2.6,0,0)}
 /* 北東：東の外の地面から北の幹へ斜めにかかる屋根（下を通れる。近づくと透ける） */
 const T3=TRK[2];const b2a=new SV3(AX+3.2,.75,-AZ*.45),b2b=new SV3(AX-2.2,2.7,-AZ-.8),b2c=new SV3(T3[0]+T3[2]*.62,5,T3[1]+T3[2]*.72);
 const [cvNE,twNE]=branch([b2a,new SV3().lerpVectors(b2a,b2b,.5).add(new SV3(.6,.3,0)),b2b,b2c],.62,.42,7,mBarkS,true);
 for(let t=0;t<=1;t+=.06){const c=cvNE.getPointAt(t);blob(c.x+c.y*.5,c.z+c.y*.6,2.6,2,0)}

 /* 古い生け垣・茂みの玉が、新しい幹・枝・石に食いこまないようにする */
 ST1.hzKill=(x,z)=>OCC.some(q=>q[2]>1.2&&Math.hypot(x-q[0],z-q[1])<q[2]*1.05);

 /* ---------- 巨大な落ち葉・小枝・種皮・水滴：日常の物を主人公の尺度で ---------- */
 const leafGeo=(kind)=>{const NL=10,NW=6,P=[],idx=[],C=[];const L=1,W=kind===1?.26:kind===2?.4:.34;for(let i=0;i<=NL;i++){const t=i/NL;const wf=kind===2?Math.sin(Math.PI*Math.pow(t,.8))*(1+.18*Math.sin(t*Math.PI*5)):Math.pow(Math.sin(Math.PI*t),.85);for(let j=0;j<=NW;j++){const u=j/NW*2-1,x=(t-.5)*L,z=u*W*wf;const curl=Math.abs(u)*Math.abs(u)*.09+(t>.82?(t-.82)*.25:0)-(t<.1?(.1-t)*.3:0),y=curl+.012*Math.sin(t*20)+(1-Math.abs(u))*.012;P.push(x,y,z);const vein=Math.abs(u)<.08?.72:(Math.abs(Math.sin((t*7-Math.abs(u)*2.2)*Math.PI))<.12?.84:1);const edge=1-Math.max(0,Math.abs(u)-.8)*1.2;C.push(vein*edge,vein*edge,vein*edge)}}
  for(let i=0;i<NL;i++)for(let j=0;j<NW;j++){const a=i*(NW+1)+j,b=a+NW+1;idx.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(idx);g.computeVertexNormals();
  /* 葉柄 */const st=new THREE.CylinderGeometry(.008,.014,.16,4);st.rotateZ(Math.PI/2);st.translate(-.56,.02,0);s1Col(st,c=>c.setRGB(.7,.7,.7));return s1Merge([g,st])};
 const gLeaf=[leafGeo(0),leafGeo(1),leafGeo(2)],LL=[[],[],[]];const LCOL=[0x9a6a3a,0xae8442,0x8a4c30,0xa48e6a,0x93975a,0x7e5a34,0xb8963e];
 const leaf=(x,z,s)=>{if(nearHole(x,z,3.2))return;for(const L of [LB,LM])for(const V of L)for(const q of V){if(Math.hypot(x-q.p[0],z-q.p[2])<s*.55+Math.max(q.s[0],q.s[2])*.8)return}/* 0.21.1 #15：石が落ち葉を突き抜けないよう、石の近くには葉を置かない */const k=Math.floor(s1r()*3),y=s1H(x,z)+.02;LL[k].push({p:[x,y,z],s:[s,s*s1x(.8,1.3),s],r:[s1x(-.06,.06),s1r()*6.28,s1x(-.06,.06)],c:s1p(LCOL)});return 1};
 for(const [x,z,r] of TRK)for(let k=0;k<22;k++){const a=s1r()*6.28,d=r*s1x(1.1,2.3);leaf(x+Math.cos(a)*d,z+Math.sin(a)*d,s1x(2,3.6))}
 for(const [ex,ez,nx,nz] of EPT){const n=1+Math.floor(s1r()*3);for(let k=0;k<n;k++){const out=s1x(2.8,5)/* 0.21.1 #1：外周の大きな葉は境界の外側へ（境界の土手・苔・石が見えるように） */,x=ex+nx*out+(nz?s1x(-3,3):0),z=ez+nz*out+(nx?s1x(-3,3):0);if(free(x,z,.6))leaf(x,z,s1x(1.8,3.2))}}
 for(let i=0;i<22;i++){let x,z,tr=0;do{x=s1x(-AX+2,AX-2);z=s1x(-AZ+2,AZ-2);tr++}while(tr<20&&(Math.hypot(x-st[0],z-st[1])<7||!free(x,z,1.2)));leaf(x,z,s1x(1.7,2.8))}
 /* 小枝：細い先細りの棒に、小さな分かれ */const twigGeo=(seed)=>{const g1=s1Tube([new SV3(-1,0,0),new SV3(-.2,.03,.05*seed),new SV3(1,0,-.04)],t=>.07*(1-.6*t),{rs:6,dens:5,seed});const g2=s1Tube([new SV3(.1,.02,0),new SV3(.45,.04,.18*(seed?1:-1)),new SV3(.75,.03,.32*(seed?1:-1))],t=>.035*(1-.7*t),{rs:5,dens:6,seed:seed+1});const g=s1Merge([g1,g2]);s1Col(g,c=>c.setHex(0x7a5a3c));return g};
 const gTwig=[twigGeo(0),twigGeo(1)],TW=[[],[]];const twig=(x,z,s)=>{if(nearHole(x,z,3.2))return;TW[Math.floor(s1r()*2)].push({p:[x,s1H(x,z)+.04*s,z],s:[s,s,s],r:[0,s1r()*6.28,s1x(-.04,.04)],c:s1p([0xffffff,0xe6d8c8,0xcfc0ae])})};
 for(let i=0;i<26;i++){const [ex,ez,nx,nz]=s1p(EPT);const out=s1x(-1.5,4),x=ex+nx*out+(nz?s1x(-4,4):0),z=ez+nz*out+(nx?s1x(-4,4):0);twig(x,z,s1x(1,1.8))}
 for(let i=0;i<12;i++){let x,z,tr=0;do{x=s1x(-AX+3,AX-3);z=s1x(-AZ+3,AZ-3);tr++}while(tr<20&&(Math.hypot(x-st[0],z-st[1])<7||!free(x,z,1)));twig(x,z,s1x(.8,1.4))}
 /* 種皮：割れた種の殻（細長い舟形、縞） */const huskGeo=()=>{const g=new THREE.SphereGeometry(1,14,8,0,Math.PI*2,Math.PI*.5,Math.PI*.5),P=g.attributes.position;for(let i=0;i<P.count;i++){P.setXYZ(i,P.getX(i)*.42,-P.getY(i)*.3,P.getZ(i)*.2)}g.translate(0,.28,0);g.computeVertexNormals();s1Col(g,(c,x,y,z)=>{const s=Math.sin(z*60)>0?1:.62;c.setRGB(s,s,s*.95);if(Math.abs(z)>.18)c.multiplyScalar(.8)});g.rotateY(Math.PI/2);return g};
 const gHusk=huskGeo(),HU=[];for(let i=0;i<34;i++){const [ex,ez,nx,nz]=s1p(EPT);const out=s1x(-.5,3.5),x=ex+nx*out+(nz?s1x(-4,4):0),z=ez+nz*out+(nx?s1x(-4,4):0);if(nearHole(x,z,3.2))continue;HU.push({p:[x,s1H(x,z)-.02,z],s:s1x(.9,1.5),r:[s1x(-.3,.3),s1r()*6.28,s1x(-.3,.3)],c:s1p([0x4a3c30,0x5a4a3a,0x8a7a62])})}
 for(let i=0;i<8;i++){let x,z,tr=0;do{x=s1x(-AX+3,AX-3);z=s1x(-AZ+3,AZ-3);tr++}while(tr<20&&(Math.hypot(x-st[0],z-st[1])<7||!free(x,z,.8)));if(!nearHole(x,z,3.2))HU.push({p:[x,s1H(x,z)-.02,z],s:s1x(.9,1.3),r:[s1x(-.2,.2),s1r()*6.28,0],c:s1p([0x4a3c30,0x5a4a3a])})}
 /* 水滴：外周の大きな葉の上に、少しだけ */const DR=[];{const big=LL.flat().filter(q=>q.s[0]>2.4&&s1Ed(q.p[0],q.p[2])>-.5);for(let i=0;i<Math.min(16,big.length);i++){const q=big[Math.floor(s1r()*big.length)],a=s1r()*6.28,d=q.s[0]*s1x(.05,.25),s=s1x(.12,.24);DR.push({p:[q.p[0]+Math.cos(a)*d,q.p[1]+.06+s*.35,q.p[2]+Math.sin(a)*d],s:[s,s*.62,s],c:0xffffff})}}

 /* ---------- 外周の植物：シダと長い葉の群れ（盛り上がりの上と、石・根のきわ） ---------- */
 const pFine=(p,c,n,ox=0,oz=0)=>{for(let i=0;i<n;i++){const a=s1r()*6.28,r=s1r()*.22;s1Blade(p,c,{x:ox+Math.cos(a)*r,z:oz+Math.sin(a)*r,h:s1x(.22,.48),w:s1x(.025,.045),lean:s1x(.04,.2),ang:a+s1x(-.6,.6),seg:3})}};
 const pLong=(p,c,n,ox=0,oz=0)=>{for(let i=0;i<n;i++){const a=i/n*6.28+s1r()*.8;s1Blade(p,c,{x:ox+Math.cos(a)*.06,z:oz+Math.sin(a)*.06,h:s1x(.45,.75),w:s1x(.04,.06),lean:s1x(.3,.55),bend:s1x(.05,.2),ang:a,seg:4})}};
 const pFern=(p,c,nf,np,ox=0,oz=0)=>{for(let f=0;f<nf;f++){const a=f/nf*6.28+s1r()*.6,L=s1x(.55,.85),cs=Math.cos(a),sn=Math.sin(a);s1Blade(p,c,{x:ox,z:oz,h:L*.55,w:.012,lean:L*.7,ang:a,seg:3});for(let k=1;k<=np;k++){const t=k/(np+1),ll=L*.7*t*t,x=ox+cs*ll,z=oz+sn*ll,y=L*.55*t*(1-.35*t);for(const sg of[-1,1]){const tp=[],tc=[];s1Blade(tp,tc,{x,z,h:.02*(1-t),w:.03*(1.1-t),lean:.15*(1.1-t),ang:a+sg*1.25,seg:2,leaf:1,c0:.6});for(let qq=1;qq<tp.length;qq+=3)tp[qq]+=y;p.push(...tp);c.push(...tc)}}}};
 const GGs=[s1MkG((p,c)=>{pFern(p,c,4,4);pLong(p,c,2,.22,.1)}),s1MkG((p,c)=>{pLong(p,c,4);pFine(p,c,5,.16,-.1)})];const GV=[[],[]];
 const inPeb=(x,z,m)=>{for(const L of [LB,LM])for(const V of L)for(const q of V){if(Math.hypot(x-q.p[0],z-q.p[2])<Math.max(q.s[0],q.s[2])*(m||.95))return true}return false};
 const veg=(x,z,s)=>{if(nearHole(x,z,3.2))return;if(inPeb(x,z))return;/* 0.21.1 #15：石の中から草を生やさない */if(s1Ed(x,z)<-.35&&z>0)return;/* 手前（南）側の戦場内には置かない */const k=s1r()<.55?0:1;const south=z>AZ-1&&Math.abs(z)-AZ>Math.abs(x)-AX;GV[k].push({p:[x,s1H(x,z)-.03,z],s:s*(south?.75:1.35),r:[s1x(-.06,.06),s1r()*6.28,s1x(-.06,.06)],c:s1p([0x6e9a48,0x5f8a40,0x7aa652,0x88a85a])})};
 for(const [ex,ez,nx,nz] of EPT){const n=4+Math.floor(s1r()*7),cx0=ex+nx*s1x(.4,2.5),cz0=ez+nz*s1x(.4,2.5);for(let k=0;k<n;k++){const a=s1r()*6.28,d=s1x(0,2.2);veg(cx0+Math.cos(a)*d*(nx?0.6:1.6),cz0+Math.sin(a)*d*(nz?0.6:1.6),s1x(.8,1.3))}}
 for(const [x,z,r] of RPTS)if(s1r()<.18){const a=s1r()*6.28;veg(x+Math.cos(a)*(r+.3),z+Math.sin(a)*(r+.3),s1x(.6,1))}
 for(const q of LB.flat())if(s1r()<.7){for(let k=0;k<2;k++){const a=s1r()*6.28,d=Math.max(q.s[0],q.s[2])*s1x(.9,1.2);veg(q.p[0]+Math.cos(a)*d,q.p[2]+Math.sin(a)*d,s1x(.6,.95))}}

 /* ---------- 地面：土が主役。草は外周・石や根のきわ・まだらに。動かない森の床の明暗（中央は少し明るく） ---------- */
 {const W=AX*2+70,D=AZ*2+60,geo=new THREE.PlaneGeometry(W,D,220,160);geo.rotateX(-Math.PI/2);geo.translate(0,0,-3);const P=geo.attributes.position,cols=[],gA=[],shA=[],c=new THREE.Color();
  const SA=new THREE.Color(0x8a6d4c),SB=new THREE.Color(0x76593e),DRY=new THREE.Color(0xa38a64),CLAY=new THREE.Color(0x8c5f40),WET=new THREE.Color(0x58463a),LIT=new THREE.Color(0x8e6a3c),DT=new THREE.Color(0x9a7a52);
  const pebN=LB.flat().map(q=>[q.p[0],q.p[2],Math.max(q.s[0],q.s[2])]);
  const near=(L,x,z,R)=>{let best=1e9;for(const q of L){const dd=Math.hypot(x-q[0],z-q[1])-q[2];if(dd<best)best=dd;if(best<0)break}return best};
  const RPG={};for(const q of RPTS){const k=Math.floor(q[0]/3)+','+Math.floor(q[1]/3);(RPG[k]||(RPG[k]=[])).push(q)}const rootD=(x,z)=>{let best=1e9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=RPG[(Math.floor(x/3)+i)+','+(Math.floor(z/3)+j)];if(L)for(const q of L){const dd=Math.hypot(x-q[0],z-q[1])-q[2];if(dd<best)best=dd}}return best};
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),d=s1Ed(x,z),e=Math.max(Math.abs(x)/AX,Math.abs(z)/AZ);
   const n1=Math.sin(x*.07+.4)*Math.cos(z*.09+1.1)+Math.sin((x-z)*.045+2.)*.6,n2=s1N2(x,z),n3=Math.sin(x*.31+1.7)*Math.cos(z*.27-.3)*.6+Math.sin((x*.7+z)*.19+.4)*.4,nc=Math.sin(x*.11+.9)*Math.cos(z*.13-.6)+Math.sin((x+z*1.3)*.06+1.3)*.7;
   /* 土の色：基本の土、乾いた明るい所、赤っぽい粘土、落ち葉のたまり */c.copy(SA).lerp(SB,clamp(.5+n2*.4,0,1));if(n1>.55)c.lerp(DRY,clamp((n1-.55)*1.2,0,.45));if(n3>.55)c.lerp(CLAY,clamp((n3-.55)*1.4,0,.35));
   /* 草：外周ほど多く、まだら。中央はごく少し */let g=clamp(.5+.55*n1+.35*n3-.25,0,1)*(.12+.88*clamp((e-.5)/.42,0,1));
   {const gd=Math.hypot(x-GROVE[0],(z-GROVE[1])*1.3);if(gd<GROVE[2]+2&&d<0)g=Math.max(g,clamp((GROVE[2]+2-gd)/5,0,.75))}
   const pd=near(pebN,x,z);if(pd<1.8){const k=1-clamp(pd/1.8,0,1);g=Math.max(g,k*.7*(pd>.05?1:0));c.lerp(WET,k*.35)}
   const rd=rootD(x,z);if(rd<1.5){const k=1-clamp(rd/1.5,0,1);g=Math.max(g,k*.55);c.lerp(WET,k*.3)}
   if(d>-.3){g=Math.max(g,clamp(.45+.4*n3,0,1));c.lerp(LIT,clamp((d+.3)/2,0,1)*.45)}
   for(const h of SP){const hd=Math.hypot(x-h[0],z-h[1]);if(hd<3.6){g*=clamp((hd-2.4)/1.2,0,1);c.lerp(DT,clamp((3.6-hd)/2,0,1)*.3)}}
   if(Math.hypot(x-st[0],z-st[1])<3)g*=.4;
   /* 森の床の明暗（動かない）：大きな木陰のむら、幹のそば・外周は暗く、中央は少し明るい */let sh=.2*clamp(.5+.6*nc,0,1)+.15*clamp((e-.7)/.35,0,1);for(const [tx,tz,tr] of S1TR){const dd=Math.hypot(x-tx,z-tz)-tr;if(dd<14)sh+=.18*Math.exp(-Math.max(0,dd)/5)}
   {const gd=Math.hypot(x-GROVE[0],(z-GROVE[1])*1.3);if(gd<GROVE[2]+3)sh+=.1}sh-=.14*clamp(1-Math.hypot(x-st[0],(z-st[1])*1.2)/16,0,1);const shade=1-clamp(sh,0,.4);
   c.multiplyScalar(shade);P.setY(i,s1H(x,z));cols.push(c.r,c.g,c.b);gA.push(clamp(g,0,1));shA.push(shade)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.setAttribute('aG',new THREE.Float32BufferAttribute(gA,1));geo.setAttribute('aSh',new THREE.Float32BufferAttribute(shA,1));geo.computeVertexNormals();
  {const U=geo.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,P.getX(i)/3.2,-P.getZ(i)/3.2)}
  const {GS,SO}=s1Tex();const gm=new THREE.MeshLambertMaterial({vertexColors:true,map:SO});
  gm.onBeforeCompile=sh=>{sh.uniforms.tGS={value:GS};sh.vertexShader='attribute float aG,aSh;varying float vG,vSh;varying vec2 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=aG;vSh=aSh;vWp=position.xz;');
   sh.fragmentShader='varying float vG,vSh;varying vec2 vWp;uniform sampler2D tGS;\n'+sh.fragmentShader.replace('#include <map_fragment>',`{float s1=texture2D(map,vUv).r,s2=texture2D(map,vec2(vWp.x*.071+vWp.y*.03,vWp.y*.071-vWp.x*.03)+.37).r,s3=texture2D(map,vWp*.017+.11).r;
 float gs=texture2D(tGS,vWp*.36).r,gs2=texture2D(tGS,vWp*.11+.5).r;float m=smoothstep(.38,.62,vG+(gs2-.5)*.55+(s3-.5)*.3);
 vec3 soil=vColor.rgb*(.62+.7*mix(s1,s2,.42))*(.88+.24*s3);vec3 grass=mix(vec3(.39,.5,.24),vec3(.5,.58,.29),gs2)*(.7+.74*gs)*vSh;
 diffuseColor.rgb*=mix(soil,grass,m);}`).replace('#include <color_fragment>','')};gm.customProgramCacheKey=()=>'s1ground';
  const g=new THREE.Mesh(geo,gm);g.receiveShadow=true;g.visible=false;S.add(g);ST1.set.push(g);ST1.ground=g}

 /* ---------- インスタンス化して登録（かたまりごとに画面外は描かない） ---------- */
 gBig.forEach((g,v)=>s1Inst(g,mPeb,LB[v],{shadow:true,cs:24}));gMid.forEach((g,v)=>s1Inst(g,mPeb,LM[v],{shadow:false,cs:24}));gGrv.forEach((g,v)=>s1Inst(g,mPebS,LG[v],{cs:20,small:1,recv:false}));
 s1Inst(geoPl0b,mBlob,BL,{cs:24,recv:false,ro:1});
 gLeaf.forEach((g,v)=>s1Inst(g,mLeaf,LL[v],{cs:24}));gTwig.forEach((g,v)=>s1Inst(g,mPebS,TW[v],{cs:24,small:1}));s1Inst(gHusk,mPebS,HU,{cs:24,small:1});
 if(DR.length)s1Inst(new THREE.SphereGeometry(1,12,8),mDrop,DR,{cs:60,small:1,recv:false,ro:2});
 const mVeg=s1WindMat(.8);GGs.forEach((g,v)=>s1Inst(g,mVeg,GV[v],{cs:20}));
 {/* 0.21.1：重なりの検査結果（確認用） */const A={rootNearHole:0,vegInPeb:0,leafOnPeb:0,pebInHole:0};for(const q of RPTS)if(nearHole(q[0],q[1],2.8))A.rootNearHole++;for(const V of GV)for(const q of V)if(inPeb(q.p[0],q.p[2],.9))A.vegInPeb++;for(const V of LL)for(const q of V){for(const L of [LB,LM])for(const W of L)for(const p of W)if(Math.hypot(q.p[0]-p.p[0],q.p[2]-p.p[2])<q.s[0]*.5+Math.max(p.s[0],p.s[2])*.6)A.leafOnPeb++}for(const L of [LB,LM])for(const W of L)for(const p of W)if(nearHole(p.p[0],p.p[2],2.6))A.pebInHole++;ST1.aud=A}
 ST1.ms=performance.now()-t0;console.log('ST1 built',JSON.stringify({t:Math.round(ST1.ms),meshes:ST1.set.length,peb:LB.flat().length+LM.flat().length,grv:LG.flat().length,leaf:LL.flat().length,veg:GV.flat().length}))}

/* =================== 表示の切り替え =================== */
/* 0.18.0の物で、修正版では見せない物：古い地面、古い岩と小石、戦場を横切る根とその影・土の盛り上がり、小さな木全体（幹・葉・実）、年輪の見える折れた木、花粉の光、背景の小さな実りの木 */
let S1Z=null;const S1ZM=new THREE.Matrix4().makeScale(0,0,0);
function st1Old(){if(S1Z)return S1Z;const hq=[LK.hq[0]];for(let i=LK.iRock;i<LK.iRockE;i++)hq.push(LK.hq[i]);if(LK.iMound!=null)hq.push(LK.hq[LK.iMound]);
 const always=[...LK.roots,LK.rsh,LK.crk,LK.tr&&LK.tr.trunks,LK.tr&&LK.tr.snag,LK.tr&&LK.tr.cut,LK.tr&&LK.tr.moss,LK.tr&&LK.tr.blobs,LK.tr&&LK.tr.fruits,LK.bigTree,typeof pollen!=='undefined'?pollen:null].filter(Boolean);
 /* 葉（小さな木の樹冠）と、新しい物に食いこむ茂み・生け垣の玉は0倍に。外側の盛り上がりに合わせて、外側の小物を持ち上げる */
 const zero=[],lift=[];const LV=LK.tr&&LK.tr.leaves;if(LV){const M=new THREE.Matrix4();for(let i=0;i<LV.count;i++){LV.getMatrixAt(i,M);const x=M.elements[12],z=M.elements[14];if(i<LK.tr.nLeaves||(ST1.hzKill&&ST1.hzKill(x,z)))zero.push([LV,i,M.clone()])}}
 S.traverse(o=>{if(!o.isInstancedMesh||ST1.set.includes(o)||o===LV&&false)return;if(hq.includes(o)||always.includes(o))return;const M=new THREE.Matrix4();const L=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const x=M.elements[12],y=M.elements[13],z=M.elements[14];if(y>3)continue;if(s1Ed(x,z)<-.2)continue;const dy=s1Extra(x,z);if(Math.abs(dy)<.01)continue;L.push([i,M.clone(),dy])}if(L.length)lift.push([o,L])});
 /* 0.18.0の草の束：土の見える所（地面の草が少ない所）では半分ほどに減らす（中央に小物がばらばらに散らばって見えないように） */
 const gGs=new Set(LK.gG||[]);S.traverse(o=>{if(!o.isInstancedMesh||!gGs.has(o.geometry))return;const M=new THREE.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const x=M.elements[12],z=M.elements[14];if(s1Ed(x,z)>-.5)continue;const n1=Math.sin(x*.07+.4)*Math.cos(z*.09+1.1)+Math.sin((x-z)*.045+2.)*.6,n3=Math.sin(x*.31+1.7)*Math.cos(z*.27-.3)*.6+Math.sin((x*.7+z)*.19+.4)*.4,e=Math.max(Math.abs(x)/AX,Math.abs(z)/AZ);const g=clamp(.5+.55*n1+.35*n3-.25,0,1)*(.12+.88*clamp((e-.5)/.42,0,1));const h=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1;if(g<.3&&h<.55)zero.push([o,i,M.clone()])}});
 return S1Z={hq,always,zero,lift}}
function st1Vis(on){for(const m of ST1.set)m.visible=on;const Z=st1Old();for(const m of Z.hq)m.visible=on?false:LK.on;for(const m of Z.always)m.visible=!on;
 for(const [o,L] of Z.lift){const M=new THREE.Matrix4();for(const [i,M0,dy] of L){M.copy(M0);if(on)M.elements[13]+=dy;o.setMatrixAt(i,M)}o.instanceMatrix.needsUpdate=true}
 const ch=new Set();for(const [o,i,M] of Z.zero){o.setMatrixAt(i,on?S1ZM:M);ch.add(o)}for(const o of ch)o.instanceMatrix.needsUpdate=true;
 if(on)for(const m of ST1.small)m.visible=!ST1.low}
function st1Low(v){ST1.low=!!v;for(const m of ST1.chunks){const u=m.userData;if(u.cs0===undefined)u.cs0=m.castShadow;m.castShadow=u.cs0&&!ST1.low}if(ST1.on)for(const m of ST1.small)m.visible=!ST1.low;st1PR()}
function st1PR(){const pm=prMax();if(typeof prNow!=='undefined'&&Math.abs(R.getPixelRatio()-pm)>.01&&(R.getPixelRatio()>pm||!ST1.on)){prNow=pm;R.setPixelRatio(prNow);if(typeof resize==='function')resize()}}
/* 主人公の白飛びを防ぐ：修正版ではふちの光と鏡面の光を弱め、空の光を少し落とす（主光源・影の向き・色温度は0.18.0と同じ） */
const S1L={rim:.2,spec:.05,hemi:.34,fill:.06,sun:.62,rimL:.2};
let S1LK=null;function st1Light(on){if(on){if(!S1LK)S1LK=Object.assign({},LOOKH,{sun:S1L.sun,hemi:S1L.hemi,fill:S1L.fill,rim:S1L.rimL});LOOK=S1LK;RIMU.value=S1L.rim;SPU.value=S1L.spec;hemi.intensity=S1L.hemi;fill.intensity=S1L.fill;sun.intensity=S1L.sun;rim.intensity=S1L.rimL}else{LOOK=LK.on?LOOKH:LOOK0;RIMU.value=LK.on?.55:0;SPU.value=LK.on?.13:0;hemi.intensity=LOOK.hemi;fill.intensity=LOOK.fill;sun.intensity=LOOK.sun;rim.intensity=LOOK.rim}}
function st1Set(on){on=!!on;if(on&&!ST1.built)st1Build();ST1.on=on;st1Vis(on);st1Light(on);st1PR();st1UI()}
function st1Stage(si){st1Set(!cfg.oldLook&&ST1.want!==false)}/* 0.21.3：森の床をステージ2〜6にも（見た目だけ。当たり判定はステージごとのまま） */
/* 画面に映る地面の範囲と、影の範囲にかかるかたまりだけ描く */
const S1CV=[0,1,2,3].map(()=>new SV3()),S1CW=new SV3();
function st1Cull(){if(!ST1.on)return;C.updateMatrixWorld();let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],i)=>{const v=S1CV[i].set(a,b,.5).unproject(C).sub(C.position);const t=v.y<-1e-3?Math.min(60,-C.position.y/v.y):60;const x=C.position.x+v.x*t,z=C.position.z+v.z*t;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)});
 x0-=3;z0-=6;x1+=3;z1+=2;const sx=sun.target.position.x,sz=sun.target.position.z,s0=sx-17,s1=sx+17,t0=sz-17,t1=sz+17;let n=0;
 for(const m of ST1.chunks){if(ST1.low&&ST1.small.includes(m)){m.visible=false;continue}const b=m.userData.bb;const v=b[2]>=x0&&b[0]<=x1&&b[3]>=z0&&b[1]<=z1;const sh=m.castShadow&&b[2]>=s0&&b[0]<=s1&&b[3]>=t0&&b[1]<=t1;m.visible=v||sh;if(m.visible)n++}ST1.nVis=n}
function st1Tick(dt){if(!ST1.on){if(ST1.perf)s1Perf(dt);return}st1Cull();C.getWorldPosition(S1CW);s1Wind(dt,S1CW.x,S1CW.z-7);if(R.getPixelRatio()>prMax()+.01)st1PR();if(ST1.perf)s1Perf(dt);ST1.ut=(ST1.ut||0)+dt;if(ST1.ut>.4){ST1.ut=0;st1UI()}}
/* ---------- 計測表示（実機用）：平均FPS・最低FPS（直近2秒）・フレーム時間・描画数・三角形数・テクスチャ数・画素比 ---------- */
const S1P={f:[],t:0};function s1Perf(dt){S1P.f.push(dt);S1P.t+=dt;if(S1P.t<.5)return;const now=S1P.f.slice(-150);const avg=now.reduce((a,b)=>a+b,0)/now.length,mx=Math.max(...now.slice(-120));S1P.t=0;if(S1P.f.length>300)S1P.f=S1P.f.slice(-150);
 const ne=G&&G.enemies?G.enemies.filter(e=>e.hp>0).length:0;const el=$('s1P');if(el)el.textContent=`${(1/avg).toFixed(0)}fps 最低${(1/mx).toFixed(0)} ${(avg*1000).toFixed(1)}ms 敵${ne}\n描画${S1I.calls} 三角${(S1I.tris/1000).toFixed(0)}k tex${R.info.memory.textures} 画素比${R.getPixelRatio().toFixed(2)}`}
/* ---------- 比較ボタンとQA設定（ステージ1のプレイ中・ポーズ中だけ） ---------- */
function st1UI(){const box=$('s1Q');if(!box)return;const show=G&&G.stage===0&&!cfg.oldLook&&(state==='play'||state==='pause');box.classList.toggle('on',!!show);
 $('s1T').textContent=ST1.on?'修正版':'0.18.0';$('s1T').classList.toggle('hq',ST1.on);$('s1L').classList.toggle('off',!ST1.low);$('s1M').classList.toggle('off',!ST1.perf);$('s1R').textContent='画素比 '+(ST1.pr?ST1.pr:'自動');$('s1P').style.display=ST1.perf?'':'none'}
function st1Wire(){const box=document.createElement('div');box.id='s1Q';box.innerHTML='<button id="s1T">修正版</button><button id="s1O">QA</button><div id="s1S"><button id="s1L">低品質</button><button id="s1M">計測</button><button id="s1R">画素比 自動</button></div><pre id="s1P"></pre>';document.body.appendChild(box);
 const stl=document.createElement('style');stl.textContent=`#s1Q{position:fixed;left:calc(env(safe-area-inset-left) + 64px);top:calc(env(safe-area-inset-top) + 8px);z-index:60;display:none;flex-direction:column;align-items:flex-start;gap:4px;font:700 11px sans-serif;pointer-events:auto}#s1Q.on{display:flex}#s1Q button{pointer-events:auto;border:2px solid #3a200d;border-radius:12px;background:#fff6dc;color:#3a200d;padding:4px 9px;font:700 11px sans-serif;margin-right:4px}#s1Q #s1T.hq{background:#8fca2a;color:#fff;text-shadow:0 1px 0 #3a200d}#s1Q button.off{opacity:.5}#s1S{display:none}#s1Q.qa #s1S{display:block}#s1P{margin:0;padding:3px 6px;background:rgba(0,0,0,.55);color:#fff;border-radius:6px;font:600 10px monospace;white-space:pre}`;document.head.appendChild(stl);
 const tap=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f();st1UI()},{passive:false});
 tap('s1T',()=>{ST1.want=!ST1.on;st1Set(!ST1.on)});tap('s1O',()=>box.classList.toggle('qa'));tap('s1L',()=>st1Low(!ST1.low));tap('s1M',()=>{ST1.perf=!ST1.perf;S1P.f=[]});
 tap('s1R',()=>{const L=[0,2,1.5,1.25,1];ST1.pr=L[(L.indexOf(ST1.pr)+1)%L.length];if(ST1.on){prNow=prMax();R.setPixelRatio(prNow);if(typeof resize==='function')resize()}});
 for(const ev of['pointerup','pointermove','touchstart','touchend'])box.addEventListener(ev,e=>e.stopPropagation(),{passive:true});ST1.ready=true}
st1Wire();
/* ---------- 先に準備：タイトル画面の間に組み立てとシェーダーの準備を済ませる（開始ボタンの後で固まらない） ---------- */
function st1Prewarm(){if(ST1.warm)return;ST1.warm=1;const t0=performance.now();try{st1Build()}catch(e){console.warn('ST1 build',e)}
 const tryC=(list)=>{const vis=[];for(const m of list){vis.push([m,m.visible,m.frustumCulled]);m.visible=true;m.frustumCulled=false}const rt=new THREE.WebGLRenderTarget(8,8),pr=R.getRenderTarget();try{R.setRenderTarget(rt);R.render(S,C)}catch(e){ST1.warnC=(ST1.warnC||0)+1}finally{R.setRenderTarget(pr);rt.dispose();for(const [m,v,f] of vis){m.visible=v;m.frustumCulled=f}}};
 tryC(ST1.set);
 /* ステージ1の0.18.0側の見た目（タイトルでは隠れている物）と、目覚めのナッツなども先に準備（1つずつ。失敗しても先へ） */
 const hid=[];S.traverse(o=>{if((o.isMesh||o.isInstancedMesh)&&!o.visible&&o.material&&!ST1.set.includes(o)&&o.geometry&&o.geometry.attributes&&o.geometry.attributes.position)hid.push(o)});
 for(let i=0;i<hid.length;i+=12)tryC(hid.slice(i,i+12));ST1.warmN=hid.length;ST1.warmMs=performance.now()-t0;console.log('ST1 warm',Math.round(ST1.warmMs))}
(window.requestIdleCallback||((f)=>setTimeout(f,400)))(()=>setTimeout(st1Prewarm,50),{timeout:1500});
window.ST1DBG={ST1,st1Set,st1Build,st1Low,S1I,S1W,prMax,st1Prewarm,s1H};
