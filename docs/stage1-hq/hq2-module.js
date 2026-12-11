/* ==== 0.19.0 ステージ1 高品質スタイライズド（HQ2）====
   ステージ1の間だけ有効。「現在（0.18.0）」と「高品質」をプレイ中にタッチで切り替えて比べられる。
   ・キャラクター、敵、ゲームシステム、カメラ、当たり判定、移動範囲は変えない（見た目の層だけ）
   ・外部素材なし。地面・岩・根・草・キノコ・倒木・小物はすべてコードで生成（乱数シード固定で同じ配置）
   ・色：高品質のときだけ sRGB→線形で光を計算し、なだらかな肩のトーンマッピングで白飛びを抑える（現在表示は1ピクセルも変わらない）
   ・木漏れ日：太陽光だけを、ワールド座標の手続きマスクで弱く遮る（地面・岩・根・草・キャラクターに同じ模様）
   ・風：共有の風（向き・時刻・ときどき通る強い風の前線）を草・木漏れ日・微粒子・キノコで共有 */
var HQ2={chunks:[],on:false,built:false,set:[],dap:true,dust:true,low:false,perf:false,ready:false};
/* 共有の値。ShaderLibの複製でも同じ物を指すよう、数値でなく {x,y,z,w} の入れ物で渡す
   uDapA：x=時刻 y=強い風の強さ z=木漏れ日の濃さ w=有効(0/1)　uDapW：x,y=風向き z=前線の幅 w=前線の位置 */
const DAPA={x:0,y:0,z:.55,w:0},DAPW={x:.83,y:.56,z:7,w:-999};
{const SC=THREE.ShaderChunk,SL=THREE.ShaderLib;
 const G0=`
uniform vec4 uDapA;uniform vec4 uDapW;varying vec3 vDapW;
float dapH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float dapN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dapH(i),dapH(i+vec2(1.,0.)),f.x),mix(dapH(i+vec2(0.,1.)),dapH(i+1.),f.x),f.y);}
float dapGust(vec2 q){float d=(dot(q,uDapW.xy)-uDapW.w)/uDapW.z;return uDapA.y*exp(-d*d);}
float dapDens(vec3 p){float e=max(abs(p.x)/${AX.toFixed(1)},abs(p.z)/${AZ.toFixed(1)});return mix(.5,1.,smoothstep(.4,1.,e));}
float dapLeaf(vec3 p){vec2 q=p.xz-vec2(.45,.55)*p.y;vec2 w=uDapW.xy;float t=uDapA.x;float ph=dapN(q*.06)*6.2832;float g=dapGust(q);
 vec2 sw=w*(sin(t*.31+ph)*.3+sin(t*.83+ph*1.9)*.1)*(1.+g*2.2)+vec2(-w.y,w.x)*sin(t*.47+ph*1.3)*.08;vec2 dr=w*t*.02;
 float a=dapN((q+sw+dr)*.32),b=dapN((q-sw*.7+dr*.6)*.78+17.);return smoothstep(.36,.7,a*.66+b*.44)*(.55+.7*dapN(q*.045+3.))*dapDens(p);}
`;
 SC.common+=G0;
 /* ワールド座標を全シェーダーで使えるように */
 SC.project_vertex+=`
{vec4 dw=vec4(transformed,1.);
#ifdef USE_INSTANCING
dw=instanceMatrix*dw;
#endif
vDapW=(modelMatrix*dw).xyz;}`;
 /* 高品質のときだけ：入力色をsRGB→線形に（TONE_MAPPING はトーンマッピング有効時だけ定義される） */
 const LIN=v=>`\n#ifdef TONE_MAPPING\n${v}=mix(pow(${v}*.9478673+.0521327,vec3(2.4)),${v}*.0773994,vec3(lessThanEqual(${v},vec3(.04045))));\n#endif\n`;
 SC.color_fragment+=LIN('diffuseColor.rgb');
 SC.emissivemap_fragment+=LIN('totalEmissiveRadiance');
 SL.sprite.fragmentShader=SL.sprite.fragmentShader.replace('#include <alphatest_fragment>',LIN('diffuseColor.rgb')+'#include <alphatest_fragment>');
 /* 木漏れ日：太陽（影を落とす平行光＝0番）だけを弱める */
 SC.lights_fragment_begin=SC.lights_fragment_begin.replace('getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );','getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );\n#ifdef TONE_MAPPING\nif(UNROLLED_LOOP_INDEX==0&&uDapA.w>0.)directLight.color*=1.-uDapA.z*dapLeaf(vDapW);\n#endif');
 SC.lights_lambert_vertex=SC.lights_lambert_vertex.replace('getDirectionalDirectLightIrradiance( directionalLights[ i ], geometry, directLight );','getDirectionalDirectLightIrradiance( directionalLights[ i ], geometry, directLight );\nif(UNROLLED_LOOP_INDEX==0&&uDapA.w>0.)directLight.color*=1.-uDapA.z*dapLeaf(vDapW);');
 for(const k of['lambert','phong','standard','physical','toon','basic','points'])if(SL[k])Object.assign(SL[k].uniforms,{uDapA:{value:DAPA},uDapW:{value:DAPW}});
 /* 肩だけをなだらかに丸めるトーンマッピング（色相を保ち、ふだんの明るさの色はほぼそのまま） */
 SC.tonemapping_pars_fragment=SC.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { vec3 c=color*toneMappingExposure;float m=max(max(c.r,c.g),c.b);const float k=.68;if(m>k){float n=k+(1.-k)*(1.-exp(-(m-k)/(1.-k)));c*=n/m;}float l=dot(c,vec3(.2126,.7152,.0722));return mix(vec3(l),c,1.04); }');
}
/* 図鑑・カットインの別シーンは従来どおり（トーンマッピングなし）で描く。メインの描画の負荷も記録する */
const HQI={calls:0,tris:0};{const _r=R.render.bind(R);R.render=(sc,cam)=>{if(sc!==S&&R.toneMapping){const t=R.toneMapping,e=R.outputEncoding,w=DAPA.w;R.toneMapping=0;R.outputEncoding=THREE.LinearEncoding;DAPA.w=0;_r(sc,cam);R.toneMapping=t;R.outputEncoding=e;DAPA.w=w}else{_r(sc,cam);if(sc===S){HQI.calls=R.info.render.calls;HQI.tris=R.info.render.triangles}}}}

/* ---- 風：向きは一定、強さはゆっくり変わる。6〜14秒に一度、少し強い風の前線が一方向から通り抜ける ---- */
const HWIND={t:0,next:5,on:0,front:-999,amp:0,sp:8.5};
function windTick(dt,cxp,czp){HWIND.t+=dt;const d=DAPW;const c=cxp*d.x+czp*d.y;
 if(!HWIND.on){HWIND.next-=dt;if(HWIND.next<=0){HWIND.on=1;HWIND.front=c-26}}
 else{HWIND.front+=HWIND.sp*dt;const k=(HWIND.front-c+26)/52;HWIND.amp=Math.sin(Math.PI*clamp(k,0,1));if(k>=1){HWIND.on=0;HWIND.amp=0;HWIND.next=6+Math.random()*8}}
 DAPA.x=HQ2.low?37:HWIND.t;DAPA.y=HQ2.low?0:HWIND.amp;DAPW.w=HWIND.front}

/* ---- 乱数（シード固定） ---- */
let h2s=20261211;const h2r=()=>(h2s=(h2s*16807)%2147483647)/2147483647,h2x=(a,b)=>a+h2r()*(b-a),h2p=a=>a[Math.floor(h2r()*a.length)];

/* ---- 手続きテクスチャ：つなぎ目のない値ノイズ（R=細かな粒 G=中くらいのくぼみ B=大きなむら） ---- */
function tileNoise(N,f,seed){const L=[];let q=seed;const R2=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<f*f;i++)L.push(R2());const o=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x/N*f,fy=y/N*f,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),g=(a,b)=>L[(b%f)*f+(a%f)];o[y*N+x]=(g(ix,iy)*(1-sx)+g(ix+1,iy)*sx)*(1-sy)+(g(ix,iy+1)*(1-sx)+g(ix+1,iy+1)*sx)*sy}return o}
function fbm(N,fs,seed){const o=new Float32Array(N*N);let tot=0;fs.forEach(([f,a],k)=>{const n=tileNoise(N,f,seed+k*977);for(let i=0;i<N*N;i++)o[i]+=n[i]*a;tot+=a});for(let i=0;i<N*N;i++)o[i]/=tot;return o}
function dataTex(N,fill){const d=new Uint8Array(N*N*4);fill(d);const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
function normalFromH(N,H,str){return dataTex(N,d=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const h=(a,b)=>H[((b+N)%N)*N+((a+N)%N)];const dx=(h(x+1,y)-h(x-1,y))*str,dy=(h(x,y+1)-h(x,y-1))*str,l=Math.hypot(dx,dy,1),i=(y*N+x)*4;d[i]=(-dx/l*.5+.5)*255;d[i+1]=(dy/l*.5+.5)*255;d[i+2]=(1/l*.5+.5)*255;d[i+3]=255}})}

/* ---- 地面の2層：草の筆致（明暗の短い葉）と、土（小石・粒・細いひび）。グレーで描いて色は頂点色から ---- */
let GTX=null;function groundTex(){if(GTX)return GTX;let q=91;const R5=()=>(q=(q*16807)%2147483647)/2147483647;
 const mk=(draw)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');draw(x,256);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const W9=(x,f)=>{for(const ox of[-256,0,256])for(const oy of[-256,0,256]){x.save();x.translate(ox,oy);f();x.restore()}};
 const GS=mk((x,N)=>{x.fillStyle='rgb(120,120,120)';x.fillRect(0,0,N,N);for(let i=0;i<40;i++){const cx=R5()*N,cy=R5()*N,r=10+R5()*30,v=R5()<.5?90:160;W9(x,()=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${v},${v},${v},.35)`);g.addColorStop(1,`rgba(${v},${v},${v},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)})}
  for(let i=0;i<3200;i++){const cx=R5()*N,cy=R5()*N,l=3+R5()*7,a=-Math.PI/2+(R5()-.5)*1.4,v=Math.floor(60+R5()*190),w=.8+R5()*1.3;W9(x,()=>{x.strokeStyle=`rgba(${v},${v},${v},.8)`;x.lineWidth=w;x.beginPath();x.moveTo(cx,cy);x.quadraticCurveTo(cx+Math.cos(a)*l*.5+(R5()-.5)*2,cy+Math.sin(a)*l*.5,cx+Math.cos(a)*l,cy+Math.sin(a)*l);x.stroke()})}});
 const SO=mk((x,N)=>{x.fillStyle='rgb(170,170,170)';x.fillRect(0,0,N,N);for(let i=0;i<2500;i++){const v=Math.floor(110+R5()*120);x.fillStyle=`rgba(${v},${v},${v},.6)`;x.fillRect(R5()*N,R5()*N,1+R5()*1.5,1+R5()*1.5)}
  for(let i=0;i<120;i++){const cx=R5()*N,cy=R5()*N,r=1.2+R5()*R5()*5,ro=R5()*3;W9(x,()=>{x.fillStyle='rgba(70,70,70,.55)';x.beginPath();x.ellipse(cx+.6,cy+r*.45,r*1.05,r*.75,ro,0,7);x.fill();const v=Math.floor(190+R5()*60);x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.ellipse(cx,cy,r,r*.7,ro,0,7);x.fill()})}
  for(let i=0;i<14;i++){let px=R5()*N,py=R5()*N,a=R5()*6.28;W9(x,()=>{x.strokeStyle='rgba(60,60,60,.45)';x.lineWidth=1;x.beginPath();x.moveTo(px,py);let qx=px,qy=py;for(let k=0;k<5;k++){a+=(R5()-.5)*1.2;qx+=Math.cos(a)*7;qy+=Math.sin(a)*7;x.lineTo(qx,qy)}x.stroke()})}});
 return GTX={GS,SO}}
