/* ==== 0.21 #11 ゲーム開始の殻割れ・目覚め：押してすぐ反応 → 殻へ視線 → 最初の亀裂 → 2段階で広がる → 殻が浮いてずれ、開く → 顔が出る → 驚き → 小さな喜び → 弾んで操作へ（約1.75秒＋0.25秒） ==== */
Object.assign(SFX,{w_crack:()=>{nz(.05,'highpass',3800,2600,1.2,.07);tn(1500,950,.03,'triangle',.022)},w_crack2:()=>{nz(.08,'bandpass',2600,1700,1.5,.09);tn(950,600,.045,'triangle',.03);nz(.05,'highpass',4200,3000,1,.04,.03)},
 w_open:()=>{nz(.13,'lowpass',1700,600,.8,.1);tn(330,540,.1,'sine',.06)},w_wake:()=>{tn(660,990,.15,'sine',.05);tn(990,1320,.14,'sine',.04,.1)}});
const WK={main:[[[0,.72],[.06,.78],[-.03,.84]],[[0,.72],[-.05,.66]]],
 s2:[[[-.03,.84],[.04,.9],[0,.97]],[[-.05,.66],[.04,.6],[-.02,.54]],[[.06,.78],[.3,.8],[.46,.74]]],
 s3:[[[-.03,.84],[-.28,.88],[-.5,.82]],[[-.02,.54],[-.26,.5],[-.4,.53]],[[.04,.6],[.3,.56],[.5,.6]],[[0,.97],[.2,.99]]]};
function wkBuild(g){const u=g.userData;if(u.crk||!u.lid)return;u.crk=[];const bd=u.bd;const sv=[bd.position.clone(),bd.scale.clone(),bd.rotation.clone()];bd.position.set(0,0,0);bd.scale.set(1,1,1);bd.rotation.set(0,0,0);
 for(const L of u.lid){L.visible=true;L.rotation.set(0,0,0);L.position.copy(L.userData.h);L.scale.setScalar(1)}g.updateMatrixWorld(true);
 const rc=new THREE.Raycaster(),mD=new THREE.MeshBasicMaterial({color:0x2a1204,transparent:true,opacity:1,depthWrite:false,depthTest:false,side:THREE.DoubleSide}),mL=new THREE.MeshBasicMaterial({color:0xffe9b8,transparent:true,opacity:.55,depthWrite:false,depthTest:false,side:THREE.DoubleSide});
 const surf=(th,y)=>{const o=new THREE.Vector3(Math.sin(th)*3,y,Math.cos(th)*3),d=new THREE.Vector3(-Math.sin(th),0,-Math.cos(th));bd.localToWorld(o);const dw=d.clone().transformDirection(bd.matrixWorld);rc.set(o,dw);const h=rc.intersectObjects(u.lid,true).filter(q=>q.object.material!==OUT&&q.object.material.side!==THREE.BackSide);return h[0]||null};
 const mk=(poly,stage,w)=>{const P=[];for(let i=0;i<poly.length-1;i++){const [a,b]=[poly[i],poly[i+1]];for(let k=0;k<4;k++){const t=k/4;P.push([a[0]+(b[0]-a[0])*t+(k%2?.012:-.008),a[1]+(b[1]-a[1])*t])}}P.push(poly[poly.length-1]);
  const H=P.map(([th,y])=>surf(th,y)).filter(Boolean);if(H.length<2)return;const mid=H[Math.floor(H.length/2)];let L=mid.object;while(L.parent&&!u.lid.includes(L))L=L.parent;if(!u.lid.includes(L))return;
  const pts=H.map(h=>({p:h.point.clone(),n:h.face.normal.clone().transformDirection(h.object.matrixWorld)}));const pd=[],pl=[],ix=[];
  for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)].p,b=pts[Math.min(pts.length-1,i+1)].p,t=b.clone().sub(a).normalize(),s=t.clone().cross(pts[i].n).normalize(),ww=w*(1-.55*i/(pts.length-1)),c=pts[i].p.clone().addScaledVector(pts[i].n,.006);
   const q=v=>{const x=L.worldToLocal(v.clone());return[x.x,x.y,x.z]};pd.push(...q(c.clone().addScaledVector(s,-ww)),...q(c.clone().addScaledVector(s,ww)));pl.push(...q(c.clone().addScaledVector(s,ww*.9)),...q(c.clone().addScaledVector(s,ww*1.9)))}
  for(let i=0;i<pts.length-1;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}
  const mkG=arr=>{const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));gg.setIndex(ix.slice());gg.setDrawRange(0,0);return gg};
  const dm=new THREE.Mesh(mkG(pd),mD),lm=new THREE.Mesh(mkG(pl),mL);dm.renderOrder=6;lm.renderOrder=5;L.add(dm,lm);u.crk.push({ms:[dm,lm],n:ix.length,stage})};
 WK.main.forEach(p=>mk(p,1,.021));WK.s2.forEach(p=>mk(p,2,.013));WK.s3.forEach(p=>mk(p,3,.01));
 bd.position.copy(sv[0]);bd.scale.copy(sv[1]);bd.rotation.copy(sv[2])}
