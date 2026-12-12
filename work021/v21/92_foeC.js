/* ---------- 0.21.1 #3：敵キャラC（トビツル）の造形を作り直す（今の形：とげのある灰青のツル・あざ色の食虫つぼみ・大きな一つ目） ----------
   ・3つの輪の積み重ねをやめ、地面から1本のツルがらせんに巻き上がって頭を支える。とげと小さな葉
   ・頭は上あご（ドーム）と下あご（受け皿）の二枚貝のような捕食器官。唇のふち、内向きの歯、口の奥、根元のがく
   ・目は上あごの上に（瞳の追従はそのまま）
   ・部品数 46 → 約8。能力・数値・判定・突進・予兆はそのまま */
{const {add,fin,outl,mt}=FA,C=h=>new THREE.Color(h),V=THREE.Vector3;
 const VN=C(0x4a6660),VN2=C(0x3a524e),TH=C(0xd8d0b8),LF=C(0x5a7a50),BR=C(0x5a3a6a),BR2=C(0x7a5090),SPOT=C(0x3a2448),LIP=C(0x3a1e3a),MAW=C(0x2a0f20),TOOTH=C(0xe8e2cc);
 const gS=new THREE.SphereGeometry(1,16,10),gSs=new THREE.SphereGeometry(1,8,6),gCn=new THREE.ConeGeometry(1,1,6),gT=new THREE.TorusGeometry(1,.12,6,22);
 /* ツル：根元の輪から、らせんに巻き上がって頭の下（y≈.72）へ */
 const vine={p:[],n:[],c:[],i:[]},vo={p:[],n:[],c:[],i:[]};{const P=[];for(let k=0;k<=24;k++){const t=k/24,a=t*Math.PI*2*1.15+.6,r=.2*(1-t*.6);P.push(new V(Math.cos(a)*r,-.04+t*.78,Math.sin(a)*r))}
  const cv=new THREE.CatmullRomCurve3(P),tg=new THREE.TubeGeometry(cv,48,.085,7,false);{const R=tg.attributes.position;for(let k=0;k<R.count;k++){const sg=Math.floor(k/8)/48,c=cv.getPoint(sg),f=1.45-.6*sg;R.setXYZ(k,c.x+(R.getX(k)-c.x)*f,c.y+(R.getY(k)-c.y)*f,c.z+(R.getZ(k)-c.z)*f)}tg.computeVertexNormals()}
  add(vine,tg,new THREE.Matrix4(),(v,n)=>VN.clone().lerp(VN2,.5+.5*Math.sin(v.y*30)).multiplyScalar(.85+.3*Math.max(0,n.y)));add(vo,tg,new THREE.Matrix4(),VN);
  /* 根元：土に刺さる付け根のふくらみ＋短い根 */{const c=cv.getPoint(0);add(vine,gS,mt([c.x,.0,c.z],[.17,.08,.17]),VN2)}for(let k=0;k<5;k++){const a=k/5*6.283+.4;add(vine,gSs,mt([Math.cos(a)*.2,.03,Math.sin(a)*.2],[.13,.045,.055],[0,-a,0]),VN2)}
  /* とげ：外向き */for(let k=2;k<23;k+=2){const t=k/24,c=cv.getPoint(t),tn=cv.getTangent(t),out=new V(c.x,0,c.z).normalize(),dir=out.clone().add(new V(0,.35,0)).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),dir),m=new THREE.Matrix4().compose(c.clone().addScaledVector(dir,.08),q,new V(.035,.13,.035));add(vine,gCn,m,TH)}
  /* 小さな葉2枚 */for(const t of[.3,.62]){const c=cv.getPoint(t),out=new V(c.x,0,c.z).normalize(),a=Math.atan2(out.x,out.z);add(vine,gS,mt([c.x+out.x*.16,c.y+.03,c.z+out.z*.16],[.055,.014,.17],[-.45,a,0]),(v,n)=>LF.clone().multiplyScalar(.8+.35*Math.max(0,n.y)))}}
 /* 頭（hd の座標。元と同じ高さ .86） */
 const hd={p:[],n:[],c:[],i:[]},ho={p:[],n:[],c:[],i:[]};
 const brCol=(v,n)=>{const s=Math.sin(v.x*23+v.z*17)*Math.sin(v.y*19-v.x*7);const c=BR.clone().lerp(BR2,Math.max(0,n.y)*.45);if(s>.55)c.lerp(SPOT,.6);/* あざのような斑点 */return c.multiplyScalar(.85+.2*Math.max(0,n.y))};
 add(hd,gS,mt([0,.1,0],[.37,.25,.37]),brCol);add(ho,gS,mt([0,.1,0],[.37,.25,.37]),BR)/* 上あご */;
 add(hd,gS,mt([0,-.13,.02],[.34,.17,.34]),brCol);add(ho,gS,mt([0,-.13,.02],[.34,.17,.34]),BR)/* 下あご */;
 add(hd,gS,mt([0,-.01,0],[.32,.06,.32]),MAW)/* 口の奥 */;add(hd,gT,mt([0,-.005,0],[.33,.33,.05],[Math.PI/2,0,0]),LIP)/* 唇のふち */;
 for(let k=0;k<9;k++){const a=(k/8-.5)*2.4,x=Math.sin(a)*.3,z=Math.cos(a)*.3+.04;add(hd,gCn,mt([x,.035,z],[.026,.07,.026],[Math.PI,0,0]),TOOTH);add(hd,gCn,mt([x*.95,-.035,z*.95],[.022,.06,.022]),TOOTH)}
 /* がく：根元の5枚（ツルの色）、外へ反る */for(let k=0;k<5;k++){const a=k/5*6.283;add(hd,gCn,mt([Math.cos(a)*.24,-.27,Math.sin(a)*.24],[.07,.17,.03],[Math.PI-.7,-a+Math.PI/2,0]),(v,n)=>VN.clone().multiplyScalar(.85+.3*Math.max(0,n.y)))}
 FA.Cg={vine:fin(vine),vineO:outl(fin(vo),.022),hd:fin(hd),hdO:outl(fin(ho),.026),mV:(()=>{const m=TM(0xffffff);m.vertexColors=true;return m})()}}
FA.rebuildC=e=>{if(!e||e.type!=='charger'||e._fa)return;e._fa=1;const D=FA.Cg,mat=e.mat,bd=e.bd,hd=e.hd;if(!hd)return;mat.vertexColors=true;mat.color.setHex(0xffffff);mat.needsUpdate=true;
 const eyeSet=new Set(e.eyes||[]);for(const c of [...bd.children])if(c!==hd)bd.remove(c);for(const c of [...hd.children])if(!eyeSet.has(c))hd.remove(c);
 const v=new THREE.Mesh(D.vine,D.mV);v.castShadow=true;bd.add(v);bd.add(new THREE.Mesh(D.vineO,OUT));
 const h=new THREE.Mesh(D.hd,mat);h.castShadow=true;hd.add(h);hd.add(new THREE.Mesh(D.hdO,OUT));for(const gE of e.eyes||[]){gE.position.y+=.06;gE.position.z-=.02}e.segs=[]};
{const _mk=mkEnemy;mkEnemy=function(){const e=_mk.apply(this,arguments);try{FA.rebuildC(e)}catch(x){console.warn('FC',x)}return e}}