/* ---- 自然物の材質：Standard＋三方向投影の凹凸（UVのつなぎ目なし）＋色むら。粗さは物ごとに変える ---- */
let NTEX=null,GN=null,GA=null,ENV=null;
function natTex(){if(NTEX)return;const N=256;const A=fbm(N,[[32,1],[64,.6],[16,.5]],11),B=fbm(N,[[8,1],[16,.6],[4,.4]],23),Cc=fbm(N,[[4,1],[2,.6]],37);
 NTEX=dataTex(N,d=>{for(let i=0;i<N*N;i++){d[i*4]=A[i]*255;d[i*4+1]=B[i]*255;d[i*4+2]=Cc[i]*255;d[i*4+3]=255}});
 /* 地面の凹凸：細かな粒＋小石の丸いふくらみ＋浅いくぼみ */const H=fbm(N,[[64,1],[32,.8],[128,.35]],51);{let q=7;const R3=()=>(q=(q*16807)%2147483647)/2147483647;for(let k=0;k<140;k++){const cx=R3()*N,cy=R3()*N,r=1.5+R3()*R3()*5,a=.5+R3()*.8;for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){const dd=Math.hypot(x,y)/r;if(dd<1){const i=((Math.floor(cy+y)+N)%N)*N+((Math.floor(cx+x)+N)%N);H[i]+=a*Math.sqrt(1-dd*dd)*.6}}}}
 GN=normalFromH(N,H,2.2);GA=dataTex(N,d=>{for(let i=0;i<N*N;i++){const v=(.8+.2*A[i]+.12*(B[i]-.5))*255;d[i*4]=d[i*4+1]=d[i*4+2]=Math.min(255,v);d[i*4+3]=255}});
 /* 環境光：空（明るい青白）・地平（暖かい薄緑）・地面（土色）のなめらかなグラデーションから作る */
 const es=new THREE.Scene(),g=new THREE.SphereGeometry(10,24,12),P=g.attributes.position,cl=[],cTop=new THREE.Color(0xd6e4ec),cHz=new THREE.Color(0xe8e4c8),cGr=new THREE.Color(0x6f6446),cc=new THREE.Color();
 for(let i=0;i<P.count;i++){const y=P.getY(i)/10;y>0?cc.copy(cHz).lerp(cTop,Math.pow(y,.6)):cc.copy(cHz).lerp(cGr,Math.pow(-y,.4));cc.convertSRGBToLinear();cl.push(cc.r,cc.g,cc.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));es.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 /* 太陽の方向に柔らかい明るみ */const sm=new THREE.Mesh(new THREE.SphereGeometry(1.6,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(0xfff0d8).convertSRGBToLinear().multiplyScalar(2.2)}));sm.position.set(9,20,11).normalize().multiplyScalar(8);es.add(sm);
 const pm=new THREE.PMREMGenerator(R);ENV=pm.fromScene(es,.04).texture;pm.dispose()}
function natMat(o){natTex();const m=new THREE.MeshStandardMaterial({color:o.c||0xffffff,vertexColors:!!o.vc,roughness:o.r??.92,metalness:0,envMap:ENV,envMapIntensity:o.env??.55,bumpMap:NTEX,bumpScale:o.b??.035,map:o.map||null,side:o.side||THREE.FrontSide});
 const sc=(o.s??1.4).toFixed(3),alb=(o.alb??.35).toFixed(3),ch=o.ch||'r';
 const s2=(o.s2??4.1).toFixed(3);m.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vTriN;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{vec3 tn=objectNormal;\n#ifdef USE_INSTANCING\ntn=mat3(instanceMatrix)*tn;\n#endif\nvTriN=normalize(mat3(modelMatrix)*tn);}');
  sh.fragmentShader='varying vec3 vTriN;\n'+sh.fragmentShader.replace('#include <bumpmap_pars_fragment>','#include <bumpmap_pars_fragment>\nvec3 triW(){vec3 n=pow(abs(vTriN),vec3(4.));return n/dot(n,vec3(1.));}\nvec4 triT(float s){vec3 p=vDapW*s,w=triW();return texture2D(bumpMap,p.yz)*w.x+texture2D(bumpMap,p.zx)*w.y+texture2D(bumpMap,p.xy)*w.z;}\nvec2 triDH(){float h=triT('+sc+').r+triT('+s2+').r*.5;return vec2(dFdx(h),dFdy(h))*bumpScale*12.;}')
   .replace('#include <color_fragment>','#include <color_fragment>\n{vec4 tt=triT('+sc+');diffuseColor.rgb*=mix(1.,.72+.56*tt.g*(.7+.6*tt.'+ch+'),'+alb+');}')
   .replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('dHdxy_fwd()','triDH()'))};
 m.customProgramCacheKey=()=>'nat'+sc+alb+ch+s2+(o.key||'');return m}