nutWake=function(g,t){const u=g&&g.userData;if(!u||!u.lid)return;if(window.__wkT!=null&&g===PM.n0)t=window.__wkT;try{wkBuild(g)}catch(e){u.crk=u.crk||[]}const cl=t<0,done=t>=WAKE_T,cv=x=>Math.min(1,Math.max(0,x)),eo=x=>1-Math.pow(1-x,3),bk=x=>1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
 const OP=.58,lt=t-OP;
 for(const L of u.lid){const D=L.userData;L.visible=!done&&(cl||t<OP||lt<.6);if(cl||t<.5){L.rotation.set(0,0,0);L.position.copy(D.h);L.scale.setScalar(1)}else if(t<OP){const k=eo(cv((t-.5)/.08));L.rotation.set(0,0,-D.s*.07*k);L.position.set(D.h.x+D.s*.02*k,D.h.y+.03*k,D.h.z)}/* 浮く・ずれる */
  else{const o=eo(cv(lt/.18)),f=Math.max(0,lt-.18);L.rotation.z=-D.s*(.07+o*1.15+f*2.6);L.position.set(D.h.x+D.s*(.02+o*.09+f*.7),D.h.y+.03+o*.12+f*.5-f*f*4.2,D.h.z+f*.1);L.scale.setScalar(Math.max(.001,1-cv((lt-.32)/.28)))}}
 /* 亀裂：3段階で伸びる（凹みの暗い線＋縁の明るい線） */
 for(const c of u.crk||[]){const [t0,t1]=c.stage===1?[.12,.2]:c.stage===2?[.28,.38]:[.42,.5];const p=cl?0:cv((t-t0)/(t1-t0));const n=Math.floor(p*c.n/6)*6;for(const m of c.ms){m.geometry.setDrawRange(0,n);m.visible=t<OP+.12}}
 if(!done){let rz=0,sx=1,sy=1,y=0;
  if(t>=0&&t<.08){const k=Math.sin(t/.08*Math.PI);sy=1-.06*k;sx=1+.04*k}/* 押した直後の反応 */
  else if(t>=.08&&t<.5){const k=(t-.08)/.42;rz=Math.sin(t*46)*.055*(.4+k)*((t>.12&&t<.17)||(t>.28&&t<.33)||(t>.42&&t<.47)?1.6:1);sy=1-.06*k;sx=1+.035*k}
  else if(t>=.5&&t<.7){const k=(t-.5)/.2,w=Math.sin(k*Math.PI);sy=.94+.16*w;sx=1.035-.07*w;y=.05*w}
  else if(t>=1.1&&t<1.45){const w=Math.sin((t-1.1)/.35*Math.PI);y=w*.22;sy=1+.07*w;sx=1-.04*w}else if(t>=1.45&&t<1.58){const w=Math.sin((t-1.45)/.13*Math.PI);sy=1-.12*w;sx=1+.08*w}
  u.bd.position.set(0,y,0);u.bd.scale.set(sx,sy,sx);u.bd.rotation.set(0,0,rz)}else{u.bd.position.set(0,0,0);u.bd.scale.set(1,1,1);u.bd.rotation.set(0,0,0)}
 /* 顔：驚いて大きく開く目 → 見せる → まばたき → 小さな喜び（目を細め口を開く） → 通常 */
 const fo=cl?0:done?1:cv((t-.62)/.2),bl=!done&&t>1.0&&t<1.07,joy=done?0:Math.sin(cv((t-1.1)/.5)*Math.PI),sur=done?0:cv((t-.62)/.15)*(1-cv((t-.95)/.12));
 const ey=bl?.1:Math.max(.05,eo(fo))*(1+.22*sur)*(1-.45*joy),exx=1+.1*sur,mo=cl?0:done?1:bk(cv((t-.7)/.22)),mk2=done?1:(1-.3*sur+.45*joy);
 for(const f of u.face){if(f.k==='eye'){f.m.visible=fo>0;f.m.scale.set(exx,ey,1)}else{f.m.visible=mo>.01;const s=Math.max(.001,mo);if(f.s0)f.m.scale.copy(f.s0).multiplyScalar(s).multiply(new THREE.Vector3(1,mk2,1));else f.m.scale.set(s,s*mk2,s)}}
 u.mC.opacity=fo;const sg=cl?0:done?1:bk(cv((t-.62)/.38));u.sp.scale.setScalar(Math.max(.001,sg));u.sp.visible=sg>.01;
 /* 効果音：亀裂（2種）・殻が開く・目覚めを分ける（ゲーム開始の主人公だけ） */
 if(g===PM.n0&&state==='gstart'){if(cl||t<.05)u.snd=0;const S2=[[.12,'w_crack'],[.28,'w_crack2'],[.42,'w_crack2'],[OP,'w_open'],[1.1,'w_wake']];while((u.snd||0)<S2.length&&t>=S2[u.snd||0][0]){se(S2[u.snd||0][1]);u.snd=(u.snd||0)+1}}
 if(done&&g.userData.hx)HX.rebase&&0};
