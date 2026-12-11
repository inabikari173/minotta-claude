/* ---------- 0.21.1 #16：主人公まわりの円は地面の層へ（主人公の顔・体を横切らない）。円の機能（位置の目印）はそのまま ----------
   深度判定を有効にし、透明物の中で先に描く。地面とのちらつきはポリゴンオフセットで防ぐ。岩や葉の裏に隠れた時は従来の影絵（xr）が位置を示す */
if(PM.fr){const m=PM.fr.material;m.depthTest=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;m.needsUpdate=true;PM.fr.renderOrder=-1}
