/* ---------- 0.21.7 P0：最終ボス（と中ボス）の戦いを止めない・見失わない・理不尽に削られない ----------
   1) 画面外：ボスが画面外に1.0秒いたら、主人公の方へ速く戻ってくる（戻るまで）。突進は主人公を5以上追い越したら止める。
      画面外にいる間は、主人公の足元に赤い矢印（ボスの方向・遠いほど長い）を地面に出す。
   2) 連続被弾：ボス由来のダメージ（体・脚・突進・地面たたき・根の突き上げ）は、前のボス由来の被弾から1.5秒は受けない。
      ボスの体への接触の無敵時間 0.8秒→1.3秒。根の突き上げの予告は最短1.5秒（以前は最短1.25秒）。
   3) 見やすさ：ボスの体が主人公の手前に重なる所は網目に抜く（主人公だけを対象。ボス自身や予告は消さない）。 */
const BS2={grace:1.5,offT:1.0};
{const isBossSrc=s=>!!s&&(s.startsWith(ET.boss.name)||s.startsWith(FBOSS.name));
 const _hp=hurtPlayer;hurtPlayer=function(d,sx,sz,src,charge,invT,kb){const p=G&&G.p;if(p&&isBossSrc(src)){if(G.time-(G._bh??-99)<BS2.grace)return;if(invT===.8)invT=1.3}
  const i0=p?p.inv:0,l0=p?p.life:0;const r=_hp.call(this,d,sx,sz,src,charge,invT,kb);if(p&&isBossSrc(src)&&(p.inv>i0||p.life<l0))G._bh=G.time;return r};
 /* 地面の矢印 */
 const arM=new THREE.MeshBasicMaterial({color:0xff3a4a,transparent:true,opacity:.0,depthWrite:false,depthTest:false});
 const arG=(()=>{const s=new THREE.Shape();s.moveTo(0,.62);s.lineTo(.42,.05);s.lineTo(.16,.1);s.lineTo(.16,-.5);s.lineTo(-.16,-.5);s.lineTo(-.16,.1);s.lineTo(-.42,.05);s.closePath();const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g})();
 const ar=new THREE.Mesh(arG,arM);ar.renderOrder=995;ar.visible=false;S.add(ar);BS2.ar=ar;
 const _ai=ET.boss.ai;ET.boss.ai=function(e,dt,dx,dz,d){const st0=e.st,t0=e.t;if(e.final&&e.st==='chase'&&e.phz===1&&e._sm0&&e.cd<=dt*2&&(e.sm||0)<=0&&G.safe<=0&&G.enemies.filter(o=>o.type==='basic').length<3){e.st='summon';e.t=1.5;se('warn');e.m.rotation.y=Math.atan2(dx,dz);return}const r=_ai.apply(this,arguments);try{const p=G.p;
   /* 根の突き上げの予告を最短1.5秒に */if(e.st==='windR'&&(st0!=='windR'||t0<=dt+1e-6)&&e.t<1.5){e.t=1.5;e.rwT=1.5}
   /* 突進が主人公を大きく追い越したら止める */if(e.st==='dashC'){const ax=Math.sin(e.fa),az=Math.cos(e.fa),past=(e.x-p.x)*ax+(e.z-p.z)*az;if(past>5){e.st=e.seq&&e.seq.length?'chase':'rec';e.t=e.seq&&e.seq.length?0:1;if(e.seq&&e.seq.length)e.cd=.35}}
   /* 0.21.8：ボスはしっかり攻めてくる。追跡中の攻撃までの待ちを約35%短く。最終ボスは第1段階から雑魚を呼び、呼ぶ間隔10秒→7秒、最終段階は4体 */
   if(e.st==='chase'){e.cd-=dt*.35*(e.final?1:1)}
   if(e.final){if(e._sm0==null){e._sm0=1;e.sm=Math.max(e.sm||0,7)}if(st0==='summon'&&e.st!=='summon'){e.sm=7;if(e.phz>=3&&G.pend){const q=G.pend.filter(o=>o.type==='basic').slice(-3);if(q.length){const a=Math.random()*6.283,x=Math.max(-AX+2,Math.min(AX-2,e.x+Math.cos(a)*4)),z=Math.max(-AZ+2,Math.min(AZ-2,e.z+Math.sin(a)*4));const r0=q[0].m,ring=r0.clone();ring.material=r0.material.clone();ring.position.set(x,0,z);S.add(ring);G.pend.push({m:ring,type:'basic',x,z,t:.9})}}}}
   /* 画面外 */const on=onScreen(e.x,e.z,.02);e.offB=on?0:(e.offB||0)+dt;G._bOffMax=Math.max(G._bOffMax||0,e.offB);
   if(e.offB>BS2.offT&&(e.st==='chase'||e.st==='rec'||e.st==='stun')){if(e.st!=='chase'){e.st='chase';e.cd=Math.max(e.cd||0,.6)}const l=Math.hypot(p.x-e.x,p.z-e.z)||1;if(l>4){const v=Math.max(7,e.T.spd*4)*dt;e.x+=(p.x-e.x)/l*v;e.z+=(p.z-e.z)/l*v;e.m.rotation.y=Math.atan2(p.x-e.x,p.z-e.z)}}
   }catch(x){}return r};
 V21F.push(()=>{if(!G||!G.enemies||state!=='play'&&state!=='resuming'){ar.visible=false;return}const b=G.enemies.find(e=>e.type==='boss'&&e.hp>0);if(!b||(b.offB||0)<.15){arM.opacity=Math.max(0,arM.opacity-.08);ar.visible=arM.opacity>0;return}
  const p=G.p,a=Math.atan2(b.x-p.x,b.z-p.z),dist=Math.hypot(b.x-p.x,b.z-p.z);ar.visible=true;arM.opacity=Math.min(.85,arM.opacity+.1)*(.75+.25*Math.sin(performance.now()/120));
  ar.position.set(p.x+Math.sin(a)*1.9,.08,p.z+Math.cos(a)*1.9);ar.rotation.y=a+Math.PI;ar.scale.set(1.2,1,1.2*(1+Math.min(1.2,dist/18)));/* 遠いほど長い */
  const wind=/^wind/.test(b.st);arM.color.setHex(wind?0xffd040:0xff3a4a)});
 /* ボスの体が主人公の手前に重なる所を網目に抜く（主人公＝uTg[0]だけ） */
 const seeP=m=>{if(!m||m.userData.sp)return m;m.userData.sp=1;const prev=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(prev)prev.call(m,sh,r);sh.uniforms.uCam=STU.uCam;sh.uniforms.uTg=STU.uTg;
   sh.vertexShader='varying vec3 vWP2;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 w4=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nw4=instanceMatrix*w4;\n#endif\nvWP2=(modelMatrix*w4).xyz;}');
   sh.fragmentShader='varying vec3 vWP2;uniform vec3 uCam;uniform vec4 uTg[10];\n'+sh.fragmentShader.replace('void main() {','void main() {\n{vec4 g=uTg[0];if(g.w>0.){vec3 v=g.xyz-uCam;float L=length(v);vec3 d=v/L;vec3 q=vWP2-uCam;float t=dot(q,d);if(t>0.&&t<L-.8){float pp=length(q-d*t);float R=1.35;if(pp<R){vec2 f=mod(floor(gl_FragCoord.xy),2.);float k=pp/R;bool keep=k<.55?(f.x+f.y>1.5):k<.8?(f.x==f.y):true;if(!keep)discard;}}}}')};
  m.customProgramCacheKey=()=>'seeP'+(prev?prev.toString().length:0);m.needsUpdate=true;return m};
 BS2.seeP=seeP;const OUTP=seeP(OUT.clone());
 const fix=e=>{if(!e||e.type!=='boss'||e._sp)return;e._sp=1;const mm=new Map();e.m.traverse(o=>{if(!o.isMesh||!o.material||o.userData.fa)return;if(o.material===OUT){o.material=OUTP;return}const m=o.material;if(m.transparent||m.isMeshBasicMaterial)return;if(!mm.has(m))mm.set(m,seeP(m.userData.st?m.clone():m));o.material=mm.get(m)})};
 V21F.push(()=>{if(G&&G.enemies)for(const e of G.enemies)if(e.type==='boss'&&!e._sp)try{fix(e)}catch(x){}})
 /* P1-6：主人公のまわりの前景を抜く範囲を少し広げる（1.5→1.85）。網目の中心ほど強く抜け、外側は自然に残る */
 V21F.push(()=>{try{const T=STU.uTg.value;if(G&&G.p&&state!=='title'&&T[0].w>0)T[0].w=1.85}catch(x){}})}