/* 殻へ視線を誘導：主人公のまわりだけ明るく残す柔らかい暗がり（強い白フラッシュは使わない）。光の粒は少なく */
{const st=document.createElement('style');st.textContent=`#gStart.wk::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at var(--hx,50%) var(--hy,55%),transparent 0,transparent 70px,#0006 190px,#000a 420px);animation:wkF .25s ease-out both}@keyframes wkF{from{opacity:0}to{opacity:1}}
#gsGo:active{transform:scale(.94)}`;document.head.appendChild(st)}
{const _w=gsWake;gsWake=function(){try{const [hx,hy]=heroXY(),el=$('gStart');el.style.setProperty('--hx',hx+'px');el.style.setProperty('--hy',(hy-20)+'px')}catch(e){}_w()}}
gsBurst=function(){setTimeout(gsBurst2,170)};function gsBurst2(){const fx=$('gsFx');fx.innerHTML='';const [hx,hy]=heroXY(),K=[['#f2d79a',7,9,'40% 60% 50% 50%'],['#e8b066',8,10,'50% 50% 45% 45%'],['#fff2c0',4,4,'50%']];
 for(let i=0;i<12;i++){const d=document.createElement('i'),k=K[i%K.length],a=-Math.PI*(.1+.8*Math.random()),r=60+Math.random()*90,du=.7+Math.random()*.4;d.style.cssText=`--c:${k[0]};--w:${k[1]}px;--h:${k[2]}px;--br:${k[3]};--gl:0px`;fx.append(d);
  d.animate([{transform:`translate(${hx}px,${hy-30}px) scale(.5)`,opacity:0},{transform:`translate(${hx+Math.cos(a)*r*.5}px,${hy-30+Math.sin(a)*r*.5}px) rotate(${rand(-120,120)}deg) scale(1)`,opacity:1,offset:.3},{transform:`translate(${hx+Math.cos(a)*r}px,${hy+10}px) rotate(${rand(-260,260)}deg) scale(.8)`,opacity:0}],{duration:du*1000,easing:'cubic-bezier(.2,.7,.4,1)',fill:'both'})}}
