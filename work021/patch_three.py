# 0.21.7: three r128 の修正をベースHTMLへ当てる（色付きインスタンス描画の切替時に描画が止まる不具合）
# 使い方: python3 patch_three.py base-0.18.0.html base.html
import sys
s=open(sys.argv[1]).read()
R=[("i.isInstancedMesh&&!1===c.instancing?u=!0:","i.isInstancedMesh&&!1===c.instancing?u=!0:i.isInstancedMesh&&c.instancingColor!==(null!==i.instanceColor)?u=!0:"),
("n.instancing=e.instancing,","n.instancing=e.instancing,n.instancingColor=e.instancingColor,"),
("get:function(t){return t.isInterleavedBufferAttribute&&(t=t.data),i.get(t)}","get:function(t){return t?(t.isInterleavedBufferAttribute&&(t=t.data),i.get(t)):void 0}")]
for a,b in R:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(sys.argv[2],'w').write(s)
