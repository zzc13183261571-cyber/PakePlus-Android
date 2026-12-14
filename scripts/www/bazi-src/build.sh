#!/bin/bash
# 将 head.html + body.html + lunar.js + app.js + tail.html 合并为单文件 HTML，
# 并把 __ILLUSTRATION__ 占位符替换为内联 SVG 插画。
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
OUT="$DIR/../八字排盘.html"
TMP="$DIR/.tmp_build.html"
{
  cat "$DIR/head.html"
  cat "$DIR/body.html"
  echo '<script>'
  cat "$DIR/lunar.js"
  echo '</script>'
  echo '<script>'
  cat "$DIR/app.js"
  echo '</script>'
  cat "$DIR/tail.html"
} > "$TMP"
python3 - "$TMP" "$DIR/lineart.svg" "$OUT" <<'PY'
import sys
src, svg_path, out = sys.argv[1:4]
s = open(src, encoding='utf-8').read()
svg = open(svg_path, encoding='utf-8').read()
s = s.replace('__LINEART__', svg)
open(out, 'w', encoding='utf-8').write(s)
PY
rm -f "$TMP"
cp "$OUT" "$DIR/../index.html"
if [ -d "$DIR/../bazi-android/app/src/main/assets" ]; then
  cp "$OUT" "$DIR/../bazi-android/app/src/main/assets/index.html"
  echo "已同步到 Android assets"
fi
ls -la "$OUT"
