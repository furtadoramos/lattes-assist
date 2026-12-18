#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ ! -d web ]]; then
  mkdir -p web
  cp -a app-*.js body-*.html bootstrap.js atendimento.js install.js sw.js styles.css mobile.css rc6.css atendimento.css index.html instalar.html excluir-conta.html privacidade.html manifest.webmanifest icons vendor web/
fi
[[ -e offline/web/app-12.js ]] || python3 offline/prepare.py
A=android/app/src/main/assets/web
mkdir -p "$A"
cp -a web/. "$A/"
cp -a offline/web/. "$A/"
for path in "$A"/app-{01..45}.js "$A"/index.html "$A"/mobile.css "$A"/vendor/ocr; do test -e "$path";done
