#!/bin/bash
set -u

acao="${1:-}"
BACKEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APPDIR="$(cd "$BACKEND_DIR/../../../../.." && pwd)"
XDOTOOL="$APPDIR/usr/bin/xdotool"
WMCTRL="$APPDIR/usr/bin/wmctrl"
export LD_LIBRARY_PATH="$APPDIR/usr/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
LOG_DIR="$HOME/.local/share/wroude"
LOG_FILE="$LOG_DIR/window-control.log"

falhar() {
  local mensagem="$1"
  mkdir -p "$LOG_DIR" 2>/dev/null || true
  printf '%s [%s] %s\n' "$(date '+%Y-%m-%dT%H:%M:%S%z')" "$acao" "$mensagem" >> "$LOG_FILE" 2>/dev/null || true
  printf '%s\n' "$mensagem" >&2
  exit 1
}

executar() {
  local ferramenta="$1" saida
  shift
  if saida=$("$ferramenta" "$@" 2>&1); then
    return 0
  fi
  falhar "${saida:-falha ao executar $ferramenta}"
}

if [[ "$#" -ne 1 ]]; then
  falhar 'uso: control.sh minimize|maximize|close|focus'
fi

case "$acao" in
  minimize|maximize|close|focus) ;;
  *) falhar 'ação não permitida' ;;
esac

[[ -n "${DISPLAY:-}" ]] || falhar 'DISPLAY não definido; é necessária uma sessão X11/XWayland.'

case "$acao" in
  minimize)
    [[ -x "$XDOTOOL" ]] || falhar "xdotool empacotado não encontrado: $XDOTOOL"
    [[ -x "$WMCTRL" ]] || falhar "wmctrl empacotado não encontrado: $WMCTRL"
    lista="$("$WMCTRL" -l 2>&1)" || falhar "wmctrl não conseguiu listar janelas: ${lista:-sem detalhe}"
    mapfile -t janelas < <(awk 'tolower($0) ~ /wroude/ { print $1 }' <<< "$lista")
    ((${#janelas[@]} > 0)) || falhar 'nenhuma janela com título WROUDE foi encontrada'
    for janela in "${janelas[@]}"; do
      executar "$XDOTOOL" windowminimize "$janela"
    done
    ;;
  maximize)
    [[ -x "$WMCTRL" ]] || falhar "wmctrl empacotado não encontrado: $WMCTRL"
    executar "$WMCTRL" -r WROUDE -b toggle,maximized_vert,maximized_horz
    ;;
  close)
    [[ -x "$WMCTRL" ]] || falhar "wmctrl empacotado não encontrado: $WMCTRL"
    executar "$WMCTRL" -c WROUDE
    ;;
  focus)
    [[ -x "$WMCTRL" ]] || falhar "wmctrl empacotado não encontrado: $WMCTRL"
    executar "$WMCTRL" -a WROUDE
    ;;
esac