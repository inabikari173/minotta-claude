/* 0.21.9：実を選んでベビーフルッツになる時（ステージクリアの画面中）は、次のステージが始まった瞬間に変身演出を出してから紹介カットインへ。
   0.21.8：主人公の形態が変わる瞬間をはっきり見せる（約0.9秒）。
   光の柱が立ち、主人公がまぶしく光ってぎゅっと縮み → ぽんと伸びて新しい形に。足元に輪が2回広がり、光の粒がらせんに昇る。
   そのあとで新しい形の紹介カットインを出す。数値・判定は変えない */
const EVO={t:-1,col:0xffffff,last:0};
{const V=THREE.Vector3;
 const pg=new THREE.CylinderGeometry(1,1,1,24,1,true);pg.translate(0,.5,0);{const P=pg.attributes.position,c=[];for(let i=0;i<P.count;i++){const y=P.getY(i);c.push(1-y,1-y,1-y)}pg.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}
 const pm=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
 const pillar=new THREE.Mesh(pg,pm);pillar.visible=false;pillar.renderOrder=9;pillar.frustumCulled=false;S.add(pillar);
 const fm=new THREE.SpriteMaterial({map:glow,color:0xffffff,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending});const flash=new THREE.Sprite(fm);flash.visible=false;flash.renderOrder=996;S.add(flash);
 const COL=[0xc8f08a,0xc8f08a,0xffb6e6,0xfff36a];
 EVO.go=n=>{const p=G.p;EVO.t=0;EVO.n=n;EVO.col=COL[n]||0xffffff;pm.color.setHex(EVO.col);fm.color.setHex(0xffffff);EVO.ring2=0;G._evoT=performance.now();
  try{se('level')}catch(x){}addFx(p.x,p.z,EVO.col,3.2,.5)};
 const _sg=setGrowth;setGrowth=function(n,old){const prev=EVO.last;const r=_sg.apply(this,arguments);if(!old){EVO.last=n;if(G&&state==='play'&&n>prev&&!window.__noEvo)try{EVO.go(n)}catch(x){}else if(G&&state==='clear'&&n>prev)EVO.pend=n}return r};
 const _ng=newGame;newGame=function(){EVO.last=0;EVO.t=-1;EVO.pend=0;return _ng.apply(this,arguments)};
 /* 紹介カットインは変身を見せてから */
 const _hi=heroIntro;heroIntro=function(){if(EVO.pend&&G&&state==='play'&&!window.__noEvo){const n=EVO.pend;EVO.pend=0;try{EVO.go(n)}catch(x){}}const w=G&&G._evoT?900-(performance.now()-G._evoT):0;if(w>30){setTimeout(()=>{if(G&&state==='play')_hi()},w);return}return _hi.apply(this,arguments)};
 V21F.push(dt=>{if(EVO.pend&&G&&state==='play'&&!window.__noEvo){const n=EVO.pend;EVO.pend=0;try{EVO.go(n)}catch(x){}/* 0.21.11：形態Aになった時も紹介カットインを出す（そのプレイで1回。変身演出のあと） */setTimeout(()=>{if(G&&state==='play')try{heroIntro()}catch(x){}},0)}if(EVO.t<0||!G){pillar.visible=flash.visible=false;return}if(state!=='play'&&state!=='resuming')return;dt=Math.min(dt||0,.05);EVO.t+=dt;const t=EVO.t,p=G.p,L=.95;
  const hero=[PM.n0,PM.u2,PM.f3,PM.g].find(g=>g&&g.visible)||PM.g;
  /* 光の柱 */pillar.visible=true;pillar.position.set(p.x,0,p.z);const a=t<.12?t/.12:Math.max(0,1-(t-.12)/(L-.12));pm.opacity=.7*a;pillar.scale.set(.75+.5*Math.min(1,t/.3)-.35*Math.max(0,t-.5),7*(.4+.6*Math.min(1,t/.2)),.75+.5*Math.min(1,t/.3)-.35*Math.max(0,t-.5));
  /* まぶしい光（主人公の位置） */flash.visible=true;flash.position.set(p.x,1,p.z);const fa=t<.3?Math.min(1,t/.08):Math.max(0,1-(t-.3)/.35);fm.opacity=.95*fa;flash.scale.setScalar(2.6+2.2*Math.min(1,t/.35));
  /* ぎゅっ → ぽん */if(hero&&typeof HF!=='undefined'){const k=t<.28?Math.sin(t/.28*Math.PI/2):t<.5?1-((t-.28)/.22):0,st=t>=.28&&t<.7?Math.sin((t-.28)/.42*Math.PI):0;HF.tmp(hero,o=>{o.scale.set(o.scale.x*(1+.16*k-.1*st),o.scale.y*(1-.22*k+.28*st),o.scale.z*(1+.16*k-.1*st))})}
  /* 粒がらせんに昇る */if(typeof HF!=='undefined'&&t<.7){const c=new THREE.Color(EVO.col);for(let i=0;i<3;i++){const an=t*14+i*2.09,r=.9;HF.emit(p.x+Math.cos(an)*r,.2+t*2,p.z+Math.sin(an)*r,-Math.sin(an)*1.2,2.4+Math.random(),Math.cos(an)*1.2,.55,.34,[c.r,c.g,c.b],-.2);if(Math.random()<.5)HF.emit(p.x+Math.cos(an+1)*.5,.4,p.z+Math.sin(an+1)*.5,0,3.2,0,.45,.24,[1,1,1],-.2)}}
  /* 2回目の輪 */if(!EVO.ring2&&t>.3){EVO.ring2=1;addFx(p.x,p.z,0xffffff,4.6,.55);try{shake(.18,.06)}catch(x){}}
  if(t>=L){EVO.t=-1;pillar.visible=flash.visible=false;if(hero&&typeof HF!=='undefined')HF.tmp(hero,null)}})}
