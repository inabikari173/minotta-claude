/* ---------- 0.21.2 #9：ベビーフルッツをタイトル・本編・図鑑で同じ形に ----------
   これまで本編だけ 0.17.7 のゼリー（図鑑は 0.17.9 の新しいゼリー）だった。本編も図鑑と同じ作り方の個体に差し替える
   （大きさ・顔・葉・動き・影絵・被弾の光はそのまま） */
{const old=PM.u2,k2=UN2;UN2=null;const nu=mkUnripe2();UN2=k2;
 nu.visible=old.visible;nu.position.copy(old.position);nu.rotation.copy(old.rotation);nu.scale.copy(old.scale);const par=old.parent||PM.bd;par.remove(old);par.add(nu);
 nu.traverse(o=>{if(o.isMesh){o.castShadow=true;const t=o.material;if(t&&t.emissive&&!PM.nfl.includes(t)){t.userData.e0=t.emissive.getHex();PM.nfl.push(t)}}});
 {const R=nu.userData.H/2,x=new THREE.Mesh(new THREE.SphereGeometry(R,24,16),PM.xrM);x.position.y=R;x.renderOrder=20;nu.userData.bd.add(x)}
 PM.u2=nu}
