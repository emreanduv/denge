#!/usr/bin/env bash
# Tanımsız isim denetimi (Mr. Anduv! ortak; kaynak emreanduv/kervan-yolu araclar/testler/).
# Kullanım: bash araclar/tanimsiz-denetimi.sh <web kökü> [<web kökü> ...]   Çıkış 1 = tanımsız isim var.
# Neden: 8 Aralık 2026'da Malazgirt'te bir tanım silindi, 696 bölüm açılmadı; node --check bunu görmez.
set -u
d="$(cd "$(dirname "$0")" && pwd)"
m="${TMPDIR:-/tmp}/mranduv-tanimsiz"
if [ ! -d "$m/node_modules/eslint" ]; then npm install -s --no-audit --no-fund --prefix "$m" eslint@9 globals espree >/dev/null 2>&1 || { echo "::warning::tanımsız isim denetimi kurulamadı (npm)"; exit 0; }; fi
s=0; for k in "$@"; do [ -d "$k" ] || continue; NODE_PATH="$m/node_modules" node "$d/tanimsiz-denetimi.cjs" "$k" || s=1; done
exit $s
