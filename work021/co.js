/* =====================================================================
   会社提示版（COMPANY）：起動画面・通常攻撃Aだけで進行・開発者UIを隠す・固有名称の非表示（常時有効・解除不可）
   通常版のビルドにはこのファイルを入れない。中身の機能は消さず、表示と入口だけを閉じる。
   ===================================================================== */
(function(){

/* ---------- 名称マスク（長い名前から順に置きかえる） ---------- */
const NM=[
 ['ネグサレノヌシ','敵ボスB（仮）'],['ネグサレグモ','敵ボスA（仮）'],['ムシャメ','敵キャラA（仮）'],['ガラドン','敵キャラB（仮）'],['トビツル','敵キャラC（仮）'],['ミツメダケ','敵キャラD（仮）'],['カッサラ','敵キャラE（仮）'],
 ['シードショット','通常攻撃A（仮）'],['ネクタースプレー','通常攻撃B（仮）'],['アロマリンク','通常攻撃C（仮）'],['フルーツボム','通常攻撃D（仮）'],['レモンリング（仮）','必殺技A（仮）'],['レモンリング','必殺技A（仮）'],
 ['レモンフルッツ','主人公形態B（仮）'],['ベビーフルッツ','主人公形態A（仮）'],['レモリン','主人公形態B（仮）'],['フルッツ','主人公形態（仮）'],['空のナッツ','眠っている主人公（仮）'],['ナッツ','主人公（仮）'],
 ['ヘビーシード','強化A（仮）'],['マルチシード','弾数アップ'],['ホーミングシード','追尾'],['ピアシングシード','貫通'],['ストリームネクター','開発中の強化'],['スティッキーネクター','開発中の強化'],['ワイドスプレー','開発中の強化'],['ロングスプレー','開発中の強化'],
 ['アロマチェイン','開発中の強化'],['スロウアロマ','開発中の強化'],['フォーカスアロマ','開発中の強化'],['のこり香','開発中の強化'],['パルプバースト','開発中の強化'],['ワイドボム','開発中の強化'],['パワーボム','開発中の強化'],['はじけボム','開発中の強化'],
 ['ハートフルーツ','回復アイテム'],['全フルーツ共通','全形態共通'],['エキス','経験値'],['ミノッタ！','3Dゲーム試作'],['ミノッタ','3Dゲーム試作'],
 ['芽吹きの野','エリア1（仮）'],['ひらけた土原','ステージ1（仮）'],['根の通り道','ステージ2（仮）'],['胞子の林','ステージ3（仮）'],['根喰らいの広場','ステージ4（仮）'],['実りの坂','ステージ5（仮）'],['熟れの丘','ステージ6（仮）'],
 ['ネクター','この攻撃'],['アロマ','この攻撃'],['レモン','形態B（仮）']];
const NRE=new RegExp(NM.map(a=>a[0]).join('|'),'g'),NMAP=Object.fromEntries(NM);
const mask=t=>typeof t==='string'&&NRE.test(t)?(NRE.lastIndex=0,t.replace(NRE,m=>NMAP[m])):(NRE.lastIndex=0,t);
/* ゲームのデータの名前（当たり判定の文字の比較にも使われるので、データごとそろえて置きかえる） */
const UPN={pow:'攻撃力アップ',rate:'攻撃速度アップ',spd:'移動速度アップ',multi:'弾数アップ',homing:'追尾',pierce:'貫通',lifeup:'最大体力アップ',enup:'最大エネルギーアップ',enrec:'エネルギー回復',heal:'回復',magnet:'吸収範囲アップ',ensave:'エネルギー節約',sheavy:'強化A（仮）'};
try{for(const k in UPS){const U=UPS[k];U.name=UPN[k]||(U.line&&U.line!=='seed'?'開発中の強化':mask(U.name));U.what=mask(U.what)}}catch(e){}
try{for(const k in ET){ET[k].name=mask(ET[k].name)}}catch(e){}
try{for(const k in ATK){ATK[k].n=mask(ATK[k].n);ATK[k].d=mask(ATK[k].d)}ATK.seed.d='小さく速い弾を、ねらった方向へ撃つ'}catch(e){}
try{LINE.seed[0]='A';LINE.mitsu[0]='B';LINE.aroma[0]='C';LINE.fruit[0]='D'}catch(e){}
try{for(const s of STAGES)s.name=mask(s.name)}catch(e){}
try{for(const r of REGIONS)r.n=mask(r.n)}catch(e){}
try{for(const k in FOEL)FOEL[k]=mask(FOEL[k])}catch(e){}
/* 画面の文字：表示される前に置きかえる（DOMの変化を見張る。文字・属性・タブ名） */
const fixNode=n=>{if(n.nodeType===3){const v=n.nodeValue;if(NRE.test(v)){NRE.lastIndex=0;n.nodeValue=v.replace(NRE,m=>NMAP[m])}NRE.lastIndex=0}else if(n.nodeType===1){for(const a of['aria-label','title','placeholder','alt']){const v=n.getAttribute&&n.getAttribute(a);if(v&&NRE.test(v)){NRE.lastIndex=0;n.setAttribute(a,v.replace(NRE,m=>NMAP[m]))}NRE.lastIndex=0}const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode()))fixNode(t)}};
fixNode(document.body);document.title='3Dゲーム試作';
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')fixNode(m.target);else if(m.type==='attributes')fixNode(m.target);else for(const n of m.addedNodes)fixNode(n)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder','alt']});
new MutationObserver(()=>{if(document.title!=='3Dゲーム試作')document.title='3Dゲーム試作'}).observe(document.querySelector('title')||document.head,{subtree:true,childList:true,characterData:true});
/* キャンバスに描く文字も念のため */try{const P=CanvasRenderingContext2D.prototype,f0=P.fillText,s0=P.strokeText;P.fillText=function(t,...a){return f0.call(this,mask(String(t)),...a)};P.strokeText=function(t,...a){return s0.call(this,mask(String(t)),...a)}}catch(e){}

