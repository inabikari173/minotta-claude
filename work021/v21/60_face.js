/* ==== 0.21 #2・#8 主人公シリーズ共通：瞬きと場面別の表情 ====
   共通の表情コントローラー HX。各モデルは「目・口・体」の部品と、表情ごとの小さなデータ（XD）だけを持つ。
   新しい主人公を足す時は HX.reg(モデル, {body:true}) を呼ぶだけでよい（目＝左右対の顔パーツ、口＝中央の顔パーツを自動で見つける） */
const XD={/* 目[横,縦]・口[横,縦]・体の前傾・弾み */
 normal:{e:[1,1],m:[1,1],lean:0,bob:0},
 attack:{e:[1.04,.74],m:[.85,.7],lean:.09,bob:0},
 hurt:{e:[1.14,.2],m:[1.25,.55],lean:-.16,bob:0,sq:.12},
 joy:{e:[1.06,.48],m:[1.18,1.45],lean:-.04,bob:.07},
 crisis:{e:[.93,1.12],m:[.72,.55],lean:.04,bob:0,shake:.012},
 grow:{e:[1.16,1.24],m:[1.2,1.5],lean:-.08,bob:.04},
 down:{e:[1.06,.42],m:[.8,.45],lean:-.22,bob:0}};/* 0.21.1：ダウンは後ろへ倒れ、目を半分開けて顔が見える */
const XP={down:6,grow:6,hurt:5,joy:4,attack:3,crisis:2,normal:1};
const HX={L:[],
 reg(g,o){if(!g||g.userData.hx)return g;const F=[];g.traverse(x=>{if(x.isMesh&&x.material&&x.material.isMeshBasicMaterial&&x.material.map&&x.material.alphaTest>0)F.push(x)});
  const by={};for(const m of F){(by[m.material.uuid]=by[m.material.uuid]||[]).push(m)}const eyes=[],mouth=[];
  const ctr=m=>{const gg=m.geometry;gg.computeBoundingBox();const c=new THREE.Vector3();gg.boundingBox.getCenter(c);if(c.lengthSq()>1e-6){m.geometry=gg.clone();m.geometry.translate(-c.x,-c.y,-c.z);m.position.add(c)}return m};
  for(const k in by){const L=by[k];if(L.length===2)L.forEach(m=>eyes.push({m:ctr(m)}));else if(L.length===1)mouth.push({m:ctr(L[0])})}
  for(const e of eyes.concat(mouth))e.s0=e.m.scale.clone();
  const st={g,eyes,mouth,body:!!(o&&o.body),src:(o&&o.src)||null,ex:'normal',exT:0,lock:0,bl:2.5+Math.random()*3.5,bk:0,dbl:0,k:{e:[1,1],m:[1,1],lean:0,bob:0},t:Math.random()*10,r0:g.rotation.x,y0:g.position.y,x0:g.position.x};
  g.userData.hx=st;this.L.push(st);return g},
 /* 外から一時的な表情を出す（被弾・喜び・タッチ反応など）。優先度の低いものは高いものを上書きしない */
 set(g,ex,dur){const s=g&&g.userData.hx;if(!s)return;if(s.exT>0&&XP[s.ex]>XP[ex])return;s.ex=ex;s.exT=dur||1},
 rebase(g){const s=g&&g.userData.hx;if(!s)return;for(const e of s.eyes.concat(s.mouth))e.s0=e.m.scale.clone()},
 tick(dt){for(const s of this.L){const g=s.g;if(!g.visible||!g.parent)continue;let vis=true;for(let p=g;p;p=p.parent)if(!p.visible){vis=false;break}if(!vis)continue;
  if(s.skip&&s.skip())continue;s.t+=dt;
  let ex='normal';if(s.exT>0){s.exT-=dt;ex=s.ex}const base=s.src?s.src(s):'normal';if(XP[base]>=XP[ex]||s.exT<=0)ex=XP[base]>XP[ex]||s.exT<=0?base:ex;
  s.lastEx=ex;if(s.mx&&s.mxEx!==ex){s.mxEx=ex;try{s.mx(ex)}catch(x){}}const D=XD[ex]||XD.normal,K=s.k,f=1-Math.exp(-dt*(ex==='hurt'?22:10));for(let i=0;i<2;i++){K.e[i]+=(D.e[i]-K.e[i])*f;K.m[i]+=(D.m[i]-K.m[i])*f}K.lean+=(D.lean-K.lean)*f;K.bob+=((D.bob||0)-K.bob)*f;
  /* 瞬き：2.5〜6秒のランダムな間隔、ときどき二度。別の表情の間は止める。表情が終わったら閉じ目を残さない */
  let bl=0;const canBlink=ex==='normal'||ex==='crisis';if(canBlink){s.bl-=dt;if(s.bl<=0&&s.bk<=0){s.bk=.16;s.dbl=Math.random()<.22?1:0;s.bl=2.5+Math.random()*3.5}}else{s.bk=0;s.dbl=0;s.bl=Math.max(s.bl,.8)}
  if(s.bk>0){s.bk-=dt;const u=1-s.bk/.16;bl=Math.sin(Math.min(1,Math.max(0,u))*Math.PI);if(s.bk<=0&&s.dbl){s.dbl=0;s.bk=.2;s.bl=Math.max(s.bl,1.2)}}
  const ey=K.e[1]*(1-.92*bl),ex2=K.e[0]*(1+.06*bl);for(const e of s.eyes)e.m.scale.set(e.s0.x*ex2,e.s0.y*Math.max(.06,ey),e.s0.z);for(const m of s.mouth)m.m.scale.set(m.s0.x*K.m[0],m.s0.y*K.m[1],m.s0.z);
  if(s.body){g.rotation.x=s.r0+K.lean;const sh=D.shake?Math.sin(s.t*60)*D.shake:0;g.position.y=s.y0+Math.abs(Math.sin(s.t*7))*K.bob;g.position.x=s.x0+sh}}}};
