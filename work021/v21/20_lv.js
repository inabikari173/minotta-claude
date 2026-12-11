/* ==== 0.21 #4 レベルアップ背景：植物をやめ、暗い背景＋一度広がる柔らかな光＋低コントラストの波紋＋抽象粒子 ==== */
{const st=document.createElement('style');st.textContent=`
#ovLevel{background:radial-gradient(ellipse at 50% 48%,#10161cc0 0,#070a0ee6 75%)!important}
.lvfx .slice,.lvfx .lvP{display:none!important}
.lvfx .lv2G{position:absolute;left:50%;top:48%;width:120vmin;height:120vmin;margin:-60vmin;border-radius:50%;background:radial-gradient(circle,#cfe6ff38 0,#9cc8ff1c 30%,transparent 62%);opacity:0;transform:scale(.25)}
#ovLevel.on .lvfx .lv2G{animation:lv2G 1.3s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes lv2G{0%{opacity:0;transform:scale(.25)}35%{opacity:1}100%{opacity:.55;transform:scale(1)}}
.lvfx .lv2R{position:absolute;left:50%;top:48%;width:40vmin;height:40vmin;margin:-20vmin;border-radius:50%;border:1.5px solid #bcd8ff26;opacity:0}
#ovLevel.on .lvfx .lv2R{animation:lv2R 2.4s cubic-bezier(.25,.6,.35,1) forwards}
@keyframes lv2R{0%{opacity:0;transform:scale(.3)}20%{opacity:1}100%{opacity:0;transform:scale(var(--s,2.6))}}
.lvfx .lv2P{position:absolute;left:50%;top:48%;opacity:0;background:#d8ecff;border-radius:50%}
.lvfx .lv2P.d{border-radius:2px;transform:rotate(45deg)}.lvfx .lv2P.s{border-radius:2px}
#ovLevel.on .lvfx .lv2P{animation:lv2P var(--t,1.6s) cubic-bezier(.15,.65,.3,1) var(--dl,0s) forwards}
@keyframes lv2P{0%{opacity:0;translate:0 0;scale:.4}18%{opacity:var(--o,.55)}100%{opacity:0;translate:var(--x) var(--y);scale:1}}
#ovLevel.on .card{animation:lv2Card .5s cubic-bezier(.25,1.25,.45,1) backwards!important;transform-origin:50% 100%}
#ovLevel.on .card:nth-child(1){animation-delay:.08s!important}#ovLevel.on .card:nth-child(2){animation-delay:.14s!important}#ovLevel.on .card:nth-child(3){animation-delay:.2s!important}
@keyframes lv2Card{0%{transform:translateY(22px) scale(.96);opacity:0}55%{transform:translateY(-7px) scale(1.01);opacity:1}100%{transform:none;opacity:1}}
#lvFlash{background:radial-gradient(circle at 50% 55%,#d8ecff30 0,#9cc8ff14 30%,transparent 65%)!important}
@media (prefers-reduced-motion:reduce){#ovLevel .lv2P,#ovLevel .lv2R{display:none}}`;document.head.appendChild(st)}
lvBg=function(){const fx=$('ovLevel').querySelector('.lvfx');if(!fx)return;fx.querySelectorAll('.lv2G,.lv2R,.lv2P').forEach(e=>e.remove());
 const R=Math.random;let h='<div class="lv2G"></div>';[[0,2.4],[.35,3.1],[.7,3.8]].forEach(([d,s])=>h+=`<div class="lv2R" style="animation-delay:${d}s;--s:${s}"></div>`);
 const N=22;for(let i=0;i<N;i++){const a=i/N*6.283+R()*.25,r=18+R()*26,k=R(),cls=k<.5?'':k<.8?'d':'s',w=cls==='s'?2:(3+R()*4),hh=cls==='s'?(9+R()*8):w;
  h+=`<i class="lv2P ${cls}" style="width:${w.toFixed(1)}px;height:${hh.toFixed(1)}px;margin:${(-hh/2).toFixed(1)}px 0 0 ${(-w/2).toFixed(1)}px;${cls==='s'?`rotate:${(a*57.3+90).toFixed(0)}deg;`:''}--x:${(Math.cos(a)*r).toFixed(1)}vmin;--y:${(Math.sin(a)*r).toFixed(1)}vmin;--t:${(1.3+R()*.8).toFixed(2)}s;--dl:${(.05+R()*.25).toFixed(2)}s;--o:${(.3+R()*.35).toFixed(2)}"></i>`}
 fx.insertAdjacentHTML('beforeend',h)};
/* 0.21.1 #4：「能力を1つ選んでください」を一段太く（500→700）。すべてのレベルアップ画面に適用 */
{const st=document.createElement('style');st.textContent='#ovLevel .panel>p{font-weight:700!important}';document.head.appendChild(st)}
