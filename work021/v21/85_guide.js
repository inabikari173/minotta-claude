/* （レベルアップ画面の「能力を1つ選んでください」は、すべて表示でも太く・読める大きさに） */
/* ---------- 0.21.7 P1-5・P1-7：案内の重複・残留と「エネルギー不足」の連続表示 ----------
   ・熟した時の帯（バナー）は名前だけを1.5秒。「右の輪切りボタンでスペシャル」は画面上部の案内1か所だけに出す（帯の副題からは外す）
   ・案内は最長4秒。ステージの終わり・カットイン・ポーズ・ダウンなど、戦闘中でなくなったら必ず消す。次の戦闘へ持ち越さない
   ・エネルギー不足：文字は押し始めに1回だけ（押し続けても再表示しない）。もう一度押した時か、3秒たってから再表示。
     押し続けている間はエネルギーのゲージ側を赤く点滅させて伝える */
{const _bn=banner;banner=function(t,sub,ms,cls){if(typeof t==='string'&&/に熟した/.test(t)){sub='';ms=Math.min(ms||1500,1500)}return _bn.call(this,t,sub,ms,cls)};
 const _rp=ripen;ripen=function(){const r=_rp.apply(this,arguments);try{if(typeof tipT==='object')tipT.sp=Math.max(tipT.sp||0,3)/* 7秒のうち残り4秒 */}catch(x){}return r};
 let lastSt='';V21F.push(()=>{if(state!==lastSt){lastSt=state;if(state!=='play'&&state!=='resuming')try{coachSay('')}catch(x){}}});
 /* エネルギー不足 */
 const enEl=()=>$('enI');let lastCall=-9,toastAt=-9;
 noEn=function(p,dx,dz){const t=G.time;const fresh=t-lastCall>.35;lastCall=t;
  if(Math.random()<.35)puff('g',p.x+dx*.6,.8,p.z+dz*.6,0xb8b0c0,2,1.2,.3,.3,1);
  if(t-(p.noEnT||-9)>.8){p.noEnT=t;const m=$('mainSk');m.classList.remove('nobump');void m.offsetWidth;m.classList.add('nobump');const e=enEl();if(e){e.classList.remove('enLow');void e.offsetWidth;e.classList.add('enLow')}}
  if(fresh&&t-toastAt>1.2||t-toastAt>3){toastAt=t;toast('エネルギー不足','warn')}};
 const st=document.createElement('style');st.textContent='@keyframes enLowK{0%,100%{filter:none}30%{filter:brightness(1.6) saturate(2) hue-rotate(-40deg)}60%{filter:brightness(.8)}}#enI.enLow{animation:enLowK .5s ease-out}#ovLevel .panel>p{font-weight:800!important}#ovLevel.allm .panel>p{font-size:12.5px!important;opacity:1!important;color:#3a2410}';document.head.appendChild(st)}
