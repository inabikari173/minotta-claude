# 新しいビルドの公開手順

1. ビルドの standalone 一式（index.html, manifest.webmanifest, icon-*.png）を用意する
   （例: /mnt/project-files/minotta/standalone/ や minotta-fullscreen.zip を展開したフォルダ）
2. `python3 -I tools/prepare_site.py <standaloneフォルダ> .` をこのリポジトリ直下で実行
   - localStorage キーに `minotta-claude:` を付与、ホーム画面名「ミノッタ！C」、manifest id/scope、noindex を設定
3. `git add -A && git commit -m "Update build" && git push origin main`
4. 1〜10分で Pages に反映。ホーム画面アプリは開き直せば最新版になる。
