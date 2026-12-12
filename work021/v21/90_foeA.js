/* ---------- 0.21.1 #3：敵キャラA（ムシャメ）の造形を作り直す（今の形：紫の芋虫・3つ目・4節を維持） ----------
   ・節は長めの楕円体を重ねてつなげ、節の間に暗いくびれ（ひだ）、下に明るい腹、各節に短い腹脚 → 接地と重心
   ・頭は一回り大きく、首のひだで胴と区切る。3つの目はまぶた状のくぼみ（ソケット）に収める
   ・口：暗い口の中、上下の唇、歯、左右の大あご（かむ器官）
   ・色は頂点色で1つの材質にまとめ、節ごとに「体1つ＋輪郭1つ」（部品数 51→約20、三角形はほぼ同じ）
   ・能力・数値・当たり判定・移動速度・攻撃はそのまま（見た目だけ）。図鑑・カットイン・本編は同じ mkEnemy の個体 */
const FA={};
{const V=THREE.Vector3,M4=THREE.Matrix4;
 /* 位置・法線・頂点色だけの形を、変換と色をつけてまとめる */
 const add=(acc,geo,m,col)=>{const g=geo.index?geo:geo;const P=g.attributes.position,N=g.attributes.normal,base=acc.p.length/3,nm=new THREE.Matrix3().getNormalMatrix(m),v=new V(),n=new V();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();acc.p.push(v.x,v.y,v.z);acc.n.push(n.x,n.y,n.z);const c=typeof col==='function'?col(v,n):col;acc.c.push(c.r,c.g,c.b)}
  if(g.index)for(const k of g.index.array)acc.i.push(k+base);else for(let k=0;k<P.count;k++)acc.i.push(k+base)};
 const fin=acc=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(acc.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(acc.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(acc.c,3));g.setIndex(acc.i);g.computeBoundingSphere();g.computeBoundingBox();return g};
 const outl=(g,w)=>{const o=g.clone();o.deleteAttribute('color');const P=o.attributes.position,N=o.attributes.normal;for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)+N.getX(i)*w,P.getY(i)+N.getY(i)*w,P.getZ(i)+N.getZ(i)*w);return o};
 const mt=(p,s,r)=>{const m=new M4();m.compose(new V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r||[0,0,0]))),new V(...s));return m};
 FA.add=add;FA.fin=fin;FA.outl=outl;FA.mt=mt;
 const C=h=>new THREE.Color(h);const BODY=C(0x5c5682),BODY2=C(0x4e486c),FOLD=C(0x332d4a),BELLY=C(0x857aa0),DARK=C(0x3a2a3a),LIGHT=C(0xb48ab8),MAW=C(0x2a0f20),LIP=C(0x4c3a5e),TOOTH=C(0xe8e2cc),FANG=C(0xd8cfb6);
 const gS=new THREE.SphereGeometry(1,16,10),gSs=new THREE.SphereGeometry(1,10,7),gT=new THREE.TorusGeometry(1,.16,6,18),gCn=new THREE.ConeGeometry(1,1,6);
 /* 体の上を少し明るく、下を暗く（ステージの光と合わせる） */const shade=(c)=>(v,n)=>c.clone().multiplyScalar(.86+.2*Math.max(0,n.y));
 const SEG=[[.36,.38,.3],[.31,.33,-.12],[.27,.29,-.45],[.21,.23,-.72]];/* 半径・中心の高さ・節のz（元の配置と同じ） */
 FA.seg=SEG.map(([r,y],i)=>{const a={p:[],n:[],c:[],i:[]};const head=i===0;
  /* 胴：前後に長い楕円体（隣の節と重なってつながる）。上の色は少し明るい */
  const zl=r*(head?1.02:1.24),bodyCol=(v,n)=>{const ez=Math.abs(v.z)/zl;/* 節の前後の端は暗く＝くびれのひだ */return (i%2?BODY2:BODY).clone().lerp(LIGHT,Math.max(0,n.y)*.08).lerp(FOLD,head?0:Math.max(0,(ez-.62)/.38)*.85).multiplyScalar(.88+.16*Math.max(0,n.y))};
  const ol={p:[],n:[],c:[],i:[]};add(ol,gS,mt([0,y,0],[r,r*.9,zl]),BODY);
  add(a,gS,mt([0,y,0],[r,r*.9,zl]),bodyCol);
  /* 腹：下側の明るい帯 */add(a,gS,mt([0,y-r*.5,r*.02],[r*.8,r*.42,r*(head?.85:1.1)]),shade(BELLY));
  /* 腹脚：短い2本が地面に着く */for(const s of[-1,1])add(a,gSs,mt([s*r*.62,.06,head?-.05:0],[.075,.07,.1]),shade(DARK));
  if(!head){/* 背中のとげ毛とこぶ（元の目印を残す） */for(let k=0;k<3;k++)add(a,gCn,mt([(k-1)*.08,y+r*.92+.05,0],[.026,.15,.026],[0,0,(k-1)*.4]),DARK);for(const s of[-1,1])add(a,gSs,mt([s*r*.55,y+r*.62,0],[.065,.05,.065]),shade(LIGHT))}
  else{/* 目のくぼみ（まぶた）：体の色で、目の後ろに少し大きく */for(const [x,yy,z,sz] of[[-.15,.52,.24,.1],[.17,.5,.25,.075],[.02,.68,.18,.06]])add(a,gS,mt([x,yy,z-.02],[sz*1.32,sz*1.36,sz*.78]),(v,n)=>BODY.clone().lerp(LIGHT,.25).multiplyScalar(.9+.15*Math.max(0,n.y)));
   /* 口：暗い口の中、上下の唇、歯、左右の大あご */add(a,gS,mt([0,.28,.31],[.17,.075,.07]),MAW);add(a,gT,mt([0,.285,.33],[.175,.085,.1]),LIP);
   for(let k=0;k<4;k++){const u=(k+.5)/4*2-1;add(a,gCn,mt([u*.13,.32,.36],[.028,.06,.028],[Math.PI,0,0]),TOOTH);add(a,gCn,mt([u*.11,.245,.355],[.024,.05,.024]),TOOTH)}
   for(const s of[-1,1]){add(a,gCn,mt([s*.2,.24,.33],[.04,.17,.04],[1.25,0,-s*.55]),shade(FANG));add(a,gSs,mt([s*.205,.26,.29],[.06,.055,.06]),shade(DARK))}}
  const g=fin(a);return {g,o:outl(fin(ol),.03)}});
 const mL=TM(0xffffff);mL.vertexColors=true;FA.mL=mL;}