/* ---- ジオメトリの道具 ---- */
const V3=THREE.Vector3;
function merge(gs){let n=0;for(const g of gs)n+=(g.index?g.index.count:g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
 for(const g0 of gs){const g=g0.index?g0.toNonIndexed():g0;if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,nn=g.attributes.normal,c=g.attributes.color,u=g.attributes.uv;for(let i=0;i<p.count;i++,o++){P.set([p.getX(i),p.getY(i),p.getZ(i)],o*3);N.set([nn.getX(i),nn.getY(i),nn.getZ(i)],o*3);Cc.set(c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1],o*3);U.set(u?[u.getX(i),u.getY(i)]:[0,0],o*2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(Cc,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.computeBoundingSphere();return g}
const vcol=(g,f)=>{const P=g.attributes.position,N=g.attributes.normal,cl=[],c=new THREE.Color();for(let i=0;i<P.count;i++){f(c,P.getX(i),P.getY(i),P.getZ(i),N?N.getY(i):0,i);cl.push(c.r,c.g,c.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));return g};
/* インスタンスを場所ごとのかたまりに分けて描く（画面外のかたまりは描かない） */
function chunkInst(geo,mat,list,o={}){const cs=o.cs||24,B={},out=[];for(const it of list){const k=Math.floor((it.p[0]+200)/cs)+'_'+Math.floor((it.p[2]+200)/cs);(B[k]||(B[k]=[])).push(it)}
 const ob=new THREE.Object3D(),col=new THREE.Color();for(const k in B){const L=B[k],g=new THREE.BufferGeometry();for(const a in geo.attributes)g.setAttribute(a,geo.attributes[a]);if(geo.index)g.setIndex(geo.index);
  const im=new THREE.InstancedMesh(g,mat,L.length);let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  L.forEach((it,i)=>{ob.position.set(it.p[0],it.p[1],it.p[2]);const s=it.s;typeof s==='number'?ob.scale.setScalar(s):ob.scale.set(s[0],s[1],s[2]);const r=it.r||[0,0,0];ob.rotation.set(r[0],r[1],r[2]);ob.updateMatrix();im.setMatrixAt(i,ob.matrix);im.setColorAt(i,col.setHex(it.c??0xffffff));for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],it.p[a]);mx[a]=Math.max(mx[a],it.p[a])}});
  if(!geo.boundingSphere)geo.computeBoundingSphere();const pad=geo.boundingSphere.radius*(o.ms||2.5);g.boundingSphere=new THREE.Sphere(new V3((mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2),Math.hypot(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/2+pad);
  const pd=geo.boundingSphere.radius*(o.ms||2.5);im.userData.bb=[mn[0]-pd,mn[2]-pd,mx[0]+pd,mx[2]+pd];HQ2.chunks.push(im);
  im.castShadow=!!o.shadow;im.receiveShadow=o.recv!==false;im.visible=false;S.add(im);HQ2.set.push(im);out.push(im)}return out}

/* ---- 風で揺れる草・葉の材質（Lambert・両面）。インスタンスごとに周期・位相・振幅が違う。強い風の前線が通ると大きく倒れる ---- */
function windMat(k){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});const K=(k??1).toFixed(2);
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`
vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;
vec3 ip=instanceMatrix[3].xyz;
#else
vec3 ip=vec3(0.);
#endif
{float hh=max(mvPosition.y-ip.y,0.);float r=fract(sin(dot(ip.xz,vec2(12.9898,78.233)))*43758.5453);float t=uDapA.x;float ph=r*6.2832;float amp=(.06+.08*r)*${K};
 float g=dapGust(ip.xz);vec2 w=uDapW.xy;float s=sin(t*(1.05+.7*r)+ph)*amp+sin(t*2.4+ph*2.3)*amp*.35;
 vec2 off=(w*(s+amp*.6+g*.34*${K})+vec2(-w.y,w.x)*sin(t*1.6+ph*1.7)*amp*.45)*hh*min(1.,hh*1.6+.25);mvPosition.xz+=off;mvPosition.y-=dot(off,off)*.35;}
vDapW=(modelMatrix*mvPosition).xyz;
mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);sh.fragmentShader=sh.fragmentShader.replace(/gl_FrontFacing/g,'true')};m.customProgramCacheKey=()=>'wind'+K;return m}

/* =================== 組み立て（最初にステージ1を高品質で表示するとき1回だけ） =================== */
function hq2Build(){if(HQ2.built)return;HQ2.built=true;const t0=performance.now();natTex();h2s=20261211;
 const HSI=[...stageHoles(0)],HS=HSI.map(i=>SP[i]),st=STAGES[0].start;
 const nearHole=(x,z,r)=>HS.some(h=>Math.hypot(x-h[0],z-h[1])<r);
 const inF=(x,z,m=0)=>Math.abs(x)<AX-m&&Math.abs(z)<AZ-m,edgeD=(x,z)=>Math.max(Math.abs(x)-AX,Math.abs(z)-AZ);
 /* 配置の重なりを防ぐ簡単な格子（距離制約） */const GRD={},gk=(x,z)=>Math.floor(x/2)+','+Math.floor(z/2);
 const free=(x,z,r)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=GRD[(Math.floor(x/2)+i)+','+(Math.floor(z/2)+j)];if(L)for(const q of L)if(Math.hypot(x-q[0],z-q[1])<r+q[2])return false}return true},occ=(x,z,r)=>{(GRD[gk(x,z)]||(GRD[gk(x,z)]=[])).push([x,z,r])};
 /* 根の中心線（既存の根の形から、輪ごとの中心と太さを取り出す） */
 const RT=[];for(const m of LK.roots){const P=m.geometry.attributes.position,RS=11;for(let i=0;i+RS<=P.count;i+=RS*2){let x=0,y=0,z=0;for(let k=0;k<RS;k++){x+=P.getX(i+k);y+=P.getY(i+k);z+=P.getZ(i+k)}x/=RS;y/=RS;z/=RS;let r=0;for(let k=0;k<RS;k++)r+=Math.hypot(P.getX(i+k)-x,P.getZ(i+k)-z);RT.push([x,y,z,r/RS])}}
 const RG={};for(const q of RT){const k=Math.floor(q[0]/3)+','+Math.floor(q[2]/3);(RG[k]||(RG[k]=[])).push(q)}
 const rootNear=(x,z)=>{let best=1e9,bq=null;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=RG[(Math.floor(x/3)+i)+','+(Math.floor(z/3)+j)];if(L)for(const q of L){const d=Math.hypot(x-q[0],z-q[2])-q[3];if(d<best){best=d;bq=q}}}return[best,bq]};

 /* ---------- 岩：大岩（既存の位置と大きさ）＋子の岩・小石帯 ---------- */
 const rockGeo=(v,det)=>{const g=new THREE.IcosahedronGeometry(1,det),P=g.attributes.position,cache={};const pl=[];const npl=3+Math.floor(h2r()*3);for(let k=0;k<npl;k++){const a=h2r()*6.28,b=(h2r()-.2)*1.2;pl.push([Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b),.5+h2r()*.3])}
  const sx=h2x(.85,1.3),sz=h2x(.75,1.1),sy=h2x(.72,1.0),lean=h2x(-.25,.25),ph=[h2r()*9,h2r()*9,h2r()*9];
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),key=x.toFixed(3)+','+y.toFixed(3)+','+z.toFixed(3);let o=cache[key];if(!o){let r=1+.1*Math.sin(x*2.3+ph[0])*Math.cos(z*2.1+ph[1])+.05*Math.sin(y*4.7+x*3.9+ph[2])+.025*Math.sin(x*9+z*8+ph[1]);let px=x*r,py=y*r,pz=z*r;
   /* 割れた面：平面で削り、角は丸く（なめらかな最小値） */for(const [nx,ny,nz,d] of pl){const s=px*nx+py*ny+pz*nz;if(s>d-.12){const e=s>d?(s-d)*.85+.06*(1-Math.exp(-(s-d)*8)):.06*Math.pow((s-d+.12)/.12,2)*.5;px-=nx*e;py-=ny*e;pz-=nz*e}}
   py*=sy;px*=sx;pz*=sz;px+=py*lean;if(py<-.18)py=-.18+(py+.18)*.35;o=cache[key]=[px,py,pz]}P.setXYZ(i,o[0],o[1],o[2])}
  g.computeVertexNormals();/* 共有頂点の法線をならす */{const N=g.attributes.normal,acc={},kf=i=>P.getX(i).toFixed(3)+','+P.getY(i).toFixed(3)+','+P.getZ(i).toFixed(3);for(let i=0;i<P.count;i++){const k=kf(i),a=acc[k]||(acc[k]=[0,0,0]);a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i)}for(let i=0;i<P.count;i++){const a=acc[kf(i)],l=Math.hypot(...a)||1;N.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}}
  /* 色：岩ごとの色の違い、下ほど暗く（接地の陰）、地面の近くは土の色、上向きの面に少しだけ苔 */const base=new THREE.Color(h2p([0xa29c8e,0x968f80,0xaaa392,0x8f8a7c,0x9d9a8e])),soil=new THREE.Color(0x6e5a3e),moss=new THREE.Color(0x6f8a48);
  vcol(g,(c,x,y,z,ny)=>{const ao=.62+.38*clamp((y+.12)/.5,0,1);c.copy(base).multiplyScalar(ao*(.95+.05*Math.sin(x*7+z*5)));if(y<-.02)c.lerp(soil,clamp((-.02-y)/.14,0,1)*.6);const mo=clamp((ny-.62)*2.5,0,1)*clamp(.3+Math.sin(x*3+ph[0])*Math.cos(z*2.6)*.8,0,1)*.55;if(mo>0)c.lerp(moss,mo)});return g};
 const gRB=[rockGeo(0,3),rockGeo(0,2)],gRS=[rockGeo(0,2)],gPeb=[rockGeo(0,1)];
 const mRock=natMat({vc:1,r:.86,b:.022,s:.35,s2:.85,alb:.22,env:.4,ch:'b'});
 const RB=[[],[]],RSm=[[]],PB=[[]],bigs=[];
 const addBig=(x,z,s,ry)=>{const v=Math.floor(h2r()*2),sy=s*h2x(.75,1.05);RB[v].push({p:[x,-sy*h2x(.06,.16),z],s:[s,sy,s*h2x(.85,1.1)],r:[h2x(-.06,.06),ry,h2x(-.06,.06)]});bigs.push([x,z,s]);occ(x,z,s*.9)};
 const addSmall=(x,z,s)=>{if(nearHole(x,z,2.6))return;const v=0;RSm[v].push({p:[x,-s*h2x(.08,.2),z],s:[s,s*h2x(.7,1),s],r:[h2x(-.15,.15),h2r()*6.28,h2x(-.15,.15)]});occ(x,z,s*.8)};
 const addPeb=(x,z,s,c)=>{if(nearHole(x,z,2.3))return;PB[0].push({p:[x,-s*.2,z],s:[s,s*h2x(.5,.8),s*h2x(.7,1.2)],r:[0,h2r()*6.28,0],c:c??h2p([0xffffff,0xf2eee6,0xe6e0d4,0xd8d2c4])})};
 /* 既存の大岩（ステージ1の苔岩）と石：位置・大きさはそのまま。まわりに子の岩と小石を寄せる */
 for(const q of LK.stumps){if(q.moss)continue;const [x,,z]=q.p;addBig(x,z,1.12,q.r[1]);const n=1+Math.floor(h2r()*3);for(let k=0;k<n;k++){const a=q.r[1]+h2x(-1.2,1.2)+(k%2?3.1:0),d=h2x(1.2,1.7);addSmall(x+Math.cos(a)*d,z+Math.sin(a)*d,h2x(.28,.5))}for(let k=0;k<7;k++){const a=h2r()*6.28,d=h2x(1.3,2.4);addPeb(x+Math.cos(a)*d,z+Math.sin(a)*d,h2x(.05,.13))}}
 for(const q of LK.rock){const [x,,z]=q.p,s=Math.max(q.s[0],q.s[2]);if(nearHole(x,z,2.8))continue;s>.5?addBig(x,z,s*1.05,q.r[1]):addSmall(x,z,s*.95);const m=2+Math.floor(h2r()*4);for(let k=0;k<m;k++){const a=h2r()*6.28,d=s*h2x(1.3,2.2);addPeb(x+Math.cos(a)*d,z+Math.sin(a)*d,h2x(.04,.1))}}
 /* 小石帯：ゆるい曲線に沿って、大きさをばらつかせる（戦場の周縁だけ） */
 for(let b=0;b<7;b++){let x,z;do{x=h2x(-AX+3,AX-3);z=h2x(-AZ+3,AZ-3)}while(Math.max(Math.abs(x)/AX,Math.abs(z)/AZ)<.6||nearHole(x,z,4));let a=h2r()*6.28;for(let k=0;k<16;k++){a+=h2x(-.4,.4);x+=Math.cos(a)*.45;z+=Math.sin(a)*.45;addPeb(x+h2x(-.3,.3),z+h2x(-.3,.3),h2x(.04,.12)*(k%5===0?1.6:1))}}

 /* ---------- 境界：地形の盛り上がり（地面側）＋岩群＋植物群＋太い根＋倒木。同じ物を同じ間隔で並べない ---------- */
 const border=[];{let t=0;const per=2*(2*AX+2*AZ);while(t<per){const step=h2x(2.5,7.5);t+=step;let x,z,e=t;const W2=2*AX,H2=2*AZ;if(e<W2){x=-AX+e;z=-AZ}else if((e-=W2)<H2){x=AX;z=-AZ+e}else if((e-=H2)<W2){x=AX-e;z=AZ}else{e-=W2;x=-AX;z=AZ-e}
  const out=h2x(1.6,4.2),nx=Math.abs(z)>=AZ-.01?0:Math.sign(x),nz=Math.abs(z)>=AZ-.01?Math.sign(z):0;border.push([x+nx*out,z+nz*out,h2r()])}}
 for(const [x,z,r] of border){if(r<.28){addBig(x,z,h2x(.9,1.6),h2r()*6.28);for(let k=0;k<2;k++){const a=h2r()*6.28;addSmall(x+Math.cos(a)*1.6,z+Math.sin(a)*1.6,h2x(.3,.55))}}else if(r<.36)addSmall(x,z,h2x(.4,.7))}

 /* ---------- 倒木（境界の外側。戦場の中には置かない） ---------- */
 const logGeo=(L,rad,seed)=>{const seg=22,rs=14,P=[],U=[],idx=[];let q=seed;const R4=()=>(q=(q*16807)%2147483647)/2147483647;const brk=[],brk2=[];for(let k=0;k<=rs;k++){brk.push(R4()*.5);brk2.push(R4()*.35)}
  for(let i=0;i<=seg;i++){const t=i/seg,x=(t-.5)*L;const r=rad*(1-.18*t)*(1+.05*Math.sin(t*17+seed));for(let k=0;k<=rs;k++){const a=k/rs*6.2832;let rr=r*(1+.06*Math.sin(a*5+t*9)+.035*Math.sin(a*11));let xx=x;if(i===0)xx-=brk[k]*rad;if(i===seg)xx+=brk2[k]*rad;P.push(xx,Math.sin(a)*rr+Math.sin(t*3.1)*.06,Math.cos(a)*rr);U.push(k/rs*2,t*L/1.6)}}
  for(let i=0;i<seg;i++)for(let k=0;k<rs;k++){const a=i*(rs+1)+k,b=a+rs+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(idx);g.computeVertexNormals();
  const bark=new THREE.Color(0x7a5a3c),mo=new THREE.Color(0x6a8a44),dk=new THREE.Color(0x4a3624);vcol(g,(c,x,y,z,ny)=>{c.copy(bark).multiplyScalar(.75+.25*clamp((y+rad)/(rad*1.6),0,1));if(y<-rad*.55)c.lerp(dk,.5);const m=clamp((ny-.55)*2.2,0,1)*clamp(.45+Math.sin(x*1.3+seed)*.6,0,1);if(m>0)c.lerp(mo,m*.8)});
  /* 折れ口：内側の明るい木の色の面 */const cap=(x0,sgn)=>{const c=new THREE.CircleGeometry(rad*.93,rs);c.rotateY(sgn*Math.PI/2);c.translate(x0,0,0);return vcol(c,(cc,x,y,z)=>{const d=Math.hypot(y,z)/rad;cc.setHex(0xc8a070).multiplyScalar(.75+.25*Math.cos(d*14));cc.lerp(new THREE.Color(0x5a4028),clamp((d-.75)*4,0,1))})};
  return merge([g,cap(-L/2-rad*.2,-1),cap(L/2+rad*.15,1)])};
 const mLog=natMat({vc:1,r:.95,b:.04,s:1.8,s2:5,alb:.3,map:texBark,env:.4,ch:'g'});
 const logs=[];const LOGP=[[-AX-2.6,-AZ*.35,.3,5.2,.55],[AX*.35,AZ+3.2,1.75,4.4,.48],[AX+3,AZ*.55,-.9,3.6,.42]];
 for(const [x,z,ry,L,rd] of LOGP){const g=logGeo(L,rd,Math.floor(x*13+z*7)&255);const m=new THREE.Mesh(g,mLog);m.position.set(x,rd*.55,z);m.rotation.set(0,ry,h2x(-.04,.04));m.castShadow=true;m.receiveShadow=true;m.visible=false;S.add(m);HQ2.set.push(m);logs.push([x,z,ry,L,rd]);occ(x,z,L*.45)}
 /* 木片：倒木と根のまわりに少し */const chips=[];for(const [x,z,ry,L] of logs)for(let k=0;k<9;k++){const t=h2x(-.6,.6)*L,d=h2x(.6,1.6)*(h2r()<.5?1:-1);chips.push({p:[x+Math.cos(ry)*t-Math.sin(ry)*d*0,0.02,z-Math.sin(ry)*t+Math.cos(ry)*d],s:[h2x(.12,.3),h2x(.03,.06),h2x(.06,.12)],r:[h2x(-.2,.2),h2r()*6.28,h2x(-.3,.3)],c:h2p([0xc09060,0xa87a4a,0x8a6038])})}

 /* ---------- 根：形と通り道は今のまま。ねじれ（樹皮の溝をらせん状に）、地面との境は土色、環境光 ---------- */
 for(const m of LK.roots){const mh=m.userData.mH;if(!mh)continue;if(!m.userData.mQ){const q=mh.clone();q.envMap=ENV;q.envMapIntensity=.35;q.roughness=.9;q.bumpScale=.16;m.userData.mQ=q}
  if(!m.userData.uvQ){const g=m.geometry,U=g.attributes.uv,P=g.attributes.position,u2=new Float32Array(U.count*2);for(let i=0;i<U.count;i++){u2[i*2]=U.getX(i);u2[i*2+1]=U.getY(i)+U.getX(i)*.3*Math.max(1,(m.userData.L||4)/2.2)}m.userData.uvO=U;m.userData.uvQ=new THREE.BufferAttribute(u2,2);
   const C0=g.attributes.color,c2=new Float32Array(C0.count*3),soil=[.62,.5,.38];for(let i=0;i<C0.count;i++){const y=P.getY(i),k=clamp((y+.02)/.22,0,1),v=.5+.55*clamp((y+.12)/.32,0,1);c2[i*3]=v*(k+(1-k)*soil[0]*1.4);c2[i*3+1]=v*(k+(1-k)*soil[1]*1.4);c2[i*3+2]=v*(k+(1-k)*soil[2]*1.4)}m.userData.cO=C0;m.userData.cQ=new THREE.BufferAttribute(c2,3)}}
 /* 境界の太い根：森の側から戦場のふちへ伸び、先ほど細く、枝分かれして地面へ潜る（均一な管にしない） */
 const mRootB=natMat({vc:1,r:.92,b:.06,s:1.6,s2:5,alb:.35,map:texBark,env:.45,ch:'g'});
 const rootGeo=(pts,r0,r1,seed)=>{const cv=new THREE.CatmullRomCurve3(pts),L=cv.getLength(),N=Math.max(16,Math.round(L*5)),RS=9,P=[],U=[],idx=[];let q=seed;const fr=cv.computeFrenetFrames(N,false);
  for(let i=0;i<=N;i++){const t=i/N,c=cv.getPointAt(t),tg=cv.getTangentAt(t),sd=new V3(-tg.z,0,tg.x).normalize(),up=new V3().crossVectors(sd,tg).normalize();const r=(r1+(r0-r1)*Math.pow(1-t,1.4))*(1+.08*Math.sin(t*23+seed)+.05*Math.sin(t*61+seed*2));const tw=t*L*.9;
   for(let k=0;k<=RS;k++){const a=k/RS*6.2832,ca=Math.cos(a),sa=Math.sin(a);/* 断面は少しつぶれた楕円、下側は平ら */let ox=ca*r*1.12,oy=sa*r*.8;if(oy<-r*.3)oy=-r*.3+(oy+r*.3)*.3;P.push(c.x+sd.x*ox+up.x*oy,c.y+sd.y*ox+up.y*oy,c.z+sd.z*ox+up.z*oy);U.push(k/RS+tw*.12,t*L/1.4)}}
  for(let i=0;i<N;i++)for(let k=0;k<RS;k++){const a=i*(RS+1)+k,b=a+RS+1;idx.push(a,b,a+1,b,b+1,a+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(idx);g.computeVertexNormals();
  const bk=new THREE.Color(0x6e5034),soil=new THREE.Color(0x5a4630);vcol(g,(c,x,y)=>{c.copy(bk).multiplyScalar(.55+.5*clamp((y+.05)/.4,0,1));c.lerp(soil,clamp((.08-y)/.16,0,1)*.6)});return[g,cv]};
 const brt=[];const mkRootB=(x0,z0,ang,len,r0)=>{const pts=[];let x=x0,z=z0,a=ang;for(let k=0;k<=5;k++){const t=k/5;pts.push(new V3(x,r0*(.5-.9*t)-(k===5?r0*1.2:0),z));a+=h2x(-.35,.35);x+=Math.cos(a)*len/5;z+=Math.sin(a)*len/5}const [g,cv]=rootGeo(pts,r0,r0*.22,h2r()*9);const m=new THREE.Mesh(g,mRootB);m.castShadow=true;m.receiveShadow=true;m.visible=false;S.add(m);HQ2.set.push(m);brt.push(cv);
  /* 枝根：親の側面から、親より細く */for(let b=0;b<2;b++){const t=h2x(.25,.6),c=cv.getPointAt(t),tg=cv.getTangentAt(t),s=h2r()<.5?1:-1,ba=Math.atan2(tg.z,tg.x)+s*h2x(.6,1.1),bl=len*h2x(.25,.45),p2=[c.clone(),new V3(c.x+Math.cos(ba)*bl*.5,c.y*.4,c.z+Math.sin(ba)*bl*.5),new V3(c.x+Math.cos(ba)*bl,-r0*.3,c.z+Math.sin(ba)*bl)];const [g2,cv2]=rootGeo(p2,r0*.45,r0*.1,h2r()*9);const m2=new THREE.Mesh(g2,mRootB);m2.receiveShadow=true;m2.visible=false;S.add(m2);HQ2.set.push(m2);brt.push(cv2)}};
 [[-AX-7,AZ*.6,-.35,8,.7],[AX+7,-AZ*.45,3.0,9,.75],[-AX*.3,-AZ-7,1.25,7,.6],[AX*.62,AZ+6.5,-1.9,6.5,.55],[-AX-6,-AZ-4,.75,8,.65]].forEach(a=>mkRootB(...a));
 for(const cv of brt)for(let t=0;t<=1;t+=.05){const c=cv.getPointAt(t);RT.push([c.x,c.y,c.z,.3]);const k=Math.floor(c.x/3)+','+Math.floor(c.z/3);(RG[k]||(RG[k]=[])).push([c.x,c.y,c.z,.3])}

 /* ---------- 地面：大（ゆるい起伏と大きな色の変化）・中（踏み固め、土の盛り上がり、侵食、根元の変化）・小（法線・粗さ・色むら） ---------- */
 {const W=AX*2+64,D=AZ*2+56,geo=new THREE.PlaneGeometry(W,D,192,140);geo.rotateX(-Math.PI/2);const P=geo.attributes.position,cols=[],det=[],gcA=[],aoA=[],c=new THREE.Color();
  const A=new THREE.Color(0x92b656),B=new THREE.Color(0x6a9a42),Yg=new THREE.Color(0xaac466),DRY=new THREE.Color(0xb0a46c),TR=new THREE.Color(0xa89870),SOIL=new THREE.Color(0x8a7050),WET=new THREE.Color(0x5e5238),MOSS=new THREE.Color(0x5c8650),OUT=new THREE.Color(0x5c7a48),PATH=new THREE.Color(0xa88a5c),ERO=new THREE.Color(0x6a5040),INK=new THREE.Color(0x3c2c34);
  const nz=(x,z)=>Math.sin(x*.23+1.7)*Math.cos(z*.19-.3)*.6+Math.sin((x*.7+z)*.11+.4)*.5+Math.sin(x*.61-z*.53)*.22;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),d=edgeD(x,z),n=nz(x,z),n2=Math.sin(x*.09+1.3)*Math.cos(z*.11-.4)+Math.sin((x+z)*.05)*.6,n3=Math.sin(x*.17+2.1)*Math.cos(z*.14+.7)+Math.sin((x-z)*.06)*.7,e=Math.max(Math.abs(x)/AX,Math.abs(z)/AZ);
   /* 大：草の濃淡、乾いた所、土の見える所 */c.copy(A).lerp(B,clamp(.5+n*.75,0,1));if(n<-.3)c.lerp(Yg,clamp((-.3-n)*1.3,0,.5));if(n3>.85&&d<0)c.lerp(DRY,clamp((n3-.85)*1.3,0,.45));if(n2>.75&&d<0)c.lerp(SOIL,clamp((n2-.75)*1.6,0,.5));
   {const gd=Math.hypot(x-GROVE[0],(z-GROVE[1])*1.3);if(gd<GROVE[2]&&d<0)c.lerp(MOSS,clamp((GROVE[2]-gd)/6,0,.55))}
   /* 中：中央は踏み固められて明るく平ら（見通し）。周縁ほど情報量 */const cen=Math.max(0,1-e/.55);c.lerp(TR,cen*cen*.28*(.7+.3*Math.sin(x*.3+z*.2)));
   let y=0,dt=.45+.55*clamp((e-.35)/.5,0,1),ao=0,gcv=clamp(.6+n*.38,0,1)-cen*cen*.42-(n2>.6&&d<0?(n2-.6)*1.1:0)-(n3>.85&&d<0?.12:0);
   if(d>-1&&d<1.8){const k=d<0?(d+1):d>1?(1.8-d)/.8:1;c.lerp(PATH,k*.35);gcv-=k*.55}
   if(d>2.2){c.lerp(OUT,clamp((d-2.2)/5,0,.75));gcv+=clamp((d-2.2)/3,0,1)*.4;y=(Math.sin(x*.5)*Math.cos(z*.6)*.45+.45+Math.sin(x*.21+z*.17)*.35+Math.sin(x*1.3+z*.9)*.08)*clamp((d-2.2)/4,0,1);dt=1}
   else if(d<0)y=-.03*clamp(n2-.3,0,1)-.02*clamp(-n,0,1);
   /* 根：根元と根の両わきを土が少し盛り上げ、根が地面へ沈んで見える。湿った暗い土 */{const [rd,q]=rootNear(x,z);if(q&&rd<1.4){const k=1-clamp(rd/1.4,0,1);y+=(q[1]>-q[3]*.6?.07:.04)*k*k*(d<0?1:2);c.lerp(WET,k*.25);ao=Math.max(ao,k*k*.7);gcv-=k*.35;dt=Math.max(dt,.6+.4*k)}}
   /* 岩：岩の根元へ寄る土、暗い接地のかげり */for(const [bx,bz,bs] of bigs){const dd=Math.hypot(x-bx,z-bz)/bs;if(dd<2.2){const k=1-clamp((dd-.7)/1.5,0,1);y+=.06*k*k;c.lerp(WET,k*.2);ao=Math.max(ao,clamp(1.5-dd,0,1)*.8);gcv-=k*.35;dt=Math.max(dt,.5+.5*k)}}
   /* 倒木の下 */for(const [lx,lz,ry,L,rd] of logs){const dx=x-lx,dz=z-lz,u=dx*Math.cos(ry)-dz*Math.sin(ry),v=dx*Math.sin(ry)+dz*Math.cos(ry);const k=clamp(1-Math.max(Math.abs(u)-L*.5,0)/1.2,0,1)*clamp(1-(Math.abs(v)-rd)/1.4,0,1);if(k>0){ao=Math.max(ao,k*.7);gcv-=k*.4;c.lerp(WET,k*.2);c.multiplyScalar(1-.2*k);y+=.05*k}}
   /* 出現穴：地下から押し上げられて割れた土の輪。内側は深く沈み、外へ侵食の土色。不穏さはごく控えめ */for(const [hx,hz] of HS){const dx=x-hx,dz=z-hz,hd=Math.hypot(dx,dz);if(hd<4){const a=Math.atan2(dz,dx),ab=.8+.35*Math.max(0,Math.cos(a-hx*.7))+.1*Math.sin(a*5+hz);const rim=Math.exp(-Math.pow((hd-1.25*ab)/.42,2));y*=clamp((hd-2.3)/.6,0,1);if(hd<2.5)y-=.02;if(hd<1.7)y=-.02-.55*clamp((1.7-hd)/.55,0,1);c.lerp(ERO,clamp((3.6-hd)/2.6,0,1)*.55);if(hd<1.1)c.lerp(INK,clamp((1.1-hd)/.5,0,1)*.85);c.lerp(SOIL,rim*.35);gcv*=clamp((hd-1.3)/2.2,0,1);ao=Math.max(ao,clamp((1.25-hd)/.5,0,1));dt=Math.max(dt,.85)}}
   P.setY(i,y);cols.push(c.r,c.g,c.b);det.push(dt);gcA.push(clamp(gcv,0,1));aoA.push(ao)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.setAttribute('aDet',new THREE.Float32BufferAttribute(det,1));geo.setAttribute('aG',new THREE.Float32BufferAttribute(gcA,1));geo.setAttribute('aAO',new THREE.Float32BufferAttribute(aoA,1));geo.computeVertexNormals();
  /* 頂点のUVはワールド座標（4m で1回くり返し） */{const U=geo.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,P.getX(i)/4,-P.getZ(i)/4)}
  const {GS,SO}=groundTex();const LINs=THREE.ShaderChunk.color_fragment.slice(THREE.ShaderChunk.color_fragment.indexOf('#ifdef TONE_MAPPING')-1);
  const gm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,map:NTEX,normalMap:GN,normalScale:new THREE.Vector2(1,1),envMap:ENV,envMapIntensity:.35});
  gm.onBeforeCompile=sh=>{sh.uniforms.tGS={value:GS};sh.uniforms.tSO={value:SO};sh.vertexShader='attribute float aDet,aG,aAO;varying float vDet,vG,vAO;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDet=aDet;vG=aG;vAO=aAO;');
   sh.fragmentShader='varying float vDet,vG,vAO;uniform sampler2D tGS,tSO;float gM=1.;\n'+sh.fragmentShader
   .replace('#include <map_fragment>',`{vec4 nt=texture2D(map,vUv*.31),nt2=texture2D(map,vUv*1.7+.13);
 gM=smoothstep(vG-.2,vG+.2,1.-(nt.g*.6+nt2.r*.4));float gs=texture2D(tGS,vUv).r,so=texture2D(tSO,vUv*.85).r;
 vec3 soilC=mix(vec3(.7,.59,.43),vec3(.56,.46,.33),nt.b)*mix(vec3(1.),vColor.rgb*1.7,.22);vec3 grassC=vColor.rgb*(.64+gs*.68);
 diffuseColor.rgb=mix(soilC*(.62+so*.5),grassC,gM)*(.86+.28*nt.b)*(1.-vAO*.45);}`)
   .replace('#include <color_fragment>',LINs)
   .replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;','mapN.xy *= normalScale*mix(1.15,.35,gM)*(.35+vDet*.75);'))};gm.customProgramCacheKey=()=>'hq2ground';
  const g=new THREE.Mesh(geo,gm);g.receiveShadow=true;g.visible=false;S.add(g);HQ2.set.push(g);HQ2.ground=g}

 /* ---------- 草・葉：細い葉の群れ、弓なりの長い葉、広い葉のロゼット、若い芽、小さな丸い葉、シダ ---------- */
 const blade=(pos,col,o)=>{const {x,z,h,lean,ang,seg=4,bend=0,c0=.42,leaf=0,cup=.3}=o;const w=o.w*(leaf?1.1:1.7);const cs=Math.cos(ang),sn=Math.sin(ang),sx=-sn,sz=cs;const L=[];for(let i=0;i<=seg;i++){const t=i/seg;const ww=leaf?w*Math.pow(Math.sin(Math.PI*Math.min(1,t*.95+.05)),.75):w*Math.pow(1-t,.9);const ll=lean*t*t+bend*t*t*t;const cx=x+cs*ll,cz=z+sn*ll,y=h*t*(1-.35*(lean>h*.6?t:0))-(leaf?ll*ll*.18:0);const f=ww*cup;L.push([[cx+sx*ww,y-f*.3,cz+sz*ww],[cx,y+f*.2,cz],[cx-sx*ww,y-f*.3,cz-sz*ww],t])}
  const V=(p,t,k)=>{pos.push(...p);const b=(.18+c0*.82)+(1-(.18+c0*.82))*Math.pow(t,.8);col.push(b*k,b*k,b*k*(.9+.1*t))};
  for(let i=0;i<seg;i++){const a=L[i],b=L[i+1];V(a[0],a[3],.88);V(a[1],a[3],1);V(b[0],b[3],.88);V(a[1],a[3],1);V(b[1],b[3],1);V(b[0],b[3],.88);V(a[1],a[3],1);V(a[2],a[3],.96);V(b[1],b[3],1);V(a[2],a[3],.96);V(b[2],b[3],.96);V(b[1],b[3],1)}};
 const mkG=f=>{const pos=[],col=[];f(pos,col);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();/* 上向きに寄せた法線（草むらがまだらに暗くならない） */const N=g.attributes.normal;for(let i=0;i<N.count;i++){const nx=N.getX(i)*.45,ny=Math.abs(N.getY(i))*.5+.6,nz=N.getZ(i)*.45,l=Math.hypot(nx,ny,nz);N.setXYZ(i,nx/l,ny/l,nz/l)}g.computeBoundingSphere();return g};
 const pFine=(p,c,n,ox=0,oz=0)=>{for(let i=0;i<n;i++){const a=h2r()*6.28,r=h2r()*.22;blade(p,c,{x:ox+Math.cos(a)*r,z:oz+Math.sin(a)*r,h:h2x(.22,.48),w:h2x(.025,.045),lean:h2x(.04,.2),ang:a+h2x(-.6,.6),seg:3})}};
 const pLong=(p,c,n,ox=0,oz=0)=>{for(let i=0;i<n;i++){const a=i/n*6.28+h2r()*.8;blade(p,c,{x:ox+Math.cos(a)*.06,z:oz+Math.sin(a)*.06,h:h2x(.45,.75),w:h2x(.04,.06),lean:h2x(.3,.55),bend:h2x(.05,.2),ang:a,seg:4})}};
 const pRos=(p,c,n,ox=0,oz=0)=>{for(let i=0;i<n;i++){const a=i/n*6.28+h2r()*.5;blade(p,c,{x:ox,z:oz,h:h2x(.1,.18),w:h2x(.09,.13),lean:h2x(.28,.4),ang:a,seg:3,leaf:1,c0:.55,cup:.45})}};
 const pSprout=(p,c,ox=0,oz=0)=>{blade(p,c,{x:ox,z:oz,h:.16,w:.012,lean:.01,ang:0,seg:2});for(const s of[0,Math.PI])blade(p,c,{x:ox,z:oz,h:.04,w:.05,lean:.09,ang:s+h2r(),seg:2,leaf:1,c0:.7})};
 const pClover=(p,c,n,ox=0,oz=0)=>{for(let k=0;k<n;k++){const a=h2r()*6.28,r=h2r()*.2,x=ox+Math.cos(a)*r,z=oz+Math.sin(a)*r,h=h2x(.06,.14);blade(p,c,{x,z,h,w:.008,lean:.02,ang:a,seg:2,c0:.5});for(let l=0;l<3;l++)blade(p,c,{x,z,h:h*.05,w:.035,lean:.055,ang:l*2.09+a,seg:2,leaf:1,c0:.85,cup:.2})}};
 const pFern=(p,c,nf,np,ox=0,oz=0)=>{for(let f=0;f<nf;f++){const a=f/nf*6.28+h2r()*.6,L=h2x(.55,.85),cs=Math.cos(a),sn=Math.sin(a);blade(p,c,{x:ox,z:oz,h:L*.55,w:.012,lean:L*.7,ang:a,seg:3});for(let k=1;k<=np;k++){const t=k/(np+1),ll=L*.7*t*t,x=ox+cs*ll,z=oz+sn*ll,y=L*.55*t*(1-.35*t);for(const s of[-1,1]){const tp=[],tc=[];blade(tp,tc,{x,z,h:.02*(1-t),w:.03*(1.1-t),lean:.15*(1.1-t),ang:a+s*1.25,seg:2,leaf:1,c0:.6});for(let q=1;q<tp.length;q+=3)tp[q]+=y;p.push(...tp);c.push(...tc)}}}};
 /* 草の束は3種類の「まとまり」にして描画数を抑える（1つのまとまりに複数の草の種類を混ぜる） */
 const pBush=(p,c,n)=>{for(let i=0;i<n;i++){const t=i/n,a=i*2.399+h2r()*.4,y=t*.45+h2r()*.08,r=.08+(1-t)*.12;const tp=[],tc=[];blade(tp,tc,{x:Math.cos(a)*r,z:Math.sin(a)*r,h:h2x(.12,.22)*(1-t*.4),w:h2x(.11,.16),lean:h2x(.3,.48)*(1-t*.35),ang:a,seg:3,leaf:1,c0:.5+t*.3,cup:.5});for(let q=1;q<tp.length;q+=3)tp[q]+=y;p.push(...tp);c.push(...tc)}};
 const GG=[mkG((p,c)=>{pFine(p,c,8);pSprout(p,c,.24,.1);pClover(p,c,2,-.2,.16)}),mkG((p,c)=>{pLong(p,c,3);pFine(p,c,4,.16,-.1);pRos(p,c,4,-.18,.12)}),mkG((p,c)=>{pFern(p,c,3,4);pLong(p,c,2,.22,.1)}),mkG((p,c)=>{pBush(p,c,22)})];
 const mGrass=windMat(1),mFern=windMat(.6);
 const GL=[[],[],[],[]],GMAP=[0,1,1,0,0,2],GC=[0x8ab052,0x76a24a,0x9cbc5e,0x6a9446,0xa8b866,0x7fa868],LCs=[0x7aa452,0x88b05a,0x6c9a4a,0x94b862];
 const okG=(x,z,r=2.5)=>!nearHole(x,z,r)&&!(Math.abs(x-st[0])<2.2&&Math.abs(z-st[1])<2.2);
 const addG=(k,x,z,s)=>{s*=k===5?1.15:k===1||k===2?1.3:1.5;GL[GMAP[k]].push({p:[x,-.02,z],s:[s*h2x(.85,1.15),s*h2x(.75,1.2),s*h2x(.85,1.15)],r:[h2x(-.08,.08),h2r()*6.28,h2x(-.08,.08)],c:k===5?h2p([0x6a9a50,0x5e8c48,0x78a458]):k===2||k===4?h2p(LCs):h2p(GC)})};
 const nzG=(x,z)=>Math.sin(x*.23+1.7)*Math.cos(z*.19-.3)*.6+Math.sin((x*.7+z)*.11+.4)*.5+Math.sin(x*.61-z*.53)*.22;
 /* 群落の中心を先に決め、そのまわりに寄せる（一様にばらまかない）。中央は少なく、周縁と物のきわに多く */
 const colony=(x,z,n,rad,types)=>{for(let k=0;k<n;k++){const a=h2r()*6.28,d=rad*Math.sqrt(h2r());const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(!okG(px,pz))continue;const ty=h2p(types);addG(ty,px,pz,h2x(.75,1.25)*(1-.3*d/rad))}};
 for(let i=0;i<300;i++){const x=h2x(-AX-12,AX+12),z=h2x(-AZ-16,AZ+7),e=Math.max(Math.abs(x)/AX,Math.abs(z)/AZ),n=nzG(x,z);const pr=(e>1?.7:.12+.55*clamp((e-.4)/.6,0,1))*clamp(.6+n*.6,.2,1.2);if(h2r()>pr)continue;const big=e>.85;colony(x,z,big?Math.floor(h2x(8,16)):Math.floor(h2x(3,8)),big?h2x(1.2,2.4):h2x(.6,1.4),e>.95?[0,1,1,2,5]:n>.3?[0,0,2,4]:[0,0,1,3,4])}
 /* 中央にも、ごくまばらな短い草と若い芽（地面が平らな塗りに見えない程度） */for(let i=0;i<700;i++){const x=h2x(-AX,AX),z=h2x(-AZ,AZ);if(!okG(x,z))continue;const n=nzG(x,z);if(h2r()>.35+n*.4)continue;addG(h2r()<.6?0:h2r()<.5?4:3,x,z,h2x(.8,1.3))}
 /* 岩・根・倒木のきわ（物が地面から生えて見えるように） */for(const [x,z,s] of bigs){const m=3+Math.floor(h2r()*4);for(let k=0;k<m;k++){const a=h2r()*6.28,d=s*h2x(.85,1.25);if(okG(x+Math.cos(a)*d,z+Math.sin(a)*d))addG(h2p([0,1,2,0]),x+Math.cos(a)*d,z+Math.sin(a)*d,h2x(.7,1.1))}}
 for(let i=0;i<RT.length;i+=3){const q=RT[i];if(q[1]<-q[3]*.7||h2r()<.55)continue;const a=h2r()*6.28,d=q[3]+h2x(.15,.5);const x=q[0]+Math.cos(a)*d,z=q[2]+Math.sin(a)*d;if(okG(x,z))addG(h2p([0,2,3,4,1]),x,z,h2x(.6,1))}
 for(const [x,z,ry,L,rd] of logs)for(let k=0;k<14;k++){const t=h2x(-.6,.6)*L,s=h2r()<.5?1:-1,d=rd+h2x(.1,.7);addG(h2p([5,1,0,2]),x+Math.cos(ry)*t+Math.sin(ry)*d*s,z-Math.sin(ry)*t+Math.cos(ry)*d*s,h2x(.7,1.2))}
 /* 境界の植物群：シダと長い葉を厚めに（同じ物の列にしない） */for(const [x,z,r] of border){if(r<.28)continue;colony(x,z,Math.floor(h2x(6,14)),h2x(1,2.2),r<.6?[5,1,0,2]:[1,0,2,0,5])}
 /* 小さな花：白と淡い黄色、群落の中に少しだけ */{const pos=[],col=[];for(let k=0;k<5;k++){const a=k/5*6.28;blade(pos,col,{x:0,z:0,h:.012,w:.028,lean:.05,ang:a,seg:2,leaf:1,c0:1})}const stem=[];blade(stem,[],{x:0,z:0,h:.16,w:.006,lean:.02,ang:0,seg:2});const g=new THREE.BufferGeometry(),P2=[],C2=[];for(let i=0;i<pos.length;i+=3){P2.push(pos[i],pos[i+1]+.16,pos[i+2]);C2.push(1,1,1)}for(let i=0;i<stem.length;i+=3){P2.push(stem[i],stem[i+1],stem[i+2]);C2.push(.35,.6,.25)}g.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));g.computeVertexNormals();
  const F=[];for(const q of GL[0]){const e=Math.max(Math.abs(q.p[0])/AX,Math.abs(q.p[2])/AZ);if(h2r()<(e>.7?.09:.02))F.push({p:[q.p[0]+h2x(-.15,.15),-.01,q.p[2]+h2x(-.15,.15)],s:h2x(.8,1.2),r:[0,h2r()*6,0],c:h2p([0xfffaf0,0xfff3b8,0xf6eefc])})}chunkInst(g,mGrass,F)}

 /* ---------- キノコ：3種類。軸は根元が太く、少し曲がり、傘は半球でない。日陰・根元・倒木のそばに ---------- */
 const shroomGeo=(o)=>{const {h,r0,r1,bend,capR,capH,rim,tilt,cStem,cCap,cUnder,umbo=0,asym=.05,seg=10,spots=0}=o;const sp=[];const ns=seg>20?8:5;for(let i=0;i<=ns;i++){const t=i/ns;let r=r1+(r0-r1)*Math.pow(1-t,2.2);r*=1+(t<.15?(.15-t)*2.5:0);sp.push(new THREE.Vector2(r,t*h))}const sg=new THREE.LatheGeometry(sp,seg>20?12:7),P=sg.attributes.position;
  for(let i=0;i<P.count;i++){const y=P.getY(i),t=y/h;P.setX(i,P.getX(i)+bend*t*t)}sg.computeVertexNormals();vcol(sg,(c,x,y)=>{const t=y/h;c.setHex(cStem).multiplyScalar(.6+.4*clamp(t*1.6,0,1));if(t>.85)c.multiplyScalar(.85)});
  const cp=[];const N2=seg>20?12:5;for(let i=0;i<=N2;i++){const t=i/N2;/* 傘の断面：中心から縁へ。上面はなだらか、縁は少し巻き込む */const rr=capR*Math.sin(t*Math.PI/2)*(1+rim*.0),yy=capH*(Math.cos(t*Math.PI/2)*(1-umbo)+umbo*Math.exp(-t*t*30))-(t>.85?(t-.85)*capH*rim*5:0);cp.push(new THREE.Vector2(Math.max(.001,rr),yy))}
  for(let i=N2;i>=0;i-=(seg>20?2:N2)){const t=i/N2;cp.push(new THREE.Vector2(Math.max(.001,capR*.97*t),-capH*.12+capH*.1*t*t))}
  const cg=new THREE.LatheGeometry(cp,seg),Q=cg.attributes.position;for(let i=0;i<Q.count;i++){const x=Q.getX(i),z=Q.getZ(i),a=Math.atan2(z,x);const k=1+asym*Math.sin(a*2+1)+.03*Math.sin(a*7);Q.setXYZ(i,x*k,Q.getY(i)*(1+asym*Math.cos(a)),z*k)}cg.rotateZ(tilt);cg.translate(bend,h,0);cg.computeVertexNormals();
  const under=new THREE.Color(cUnder),cap=new THREE.Color(cCap);vcol(cg,(c,x,y,z,ny)=>{if(ny<-.2)c.copy(under).multiplyScalar(.8);else{c.copy(cap).multiplyScalar(.7+.36*Math.pow(clamp((y-h)/capH,0,1),.7));if(spots){const sp=Math.sin(x*4.6+1.1)*Math.sin(z*4.2+.4)+Math.sin((x-z)*3.1+y*4.)*.35;if(sp>.42&&ny>.1&&clamp((sp-.42)*5,0,1)>.5)c.setRGB(2,2,2)}}});return merge([sg,cg])};
 const SG=[shroomGeo({h:.32,r0:.05,r1:.032,bend:.05,capR:.13,capH:.09,rim:.6,tilt:.12,cStem:0xeee4d0,cCap:0x9a6a44,cUnder:0xd8c8a8,asym:.06}),
  shroomGeo({h:.55,r0:.05,r1:.028,bend:.1,capR:.24,capH:.07,rim:.3,tilt:-.08,cStem:0xf4eee2,cCap:0xe8dcc4,cUnder:0xcabaa0,umbo:.5,asym:.08}),
  shroomGeo({h:.16,r0:.08,r1:.06,bend:.02,capR:.15,capH:.12,rim:.8,tilt:.05,cStem:0xf2ead8,cCap:0xd8884a,cUnder:0xe8d0b0,asym:.04})];
 const mSh=natMat({vc:1,r:.55,b:.004,s:3,alb:.04,env:.5,key:'shroom'});
 mSh.onBeforeCompile=((f)=>sh=>{f(sh);sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
#ifdef USE_INSTANCING
{vec3 ip=instanceMatrix[3].xyz;float g=dapGust(ip.xz);float hh=max(position.y,0.);vec2 w=uDapW.xy;vec4 wp=instanceMatrix*vec4(transformed,1.);wp.xz+=w*g*.05*hh*hh*(1.+.5*sin(uDapA.x*7.+ip.x));mvPosition=modelViewMatrix*wp;gl_Position=projectionMatrix*mvPosition;}
#endif`)})(mSh.onBeforeCompile);
 const SL3=[[],[],[]];const addSh=(x,z,ty,n)=>{for(let k=0;k<n;k++){const a=h2r()*6.28,d=k?h2x(.08,.35):0,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(nearHole(px,pz,2.5))continue;SL3[ty===2?0:ty].push({p:[px,-.01,pz],s:h2x(.75,1.3)*(k?h2x(.6,1):1),r:[h2x(-.1,.1),h2r()*6.28,h2x(-.1,.1)],c:0xffffff})}};
 for(const [x,z,ry,L,rd] of logs)for(let k=0;k<4;k++){const t=h2x(-.45,.45)*L,s=h2r()<.5?1:-1;addSh(x+Math.cos(ry)*t+Math.sin(ry)*(rd+.15)*s,z-Math.sin(ry)*t+Math.cos(ry)*(rd+.15)*s,k%2?0:2,2+Math.floor(h2r()*3))}
 for(let i=0;i<RT.length;i+=9){const q=RT[i];if(h2r()<.7)continue;const e=Math.max(Math.abs(q[0])/AX,Math.abs(q[2])/AZ);if(e<.55)continue;addSh(q[0]+h2x(-.6,.6),q[2]+h2x(-.6,.6),h2r()<.6?0:1,1+Math.floor(h2r()*3))}
 for(let i=0;i<10;i++){const a=h2r()*6.28,d=GROVE[2]*Math.sqrt(h2r());addSh(GROVE[0]+Math.cos(a)*d,GROVE[1]+Math.sin(a)*d*.8,h2r()<.5?1:2,1+Math.floor(h2r()*2))}
 chunkInst(SG[0],mSh,SL3[0]);chunkInst(SG[1],mSh,SL3[1]);
 /* 胞子の林の大きなキノコ（当たり判定のある物）：位置・大きさ・色はそのまま。軸を曲げ、根元を広げ、傘を半球でない形に */
 {const gGS=shroomGeo({h:1.42,r0:.36,r1:.24,bend:.25,capR:.95,capH:.72,rim:.45,tilt:0,cStem:0xf4eee2,cCap:0xffffff,cUnder:0xd8ccb8,asym:.05,seg:30,spots:1});const L=LK.st.map((q,i)=>{const s=q.s[1]/1.5;return{p:[q.p[0],-.02,q.p[2]],s,r:[0,q.r[1],0],c:LK.cp[i].c}});const mG=natMat({vc:1,r:.42,b:0,s:1.2,alb:0,env:.7,key:'giant'});mG.onBeforeCompile=((f)=>sh=>{f(sh);sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif(color.r>1.5)vColor.xyz=vec3(1.,.97,.92);\n#endif')})(mG.onBeforeCompile);
  const L2=LK.ms.map((q,i)=>{const s=q.s[1]/.44*.31;return{p:[q.p[0],-.02,q.p[2]],s,r:[0,q.r[1],0],c:LK.mc[i].c}});chunkInst(gGS,mG,L.concat(L2),{shadow:1})}

 /* ---------- 小物：小石（上で配置）、落ち葉、土の塊、木片 ---------- */
 const lf=[];{const pos=[],col=[];blade(pos,col,{x:-.12,z:0,h:.004,w:.06,lean:.24,ang:0,seg:3,leaf:1,c0:.85,cup:.35});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const LC2=[0xb08a50,0x9a7444,0xc4a060,0x8a7a44,0xa0864e,0x7c8a48];const addL=(x,z)=>{if(nearHole(x,z,2.2))return;lf.push({p:[x,.012,z],s:h2x(.7,1.3),r:[h2x(-.25,.25),h2r()*6.28,h2x(-.25,.25)],c:h2p(LC2)})};
  for(const [x,z,s] of bigs)for(let k=0;k<6;k++){const a=h2r()*6.28,d=s*h2x(1,2);addL(x+Math.cos(a)*d,z+Math.sin(a)*d)}for(let i=0;i<RT.length;i+=4){const q=RT[i];if(h2r()<.5)addL(q[0]+h2x(-.7,.7),q[2]+h2x(-.7,.7))}
  for(let i=0;i<160;i++){const x=h2x(-AX-6,AX+6),z=h2x(-AZ-8,AZ+5),e=Math.max(Math.abs(x)/AX,Math.abs(z)/AZ);if(h2r()<clamp(e-.35,0,1))for(let k=0;k<4;k++)addL(x+h2x(-.6,.6),z+h2x(-.6,.6))}
  chunkInst(g,windMat(0),lf)}
 {const cl=[];const gC=rockGeo(0,1);vcol(gC,(c,x,y)=>{c.setRGB(1,1,1).multiplyScalar(.72+.35*clamp(y+.3,0,1))});const DEB=[];for(const [hx,hz] of HS)for(let k=0;k<5;k++){const a=h2r()*6.28,d=h2x(1.7,2.6);cl.push({p:[hx+Math.cos(a)*d,0,hz+Math.sin(a)*d],s:[h2x(.08,.18),h2x(.05,.1),h2x(.08,.16)],r:[0,h2r()*6,0],c:0x8a7050})}
  for(let i=0;i<RT.length;i+=6){const q=RT[i];if(h2r()<.4&&q[1]>-q[3]*.5){const a=h2r()*6.28;cl.push({p:[q[0]+Math.cos(a)*(q[3]+.25),0,q[2]+Math.sin(a)*(q[3]+.25)],s:[h2x(.06,.14),h2x(.04,.08),h2x(.06,.12)],r:[0,h2r()*6,0],c:0x7a6044})}}
  HQ2.deb=[gC,cl.concat(chips)]}
 gRB.forEach((g,k)=>chunkInst(g,mRock,RB[k],{shadow:1}));gRS.forEach((g,k)=>chunkInst(g,mRock,RSm[k]));gPeb.forEach((g,k)=>chunkInst(g,mRock,PB[k]));

 /* ---------- 出現穴：押し上げられて割れた土の板。草・岩・根・落ち葉は重ねない ---------- */
 /* 地下から押し上げられて割れた土の輪（専用の細かい円盤）。割れた土の板は外へ傾き、板の間に細い割れ目。中心は暗く深い */
 {const mHole=natMat({vc:1,r:.95,b:.03,s:1.6,s2:4.5,alb:.18,env:.3,key:'hole'}),[gC,L0]=HQ2.deb;
  HQ2.disks=[];HS.forEach(([hx,hz],hn)=>{const NR=18,NA=56,RM=2.5,P=[],Cc=[],idx=[],GL2=[],FA=[],rot=h2r()*6.28,ns=6+Math.floor(h2r()*3),cuts=[];let acc=0;for(let k=0;k<ns;k++){acc+=h2x(.6,1.4);cuts.push(acc)}cuts.forEach((v,k)=>cuts[k]=v/acc*6.2832);
   const tilts=cuts.map(()=>h2x(.6,1.25)),cols=cuts.map(()=>h2p([[.66,.54,.38],[.6,.48,.33],[.7,.57,.4]]));
   const seg=a=>{a=((a-rot)%6.2832+6.2832)%6.2832;for(let k=0;k<ns;k++)if(a<cuts[k])return [k,Math.min(a-(k?cuts[k-1]:0),cuts[k]-a)];return [0,0]};
   for(let i=0;i<=NR;i++){const r=Math.pow(i/NR,1.15)*RM;for(let j=0;j<NA;j++){const a=j/NA*6.2832,ab=.85+.3*Math.max(0,Math.cos(a-hx*.7))+.06*Math.sin(a*5+hz);const [k,da]=seg(a);const crack=Math.exp(-Math.pow(da*r/.085,2))*clamp((r-.85)/.2,0,1)*clamp((2-r)/.4,0,1);
    let y=0,c=[...cols[k]];if(r<.9){const t=clamp((.9-r)/.35,0,1);y=-.36*t*t*(3-2*t);const ink=clamp((1-r/.9),0,1);c=[.16-.06*ink,.11-.05*ink,.12-.03*ink]}else{const lift=.38*ab*tilts[k]*clamp((1.75-r)/.85,0,1)*clamp((r-.88)/.12,0,1);const fade=clamp((RM-r)/.75,0,1);y=lift*Math.pow(fade,.5)+.012-.08*crack;
     const g=clamp((r-1.7)/.7,0,1);c=c.map((v,q)=>v*(1-g)+[.55,.46,.33][q]*g);const dk=1-.78*crack-.3*clamp((1.15-r)/.25,0,1);c=c.map(v=>v*dk);if(r<1.2)c=[c[0]*.9+.02,c[1]*.85,c[2]*.95+.02]}
    P.push(hx+Math.cos(a)*r,y,hz+Math.sin(a)*r);Cc.push(...c);GL2.push(Math.max(crack*1.4,clamp((1.05-r)/.3,0,1)*(r>.55?1:.6)));FA.push(clamp((RM-r)/.7,0,1))}}
   for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const a=i*NA+j,b=i*NA+(j+1)%NA,c=(i+1)*NA+j,d=(i+1)*NA+(j+1)%NA;idx.push(a,b,c,b,d,c)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));const U=[];for(let q=0;q<P.length;q+=3)U.push(P[q]/3,P[q+2]/3);g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(idx);g.computeVertexNormals();
   g.setAttribute('aGl',new THREE.Float32BufferAttribute(GL2,1));g.setAttribute('aF',new THREE.Float32BufferAttribute(FA,1));const mm=mHole.clone();mm.userData.uG={value:0};const f0=mHole.onBeforeCompile;mm.onBeforeCompile=sh=>{f0(sh);sh.uniforms.uGlow=mm.userData.uG;sh.vertexShader='attribute float aGl,aF;varying float vGl,vF;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGl=aGl;vF=aF;');sh.fragmentShader='varying float vGl,vF;uniform float uGlow;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vF<1.){float n=texture2D(bumpMap,vDapW.xz*.55).g*.7+texture2D(bumpMap,vDapW.xz*1.3).b*.3;if(vF<n*1.15-.05)discard;}').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.62,.16,.85)*vGl*uGlow*1.8;')};mm.customProgramCacheKey=()=>'holeDisk';
   const m=new THREE.Mesh(g,mm);m.receiveShadow=true;m.castShadow=true;m.visible=false;S.add(m);HQ2.set.push(m);HQ2.disks.push([m,HSI[hn]])});
  chunkInst(gC,natMat({vc:1,r:.95,b:.02,s:2,alb:.15,env:.3,key:'deb'}),L0);HQ2.holePl=[]}
 /* 境界の外の低木（丸い玉の生け垣の代わり）：広い葉の大きな群れと、細い葉の束 */
 {for(const [x,z,r] of border){if(r<.28)continue;const n=2+Math.floor(h2r()*3);for(let k=0;k<n;k++){const px=x+h2x(-1.4,1.4),pz=z+h2x(-1.2,1.2),k2=h2r()<.6?3:h2r()<.5?1:2,sc=k2===3?h2x(1.6,2.6):k2===1?h2x(2,3.2):h2x(1.8,2.8);GL[k2].push({p:[px,-.05,pz],s:[sc,sc*h2x(.85,1.2),sc],r:[0,h2r()*6.28,0],c:h2p([0x5e8a44,0x6a9448,0x527c3e,0x749c50])})}}}
 GG.forEach((g,k)=>chunkInst(g,k>=2?mFern:mGrass,GL[k],{cs:16}));

 dustBuild();
 HQ2.stats={t:Math.round(performance.now()-t0),inst:HQ2.set.reduce((s,m)=>s+(m.count||1),0),meshes:HQ2.set.length};console.log('HQ2 built',JSON.stringify(HQ2.stats))}

