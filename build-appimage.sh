#!/bin/bash
set -euo pipefail

APPDIR="$(dirname "$(readlink -f "$0")")"
OUTPUT="${1:-"$APPDIR/../WROUDE-x86_64.AppImage"}"
APPIMAGETOOL="${APPIMAGETOOL:-appimagetool}"

if [[ "$APPIMAGETOOL" == */* ]]; then
  if [[ ! -x "$APPIMAGETOOL" ]]; then
    printf 'appimagetool não encontrado ou sem permissão de execução: %s\n' "$APPIMAGETOOL" >&2
    exit 127
  fi
elif ! command -v "$APPIMAGETOOL" >/dev/null 2>&1; then
  printf '%s\n' 'appimagetool não está instalado. Instale-o ou defina APPIMAGETOOL=/caminho/para/appimagetool.' >&2
  exit 127
fi

for arquivo in "$APPDIR/AppRun" "$APPDIR/wroude.desktop" "$APPDIR/wroude.png" \
  "$APPDIR/usr/share/wroude/php" "$APPDIR/usr/share/wroude/bin/firefox/firefox"; do
  if [[ ! -e "$arquivo" ]]; then
    printf 'Componente obrigatório ausente: %s\n' "$arquivo" >&2
    exit 1
  fi
done

if [[ ! -x "$APPDIR/AppRun" ]]; then
  printf '%s\n' 'AppRun precisa ter permissão de execução.' >&2
  exit 1
fi

"$APPDIR/packaging/extract-tools.sh"
"$APPDIR/packaging/collect-libs.sh"

for ferramenta in xdotool wmctrl; do
  if [[ ! -x "$APPDIR/usr/bin/$ferramenta" ]]; then
    printf 'Ferramenta obrigatória ausente: usr/bin/%s\n' "$ferramenta" >&2
    exit 1
  fi
done

# Cria uma cópia temporária sem pacotes nem ficheiros usados apenas no build.
STAGE="$(mktemp -d)"
trap 'rm -rf -- "$STAGE"' EXIT
cp -a "$APPDIR/." "$STAGE/"
rm -rf -- "$STAGE/usr/share/wroude/tools" "$STAGE/usr/share/wroude/build" \
  "$STAGE/packaging" "$STAGE/build-appimage.sh"

"$APPIMAGETOOL" "$STAGE" "$OUTPUT"
printf 'AppImage criado: %s\n' "$OUTPUT"