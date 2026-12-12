/* 0.21.9：BGM（WebAudio で合成。音源ファイルは使わない＝オフラインでも鳴る）
   ・通常のステージ：ポップな戦闘曲（0.21.10。イ短調・約124BPM。ほがらかすぎない、はずむ曲）
   ・ボス戦（中ボス・ラスボスが場にいる間）：緊張感のある速い曲（ニ短調・約138BPM。刻むベース・太鼓）
   ・曲の切り替えは約0.7秒でなめらかに。一時停止中は小さく、タイトル・図鑑では止める。画面を隠すと止める
   ・設定に「BGM」の ON/OFF を追加（効果音とは別に保存）。効果音の音量・鳴り方は変えない */
const BGM={on:false,cur:null,want:null,bus:null,lp:null,nextT:0,step:0,vol:0,timer:0};
{const mtof=m=>440*Math.pow(2,(m-69)/12);
 /* 曲データ：[小節ごとの和音の根音(MIDI), 和音の種類] と 旋律 [[拍(16分),音,長さ(16分)],...] */
 const TR={
  stage:{bpm:124,bars:8,
   ch:[[57,'m'],[53,'M'],[48,'M'],[55,'M'],[57,'m'],[53,'M'],[48,'M'],[55,'M']],
   mel:[[[0,76,2],[3,74,1],[4,72,2],[6,74,2],[8,76,3],[11,79,1],[12,76,2],[14,74,2]],[[0,72,3],[3,69,1],[4,72,2],[6,74,4],[10,72,2],[12,69,4]],[[0,67,2],[2,69,2],[4,72,2],[6,76,2],[8,79,3],[11,77,1],[12,76,4]],[[0,74,3],[3,76,1],[4,74,2],[6,71,2],[8,67,6],[14,69,2]],
        [[0,81,2],[2,79,2],[4,76,2],[6,79,2],[8,81,3],[11,79,1],[12,76,4]],[[0,77,2],[2,76,2],[4,72,2],[6,69,2],[8,72,4],[12,74,4]],[[0,76,3],[3,74,1],[4,72,2],[6,67,2],[8,72,2],[10,74,2],[12,76,4]],[[0,74,4],[4,71,2],[6,74,2],[8,76,8]]]},
  boss:{bpm:138,bars:8,
   ch:[[50,'m'],[46,'M'],[48,'M'],[45,'M'],[50,'m'],[46,'M'],[48,'M'],[45,'M']],
   mel:[[[0,74,2],[2,77,2],[4,76,2],[6,74,2],[8,81,4],[12,79,2],[14,77,2]],[[0,77,4],[4,74,2],[6,70,2],[8,74,8]],[[0,76,2],[2,79,2],[4,77,2],[6,76,2],[8,72,4],[12,76,4]],[[0,73,4],[4,76,4],[8,81,6],[14,79,2]],
        [[0,62,2],[2,65,2],[4,64,2],[6,62,2],[8,69,2],[10,67,2],[12,65,2],[14,64,2]],[[0,65,4],[4,62,4],[8,58,4],[12,62,4]],[[0,64,2],[2,67,2],[4,72,4],[8,70,2],[10,67,2],[12,64,4]],[[0,61,4],[4,64,4],[8,69,8]]]}};
 const tri=(r,k)=>k==='m'?[r,r+3,r+7]:[r,r+4,r+7];
 let NZ=null;const noise=()=>{if(NZ)return NZ;const n=AC.sampleRate*.5|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NZ=b};
 const env=(t,a,v,d,g)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d)};
 const osc=(t,f,type,v,a,d,det)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;env(t,a,v,d,g);o.connect(g);g.connect(BGM.bus);o.start(t);o.stop(t+a+d+.05)};
 const nz=(t,v,d,f,q,hp)=>{const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise();fl.type=hp?'highpass':'bandpass';fl.frequency.value=f;fl.Q.value=q||1;env(t,.002,v,d,g);s.connect(fl);fl.connect(g);g.connect(BGM.bus);s.start(t,Math.random()*.3);s.stop(t+d+.05)};
 const kick=(t,v)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);env(t,.003,v,.2,g);o.connect(g);g.connect(BGM.bus);o.start(t);o.stop(t+.3)};
 /* 16分音符1つぶんを鳴らす */
 const play=(tr,bar,s,t,sp)=>{const T=TR[tr],[r,k]=T.ch[bar%T.bars],c=tri(r,k);
  if(tr==='stage'){
   /* 0.21.10：ポップな戦闘曲（イ短調・約124BPM。8分で刻むベース、裏拍の和音、2・4拍のスネア、はずむシンセの旋律） */
   if(s%2===0){const b5=(s===6||s===14)?7:0;osc(t,mtof(r-12+b5),'triangle',.13,.005,sp*1.6);osc(t,mtof(r+b5),'square',.022,.004,sp*1.2)}   /* 刻むベース */
   if(s%4===2)for(const m of c)osc(t,mtof(m+12),'sawtooth',.012,.004,sp*1.5,(Math.random()-.5)*10);   /* 裏拍の和音 */
   if(s===0)for(const m of c)osc(t,mtof(m+12),'triangle',.02,.08,sp*14);   /* 下に敷く和音 */
   for(const [q,m,l] of T.mel[bar%T.bars])if(q===s){osc(t,mtof(m),'square',.04,.006,sp*l*.9);osc(t,mtof(m),'triangle',.05,.006,sp*l*1.05,6)}   /* 旋律 */
   if(s===0||s===8||s===10)kick(t,.17);if(s===4||s===12)nz(t,.075,.12,2000,.8);if(s%2===0)nz(t,s%4===2?.022:.014,.035,8500,1,1)}
  else{
   const bp=[0,0,12,0,0,12,0,10,0,0,12,0,7,12,0,10][s];osc(t,mtof(r-12+bp),'sawtooth',.045,.004,sp*.9);osc(t,mtof(r-24+bp),'square',.02,.004,sp*.8);   /* 刻むベース */
   if(s===0||s===8)for(const m of c)osc(t,mtof(m+12),'sawtooth',.014,.05,sp*7,(Math.random()-.5)*14);   /* 和音 */
   const bar8=bar%T.bars;for(const [q,m,l] of T.mel[bar8])if(q===s){const lo=bar8>=4;osc(t,mtof(m),lo?'square':'triangle',lo?.035:.07,.006,sp*l*1.05);if(!lo)osc(t,mtof(m),'sawtooth',.016,.006,sp*l,7)}
   if(s%4===0)kick(t,.2);if(s===4||s===12)nz(t,.09,.14,1800,.7);nz(t,s%2?.012:.02,.03,8000,1,1);if(s===14&&bar8%2===1)nz(t,.05,.1,900,1.2)}};
 const ensure=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();SEbus=AC.createGain();SEbus.gain.value=.45;const cp=AC.createDynamicsCompressor();cp.threshold.value=-12;cp.knee.value=6;cp.ratio.value=12;cp.attack.value=.003;cp.release.value=.18;SEbus.connect(cp);cp.connect(AC.destination)}catch(x){return false}}
  if(!BGM.bus){BGM.bus=AC.createGain();BGM.bus.gain.value=0;BGM.lp=AC.createBiquadFilter();BGM.lp.type='lowpass';BGM.lp.frequency.value=9000;BGM.bus.connect(BGM.lp);BGM.lp.connect(AC.destination)}return true};
 BGM.ok=()=>cfg.bgm!==false;
 /* 今どの曲を鳴らすか */
 const pick=()=>{if(!BGM.ok()||document.hidden||!G)return null;const st=state;if(st==='title'||st==='zukan'||st==='gstart'||st==='choose')return null;
  const boss=G.enemies&&G.enemies.some(e=>e.type==='boss'&&e.hp>0);return boss?'boss':'stage'};
 const lvl=()=>{const st=state;return st==='paused'?.35:st==='clear'||st==='down'?.6:1};
 const tick=()=>{if(!AC||AC.state!=='running'){return}const now=AC.currentTime,w=pick();
  if(w!==BGM.want){BGM.want=w;BGM.fadeT=now}
  /* 切り替え：今の曲を小さくしてから次の曲を小節の頭から */
  const target=(BGM.cur&&BGM.cur===BGM.want?.17*lvl():0);const g=BGM.bus.gain;g.cancelScheduledValues(now);g.setTargetAtTime(target,now,BGM.cur===BGM.want?.25:.22);
  if(BGM.cur!==BGM.want){if(!BGM.cur||now-BGM.fadeT>.7){BGM.cur=BGM.want;BGM.step=0;BGM.nextT=now+.08}else return}
  if(!BGM.cur)return;const T=TR[BGM.cur],sp=60/T.bpm/4;if(BGM.nextT<now-.3)BGM.nextT=now+.05;
  while(BGM.nextT<now+.25){const bar=Math.floor(BGM.step/16),s=BGM.step%16;try{play(BGM.cur,bar,s,BGM.nextT,sp)}catch(x){}BGM.nextT+=sp;BGM.step=(BGM.step+1)%(16*T.bars)}};
 BGM.start=()=>{if(!BGM.ok())return;if(!ensure())return;if(AC.state!=='running'){const r=AC.resume();if(r&&r.catch)r.catch(()=>{})}if(!BGM.timer)BGM.timer=setInterval(tick,60)};
 BGM.debug=()=>({cur:BGM.cur,want:BGM.want,g:BGM.bus&&+BGM.bus.gain.value.toFixed(3),ac:AC&&AC.state});
 /* 音は操作の中でしか起こせない（iPhone）。効果音OFFでもBGMはONにできる */
 for(const ev of['pointerdown','touchend','click','keydown'])addEventListener(ev,()=>{if(BGM.ok())BGM.start()},{capture:true,passive:true});
 /* 設定画面にBGMのON/OFFを足す */
 /* 設定画面は sub('設定',…) で描かれる（setView は登録時の参照で呼ばれるため、sub の側で足す） */const _sb=sub;sub=function(ttl){const r=_sb.apply(this,arguments);if(ttl!=='設定')return r;try{const box=document.querySelector('.set3');if(box&&!document.getElementById('bgmB')){const b=document.createElement('button');b.className='btn sub';b.id='bgmB';b.innerHTML=`<span class="nm">BGM</span><span class="vl">${BGM.ok()?'ON':'OFF'}</span>`;
   const sev=document.getElementById('sev');if(sev&&sev.nextSibling)box.insertBefore(b,sev.nextSibling);else box.appendChild(b);
   b.onclick=()=>{cfg.bgm=!BGM.ok();store.set(CFG,cfg);if(BGM.ok())BGM.start();else if(BGM.bus&&AC){BGM.bus.gain.cancelScheduledValues(AC.currentTime);BGM.bus.gain.setTargetAtTime(0,AC.currentTime,.08)}b.querySelector('.vl').textContent=BGM.ok()?'ON':'OFF'}}}catch(x){}return r};
 window.__BGM=BGM}