/* ---------- 開発者UIを隠す（会社向け版では表示も操作もできない。機能は消さない） ---------- */
const lockCfg=()=>{cfg.inf=false;cfg.upAll=false;cfg.upm='rand';cfg.oldLook=false;cfg.cutEvery=false};lockCfg();try{store.set(CFG,cfg)}catch(e){}
const css=document.createElement('style');css.textContent=`#s1Q,#infT,#upAllB,.tst,#zkDev,#zkDsg,#zkNutR,#zkWake,#galBar,#vchk,#vchkT{display:none!important}
#title .logo{display:none!important}#title .tbox{position:absolute;right:calc(env(safe-area-inset-right) + 18px);bottom:calc(env(safe-area-inset-bottom) + 16px);left:auto;top:auto;transform:none;width:auto;max-width:270px;padding:0;background:none;box-shadow:none;border:0}
#title .tbtns{display:flex;flex-direction:column;align-items:stretch;gap:8px;min-width:220px}#title .tbtns .btn{width:100%}#title #verT{position:fixed;left:calc(env(safe-area-inset-left) + 10px);bottom:6px;opacity:.6;font-size:10px}
#atkCards .card.devc{opacity:.78;filter:saturate(.45)}#atkCards .devTag{position:absolute;top:6px;right:6px;z-index:3;pointer-events:none;background:#5a4a3a;color:#fff6dc;font:800 11px sans-serif;padding:2px 7px;border-radius:9px;border:2px solid #fff6dc}#atkCards .card{position:relative}
#atkGo.devlock{background:#9a8f80!important;filter:none}`;document.head.appendChild(css);
try{const _sv=setView;setView=function(){lockCfg();_sv()}}catch(e){}
try{ST1.want=true}catch(e){}
/* 体力無限・強化の出方・カットイン確認などの入口は、関数側でも止める */
try{lemonTest=function(){};galStart=function(){}}catch(e){}

/* ---------- 保存データ：会社向け版のAで始めた中断データだけ再開できる ---------- */
const badSave=d=>!d||!d.p||(d.p.atk&&d.p.atk!=='seed')||(d.co!==1&&!d.between);
try{const _ser=serialize;serialize=function(){const o=_ser();o.co=1;return o}}catch(e){}
try{const _rt=refreshTitle;refreshTitle=function(){const d=store.get(SAVE);if(d&&badSave(d))store.del(SAVE);_rt()}}catch(e){}
try{const _rs=restore;restore=function(){const d=store.get(SAVE);if(badSave(d)){store.del(SAVE);refreshTitle();return}_rs()}}catch(e){}

