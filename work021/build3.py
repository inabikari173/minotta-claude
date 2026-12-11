import sys,re,subprocess
# 使い方: build3.py base.html st1.js out.html [--co co.js] [--test] [--ver 0.20.0] [--b 40]
a=sys.argv[1:];base,js,out=a[:3];opt=a[3:]
def arg(k,d=None):
    return opt[opt.index(k)+1] if k in opt else d
co=arg('--co');v21=arg('--v21');test='--test' in opt;ver=arg('--ver','0.20.0');bn=arg('--b','40')
subprocess.run(['python3','/tmp/tools/build2.py',base,js,out],check=True)
s=open(out).read()
def rep(x,y,cnt=1):
    global s
    assert s.count(x)==cnt,(x[:60],s.count(x)); s=s.replace(x,y)
rep("const BUILD={v:'0.18.0',b:39,date:'2026-12-09'};",f"const BUILD={{v:'{ver}',b:{bn},date:'2026-12-11'}};")
if v21:
    import glob
    parts=[open(f).read() for f in sorted(glob.glob(v21+'/[0-9]*.js'))]
    tail0="for(const el of document.querySelectorAll('.ov,#title'))jbify(el);jbWatch();"
    rep(tail0,"\n/* ==== 0.21 ==== */\n"+"\n".join(parts)+"\n"+tail0)
if co:
    m=open(co).read()
    if test: m=m.replace("try{delete window.minotta;delete window.V21DBG;delete window.ST1DBG}catch(e){window.minotta=undefined}","")
    rep("<title>ミノッタ！試作</title>","<title>3Dゲーム試作</title>")
    rep('<meta name="apple-mobile-web-app-title" content="ミノッタ！">','<meta name="apple-mobile-web-app-title" content="3Dゲーム試作">')
    rep("'minotta_proto_v1'","'minotta_co_save_v1'");rep("'minotta_cfg_v1'","'minotta_co_cfg_v1'")
    rep("const ZK_DEV=true;","const ZK_DEV=false;")
    # 通常攻撃A以外では、どの入口からも開始できない（関数そのものに入れる）
    rep("function pickAtk(k,fromSel){","function pickAtk(k,fromSel){if(k!=='seed')return;")
    rep("function newGame(a){","function newGame(a){if(a&&a!=='seed')a=undefined;")
    rep("function goAtk(){const k=atkSel,o=$('ovAtk');if(","function goAtk(){const k=atkSel,o=$('ovAtk');if(k!=='seed'||")
    tail="for(const el of document.querySelectorAll('.ov,#title'))jbify(el);jbWatch();"
    rep(tail,"\n/* ==== 会社提示版 ==== */\n"+m+"\n"+tail)
    # 静的なHTMLの名前（最初の表示より前に置きかえる）
    NM=re.findall(r"\['([^']+)','([^']+)'\]",m.split('const NRE')[0])
    b0=s.find('<body');b1=s.find('<script',b0)
    body=s[b0:b1]
    for k,v in sorted(NM,key=lambda x:-len(x[0])): body=body.replace(k,'\x00'+str(NM.index((k,v)))+'\x01')
    body=re.sub('\x00(\\d+)\x01',lambda mm:NM[int(mm.group(1))][1],body)
    s=s[:b0]+body+s[b1:]
open(out,'w').write(s);print('built',out,len(s),'company' if co else 'normal')