/* ---------- 環境微粒子：暖かい土埃と花粉。上限つき、カメラのまわりで再利用。木漏れ日の明るい所に入った粒だけ少し見える ---------- */
let DUST=null;
function dustBuild(){const n=180,a=new Float32Array(n*4),p=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*4]=h2r();a[i*4+1]=h2r();a[i*4+2]=h2r();a[i*4+3]=h2r()}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aS',new THREE.BufferAttribute(a,4));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uDapA:{value:DAPA},uDapW:{value:DAPW},uC:{value:new V3()},uPx:{value:1},uK:{value:1}},
  vertexShader:`#include <common>
attribute vec4 aS;uniform vec3 uC;uniform float uPx;varying float vA;
void main(){float r=aS.w,t=uDapA.x;vec2 box=vec2(34.,26.);vec2 w=uDapW.xy;
 vec2 drift=w*t*(.1+.22*r)+vec2(sin(t*.21+r*40.),cos(t*.17+r*23.))*.5+vec2(sin(t*1.3+r*90.),cos(t*1.1+r*70.))*.06;
 vec2 xz=uC.xz+(fract((aS.xz*box+drift-uC.xz)/box)-.5)*box;
 float g=dapGust(xz);float y=.12+pow(aS.y,1.7)*2.4+sin(t*(.25+.2*r)+r*17.)*.18+g*.7*(1.-aS.y)*(.5+r);
 vec3 p=vec3(xz.x,y,xz.y);vDapW=p;
 float lit=1.-dapLeaf(p+vec3(0.,0.,0.));float dens=dapDens(p);float nearG=1.-smoothstep(.3,2.2,y);
 float beam=lit*smoothstep(.4,.9,dens)*(.55+.45*nearG);
 vA=(.02+.8*beam*beam)*(.5+.5*r);
 vec4 mv=modelViewMatrix*vec4(p,1.);float dz=-mv.z;vA*=smoothstep(3.,7.,dz)*(1.-smoothstep(22.,30.,dz));
 gl_PointSize=clamp((1.6+r*3.)*uPx*36./dz,1.5,11.*uPx);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float vA;uniform float uK;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.05,.5,d))*vA*uK;if(a<.004)discard;gl_FragColor=vec4(1.,.86,.6,a);}`});
 const P=new THREE.Points(g,m);P.frustumCulled=false;P.visible=false;P.renderOrder=3;S.add(P);DUST=P}