/* ---------- 通常攻撃Aだけで開始・進行（B〜Dは「開発中」のカードとして見るだけ） ---------- */
const devMsg='<p><b>開発中</b>　この攻撃は開発中のため開始できません。通常攻撃A（仮）を選ぶと開始できます</p>';
const lockGo=on=>{const b=$('atkGo');if(!b)return;b.classList.toggle('devlock',on);if(on){b.disabled=true;b.textContent='開発中のため開始できません';$('atkPv').innerHTML=devMsg}};
try{const _oa=openAtk;openAtk=function(){_oa();for(const c of $('atkCards').querySelectorAll('.card')){const dv=c.dataset.a!=='seed';c.classList.toggle('devc',dv);if(dv&&!c.querySelector('.devTag')){const t=document.createElement('span');t.className='devTag';t.textContent='開発中';c.appendChild(t)}}luLock=0;atkSel=null;selAtk('seed')}}catch(e){}
try{const _sa=selAtk;selAtk=function(k){const was=atkSel;_sa(k);if(state!=='choose')return;if(atkSel!=='seed')lockGo(true);else{$('atkGo').classList.remove('devlock');if(was!=='seed'||$('atkGo').disabled){$('atkGo').disabled=false;$('atkGo').textContent=`${ATK.seed.n}で出発`;$('atkPv').innerHTML=`<span class="pvIc">${icon(ATKIC.seed)}</span><p><b>${ATK.seed.n}</b>　${ATK.seed.d}<small>エネルギー：${ATK.seed.e}</small></p>`}}}}catch(e){}
$('atkGo').addEventListener('click',e=>{if(atkSel!=='seed'){e.stopImmediatePropagation();e.preventDefault();lockGo(true)}},{capture:true});
try{const _ga=goAtk;goAtk=function(){if(atkSel!=='seed')return;_ga()}}catch(e){}
try{const _pa=pickAtk;pickAtk=function(k,f){if(k!=='seed')return;_pa(k,f)}}catch(e){}
try{const _ng=newGame;newGame=function(a){_ng(a==='seed'?a:undefined)}}catch(e){}

/* ---------- 起動画面：タイトル・ロゴなし。新しい主人公が3〜4体、それぞれ別の行動で自由に遊ぶ ---------- */
const bn=$('bNew'),bc=$('bCont'),bz=$('bZk');
const setLbl=(b,t)=>{if(!b)return;const ic=b.querySelector('.ic');b.textContent='';if(ic)b.appendChild(ic);b.appendChild(document.createTextNode(t))};
setLbl(bn,'はじめる');setLbl(bc,'つづきから');setLbl(bz,'キャラクターを見る');
const TN=[];let tnT=0;const PEB=[];
function tnMake(){if(TN.length)return;const k1=NUT2;const make=()=>{NUT2=null;const g=mkNut2();NUT2=k1;nutWake(g,99);g.traverse(o=>{if(o.isMesh)o.castShadow=true});S.add(g);return g};
 const pm=new THREE.MeshLambertMaterial({color:0x9a9284});[[-1.3,-2.4,.34],[.2,-1.0,.26],[-3.3,-1.2,.3]].forEach(([x,z,s])=>{const m=new THREE.Mesh(new THREE.DodecahedronGeometry(1,1),pm);m.scale.set(s*1.25,s*.7,s);m.position.set(x,s*.35,z);m.castShadow=true;m.receiveShadow=true;S.add(m);PEB.push(m)});
 const start=[[-3.4,-2.6],[-1.9,-.9],[-.3,-2.9],[.4,-1.4]];for(let i=0;i<4;i++){const g=make();if(g.userData)g.userData.t=(g.userData.t||0)+i*1.37+Math.random()*2;g.position.set(start[i][0],0,start[i][1]);g.rotation.y=Math.random()*6.28;g.scale.setScalar(.8+((i*37)%10)/120);TN.push({g,i,rx:0,rd:1,rk:'',rset:[RX[i%6],RX[(i+2)%6],RX[(i+4)%6]].concat(i%2?['joy']:[]),act:'idle',t:Math.random()*1.5+.3*i,tx:0,tz:0,tgt:null,sp:1.2+.25*i,mode:'idle'})}}
