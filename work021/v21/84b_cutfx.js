/* 0.21.8：カットインを専用の映像に。
   ・敵はゲーム中の体ではなく、カットイン専用の新しい体を毎回作って映す（いつも同じ角度・同じ動き。顔は必ず手前）
   ・カメラは少し引いた所から斜めに回り込みながら寄る
   ・敵は「ため → 前へ乗り出して威嚇」、ボスは「身を起こして震える」、主人公は「跳ねて決めポーズ」
   ・うしろから色つきの縁の光（敵は紫、ボスは赤紫、主人公は暖かい色） */
{const _cp=cutPut;cutPut=function(c){if(c&&c.en&&c.ref&&state!=='zukan'){const fin=c.en.final||c.ref==='fboss';c=Object.assign({},c,{en:null,ref:fin?'fboss':c.ref})}return _cp.call(this,c)};
 const rim=new THREE.DirectionalLight(0xc070ff,0);rim.position.set(0,2.5,-5);CS.add(rim);const rim2=new THREE.DirectionalLight(0xc070ff,0);rim2.position.set(4,1.5,-3);CS.add(rim2);
 const BL=CS.children.filter(l=>l.isLight&&l!==rim&&l!==rim2).map(l=>[l,l.intensity]);
 const ease=x=>{x=Math.min(1,Math.max(0,x));return 1-Math.pow(1-x,3)},bump=(t,a,b)=>t<a||t>b?0:Math.sin((t-a)/(b-a)*Math.PI);
 const _r=R.render.bind(R);R.render=function(s,c){if(s!==CS||c!==CC||state!=='cutin'||!cutSub||state==='zukan')return _r(s,c);const v=cutSub,o=v.obj,t=v.t||0,P=v.pose||{ly:.5};
  const H=Math.max(v.h,v.hm||0),T=new THREE.Vector3(0,H*(P.ly||.5),0);const p0=c.position.clone(),q0=c.quaternion.clone();
  /* カメラ：引き → 回り込みながら寄る、そのあとゆっくり漂う */const e=ease(t/.7),a=(.32*(1-e)+.05*Math.sin(t*.7))*(v.kind==='hero'?-1:1),f=1.3-.3*e+.02*Math.sin(t*.9);
  const d=p0.clone().sub(T);d.applyAxisAngle(new THREE.Vector3(0,1,0),a).multiplyScalar(f);d.y+=H*.12*(1-e);c.position.copy(T).add(d);c.lookAt(T);c.updateMatrixWorld();
  /* 縁の光 */const col=v.type==='fboss'?0xff4ac0:v.kind==='boss'?0xff5a7a:v.kind==='hero'?0xffd890:0xb070ff;rim.color.setHex(col);rim2.color.setHex(col);/* 0.21.10：白飛び対策。カットインの光は「全体の光＋正面の光＋後ろの光＋縁の光2つ」で本編より約2倍明るく、色の濃い敵（ムシャメ・キノコなど）が白っぽく飛んでいた。
     敵とボスは全体・正面・後ろの光を本編に近い明るさ（約6割）に下げ、縁の光も弱める。主人公はもとの明るさのまま */
  const hk=v.kind==='hero';for(const [l,i0] of BL)l.intensity=i0*(hk?1:.6);rim.intensity=(hk?.7:.5)*ease(t/.3);rim2.intensity=(hk?.4:.25)*ease(t/.3);
  /* 体の動き */const sv={p:o.position.clone(),r:o.rotation.clone(),s:o.scale.clone()};
  if(v.kind==='foe'){const cr=bump(t,.12,.48),ln=bump(t,.42,.95);o.scale.set(o.scale.x*(1+.07*cr),o.scale.y*(1-.1*cr+.05*ln),o.scale.z*(1+.07*cr+.06*ln));o.position.z+=H*.22*ln;o.rotation.x-=.16*ln;o.rotation.y+=Math.sin(t*2.2)*.05}
  else if(v.kind==='boss'){const up=ease((t-.3)/.5)*(1-ease((t-1.6)/.6)),sh=t>.4&&t<1.6?Math.sin(t*46)*.012:0;o.rotation.x-=.2*up;o.position.y+=H*.05*up;o.rotation.z+=sh;o.position.x+=sh*H*.3}
  else if(v.kind==='hero'){const pz=bump(t,.35,.75);o.rotation.y+=Math.sin(t*1.6)*.08;o.rotation.z+=pz*.08}
  /* ムシャメ専用体：あごを開いて体をうねらせる */const tmp=v.tmp;if(tmp&&tmp._m2){try{const st=tmp.st;tmp.st=t>.2&&t<.9?'wind':'chase';tmp.t=(tmp.T.wind||1)*(1-Math.min(1,(t-.2)/.5));MU.anim(tmp,t*1.3);tmp.st=st;if(tmp._mw){tmp._mw.uMwP.value=t*7;tmp._mw.uMwA.value=.85;for(const g of [...tmp._m2.jaws,...tmp._m2.fg]){const p=g.pv.userData.p0;if(p)g.pv.position.copy(p).add(MW.dOf(tmp._mw,p))}}}catch(x){}}
  o.updateMatrixWorld(true);try{return _r(s,c)}finally{o.position.copy(sv.p);o.rotation.copy(sv.r);o.scale.copy(sv.s);c.position.copy(p0);c.quaternion.copy(q0);c.updateMatrixWorld()}}}
