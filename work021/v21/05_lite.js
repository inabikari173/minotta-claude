/* ---------- 0.21.2 性能：数の多い小物の分割数を減らす（見た目の大きさ・位置・色は同じ） ----------
   小石・こぶなどに共通で使う小さな球（geoSL）9×7 → 7×5。ステージ1では約1000個並ぶため、三角形を約5万減らす */
{const n=new THREE.SphereGeometry(1,7,5);for(const k of['position','normal','uv'])geoSL.setAttribute(k,n.attributes[k]);geoSL.setIndex(n.index);geoSL.computeBoundingSphere()}