const AREA={x0:-4.6,x1:.8,z0:-3.9,z1:-.7};
const rndIn=()=>[AREA.x0+Math.random()*(AREA.x1-AREA.x0),AREA.z0+Math.random()*(AREA.z1-AREA.z0)];
const ACTS=['walk','hop','look','approach','chase','face','rest'];
/* 0.21.1 #10：4体の性格。0＝好奇心（石を見に行く）、1＝元気（跳ねる・追いかける）、2＝のんびり（休む・見つめる）、3＝散歩好き（歩き回る） */
const PERS=[{walk:2,hop:1,look:5,approach:2,chase:0,face:1,rest:1},{walk:2,hop:4,look:1,approach:1,chase:3,face:1,rest:0},{walk:1,hop:0,look:1,approach:1,chase:0,face:3,rest:5},{walk:5,hop:1,look:2,approach:2,chase:1,face:0,rest:1}];
const wpick=w=>{let t=0;for(const k in w)t+=w[k];let r=Math.random()*t;for(const k in w){r-=w[k];if(r<=0)return k}return 'walk'};
const clearAt=(n,x,z,rr)=>{for(const o of TN)if(o!==n&&Math.hypot(o.g.position.x-x,o.g.position.z-z)<rr)return false;for(const p of PEB)if(Math.hypot(p.position.x-x,p.position.z-z)<p.scale.x+.7)return false;return true};
function tnPick(n){const others=TN.filter(o=>o!==n);let a=wpick(PERS[n.i%4]);
 /* 同じ行動ばかりにならないよう、直前と同じなら選び直す */if(a===n.last&&Math.random()<.7)a=wpick(PERS[n.i%4]);if(a==='hop'&&!clearAt(n,n.g.position.x,n.g.position.z,1.5))a='rest';/* 跳ぶ前に着地点（その場）が空いているか確かめる */if(a==='chase'&&others.some(o=>o.act==='chase'))a='walk';/* 追いかけっこは同時に1組だけ */n.last=a;n.act=a;n.tgt=null;
 if(a==='walk'){for(let k=0;k<8;k++){[n.tx,n.tz]=rndIn();if(clearAt(n,n.tx,n.tz,1.4))break}n.t=6}else if(a==='hop'){n.t=1.6+Math.random()*1.2;n.hp=0}else if(a==='look'){const p=PEB[Math.floor(Math.random()*PEB.length)];n.tgt=p;n.tx=p.position.x+(Math.random()-.5)*.6;n.tz=p.position.z+1.0;n.t=7}
 else if(a==='approach'||a==='chase'){n.tgt=others[Math.floor(Math.random()*others.length)];n.t=a==='chase'?4.5:6;if(a==='chase'&&n.tgt.act!=='walk'){n.tgt.act='walk';[n.tgt.tx,n.tgt.tz]=rndIn();n.tgt.t=5}}
 else if(a==='face'){const o=others.reduce((b,o)=>Math.hypot(o.g.position.x-n.g.position.x,o.g.position.z-n.g.position.z)<Math.hypot(b.g.position.x-n.g.position.x,b.g.position.z-n.g.position.z)?o:b,others[0]);n.tgt=o;n.t=2.5+Math.random()*1.5}
 else if(a==='rest'){n.t=3+Math.random()*3}}
const yawTo=(n,x,z,dt,k=6)=>{const g=n.g,ty=Math.atan2(x-g.position.x,z-g.position.z);let d=ty-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*k);return Math.abs(d)};
const moveTo=(n,x,z,dt,stop=.15)=>{const g=n.g,dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz);if(d<stop)return true;yawTo(n,x,z,dt);const s=Math.min(d,n.sp*dt),nx=g.position.x+dx/d*s,nz=g.position.z+dz/d*s;
 /* 0.21.1：進む先に他の個体がいたら、そこで待つ（重なって押し合わない） */for(const o of TN){if(o===n)continue;const od=Math.hypot(o.g.position.x-nx,o.g.position.z-nz);if(od<1.15&&od<Math.hypot(o.g.position.x-g.position.x,o.g.position.z-g.position.z)){n.mode='idle';n.blk=(n.blk||0)+dt;if(n.blk>1.2){n.blk=0;n.t=0}return false}}n.blk=0;g.position.x=nx;g.position.z=nz;n.mode='move';return false};
