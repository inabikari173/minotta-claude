/* 0.21.11：ナッツの後ろ姿で殻が消えて見える件の本当の原因。
   主人公が岩や木の陰に入った時に出す「透けて見える影絵（うす黄色の玉・不透明度0.6）」は、手前に何かがある所に描かれる。
   後ろ姿では、殻が影絵の玉より手前にあるため、主人公自身の殻の上にも影絵が描かれ、殻がうす黄色に塗りつぶされていた。
   対応：主人公の体が実際に見えている画素には印（ステンシル）を付け、影絵はその印のない所（＝ほかの物に隠れた所）だけに描く。
   陰に入った時の影絵の見え方は同じ。数値・判定は変えない */
{const fix=()=>{const g=PM&&PM.g;if(!g)return;let n=0;g.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const m=o.material;n++;
   if(m.transparent&&m.depthFunc>=THREE.GreaterEqualDepth-1&&m.depthFunc!==THREE.LessEqualDepth&&m.depthFunc!==THREE.LessDepth){/* 影絵 */
    m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=THREE.NotEqualStencilFunc;m.stencilFail=THREE.KeepStencilOp;m.stencilZFail=THREE.KeepStencilOp;m.stencilZPass=THREE.KeepStencilOp;return}
   if(m.userData.silS)return;m.userData.silS=1;m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=THREE.AlwaysStencilFunc;m.stencilFail=THREE.KeepStencilOp;m.stencilZFail=THREE.KeepStencilOp;m.stencilZPass=THREE.ReplaceStencilOp});return n};
 let last=-1,t=0;V21F.push(dt=>{t+=dt||0;if(t<1&&last>=0)return;t=0;try{const n=fix();if(n!==last)last=n}catch(x){}});
 window.__silfix=fix}
