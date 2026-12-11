import sys
base,js,out=sys.argv[1:4]
s=open(base).read();m=open(js).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:60],s.count(a))
    s=s.replace(a,b)
rep("inst(geoB,new THREE.MeshBasicMaterial({color:0xffffff}),crk);","LK.crk=inst(geoB,new THREE.MeshBasicMaterial({color:0xffffff}),crk);")
rep("inst(geoPl0b,mBlobR,rsh);","LK.rsh=inst(geoPl0b,mBlobR,rsh);")
rep("g.position.set(0,0,-AZ-13);","g.position.set(0,0,-AZ-13);LK.bigTree=g;")
rep("[0,1,2,3].forEach(v=>add(inst(gR[v],mRockH","LK.iRock=LK.hq.length;[0,1,2,3].forEach(v=>add(inst(gR[v],mRockH")
rep("add(inst(gRP,mRockH,peb));","add(inst(gRP,mRockH,peb));LK.iRockE=LK.hq.length;")
rep("{const MCs=[0x7c7a4a","LK.iMound=LK.hq.length;{const MCs=[0x7c7a4a")
rep("inst(geoTrunk,mBark,trunks,1);inst(geoTrunk,mBark,snag,1);inst(new THREE.CircleGeometry(1,14),new THREE.MeshToonMaterial({color:0xffffff,gradientMap:grad,map:texRings}),cut);inst(geoSLL,tm,moss);inst(geoPl0b,mBlob,blobs);inst(geoSL,tm,leaves.concat(bush,hedge),1);inst(geoSL,tm,hb,1);inst(geoSL,tm,fruits,1);",
    "LK.tr={nLeaves:leaves.length,trunks:inst(geoTrunk,mBark,trunks,1),snag:inst(geoTrunk,mBark,snag,1),cut:inst(new THREE.CircleGeometry(1,14),new THREE.MeshToonMaterial({color:0xffffff,gradientMap:grad,map:texRings}),cut),moss:inst(geoSLL,tm,moss),blobs:inst(geoPl0b,mBlob,blobs),leaves:inst(geoSL,tm,leaves.concat(bush,hedge),1),hb:inst(geoSL,tm,hb,1),fruits:inst(geoSL,tm,fruits,1)};")
rep("prNow<Math.min(devicePixelRatio||1,2)){prNow=Math.min(Math.min(devicePixelRatio||1,2),prNow+.25)","prNow<prMax()){prNow=Math.min(prMax(),prNow+.25)")
a="S.background.copy(S.fog.color)}\napplyLook(false);\n"
rep(a,a+m+"\n")
rep("setupStage0(si);widenGaps();","setupStage0(si);st1Stage(si);widenGaps();")
rep("timeU.value=now/1000;R.render(S,C);","timeU.value=now/1000;st1Tick(dt);R.render(S,C);")
open(out,'w').write(s);print('ok',len(s))