/* 0.21.7：待機画面のナッツ同士・石との重なりを毎フレーム解消する（見かけの重なり・貫通を0に）。押し分けは少しずつ（ブルブルさせない） */
function tnSep(){for(let it=0;it<2;it++){for(let a=0;a<TN.length;a++){const A=TN[a].g;for(let b=a+1;b<TN.length;b++){const B=TN[b].g,dx=B.position.x-A.position.x,dz=(B.position.z-A.position.z)*.6,d=Math.hypot(dx,dz)||.001,m=.7*(A.scale.x+B.scale.x)+.15;if(d<m){const o=(m-d)*.5;A.position.x-=dx/d*o;A.position.z-=dz/d*o/.6;B.position.x+=dx/d*o;B.position.z+=dz/d*o/.6}}
  for(const p of PEB){const dx=A.position.x-p.position.x,dz=A.position.z-p.position.z,d=Math.hypot(dx,dz)||.001,m=p.scale.x*.9+.55*A.scale.x;if(d<m){A.position.x+=dx/d*(m-d);A.position.z+=dz/d*(m-d)}}}}}
function tnTick(dt){if(!TN.length)return;tnSep();
 for(const n of TN){const g=n.g;n.mode='idle';if(n.rx>0){tnReact(n,dt);nut2Anim(dt,n.mode,g);continue}n.t-=dt;let done=n.t<=0;
  if(n.act==='walk'){if(moveTo(n,n.tx,n.tz,dt))done=true}
  else if(n.act==='hop'){n.hp+=dt;const ph=(n.hp*1.8)%1;g.position.y=Math.sin(ph*Math.PI)*.32;g.rotation.y+=dt*1.0;n.mode=ph<.5?'move':'idle';if(done&&ph>.08&&ph<.95){done=false;n.t=.01}/* 空中では終わらせず、着地してから次へ */}
  else if(n.act==='look'){if(moveTo(n,n.tx,n.tz,dt,.2)){yawTo(n,n.tgt.position.x,n.tgt.position.z,dt);if(!n.lk){n.lk=1;n.t=Math.min(n.t,2.2+Math.random())}}}
  else if(n.act==='approach'){const o=n.tgt.g;if(moveTo(n,o.position.x,o.position.z,dt,1.35)){yawTo(n,o.position.x,o.position.z,dt);if(!n.lk){n.lk=1;n.t=Math.min(n.t,1.6)}}}
  else if(n.act==='chase'){const o=n.tgt.g;n.sp=2.1;moveTo(n,o.position.x,o.position.z,dt,1.45)}
  else if(n.act==='face'){const o=n.tgt.g;yawTo(n,o.position.x,o.position.z,dt,3)}
  
  if(n.act!=='hop'&&n.act!=='face')g.position.y=Math.max(0,g.position.y-dt*2);
  g.position.x=Math.max(AREA.x0,Math.min(AREA.x1,g.position.x));g.position.z=Math.max(AREA.z0,Math.min(AREA.z1,g.position.z));
  /* ぶつからないように離れる（なめらかに：一度に押し戻さず、震えを出さない）。石の中にも入らない */{const kk=Math.min(1,dt*10);for(const o of TN){if(o===n)continue;const dx=g.position.x-o.g.position.x,dz=g.position.z-o.g.position.z,d=Math.hypot(dx,dz);if(d<1.25&&d>1e-4){const m=(1.25-d)*.5*kk;g.position.x+=dx/d*m;g.position.z+=dz/d*m}}
   for(const p of PEB){const rr=p.scale.x+.42,dx=g.position.x-p.position.x,dz=g.position.z-p.position.z,d=Math.hypot(dx,dz);if(d<rr&&d>1e-4){g.position.x=p.position.x+dx/d*rr;g.position.z=p.position.z+dz/d*rr}}
   if(Math.abs(g.position.y)<.004)g.position.y=0}
  nut2Anim(dt,n.mode,g);{const bd=g.userData.bd;if(n.act==='look'&&n.lk){n.lt=Math.min(1,(n.lt||0)+dt*3);bd.rotation.x=.32*n.lt}else n.lt=0;if(n.act==='rest'){n.rs=Math.min(1,(n.rs||0)+dt*2);bd.scale.y*=1-.12*n.rs;bd.position.y-=.04*n.rs}else n.rs=0}
  if(done){n.lk=0;n.sp=1.2+.25*n.i;tnPick(n)}}}
