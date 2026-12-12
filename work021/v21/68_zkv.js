/* 0.21.6 #6：図鑑だけのキャラ別表示設定。モデルは変えず、カメラの寄り（s）と注視点の上下（dy：高さに対する割合）だけを調整する。
   レモンは浮遊と輪切りの横幅で枠が大きく取られ、体が小さく見えていた。図鑑の描画時だけカメラを寄せ、描画後に戻す */
var ZKV={'hero:3':{s:1.3,dy:0}};
{const _r=R.render.bind(R);R.render=function(s,c){if(c!==ZC||s!==CS||!ZK)return _r(s,c);const e=ZKL[ZK.i],q=e&&ZKV[e[0]+':'+e[1]];if(!q||!cutSub)return _r(s,c);
 const H=Math.max(cutSub.h,cutSub.hm||0),ty=H*.48,p0=c.position.clone(),q0=c.quaternion.clone(),t=new THREE.Vector3(0,ty,0);
 c.position.sub(t).multiplyScalar(1/q.s).add(t);const dy=H*(q.dy||0);c.position.y+=dy;c.lookAt(0,ty+dy,0);c.updateMatrixWorld();
 try{return _r(s,c)}finally{c.position.copy(p0);c.quaternion.copy(q0);c.updateMatrixWorld()}}}