/* ---------- 表示の切り替え ---------- */
const HQ2L={sky:0xbfcbb0,sun:1.65,hemi:.36,hs:0xe8eef0,hg:0x7a6a4c,sc:0xfff0d8,fill:.16,rim:.26,fn:26,ff:70,exp:1.12};
let HZB=null;/* 丸い玉の生け垣・地面の花をHQ2の間だけ見えなくする（インスタンスを0倍に） */
function hq2Hedge(on){if(!HZB){HZB=[];S.traverse(o=>{if(!o.isInstancedMesh||o.geometry!==geoSL||HQ2.set.includes(o))return;if(o.count===LK.cp.length*5){const M=new THREE.Matrix4(),idx=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);idx.push([i,M.clone()])}HZB.push([o,idx]);return}const M=new THREE.Matrix4(),idx=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);const y=M.elements[13];if(y<1.0)idx.push([i,M.clone()])}if(idx.length)HZB.push([o,idx])})}
 const Z=new THREE.Matrix4().makeScale(0,0,0);for(const [o,idx] of HZB){for(const [i,M] of idx)o.setMatrixAt(i,on?Z:M);o.instanceMatrix.needsUpdate=true}}
function hq2Vis(on){for(const m of HQ2.set)m.visible=on;if(DUST)DUST.visible=on&&HQ2.dust&&!HQ2.low;
 for(const m of LK.hq)m.visible=!on&&LK.on;for(const m of LK.roots){const u=m.userData;if(!u.mQ)continue;m.material=on?u.mQ:(LK.on?u.mH:u.mO);m.geometry.setAttribute('uv',on?u.uvQ:u.uvO);m.geometry.setAttribute('color',on?u.cQ:u.cO)}
 hq2Hedge(on);if(typeof pollen!=='undefined')pollen.visible=!on;
 /* 穴：暗い3枚の形と侵食の模様は地面の形と色で置きかえる。割れ目の線は控えめに残し、出現直前の光（紫）はそのまま */
 HM.forEach((ms,i)=>{const use=HOK.has(i);ms.forEach((m,k)=>{if(k<3)m.visible=use&&!on;if(m.material&&m.material.map&&m.material.transparent&&m.material.blending===THREE.NormalBlending&&m.scale.x>7)m.visible=use&&!on})});
 for(const b of HBI)b.im.visible=on?false:b.im===LK.flapIm?!LK.on:LK.hq.includes(b.im)?LK.on:true}
