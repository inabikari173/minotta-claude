/* ---------- 0.21.7 P1-9：レモンの必殺技を「電気の輪切り波動」に見せる ----------
   ・輪切り型の波動（輪・房の円盤・輪切りの粒）はそのまま。波の縁に沿って電気のアークを密に走らせ（白い芯＋黄色の外側の2重）、
     縁から内側へ、房の線にそって枝分かれする放電を走らせる。通常攻撃の電気と同じ bolt（同じ太さ・ぎざぎざ・色）を使う
   ・命中：縁から敵へ飛ぶ電撃を2重にし、しびれている間は敵のまわりの放電を続ける（既存の麻痺表示）
   ・画面のふちを光らせる合図は弱める（画面全体ではなく、波と当たった敵を中心に見せる）。威力・範囲・麻痺時間は変えない */
{const _us=updSpecial;updSpecial=function(dt){const p=G&&G.p,c=p&&p.spc,hit0=c?c.hit.size:0;const r0=_us.apply(this,arguments);try{const c2=G.p.spc||c;if(!c2||c2.t<.36)return r0;
   const T0=.36,T1=.62,k=Math.min(1,(c2.t-T0)/T1),r=Math.max(.3,SPR*(1-Math.pow(1-k,2.2)));if(k>=1)return r0;
   /* 縁のアーク：円周に比例した数 */const n=Math.ceil((2+r*.55)*(k<.5?1:.6));for(let q=0;q<n;q++){if(Math.random()>dt*30)continue;const a=Math.random()*6.283,b=a+rand(.12,.35)*(3/Math.max(3,r));const y=.3+Math.random()*.25;
    const x0=c2.x+Math.cos(a)*r,z0=c2.z+Math.sin(a)*r,x1=c2.x+Math.cos(b)*r,z1=c2.z+Math.sin(b)*r;bolt(x0,y,z0,x1,y+rand(-.15,.3),z1,{w:.08,n:5,life:.08,jag:.4});bolt(x0,y+.01,z0,x1,y+.05,z1,{w:.028,n:5,life:.07,jag:.4,col:0xffffff})}
   /* 縁から内側へ枝分かれする放電（房の線にそって） */if(k<.85&&Math.random()<dt*14){const a=Math.floor(Math.random()*10)/10*6.283+(c2.t*1.6),r1=r*rand(.35,.6);const x0=c2.x+Math.cos(a)*r,z0=c2.z+Math.sin(a)*r,x1=c2.x+Math.cos(a)*r1,z1=c2.z+Math.sin(a)*r1;
    bolt(x0,.2,z0,x1,.18,z1,{w:.06,n:6,life:.1,jag:.3});const a2=a+rand(-.5,.5),r2=r1*rand(.6,.9);bolt(x1,.18,z1,c2.x+Math.cos(a2)*r2,.18,c2.z+Math.sin(a2)*r2,{w:.04,n:4,life:.09,jag:.35})}
   /* 命中した瞬間：白い芯の電撃を重ねる */if(c2.hit.size>hit0){let i=0;for(const e of c2.hit){if(i++<hit0)continue;const a=Math.atan2(e.z-c2.z,e.x-c2.x),rr=Math.max(.5,r-1.2);bolt(c2.x+Math.cos(a)*rr,.46,c2.z+Math.sin(a)*rr,e.x,.42+e.T.r*.7,e.z,{w:.03,n:6,life:.14,jag:.4,col:0xffffff})}}
  }catch(x){}return r0};
 const st=document.createElement('style');st.textContent='#spFx.go{opacity:.35!important;animation-duration:.25s!important}';document.head.appendChild(st)}
