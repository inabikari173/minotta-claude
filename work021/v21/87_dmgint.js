/* 0.21.8：画面のダメージ数字は整数だけ（四捨五入・正のダメージは最低1・0は出さない）。内部の値は小数のまま。
   細かいダメージ（継続ダメージなど）は、0.5以上たまるか0.8秒たつまで合算してから出す。 */
{const fmt=v=>v>0?Math.max(1,Math.round(v)):0;
 const norm=d=>{if(!d)return d;if(typeof d.v==='number'){if(!(d.v>0))return null;d.v=fmt(d.v)}else if(typeof d.v==='string'){d.v=d.v.replace(/([+-]?)(\d+\.\d+)/g,(m,s,n)=>s+fmt(+n))}return d};
 const hook=()=>{if(!G||!G.dn||G.dn.__ip)return;const a=G.dn,o=a.push;a.push=function(...L){for(const d of L){const n=norm(d);if(n)o.call(a,n)}return a.length};a.__ip=1};
 V21F.push(hook);
 const _h=hitE;hitE=function(e,v,num){if(!e||e.hp<=0)return _h.apply(this,arguments);if(num===false)return _h.call(this,e,v,false);hook();_h.call(this,e,v,false);
  e.acc=(e.acc||0)+v;const now=G.time;if(e.acc>0&&(num||e.hp<=0||(now-(e.accT||0)>.28&&e.acc>=.5)||now-(e.accT||0)>.8)){G.dn.push({x:e.x,z:e.z,v:e.acc,t:0});e.acc=0;e.accT=now}}}
