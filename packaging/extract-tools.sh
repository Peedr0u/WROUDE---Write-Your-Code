#!/bin/bash
set -euo pipefail

APPDIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TOOLS_DIR="$APPDIR/usr/share/wroude/tools"
BIN_DIR="$APPDIR/usr/bin"
LIB_DIR="$APPDIR/usr/lib"

command -v dpkg-deb >/dev/null 2>&1 || {
  printf '%s\n' 'dpkg-deb não está disponível; não foi possível extrair as ferramentas.' >&2
  exit 127
}

shopt -s nullglob
xdotool_packages=("$TOOLS_DIR"/xdotool*.deb)
wmctrl_packages=("$TOOLS_DIR"/wmctrl*.deb)
libxdo_packages=("$TOOLS_DIR"/libxdo3*.deb)

if ((${#xdotool_packages[@]} == 0 || ${#wmctrl_packages[@]} == 0)); then
  printf '%s\n' 'Falta o pacote .deb do xdotool ou do wmctrl em usr/share/wroude/tools.' >&2
  exit 1
fi

if ((${#libxdo_packages[@]} == 0)); then
  printf '%s\n' 'AVISO: falta libxdo3*.deb em usr/share/wroude/tools; xdotool pode falhar por falta de libxdo.so.3.' >&2
fi

mkdir -p "$BIN_DIR" "$LIB_DIR"
TEMP_DIR="$(mktemp -d)"
trap 'rm -rf -- "$TEMP_DIR"' EXIT

for pacote in "${xdotool_packages[@]}" "${wmctrl_packages[@]}" "${libxdo_packages[@]}"; do
  dpkg-deb -x "$pacote" "$TEMP_DIR"
done

for ferramenta in xdotool wmctrl; do
  binario="$TEMP_DIR/usr/bin/$ferramenta"
  if [[ ! -f "$binario" ]]; then
    printf 'O pacote não contém usr/bin/%s.\n' "$ferramenta" >&2
    exit 1
  fi
  install -m 755 "$binario" "$BIN_DIR/$ferramenta"
done

if ((${#libxdo_packages[@]} > 0)); then
  mapfile -d '' bibliotecas < <(find "$TEMP_DIR/usr/lib" -name 'libxdo.so*' \( -type f -o -type l \) -print0 2>/dev/null || true)
  if ((${#bibliotecas[@]} == 0)); then
    printf '%s\n' 'AVISO: o pacote libxdo3 não forneceu nenhuma biblioteca libxdo.so*.' >&2
  fi
  for biblioteca in "${bibliotecas[@]}"; do
    cp -L "$biblioteca" "$LIB_DIR/${biblioteca##*/}"
  done
fi

printf '%s\n' 'xdotool e wmctrl extraídos para usr/bin.'