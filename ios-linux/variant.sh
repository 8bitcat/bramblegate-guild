# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Bramblegate Guild har bara en variant.
#   . ios-linux/variant.sh [bramblegate]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-bramblegate}
case "$VARIANT" in
  bramblegate) APPNAMN=BramblegateGuild; BUNDLE=io.eightbitcat.bramblegate; APPID=0000000000; NAMN="Bramblegate Guild"; SCHEMA=bramblegate ;;
  *) echo "okänd variant «$VARIANT» (bramblegate)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
