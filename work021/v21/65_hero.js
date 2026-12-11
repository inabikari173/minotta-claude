/* ---------- 0.21.0 #9：主人公シリーズの品質向上（形・色・顔は承認済みのまま。陰影だけを整える） ----------
   段階のくっきりしたトゥーンの陰をなめらかな4段に、下向きの面に接地のかげ、暗い所を暖色寄りに、
   輪郭に柔らかな縁の光。顔パーツ・輪郭線・透明部分には触れない */
const HQG=(()=>{const t=new THREE.DataTexture(new Uint8Array([118,150,196,230,255]),5,1,THREE.LuminanceFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
const HQ={n:0,set:new WeakSet(),
 mat(m,o){if(!m||HQ.set.has(m))return;if(!(m.isMeshToonMaterial||m.isMeshStandardMaterial))return;if(m.side===THREE.BackSide||m.alphaTest>0||(m.transparent&&m.opacity<.98))return;
  HQ.set.add(m);HQ.n++;if(m.isMeshToonMaterial)m.gradientMap=HQG;const rim=o&&o.rim!=null?o.rim:.5,ao=o&&o.ao!=null?o.ao:.66,bA=o&&o.bump||0,bF=o&&o.freq||40;if(bA)m.extensions={derivatives:true};const pr=m.onBeforeCompile;
  m.onBeforeCompile=(sh,r)=>{if(pr)pr(sh,r);sh.uniforms.uHqR={value:rim};sh.uniforms.uHqA={value:ao};sh.uniforms.uHqB={value:bA};sh.uniforms.uHqF={value:bF};
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vHqN;varying vec3 vHqP;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvHqN=normalize(mat3(modelMatrix)*objectNormal);vHqP=position;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vHqN;varying vec3 vHqP;uniform float uHqR,uHqA,uHqB,uHqF;\nfloat hqH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat hqN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(hqH(i),hqH(i+vec3(1,0,0)),f.x),mix(hqH(i+vec3(0,1,0)),hqH(i+vec3(1,1,0)),f.x),f.y),mix(mix(hqH(i+vec3(0,0,1)),hqH(i+vec3(1,0,1)),f.x),mix(hqH(i+vec3(0,1,1)),hqH(i+vec3(1,1,1)),f.x),f.y),f.z);}')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n#if defined(GL_OES_standard_derivatives)||__VERSION__>=300\nif(uHqB>0.0){float hh=hqN(vHqP*uHqF)*.7+hqN(vHqP*uHqF*2.3)*.3;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float fd=dot(sx,r1);vec3 gr=sign(fd)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(fd)*normal-gr*uHqB);}\n#endif')
    .replace('#include <output_fragment>',`{vec3 hn=normalize(normal),hv=normalize(vViewPosition);float fr=pow(1.0-clamp(dot(hn,hv),0.0,1.0),2.6);
     float up=clamp(vHqN.y*.5+.5,0.0,1.0);outgoingLight*=mix(uHqA,1.0,smoothstep(.05,.62,up));
     float l=dot(outgoingLight,vec3(.299,.587,.114));outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.1,.97,.86),(1.0-smoothstep(.18,.55,l))*.55);
     outgoingLight+=vec3(1.0,.93,.78)*fr*uHqR*(.45+.55*up)*(.5+.5*l);}
#include <output_fragment>`)};
  m.customProgramCacheKey=()=>'hq'+rim+ao+'_'+bA+'_'+bF;m.needsUpdate=true},
 apply(root,o){if(!root)return;root.traverse(x=>{if(!x.isMesh)return;const ms=Array.isArray(x.material)?x.material:[x.material];for(const m of ms)HQ.mat(m,o)})}};
{HQ.apply(PM.n0);HQ.apply(PM.u2);HQ.apply(PM.f3);HQ.apply(PM.slice,{rim:.18});if(NUT2)HQ.apply(NUT2);if(UN2)HQ.apply(UN2);
 const _a=mkNut2;mkNut2=function(){const g=_a.apply(this,arguments);HQ.apply(g);return g};
 const _b=mkUnripe2;mkUnripe2=function(o){const g=_b.apply(this,arguments);HQ.apply(g);return g}}
