# 0.21.7: three r128 の修正をベースHTMLへ当てる（色付きインスタンス描画の切替時に描画が止まる不具合）
# 0.21.8 以降はゲーム本体の小さな修正もここで当てる
# 使い方: python3 patch_three.py base-0.18.0.html base.html
import sys
s=open(sys.argv[1]).read()
R=[("i.isInstancedMesh&&!1===c.instancing?u=!0:","i.isInstancedMesh&&!1===c.instancing?u=!0:i.isInstancedMesh&&c.instancingColor!==(null!==i.instanceColor)?u=!0:"),
("n.instancing=e.instancing,","n.instancing=e.instancing,n.instancingColor=e.instancingColor,"),
("get:function(t){return t.isInterleavedBufferAttribute&&(t=t.data),i.get(t)}","get:function(t){return t?(t.isInterleavedBufferAttribute&&(t=t.data),i.get(t)):void 0}"),
# 0.21.8: 撃破時の白い輪・煙の粒をやめる（紫の微粒子に崩れる演出は 80_hit.js）
("addFx(e.x,e.z,0xffffff,T.r*2.4,.3);puff('g',e.x,.6,e.z,0xfff2c0,10,5,.7,.35,1);puff('n',e.x,.6,e.z,T.col,12,5,.4,.6,3,12);killEnemyMesh(e);","killEnemyMesh(e);"),
# 0.21.8: ボスは岩をまたいで進む（脚の間に岩が入る）。岩の押し戻しはボスの体の中心だけ小さく。突進も小さな岩では止まらない
("m=o.r*((o.k||.82)+.03)+a.T.r;","m=o.r*((o.k||.82)+.03)+(a.type==='boss'?.55:a.T.r);"),
("Math.abs(e.z)>AZ-1.5||OBS.some(o=>Math.hypot(e.x-o.x,e.z-o.z)<o.r+T.r)","Math.abs(e.z)>AZ-1.5||OBS.some(o=>o.r>1.6&&Math.hypot(e.x-o.x,e.z-o.z)<o.r*.8+.6)"),
# 0.21.8: ラスボスの前脚2本を地面につける（振り上げたままにしない）。構え中・根の突き上げ中だけ少し持ち上げる
("lg.userData.raise=lg.position.x>0?1:-1;lg.rotation.z=lg.userData.raise*.8;","lg.userData.raise=lg.position.x>0?1:-1;lg.rotation.z=lg.userData.raise*.1;"),
("lg.rotation.z=lg.userData.raise*(.8+.12*Math.sin(G.time*3+k)+(e.st==='windR'?.4:0));lg.rotation.x=-.25;","lg.rotation.z=lg.userData.raise*(.1+.03*Math.sin(G.time*3+k)+(e.st==='windR'?.35:0)+(e.st==='windC'||e.st==='windS'?.3*Math.min(1,(1.1-e.t)/.5):0));lg.rotation.x=-.06;")]
# 0.21.9: ヘビーシードの命中ごとの一時停止（ヒットストップ）をやめる。連射中にカクつき（ラグ）に見えていた。重さは 89_heavy.js の飛行・着弾の演出で出す
R.append(("if(b.hv)hitStop(.035);","if(b.hv&&typeof hvHit==='function')hvHit(hit,b);"))
for a,b in R:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(sys.argv[2],'w').write(s)
