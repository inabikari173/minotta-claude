/* ---------- 0.21.1 #3：敵キャラE（カッサラ）の造形を作り直す（今の形：炭色の毛玉・光る目4つ・背中の灰色の袋） ----------
   ・毛玉：丸い体に、外向きの毛束（とがった房）を全周に。上は少し明るく、下は暗く
   ・短い足2本で地面に立つ。片腕を肩ごしに回して袋の口をつかむ
   ・袋：口をしばった布袋（ひも・しわ）。盗むと大きくなって青く光るのはそのまま（e.hd の拡大と発光）
   ・光る目4つ・口の位置はそのまま。部品数 約30 → 約8 */
{const {add,fin,outl,mt}=FA,C=h=>new THREE.Color(h),V=THREE.Vector3;
 const FUR=C(0x34304a),FUR2=C(0x4a4462),FURD=C(0x1e1b2c),MAW=C(0x1a0e18),TOOTH=C(0xe8e2cc),FOOT=C(0x262236);
 const gS=new THREE.SphereGeometry(1,16,10),gSs=new THREE.SphereGeometry(1,8,6),gT5=new THREE.SphereGeometry(1,6,4),gCn=new THREE.ConeGeometry(1,1,5);
 const bd={p:[],n:[],c:[],i:[]},bo={p:[],n:[],c:[],i:[]};
 const furC=(v,n)=>FUR.clone().lerp(n.y>0?FUR2:FURD,Math.abs(n.y)*.55).multiplyScalar(.85+.2*Math.max(0,n.y));
 /* 体（元：.4×.36×.42 中心 y .42） */add(bd,gS,mt([0,.42,0],[.4,.36,.42]),furC);add(bo,gS,mt([0,.42,0],[.43,.385,.45]),FUR);
 /* 毛束：黄金角で全周に、やわらかい房（細長いだ円）を外向き・少し下向きに（顔の前は短く） */{const N=150;for(let k=0;k<N;k++){const y=1-2*(k+.5)/N,r=Math.sqrt(1-y*y),a=k*2.39996;const d=new V(Math.cos(a)*r,y,Math.sin(a)*r);if(d.y<-.6)continue;const face=d.z>.42&&d.y>-.5&&d.y<.7;if(face)continue;const L=.1+.05*((k*7)%5)/5;const p=new V(d.x*.4,.42+d.y*.36,d.z*.42);const q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().add(new V(0,-.95,0)).normalize());const m=new THREE.Matrix4().compose(p.addScaledVector(d,.01),q,new V(.055,L,.03));add(bd,gT5,m,(v,n)=>FUR.clone().lerp(n.y>0?FUR2:FURD,.25+.45*Math.abs(n.y)).multiplyScalar(.95))}}
 /* 足：短い2本、地面に接地 */for(const s of[-1,1]){add(bd,gS,mt([s*.17,.1,.04],[.08,.12,.08]),FOOT);add(bd,gS,mt([s*.18,.03,.1],[.1,.04,.13]),FOOT);add(bo,gS,mt([s*.18,.03,.1],[.12,.06,.15]),FOOT)}
 /* 腕：右肩から袋の口へ */{const cv=new THREE.CatmullRomCurve3([new V(.3,.55,.1),new V(.32,.78,-.05),new V(.14,.9,-.24),new V(.02,.94,-.32)]);add(bd,new THREE.TubeGeometry(cv,10,.055,6,false),new THREE.Matrix4(),furC);add(bd,gS,mt([.02,.94,-.32],[.07,.06,.07]),FURD)}
 /* 口（元の maw 位置 0,.3,.38 幅.1 高さ.03） */add(bd,gS,mt([0,.3,.39],[.11,.04,.04]),MAW);for(let k=0;k<3;k++){const u=(k+.5)/3*2-1;add(bd,gCn,mt([u*.08,.32,.41],[.022,.045,.022],[Math.PI,0,0]),TOOTH)}
 /* 袋（e.hd のジオメトリ。元は単位球を .3×.32×.26 に拡大して使う → 単位サイズで作る） */
 const sk={p:[],n:[],c:[],i:[]},SK=C(0xffffff);
 {const g=new THREE.SphereGeometry(1,18,12),P=g.attributes.position;for(let k=0;k<P.count;k++){let x=P.getX(k),y=P.getY(k),z=P.getZ(k);const a=Math.atan2(x,z);/* 下がふくらみ、上がすぼまる＋しわ */const w=(1-.35*Math.max(0,y))*(1+.05*Math.sin(a*7+y*4));x*=w;z*=w;if(y<-.6)y=-.6-(y+.6)*.6;P.setXYZ(k,x,y,z)}g.computeVertexNormals();
  add(sk,g,new THREE.Matrix4(),(v,n)=>SK.clone().multiplyScalar(.78+.22*Math.max(0,n.y)+.06*Math.sin(Math.atan2(v.x,v.z)*7)));
  /* しばった口とひも */add(sk,gS,mt([0,.98,0],[.28,.16,.28]),(v,n)=>SK.clone().multiplyScalar(.7));add(sk,new THREE.TorusGeometry(.32,.07,5,14),mt([0,.86,0],[1,1,1],[Math.PI/2,0,0]),C(0xc8b89a));
  for(const s of[-1,1])add(sk,gSs,mt([s*.1,1.14,0],[.08,.16,.07],[0,0,-s*.6]),SK.clone().multiplyScalar(.82))}
 FA.Eg={bd:fin(bd),bdO:outl(fin(bo),.025),sack:fin(sk)}}
FA.rebuildE=e=>{if(!e||e.type!=='thief'||e._fa)return;e._fa=1;const D=FA.Eg,mat=e.mat,bd=e.bd,sack=e.hd;if(!sack)return;mat.vertexColors=true;mat.color.setHex(0xffffff);mat.needsUpdate=true;
 for(const c of [...bd.children])if(c!==sack&&c.material!==mGlowE)bd.remove(c);
 const b=new THREE.Mesh(D.bd,mat);b.castShadow=true;bd.add(b);bd.add(new THREE.Mesh(D.bdO,OUT));
 for(const c of [...sack.children])sack.remove(c);sack.geometry=D.sack;sack.material.vertexColors=true;sack.material.needsUpdate=true;sack.castShadow=true;sack.position.y=.62;
 const o=new THREE.Mesh(D.sack,OUT);o.scale.setScalar(1.09);sack.add(o)};
{const _mk=mkEnemy;mkEnemy=function(){const e=_mk.apply(this,arguments);try{FA.rebuildE(e)}catch(x){console.warn('FE',x)}return e}}
