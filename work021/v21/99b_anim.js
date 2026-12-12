/* 0.21.8 #2：ムシャメ以外の敵の、体のつくりに合った動き（描画の直前だけ足して、描画の直後に戻す。ゲーム側の値・当たり判定・速度は変えない）
   ガラドン：重い足取り（一歩ごとに殻が沈み、左右に重心が移る）／トビツル：つるのしなりと縮み、突進のあとの反動
   ミツメダケ：軸のたわみと、胞子を放つ時の反動／カッサラ：小刻みに素早く重心を移し、逃げる時は前のめり
   中ボス・ラスボス：脚の運びに合わせた重心の上下と傾き、攻撃前の踏ん張り、攻撃後の反動
   1体ごとに位相をずらし、同じ種類でも同期しない */
{const RA=[];const save=o=>{RA.push([o,o.position.x,o.position.y,o.position.z,o.rotation.x,o.rotation.y,o.rotation.z,o.scale.x,o.scale.y,o.scale.z])};
 const sm=(e,k,v,r,dt)=>{e[k]=(e[k]??v)+(v-(e[k]??v))*Math.min(1,dt*r);return e[k]};
 let lt=performance.now();
 V21F.push(dt=>{dt=Math.min(dt||0,.05);if(!G||!G.enemies||state!=='play')return;for(const e of G.enemies){if(e.type==='basic'||!e.m)continue;
  const vx=e.x-(e._ax??e.x),vz=e.z-(e._az??e.z);e._ax=e.x;e._az=e.z;const sp=dt>0?Math.hypot(vx,vz)/dt:0;sm(e,'_asp',sp,6,dt);
  e._ad=(e._ad||Math.random()*20)+Math.hypot(vx,vz);/* 進んだ距離（足取りの位相） */e._at=(e._at??Math.random()*20)+dt;
  const ry=e.m.rotation.y,dr=Math.atan2(Math.sin(ry-(e._ary??ry)),Math.cos(ry-(e._ary??ry)));e._ary=ry;sm(e,'_atr',dt>0?dr/dt:0,5,dt);
  if(e._pst!==e.st){e._prev=e._pst;e._pst=e.st;e._ast=0}e._ast=(e._ast||0)+dt}});
 const _r=R.render.bind(R);R.render=function(s,c){if(s!==S||!G||!G.enemies||state==='title')return _r(s,c);RA.length=0;
  try{for(const e of G.enemies){if(e.type==='basic'||!e.bd||e.hp<=0)continue;const b=e.bd,T=e.T||{},spd=Math.max(.5,T.spd||2),mv=Math.min(1,(e._asp||0)/spd),t=e._at||0,d=e._ad||0,tr=Math.max(-2,Math.min(2,e._atr||0)),st=e.st||'',k=e._ast||0;save(b);
   if(e.type==='tank'){const ph=d*2.4;b.position.y+=-.06*Math.abs(Math.sin(ph))*mv+.015*Math.sin(t*1.4);b.rotation.z+=.06*Math.sin(ph)*mv-tr*.04;b.rotation.x+=.05*mv*Math.cos(ph*2)*.5;b.scale.y*=1+.025*Math.sin(t*1.4)-.03*Math.abs(Math.sin(ph))*mv;
    if(st==='wind'){b.position.y-=.06*Math.min(1,k*3);b.scale.x*=1+.04*Math.min(1,k*3)}if(st==='rec'&&k<.4){b.rotation.x+=-.12*Math.sin(k/.4*Math.PI)}}
   else if(e.type==='charger'){const h=e.hd;const ph=t*3+(e._ad||0)*.5;b.rotation.x+=.14*mv+.04*Math.sin(ph);b.rotation.z+=Math.sin(t*2.3)*.05-tr*.06;
    if(h){save(h);h.position.y+=.05*Math.sin(t*2.6);h.rotation.z+=Math.sin(t*2.6-.6)*.12;h.rotation.x+=Math.sin(t*1.9)*.08}
    if(st==='wind'){const q=Math.min(1,k*2.5);b.scale.y*=1-.16*q;b.scale.x*=1+.08*q;if(h){h.position.y-=.12*q}}
    if(st==='dash'){b.scale.z*=1.14;b.scale.y*=.92;b.rotation.x+=.22}
    if((st==='rec'||st==='stun'||st==='chase')&&e._prev==='dash'&&k<.55){const q=Math.sin(k/.55*Math.PI)*(1-k/.55*.5);b.rotation.x-=.35*q;b.scale.y*=1+.12*q;if(h)h.rotation.x-=.3*q}}
   else if(e.type==='thrower'){const h=e.hd;const w1=Math.sin(t*1.3+(e.x||0)*.2),w2=Math.sin(t*1.7+1.3);b.rotation.z+=.07*w1-tr*.05;b.rotation.x+=.05*w2+.1*mv;
    if(h){save(h);h.rotation.z+=.09*Math.sin(t*1.3-.7);h.rotation.x+=.07*Math.sin(t*1.7+.6);h.position.x+=.04*w1}
    if(st==='wind'){const q=Math.min(1,k*2);b.scale.y*=1-.12*q;b.rotation.x-=.1*q;if(h){h.scale.x*=1+.08*q;h.scale.z*=1+.08*q}}
    if(st==='rec'&&k<.5){const q=Math.sin(k/.5*Math.PI)*(1-k);b.rotation.x+=.28*q;b.scale.y*=1+.15*q;if(h){h.scale.y*=1-.12*q;h.position.y+=.05*q}}}
   else if(e.type==='thief'){const h=e.hd;const run=mv>.15,ph=d*5.5;b.position.y+=.07*Math.abs(Math.sin(ph))*mv+(run?0:.02*Math.abs(Math.sin(t*9)));b.rotation.x+=.22*mv;b.rotation.z+=-tr*.12+.06*Math.sin(ph)*mv;
    const tw=Math.sin(t*3.1)>.85?Math.sin(t*25)*.25:0;if(h){save(h);h.rotation.y+=run?0:tw}if(!run){b.rotation.y+=Math.sin(t*1.7)*.12}}
   else if(e.type==='boss'){const U=b.userData||{};const ph=d*1.3;b.position.y+=.05*Math.sin(ph*2)*mv+.02*Math.sin(t*1.2);b.rotation.z+=.035*Math.sin(ph)*mv-tr*.03;b.rotation.x+=.03*Math.cos(ph*2)*mv;
    if(st==='windC'){const q=Math.min(1,k*2);b.position.y-=.22*q;b.rotation.x+=.1*q;b.scale.x*=1+.04*q;b.scale.z*=1+.04*q}
    if(st==='windS'){const q=Math.min(1,k*2.5);b.scale.y*=1-.06*q}
    if(st==='windR'||st==='summon'){b.rotation.x-=.06;b.position.y+=.04*Math.sin(t*20)}
    if(st==='dashC'){b.rotation.x+=.12}
    if((st==='rec'||st==='stun'||st==='chase')&&(e._prev==='dashC'||e._prev==='windS')&&k<.7){const q=Math.sin(k/.7*Math.PI)*(1-k/.7*.6);b.rotation.x-=.16*q;b.position.y+=.12*q}}
  }}catch(x){}
  try{return _r(s,c)}finally{for(let i=RA.length-1;i>=0;i--){const a=RA[i],o=a[0];o.position.set(a[1],a[2],a[3]);o.rotation.set(a[4],a[5],a[6]);o.scale.set(a[7],a[8],a[9])}RA.length=0}}}
