#!/bin/bash
# Alla prov, sex åt gången: bash tools/alla-prov.sh   (loggar i tools/out/prov/, ut: ett OK eller FEL per prov)
cd "$(dirname "$0")/.."; mkdir -p tools/out/prov
printf '%s\n' "prov.mjs sv" "prov.mjs pl" "prov-1.2.mjs --lang sv" "prov-1.2.mjs --lang en" "prov-1.2.mjs --lang pl" "prov-1.1.2.mjs" "prov-1.1.3.mjs" \
 "kop-prov.mjs" "miljo-prov.mjs" "stridprov.mjs" "utan-nat.mjs" "spar-prov.mjs" "guideprov.mjs 375x667x2 pl" "guideprov.mjs 393x852x3 sv" "guideprov.mjs 1032x1376x2 en" "webkit-prov.mjs" "i18n-koll.mjs" |
xargs -P 6 -I{} bash -c 'n=$(echo "{}" | tr " " "_"); if timeout -k 5 120 node tools/{} > "tools/out/prov/$n.log" 2>&1; then echo "OK  {}: $(tail -1 "tools/out/prov/$n.log" | cut -c1-80)"; else echo "FEL {} ($?): $(tail -3 "tools/out/prov/$n.log")"; fi'
