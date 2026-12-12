/* ---------- 0.21.2 #9：主人公の接地・接触のかげ（形と色は採用済みのまま） ----------
   ナッツ：殻のふちのすぐ上の種子に、ふちが落とす柔らかい接触のかげを焼き込む（殻にのっている重さと厚みが見える）
   芽の付け根にも小さなかげ。タイトル・本編・図鑑の全ナッツ（mkNut2）に同じく入る */
{const aoNut=g=>{const bd=g&&g.userData&&g.userData.bd;if(!bd||g.userData.ao)return;g.userData.ao=1;
  const ms=bd.children.filter(o=>o.isMesh&&o.geometry&&o.geometry.attributes.color);const seed=ms.find(o=>o.geometry.type==='LatheGeometry'),shell=ms.find(o=>o.geometry.type!=='LatheGeometry'&&o.geometry.index&&o.geometry.attributes.uv);if(!seed||!shell)return;
  const SP=shell.geometry.attributes.position,NV=30,NA=Math.round(SP.count/(NV+1))-1,rim=[];for(let i=0;i<=NA;i++)rim.push(SP.getY(i*(NV+1)+NV));
  const hAt=th=>{const u=((th/(Math.PI*2))%1+1)%1*NA,i=Math.floor(u),f=u-i;return rim[i]*(1-f)+rim[Math.min(NA,i+1)]*f};
  const P=seed.geometry.attributes.position,C=seed.geometry.attributes.color;for(let k=0;k<P.count;k++){const x=P.getX(k),y=P.getY(k),z=P.getZ(k),th=Math.atan2(x,z),d=y-hAt(th);
   let s=1;if(d>-.01&&d<.11)s-=.2*Math.exp(-Math.pow((d-.006)/.045,2));/* ふちのかげ */if(y>.93)s-=.16*Math.min(1,(y-.93)/.06);/* 芽の付け根 */
   C.setXYZ(k,C.getX(k)*s,C.getY(k)*s,C.getZ(k)*(s*.97+.03))}C.needsUpdate=true};
 const _n=mkNut2;mkNut2=function(){const g=_n.apply(this,arguments);try{aoNut(g)}catch(x){console.warn('AO',x)}return g};
 try{aoNut(PM.n0);if(NUT2)aoNut(NUT2)}catch(x){}}
/* レモン形態：輪切りの輪が胴に食い込む上下と、へたの付け根に接触のかげ（輪の位置は胴の高さ .59 付近、厚み ±.06） */
{const aoLemon=f=>{if(!f||f.userData.ao)return;f.userData.ao=1;const body=f.children.find(o=>o.isMesh&&o.geometry.type==='LatheGeometry'&&o.geometry.attributes.color&&o.material.isMeshToonMaterial);if(!body)return;
  const P=body.geometry.attributes.position,C=body.geometry.attributes.color,Y0=.59,TH=.062,top=(body.geometry.computeBoundingBox(),body.geometry.boundingBox.max.y);
  for(let k=0;k<P.count;k++){const y=P.getY(k),d=Math.abs(y-Y0)-TH;let s=1;if(d>-.02&&d<.14)s-=.22*Math.exp(-Math.pow((Math.max(0,d))/.05,2));if(y>top-.07)s-=.09*Math.min(1,(y-(top-.07))/.06);
   C.setXYZ(k,C.getX(k)*s,C.getY(k)*s,C.getZ(k)*s)}C.needsUpdate=true};
 try{aoLemon(PM.f3)}catch(x){console.warn('AOL',x)}}