function hq2Light(on){if(on){const L=HQ2L,lin=h=>new THREE.Color(h).convertSRGBToLinear();hemi.color.copy(lin(L.hs));hemi.groundColor.copy(lin(L.hg));sun.color.copy(lin(L.sc));sun.intensity=L.sun;hemi.intensity=L.hemi;fill.intensity=L.fill;rim.intensity=L.rim;S.fog.near=L.fn;S.fog.far=L.ff;S.fog.color.setHex(L.sky);S.background.copy(S.fog.color);
  R.toneMapping=THREE.CustomToneMapping;R.toneMappingExposure=L.exp;R.outputEncoding=THREE.sRGBEncoding;DAPA.w=HQ2.dap?1:0}
 else{R.toneMapping=THREE.NoToneMapping;R.outputEncoding=THREE.LinearEncoding;DAPA.w=0;LK.init=0;const v=LK.on;HQ2.on=false;applyLook(v)}}
/* 低品質：微粒子を止め、木漏れ日と風を止め、高品質側の飾りは影を落とさない（影の描画回数を減らす） */
function hq2Low(v){HQ2.low=!!v;for(const m of HQ2.chunks){const u=m.userData;if(u.cs0===undefined)u.cs0=m.castShadow;m.castShadow=u.cs0&&!HQ2.low}if(DUST)DUST.visible=HQ2.on&&HQ2.dust&&!HQ2.low}
function hq2Set(on){on=!!on;if(on&&!HQ2.built)hq2Build();HQ2.on=on;hq2Vis(on);hq2Light(on);HQ2.on=on;hq2UI()}
function hq2Stage(si){hq2Set(si===0&&!cfg.oldLook&&HQ2.want!==false)}
/* 画面に映る地面の範囲（カメラの4隅の視線と地面の交点）と、影の範囲にかかるかたまりだけ描く（遠くの地面の下まで描かない） */
const CUV=[[-1,-1],[1,-1],[1,1],[-1,1]].map(a=>new THREE.Vector3()),CUT=new THREE.Vector3();
function hq2Cull(){if(!HQ2.on)return;C.updateMatrixWorld();let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],i)=>{const v=CUV[i].set(a,b,.5).unproject(C).sub(C.position);const t=v.y<-1e-3?Math.min(60,-C.position.y/v.y):60;const x=C.position.x+v.x*t,z=C.position.z+v.z*t;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)});
 x0-=2;z0-=2;x1+=2;z1+=2;const sx=sun.target.position.x,sz=sun.target.position.z,s0=sx-17,s1=sx+17,t0=sz-17,t1=sz+17;let n=0;
 for(const m of HQ2.chunks){const b=m.userData.bb;const v=b[2]>=x0&&b[0]<=x1&&b[3]>=z0&&b[1]<=z1;const sh=m.castShadow&&b[2]>=s0&&b[0]<=s1&&b[3]>=t0&&b[1]<=t1;m.visible=v||sh;if(m.visible)n++}HQ2.nVis=n}