/* ---------- 起動画面のナッツ：タッチ・クリックで、触れた1体だけが短く反応する（ゲームの進行・保存・数値には関係しない） ---------- */
const RX=['turn','surprise','hop','joy','look','friend'];
function tnReact(n,dt){const g=n.g,u=1-n.rx/n.rd;n.rx-=dt;const k=Math.sin(Math.min(1,u)*Math.PI);
 if(n.rk==='turn'||n.rk==='look'||n.rk==='friend'){yawTo(n,n.lx,n.lz,dt,9);if(n.rk==='turn')g.position.y=Math.max(0,Math.sin(u*Math.PI*2))*.05}
 else if(n.rk==='surprise'){g.position.y=Math.max(0,Math.sin(Math.min(1,u*2.2)*Math.PI))*.28;yawTo(n,n.lx,n.lz,dt,6)}
 else if(n.rk==='hop'){g.position.y=Math.abs(Math.sin(u*Math.PI*2))*.22*(1-u*.4);n.mode=g.position.y>.05?'move':'idle'}
 else if(n.rk==='joy'){g.position.y=Math.abs(Math.sin(u*Math.PI*3))*.12;g.rotation.y+=dt*2.2*k}
 if(n.rx<=0){n.rx=0;g.position.y=0;n.t=Math.min(n.t,.6+Math.random()*.8)}}
function tnTouch(e){if(state!=='title'||!TN.length||e.target.closest('button,#upd,a,input'))return;
 const r=R.domElement.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=-(e.clientY-r.top)/r.height*2+1,rc=new THREE.Raycaster();rc.setFromCamera({x,y},C);
 let best=null,bd=1e9;for(const n of TN){const h=rc.intersectObject(n.g,true);if(h.length&&h[0].distance<bd){bd=h[0].distance;best=n}}
 if(!best){/* 少し外れても、画面上で近い1体（手前優先） */let bs=1e9;for(const n of TN){const v=n.g.position.clone();v.y+=.45;const d0=v.distanceTo(C.position);v.project(C);const px=(v.x+1)/2*r.width,py=(1-v.y)/2*r.height,d=Math.hypot(px-(e.clientX-r.left),py-(e.clientY-r.top));if(d<46&&d+d0*3<bs){bs=d+d0*3;best=n}}}
 if(!best||best.rx>0&&best.rd-best.rx<.35)return;/* 連打で重ねない */
 const n=best,opts=n.rset;let k=opts[Math.floor(Math.random()*opts.length)];if(k===n.rk&&opts.length>1)k=opts[(opts.indexOf(k)+1)%opts.length];n.rk=k;
 const hit=rc.ray.at(bd<1e9?bd:6,new THREE.Vector3());n.lx=C.position.x;n.lz=C.position.z;
 if(k==='look'){n.lx=hit.x;n.lz=hit.z+2}if(k==='friend'){const o=TN.filter(m=>m!==n).sort((a,b)=>a.g.position.distanceTo(n.g.position)-b.g.position.distanceTo(n.g.position))[0];n.lx=o.g.position.x;n.lz=o.g.position.z}
 n.rd=k==='turn'?.9:k==='surprise'?1.1:k==='hop'?.9:k==='joy'?1.4:k==='look'?1:1.2;n.rx=n.rd;n.act='idle';
 try{HX.set(n.g,k==='surprise'?'grow':k==='joy'||k==='hop'?'joy':'normal',n.rd*.9)}catch(_){}try{se(k==='surprise'?'pop':'pick')}catch(_){}}
