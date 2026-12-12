/* ---------- 0.21.1 #3：敵キャラD（ミツメダケ）の造形を作り直す（今の形：灰紫のかさにいぼ・柄に縦3つの目・よだれの垂れる口） ----------
   ・柄：根元がふくらんで土に食い込むつぼ（つば）付きの柄。縦の繊維のすじ。少し前かがみ
   ・かさ：ふちが内側へ巻いた厚いかさ。裏に放射状のひだ。いぼは大小をばらつかせて上面に
   ・口：唇のふちと奥の暗さ。歯はそのまま上下に。よだれは口の端から垂れる
   ・目（3つ）とかさの拡大（ため）はそのまま。部品数 約30 → 約6 */
{const {add,fin,outl,mt}=FA,C=h=>new THREE.Color(h),V=THREE.Vector3;
 const ST=C(0x988f86),ST2=C(0x7a7068),STD=C(0x6a6058),CAP=C(0x76688a),CAP2=C(0x8c7ea0),CAPD=C(0x4e4462),GILL=C(0x463c50),GILL2=C(0x6a5e70),WART=C(0xd8cfe0),MAW=C(0x2a1424),LIP=C(0x5a4250),TOOTH=C(0xe8e2cc),DROOL=C(0xb8e070);
 const gS=new THREE.SphereGeometry(1,16,10),gSs=new THREE.SphereGeometry(1,8,6),gCn=new THREE.ConeGeometry(1,1,6);
 const lathe=(pts,n)=>{const g=new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),n);g.computeVertexNormals();/* 継ぎ目の法線をそろえる（縦の線が出ないように） */const N=g.attributes.normal,m=pts.length;for(let j=0;j<m;j++){const a=j,b=n*m+j,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}return g};
 /* 柄（bd 座標）：元の円柱 半径.32 高さ.74 を、根元ふくらみ＋くびれ＋上で少し開く形に */
 const bd={p:[],n:[],c:[],i:[]},bo={p:[],n:[],c:[],i:[]};
 const stem=lathe([[0,1],[.24,1],[.25,.86],[.27,.79],[.37,.71],[.34,.65],[.29,.62],[.31,.5],[.32,.3],[.36,.14],[.42,.05],[.4,-.03],[0,-.03]].reverse(),20);
 const sm=mt([0,0,0],[1,1,1],[0,0,.08]);
 add(bd,stem,sm,(v,n)=>{const a=Math.atan2(v.x,v.z),f=.5+.5*Math.sin(a*14+v.y*3);const c=ST.clone().lerp(ST2,f*.5);if(v.y<.16)c.lerp(STD,(.16-v.y)/.16*.7);return c.multiplyScalar(.82+.22*Math.max(0,n.z*.5+n.y*.5))});add(bo,stem,sm,ST);
 /* 口（元の maw 位置 0,.18,.33 幅.14 高さ.045） */add(bd,gS,mt([0,.18,.31],[.15,.055,.05]),MAW);add(bd,gS,mt([0,.18,.3],[.18,.075,.045]),LIP);
 for(let k=0;k<3;k++){const u=(k+.5)/3*2-1;add(bd,gCn,mt([u*.11,.205,.345],[.03,.055,.03],[Math.PI,0,0]),TOOTH);add(bd,gCn,mt([u*.11,.155,.345],[.028,.05,.028]),TOOTH)}
 /* よだれ：口の端からしずく */add(bd,gSs,mt([.08,.12,.35],[.025,.06,.025]),DROOL);add(bd,gSs,mt([.085,.05,.35],[.03,.035,.03]),DROOL);
 /* 根元：土に食い込む菌糸の小さなこぶ */for(let k=0;k<6;k++){const a=k/6*6.283+.3;add(bd,gSs,mt([Math.cos(a)*.42,.02,Math.sin(a)*.42],[.09,.04,.06],[0,-a,0]),STD)}
 /* かさ（cap 座標。元：.66×.36 の楕円＋裏 .6×.08） */
 const cp={p:[],n:[],c:[],i:[]},co={p:[],n:[],c:[],i:[]};
 const capG=lathe([[0,.36],[.22,.34],[.42,.27],[.58,.15],[.67,.02],[.66,-.07],[.6,-.1],[.52,-.06]].reverse(),28);
 const capC=(v,n)=>{const c=CAP.clone().lerp(CAP2,Math.max(0,n.y)*.5);const r=Math.hypot(v.x,v.z);if(r>.55)c.lerp(CAPD,(r-.55)/.12*.5);return c.multiplyScalar(.85+.2*Math.max(0,n.y))};
 add(cp,capG,new THREE.Matrix4(),capC);add(co,capG,new THREE.Matrix4(),CAP);
 /* 裏：ひだ（放射状の明暗）。柄に向かってすぼまる */const gill=lathe([[.53,-.06],[.4,-.09],[.24,-.1],[.1,-.07],[0,-.06]],40);add(cp,gill,new THREE.Matrix4(),(v,n)=>{const a=Math.atan2(v.x,v.z);return GILL.clone().lerp(GILL2,Math.pow(.5+.5*Math.cos(a*40),3)*.8)});
 /* いぼ：大小ばらつき、表面に半分埋める */{let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let k=0;k<11;k++){const a=k/11*6.283+R()*.4,r=.12+R()*.42,h=.36*Math.sqrt(Math.max(0,1-(r/.67)**2))-.01,sz=.045+R()*.04;add(cp,gSs,mt([Math.cos(a)*r,h,Math.sin(a)*r],[sz,sz*.6,sz]),(v,n)=>WART.clone().multiplyScalar(.85+.2*Math.max(0,n.y)))}}
 FA.Dg={bd:fin(bd),bdO:outl(fin(bo),.024),cap:fin(cp),capO:outl(fin(co),.026)}}
FA.rebuildD=e=>{if(!e||e.type!=='thrower'||e._fa)return;e._fa=1;const D=FA.Dg,mat=e.mat,bd=e.bd,cap=e.hd;if(!cap)return;mat.vertexColors=true;mat.color.setHex(0xffffff);mat.needsUpdate=true;
 const eyeSet=new Set(e.eyes||[]);for(const c of [...bd.children])if(c!==cap&&!eyeSet.has(c))bd.remove(c);for(const c of [...cap.children])cap.remove(c);
 const s=new THREE.Mesh(D.bd,mat);s.castShadow=true;bd.add(s);bd.add(new THREE.Mesh(D.bdO,OUT));
 const h=new THREE.Mesh(D.cap,mat);h.castShadow=true;cap.add(h);cap.add(new THREE.Mesh(D.capO,OUT));cap.position.y=.9;
 /* 目は柄の表面に少し埋める（柄が細い所に合わせる） */for(const gE of e.eyes||[]){gE.position.z-=.02}};
{const _mk=mkEnemy;mkEnemy=function(){const e=_mk.apply(this,arguments);try{FA.rebuildD(e)}catch(x){console.warn('FD',x)}return e}}
