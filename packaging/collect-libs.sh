#!/bin/bash
set -euo pipefail

APPDIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BIN_DIR="$APPDIR/usr/bin"
LIB_DIR="$APPDIR/usr/lib"

command -v ldd >/dev/null 2>&1 || {
  printf '%s\n' 'ldd não está disponível; não foi possível recolher as bibliotecas.' >&2
  exit 127
}
mkdir -p "$LIB_DIR"

for ferramenta in xdotool wmctrl; do
  binario="$BIN_DIR/$ferramenta"
  if [[ ! -x "$binario" ]]; then
    printf 'Executável ausente: usr/bin/%s. Execute packaging/extract-tools.sh primeiro.\n' "$ferramenta" >&2
    exit 1
  fi

  if ! dependencias="$(LD_LIBRARY_PATH="$LIB_DIR${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" ldd "$binario" 2>&1)"; then
    printf 'ldd falhou para %s:\n%s\n' "$ferramenta" "$dependencias" >&2
    exit 1
  fi

  em_falta="$(printf '%s\n' "$dependencias" | awk '$2 == "=>" && $3 == "not" && $4 == "found" { print $1 }')"
  if [[ -n "$em_falta" ]]; then
    printf 'Biblioteca(s) em falta para %s: %s\n' "$ferramenta" "$em_falta" >&2
    exit 1
  fi

  while IFS= read -r linha; do
    biblioteca=''
    if [[ "$linha" == *' => '* ]]; then
      biblioteca="${linha#* => }"
      biblioteca="${biblioteca% \(0x*}"
    elif [[ "$linha" =~ ^[[:space:]]*(/.*)[[:space:]]+\(0x[[:xdigit:]]+\)$ ]]; then
      biblioteca="${BASH_REMATCH[1]}"
    else
      continue
    fi

    [[ "$biblioteca" == /* && -e "$biblioteca" ]] || continue
    nome="${biblioteca##*/}"
    case "$nome" in
      libc.so*|libm.so*|libpthread.so*|libdl.so*|librt.so*|ld-linux*|libX11*|libxcb*|libXau*|libXdmcp*)
        continue
        ;;
    esac

    origem_real="$(readlink -f "$biblioteca")"
    destino="$LIB_DIR/$nome"
    destino_real="$(readlink -f "$destino" 2>/dev/null || true)"
    [[ "$origem_real" == "$destino_real" ]] && continue
    cp -L "$biblioteca" "$destino"
  done <<< "$dependencias"
done

printf '%s\n' 'Aviso: gere o AppImage num Debian/Ubuntu antigo, respeitando a glibc exigida pelos binários.' >&2
printf '%s\n' 'Bibliotecas dinâmicas recolhidas para usr/lib.'