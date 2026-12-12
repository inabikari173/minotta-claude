/* 0.21.9：レベルアップで選んだ能力が、主人公へ吸いこまれる（最初のメイン攻撃を選んだ時と同じ見せ方）。
   選んだカードから能力の色の光の粒が主人公へ飛び、主人公の上に能力のしるしが浮かんで消える。選び方・効果・数値は変えない */
{const _pc=pickCard;pickCard=function(c){const ok=c&&state==='levelup'&&performance.now()>=luLock&&!$('cards').classList.contains('picking');const r=_pc.apply(this,arguments);
 if(ok&&G&&G.p){try{const fx=$('atkFx'),rc=c.getBoundingClientRect(),big=c.querySelector('.big'),ic=big?big.innerHTML:'';let lc=getComputedStyle(c).getPropertyValue('--lc').trim();
   if(!lc){const k=c.dataset.k,U=UPS[k];lc=U&&U.line&&LINE[U.line]?LINE[U.line][1]:({atk:'#ff9a3a',stable:'#6fd6ff',change:'#b98aff'}[U&&U.slot]||'#ffe066')}
   fx.style.setProperty('--lc',lc);fx.style.zIndex='60';fx.innerHTML='';const [hx,hy]=heroXY();
   for(let i=0;i<18;i++){const d=document.createElement('i'),sx=rc.left+rc.width*(.2+.6*Math.random()),sy=rc.top+rc.height*(.15+.5*Math.random());d.style.transform=`translate(${sx}px,${sy}px)`;fx.append(d);
    setTimeout(()=>{d.style.transition='transform .42s cubic-bezier(.5,0,.9,.5),opacity .42s';d.style.transform=`translate(${hx+rand(-8,8)}px,${hy+rand(-8,8)}px) scale(.5)`;d.style.opacity='.4'},40+i*14)}
   setTimeout(()=>{const [x2,y2]=G&&G.p?heroXY():[hx,hy];fx.innerHTML=`<div class="sym" style="left:${x2}px;top:${y2}px">${ic}</div>`;
    setTimeout(()=>{if(fx.firstChild&&fx.firstChild.className==='sym'){fx.innerHTML=''}fx.style.zIndex=''},800)},520)}catch(x){}}
 return r}}
