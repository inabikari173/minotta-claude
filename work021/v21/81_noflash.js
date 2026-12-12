/* ---------- 0.21.6 #4：敵の全身の白・ピンクの光を元から止める ----------
   旧処理：命中のたびに敵の体の材質の発光を 0x999999 にする（2か所：特殊な敵の更新と通常の敵の更新）。
   これまでは毎フレーム後から消していたが、倒れて崩れている最中の敵（敵の一覧から外れる）や、更新の順番によっては残り、全身がピンクに見えた。
   敵ごとに材質の発光の設定口で 0x999999 を受け付けないようにする（命中は当たった所の火花だけ）。
   麻痺の黄色い明滅・ための赤み・鎌脚の発光・袋の青い光（予兆や状態の表示）はそのまま */
{const guard=e=>{const m=e&&e.mat;if(!m||!m.emissive||m.emissive._ng)return;const em=m.emissive,o=em.setHex.bind(em);em.setHex=h=>o(h===0x999999?0:h);em._ng=1;if(em.getHex()===0x999999)o(0)};
 const _mk=mkEnemy;mkEnemy=function(){const e=_mk.apply(this,arguments);try{guard(e)}catch(x){}return e};
 V21F.push(()=>{if(G&&G.enemies)for(const e of G.enemies)guard(e)})}