$('title').addEventListener('pointerdown',tnTouch);
function tnShow(on){for(const n of TN)n.g.visible=on;for(const p of PEB)p.visible=on}
let tnWas=null;const _t1=st1Tick;st1Tick=function(dt){try{tnFrame()}catch(e){}return _t1(dt)};
function tnFrame(){const on=state==='title';if(on&&!TN.length){try{tnMake()}catch(e){console.warn(e)}}if(on!==tnWas){const was=tnWas;tnWas=on;tnShow(on);if(!on&&was){PM.g.visible=true}}if(on&&TN.length){PM.g.visible=false}if(on){const now=performance.now(),dt=Math.min(.05,(now-(tnT||now))/1000);tnT=now;tnTick(dt);tnSep()}else tnT=0}

/* ---------- ゲームスタートの短い案内 ---------- */
try{const gi=document.querySelector('#gStart .gsIn');if(gi&&!$('gsHint')){const h=document.createElement('div');h.id='gsHint';h.textContent='ボタンを押すと主人公が目覚めます。攻撃を選んだら戦闘開始です';h.style.cssText='margin-top:6px;font:700 13px sans-serif;color:#fff6dc;text-shadow:0 1px 2px #000a';gi.appendChild(h)}}catch(e){}
try{delete window.minotta;delete window.V21DBG;delete window.ST1DBG}catch(e){window.minotta=undefined}
if(window.minotta)window.__TN={TN,PEB};
window.COMPANY=true;
})();

/* ---------- 0.21.1 #13：会社版の初回だけ、左スティックに「移動」、右に「攻撃」を約2.5秒表示（操作はそのままできる。リトライ・つづきからでは出さない） ---------- */
{let pend=0;const _ng2=newGame;newGame=function(){pend=!cfg.coStk;return _ng2.apply(this,arguments)};
 const st=document.createElement('style');st.textContent='.coStk{position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-100%);padding:7px 14px;border-radius:14px;background:#fffaf0;color:#3a2410;font-weight:900;font-size:17px;box-shadow:0 3px 0 #2a5418,0 6px 14px #0006;border:3px solid #3f7a26;animation:coStk 2.6s ease both;white-space:nowrap}.coStk::after{content:"";position:absolute;left:50%;bottom:-11px;margin-left:-8px;border:8px solid transparent;border-top-color:#3f7a26;border-bottom:0}.coStk i{font-style:normal;margin:0 4px;color:#3f7a26}@keyframes coStk{0%{opacity:0;transform:translate(-50%,-80%)}10%{opacity:1;transform:translate(-50%,-100%)}85%{opacity:1}100%{opacity:0}}';document.head.appendChild(st);
 const show=()=>{for(const [id,tx] of [['sL','<i>◀</i>移動'],['sR','攻撃<i>▶</i>']]){const s=$(id);if(!s)continue;const r=s.getBoundingClientRect();const d=document.createElement('div');d.className='coStk';d.innerHTML=tx;d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top-8)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),2700)}};
 V21F.push(()=>{if(pend&&state==='play'){pend=0;cfg.coStk=1;store.set(CFG,cfg);setTimeout(show,250)}})}

/* ---------- 0.21.1 #5：進化画面の表記の食い違いを解消。カードは「実の種類」を選ぶ画面で、選ぶとすぐ主人公形態Aになる（形態Bは後のステージで熟した姿）。
   以前は実の名前が「形態B（仮）」に置き換わり、形態Bを選んだのに形態Aになるように読めた ---------- */
try{const _oe=openEvo;openEvo=function(){const r=_oe.apply(this,arguments);try{const c=document.querySelector('#evoB .card[data-f="lemon"]');if(c){const h=c.querySelector('h3');if(h)h.textContent='実の種類A（仮）';const n=document.createElement('p');n.className='coEvoN';n.textContent='選ぶとすぐ形態A（仮）に。あとで形態B（仮）に熟す';n.style.cssText='font-size:11px;margin:4px 0 0;color:#3f7a26;font-weight:800';c.insertBefore(n,c.querySelector('small'));const sm=c.querySelector('small');if(sm)sm.innerHTML='スペシャル<br>必殺技A（仮）'}}catch(e){}return r}}catch(e){}