function hq2Tick(dt){hq2Cull();if(HQ2.on&&HQ2.disks)for(const [m,i] of HQ2.disks){const h=HG[i];m.material.userData.uG.value=h?Math.min(1.2,h.k*1.1+(h.mt.opacity>.12?.15:0)):0}C.getWorldPosition(CUT);const cxp=CUT.x,czp=CUT.z-8;windTick(dt,cxp,czp);if(DUST&&DUST.visible){DUST.material.uniforms.uC.value.set(cxp,0,czp);DUST.material.uniforms.uPx.value=R.getPixelRatio()}if(HQ2.perf)perfHud(dt);HQ2.ut=(HQ2.ut||0)+dt;if(HQ2.ut>.4){HQ2.ut=0;hq2UI()}}
/* ---------- 計測表示（iPhone実機で測る用）：平均FPS・最低FPS（直近2秒で一番長いフレーム）・フレーム時間・描画数・三角形数・テクスチャ数 ---------- */
const PH={f:[],t:0};function perfHud(dt){PH.f.push(dt);PH.t+=dt;if(PH.t<.5)return;const now=PH.f.slice(-150);const avg=now.reduce((a,b)=>a+b,0)/now.length,mx=Math.max(...now.slice(-120));PH.t=0;if(PH.f.length>300)PH.f=PH.f.slice(-150);
 const el=$('hq2P');if(el)el.textContent=`${(1/avg).toFixed(0)}fps 最低${(1/mx).toFixed(0)} ${(avg*1000).toFixed(1)}ms\n描画${HQI.calls} 三角${(HQI.tris/1000).toFixed(0)}k tex${R.info.memory.textures} 画素比${R.getPixelRatio().toFixed(2)}`}
