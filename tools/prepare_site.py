#!/usr/bin/env python3
"""ミノッタ！ Claude版: standalone ビルドを GitHub Pages 用に整える。
使い方: python3 -I prepare_site.py <standaloneフォルダ> <出力フォルダ>
- localStorage のキーに専用プレフィックスを付ける（ChatGPT版などと混ざらないように）
- ホーム画面アプリ名 / manifest の id・scope を Claude版専用にする
"""
import sys, os, json, shutil, re

PREFIX = "minotta-claude:"          # localStorage のキーの頭につける
APP_NAME = "3Dゲーム試作"  # home screen name (generic, no proper nouns)
APP_ID = "minotta-claude"           # manifest id
SCOPE = "./"  # relative to manifest, independent of repo name

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in os.listdir(src):
    p = os.path.join(src, f)
    if os.path.isfile(p) and f not in ("index.html", "manifest.webmanifest"):
        shutil.copy2(p, os.path.join(dst, f))

html = open(os.path.join(src, "index.html"), encoding="utf-8").read()

# 1) localStorage を専用名前空間に（ビルド側ですでに対応済みならそのまま）
if PREFIX not in html:
    shim = ("<script>/*minotta-claude storage namespace*/(function(){try{var P=%s,S=Storage.prototype,"
            "g=S.getItem,s=S.setItem,r=S.removeItem;"
            "S.getItem=function(k){return g.call(this,P+k)};"
            "S.setItem=function(k,v){return s.call(this,P+k,v)};"
            "S.removeItem=function(k){return r.call(this,P+k)};}catch(e){}})();</script>") % json.dumps(PREFIX)
    i = html.find("<script")
    if i < 0:
        sys.exit("ERROR: <script> が見つからない")
    html = html[:i] + shim + "\n" + html[i:]

# 2) ホーム画面の名前
html, n = re.subn(r'<meta name="apple-mobile-web-app-title" content="[^"]*">',
                  '<meta name="apple-mobile-web-app-title" content="%s">' % APP_NAME, html)
if n == 0:
    html = html.replace("<head>", '<head>\n<meta name="apple-mobile-web-app-title" content="%s">' % APP_NAME, 1)
for tag in ('<meta name="apple-mobile-web-app-capable" content="yes">',
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'):
    if tag not in html:
        html = html.replace("<head>", "<head>\n" + tag, 1)
if 'rel="manifest"' not in html:
    html = html.replace("<head>", '<head>\n<link rel="manifest" href="manifest.webmanifest">', 1)
if 'name="robots"' not in html:  # 検索エンジンに載せない
    html = html.replace("<head>", '<head>\n<meta name="robots" content="noindex, nofollow, noarchive">', 1)
open(os.path.join(dst, "index.html"), "w", encoding="utf-8").write(html)

# 3) manifest
mp = os.path.join(src, "manifest.webmanifest")
m = json.load(open(mp, encoding="utf-8")) if os.path.exists(mp) else {}
m.update({"id": APP_ID, "name": APP_NAME, "short_name": APP_NAME,
          "start_url": SCOPE, "scope": SCOPE, "display": m.get("display", "fullscreen"),
          "orientation": m.get("orientation", "landscape")})
json.dump(m, open(os.path.join(dst, "manifest.webmanifest"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
open(os.path.join(dst, ".nojekyll"), "w").close()
print("OK ->", dst)
