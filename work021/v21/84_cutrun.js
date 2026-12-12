/* 0.21.8：カットイン「初登場」は、プレイごと（はじめから・ゲームを始め直すたび）に数え直す。
   同じプレイの中では各キャラクター1回だけ。ステージのやり直しでは出し直さない。図鑑の既読（cfg.seen）はこれまでどおり記録する。 */
{const _s=startCut;startCut=function(c){try{if(G&&c&&c.id&&cutMode()==='std'){const run=G.cutRun||(G.cutRun={});if(run[c.id])return;run[c.id]=1;const had=cfg.seen[c.id];cfg.seen[c.id]=0;try{return _s.apply(this,arguments)}finally{if(had)cfg.seen[c.id]=had}}}catch(x){console.warn('CUTRUN',x)}return _s.apply(this,arguments)}}
