/* ---------- 0.21.1 #14：初登場カットインの、キャラクターごとの正面角度・ポーズ・カメラ位置 ----------
   ry：左右の向き（正面から少し振って体の厚みを見せる）、rx：前後の傾き、cy：カメラの高さ、ly：見る高さ（体の高さに対する割合）。
   顔は必ずカメラ側（背面0件）。図鑑は自分の向きの操作を使うので影響しない */
const CUTPOSE0=JSON.parse(JSON.stringify(CUTPOSE));
const CUTPOSE1={
 hero:{ry:.3,rx:0,cy:.62,ly:.47},
 basic:{ry:.6,rx:-.08,cy:.72,ly:.4}/* ムシャメ：斜め前から、3つの目と胴の節が同時に見える */,
 tank:{ry:.38,rx:-.32,cy:.42,ly:.45},
 charger:{ry:.22,rx:0,cy:.58,ly:.62}/* トビツル：一つ目の頭を少し見上げる */,
 thrower:{ry:.32,rx:0,cy:.55,ly:.55},
 thief:{ry:.4,rx:-.05,cy:.62,ly:.5},
 boss:{ry:.32,rx:-.15,cy:.78,ly:.35}/* ネグサレグモ：上から脚の広がりを見せる */,
 fboss:{ry:.5,rx:.1,cy:.3,ly:.55}};
Object.assign(CUTPOSE,CUTPOSE1);
/* 図鑑は「正面・側面・背面」の切り替えがあるので、元の向きのまま（カットインだけ新しい構図） */
{const _cp=cutPut;cutPut=function(){const z=state==='zukan';if(z){for(const k in CUTPOSE)delete CUTPOSE[k];Object.assign(CUTPOSE,JSON.parse(JSON.stringify(CUTPOSE0)))}try{return _cp.apply(this,arguments)}finally{if(z){for(const k in CUTPOSE)delete CUTPOSE[k];Object.assign(CUTPOSE,CUTPOSE1)}}}}
/* 0.21.8：カットイン中もゲーム側（主人公の向きの同期・敵の向きの更新）が体の向きを書き換えていたため、ゲーム中の向き次第で後ろ姿になっていた。
   描画の直前に毎回、キャラクターごとの正面向きの角度へ戻す（顔が常に手前） */
{const _cr=cutRender;cutRender=function(dt){const v=cutSub;if(v&&v.obj&&v.pose&&state==='cutin'){v.obj.rotation.x=v.pose.rx;v.obj.rotation.y=v.pose.ry}return _cr.apply(this,arguments)}}