/* 作り直し：元の節（グループ）と目（瞳の追従）・材質（被弾・予兆の光）はそのまま使い、中の部品だけを入れ替える */
FA.rebuild=e=>{if(!e||e.type!=='basic'||!e.segs||e._fa)return;e._fa=1;const mat=e.mat;mat.vertexColors=true;mat.color.setHex(0xffffff);mat.needsUpdate=true;
 const eyeSet=new Set(e.eyes||[]);
 e.segs.forEach((sg,i)=>{for(const c of [...sg.children])if(!eyeSet.has(c))sg.remove(c);const d=FA.seg[i];if(!d)return;const m=new THREE.Mesh(d.g,mat);m.castShadow=true;m.receiveShadow=true;sg.add(m);const o=new THREE.Mesh(d.o,OUT);sg.add(o)});
 /* 目：白目を少し前へ出し、まぶたのくぼみに収める（瞳の追従はそのまま） */for(const gE of e.eyes||[])gE.position.z+=.015};
{const _mk=mkEnemy;mkEnemy=function(){const e=_mk.apply(this,arguments);try{FA.rebuild(e)}catch(x){console.warn('FA',x)}return e}}
/* 移動時のうねり：節ごとに少しひねり、上下に伸び縮み（元の左右・上下の波に足す。毎フレーム値から作り直すので積み重ならない） */
V21F.push(()=>{if(!G||!G.enemies)return;for(const e of G.enemies){if(e.type!=='basic'||!e._fa||!e.segs)continue;const mv=e.st==='chase'?1:.35;e.segs.forEach((sg,i)=>{const w=Math.sin(e.ph-i*1.2);sg.rotation.y=w*.16*mv;sg.rotation.x=(i?Math.cos(e.ph-i*1.2)*.05:-.04)*mv;sg.scale.set(1-.04*w*mv,1+.06*w*mv,1+.05*w*mv)})}});
