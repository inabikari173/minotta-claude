/* 0.21.9：ヘビーシードの重さは「止める」のではなく見た目で出す。
   ・命中ごとのヒットストップ（約0.035秒の停止）はやめた（連射で グッグッ とラグのように見えていた）
   ・飛んでいく間：種の後ろに土ぼこりの尾を引き、重く回転する
   ・当たった時：土の塊が飛び散り、火花が弾け、地面に衝撃の輪が2重に広がる
   威力・押し返し・連射の間隔は変えない */
function hvHit(hit,b){try{const x=hit.x,z=hit.z,lv=b.hv||1,n=Math.max(6,10-(HF.dying.length>10?4:0));
 addFx(x,z,0xfff0c0,1.1+.25*lv,.16);
 for(let i=0;i<n;i++){const a=Math.random()*6.283,s=2+Math.random()*2.5;HF.emit(x+Math.cos(a)*.2,.35,z+Math.sin(a)*.2,Math.cos(a)*s,2.2+Math.random()*2.2,Math.sin(a)*s,.45+Math.random()*.25,.28+Math.random()*.14,[.46,.32,.18],9)}
 for(let i=0;i<6;i++){const a=Math.random()*6.283,s=5+Math.random()*3;HF.emit(x,.55,z,Math.cos(a)*s,1+Math.random()*2,Math.sin(a)*s,.16+Math.random()*.08,.14,[1,.9,.6],0)}
 if(hit.m&&hit.m.children[0]&&!hit._dy){hit._hr={t:0,dx:b.vx/(Math.hypot(b.vx,b.vz)||1),dz:b.vz/(Math.hypot(b.vx,b.vz)||1)}}
}catch(x){}}
V21F.push(dt=>{if(!G||!G.seeds||state!=='play'||typeof HF==='undefined')return;dt=Math.min(dt||0,.05);
 for(const b of G.seeds){if(!b.hv||!b.m)continue;
  b._hd=(b._hd||0)+dt*40;while(b._hd>=1){b._hd--;const l=Math.hypot(b.vx,b.vz)||1;HF.emit(b.x-b.vx/l*.35+(Math.random()-.5)*.15,.45+Math.random()*.15,b.z-b.vz/l*.35+(Math.random()-.5)*.15,-b.vx/l*.6,.3+Math.random()*.4,-b.vz/l*.6,.35+Math.random()*.2,.22+.05*b.hv,[.62,.48,.3],-.3)}}});