/* ---------- 比較ボタンとQA設定（ステージ1のプレイ中だけ） ---------- */
function hq2UI(){const box=$('hq2Q');if(!box)return;const show=G&&G.stage===0&&!cfg.oldLook&&(state==='play'||state==='pause');box.classList.toggle('on',!!show);
 $('hq2T').textContent=HQ2.on?'高品質':'現在';$('hq2T').classList.toggle('hq',HQ2.on);for(const [id,k] of [['hq2D','dap'],['hq2U','dust'],['hq2L','low'],['hq2M','perf']]){const b=$(id);b.classList.toggle('off',!HQ2[k])}$('hq2P').style.display=HQ2.perf?'':'none'}
function hq2Wire(){const box=document.createElement('div');box.id='hq2Q';box.innerHTML='<button id="hq2T">高品質</button><button id="hq2O">QA</button><div id="hq2S"><button id="hq2D">木漏れ日</button><button id="hq2U">微粒子</button><button id="hq2L">低品質</button><button id="hq2M">計測</button></div><pre id="hq2P"></pre>';document.body.appendChild(box);
 const st=document.createElement('style');st.textContent=`#hq2Q{position:fixed;left:calc(env(safe-area-inset-left) + 64px);top:calc(env(safe-area-inset-top) + 8px);z-index:60;display:none;flex-direction:column;align-items:flex-start;gap:4px;font:700 11px sans-serif;pointer-events:auto}#hq2Q.on{display:flex}#hq2Q button{pointer-events:auto;border:2px solid #3a200d;border-radius:12px;background:#fff6dc;color:#3a200d;padding:4px 9px;font:700 11px sans-serif;margin-right:4px}#hq2Q #hq2T.hq{background:#8fca2a;color:#fff;text-shadow:0 1px 0 #3a200d}#hq2Q button.off{opacity:.5;text-decoration:line-through}#hq2S{display:none}#hq2Q.qa #hq2S{display:block}#hq2P{margin:0;padding:3px 6px;background:rgba(0,0,0,.55);color:#fff;border-radius:6px;font:600 10px monospace;white-space:pre}`;document.head.appendChild(st);
 const tap=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f();hq2UI()},{passive:false});
 tap('hq2T',()=>{HQ2.want=!HQ2.on;hq2Set(!HQ2.on)});tap('hq2O',()=>box.classList.toggle('qa'));tap('hq2D',()=>{HQ2.dap=!HQ2.dap;if(HQ2.on)DAPA.w=HQ2.dap?1:0});tap('hq2U',()=>{HQ2.dust=!HQ2.dust;if(DUST)DUST.visible=HQ2.on&&HQ2.dust&&!HQ2.low});tap('hq2L',()=>hq2Low(!HQ2.low));tap('hq2M',()=>{HQ2.perf=!HQ2.perf;PH.f=[]});
 for(const ev of['pointerup','pointermove','touchstart','touchend'])box.addEventListener(ev,e=>e.stopPropagation(),{passive:true});HQ2.ready=true}
hq2Wire();
window.HQ2DBG={hq2Low,DAPA,DAPW,HQ2,HWIND,hq2Set,hq2Build,get DUST(){return DUST},HQI,HQ2L,hq2Light};