/* ゲーム中の主人公の状態から表情を決める：ダウン・変身 ＞ 被弾 ＞ 喜び ＞ 攻撃・集中 ＞ 危機 ＞ 通常 */
const HXG={life:null,gs:null,fireK:0,joyT:0,growT:0,hurtT:0,st:''};
function hxGame(){if(!G||!G.p||state==='zukan'||state==='title')return'normal';const p=G.p;if(state==='down'||p.life<=0)return'down';if(HXG.growT>0)return'grow';if(HXG.hurtT>0)return'hurt';if(HXG.joyT>0)return'joy';if(HXG.fireK>.5)return'attack';if(p.life<ML()*.3)return'crisis';return'normal'}
V21F.push(dt=>{if(G&&G.p&&state!=='title'){const p=G.p;
  if(HXG.life!=null&&p.life<HXG.life-.01&&state==='play')HXG.hurtT=.38;HXG.life=p.life;
  if(HXG.gs!=null&&(p.gs||0)>HXG.gs){HXG.growT=1.1;HXG.joyT=2}HXG.gs=p.gs||0;
  if(state!==HXG.st){if(state==='lvpre'||state==='levelup'||state==='clear')HXG.joyT=1.4;HXG.st=state}
  const firing=state==='play'&&(p.rd||0)>0;HXG.fireK=Math.max(0,Math.min(1,HXG.fireK+(firing?dt*6:-dt*2.5)));/* 連射中も表情は保ったまま（点滅させない） */
  for(const k of['hurtT','joyT','growT'])HXG[k]=Math.max(0,HXG[k]-dt)}
 else{HXG.life=null;HXG.gs=null}
 HX.tick(dt)});
/* 登録：ゲーム中の主人公（ナッツ・形態A・形態B）、図鑑・起動画面の模型（作られるたびに登録） */
{const gameSkip=()=>state==='gstart'||!!(typeof GS!=='undefined'&&GS&&GS.wake);
 for(const k of['n0','u2','f3'])if(PM[k])HX.reg(PM[k],{body:true,src:hxGame});for(const k of['n0','u2','f3'])if(PM[k])PM[k].userData.hx.skip=()=>state==='gstart'||state==='title'||(ZK&&false);
 const _m1=mkNut2;mkNut2=function(){const g=_m1.apply(this,arguments);HX.reg(g);g.userData.hx.skip=()=>!!(ZK&&ZK.mode==='wake'&&ZK.nut2===g&&ZK.wt<WAKE_T);return g};
 const _m2=mkUnripe2;mkUnripe2=function(o){const g=_m2.apply(this,arguments);HX.reg(g);return g};
 if(NUT2)mkNut2();if(UN2)HX.reg(UN2)}
