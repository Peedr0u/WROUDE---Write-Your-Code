// =========================================================================
// maquinaria-terminal.js: Web Component <maquinaria-terminal> (sem Shadow DOM)
// Atributos: ws (URL do WebSocket), token (enviado como ?token=)
// Métodos: maximizar(), restaurar(), alternarMax(), focar()
// =========================================================================
const CSS_MQ = `
maquinaria-terminal { display: flex; flex-direction: column; width: 20vw; height: 86vh;
  box-sizing: border-box; color: #d4d4d4; background: #000; font-family: 'Fira Code', monospace;
  border: 1px solid #292929; border-radius: 4px; padding: 8px; overflow: hidden;
  font-size: clamp(11px, 0.9vw, 14px); }
maquinaria-terminal[hidden] { display: none; }
maquinaria-terminal * { box-sizing: border-box; }

maquinaria-terminal .mq-header { display: flex; justify-content: space-between; align-items: center;
  gap: 8px; padding: 2px 1px 7px; color: #a3a3a3; }
maquinaria-terminal .mq-terminal-icon { color: #a3a3a3; font-size: 12px; white-space: nowrap; }
maquinaria-terminal .mq-cwd { color: #737373; font-weight: normal; font-size: 10px;
  flex: 1; min-width: 0;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
maquinaria-terminal .mq-status { width: 8px; height: 8px; flex: 0 0 8px; padding: 0;
  border-radius: 50%; background: #737373; font-size: 0; cursor: default; }
maquinaria-terminal .mq-status.mq-online { background: #4ade80; }
maquinaria-terminal .mq-status.mq-off { background: #f87171; cursor: pointer; }
maquinaria-terminal .mq-refresh { background: transparent; color: #a3a3a3; border: 0;
  padding: 0 2px; font-family: monospace; font-size: 17px; line-height: 1; cursor: pointer; }
maquinaria-terminal .mq-refresh:hover, maquinaria-terminal .mq-maximize:hover { color: #fff; }
maquinaria-terminal .mq-maximize { background: transparent; color: #a3a3a3; border: 0;
  padding: 0 2px; font-family: monospace; font-size: 16px; line-height: 1; cursor: pointer; }

maquinaria-terminal .mq-log { display: flex; flex: 1; flex-direction: column; min-height: 0;
  padding: 8px; overflow: hidden; background: #000; border: 1px solid #292929; border-radius: 3px; }
maquinaria-terminal .mq-output { flex: 1; min-height: 0; overflow: auto;
  white-space: pre; }
maquinaria-terminal .mq-linha { white-space: pre; min-height: 1.4em; line-height: 1.4; }

maquinaria-terminal .mq-entrada { display: flex; flex: 0 0 auto; align-items: center;
  border-top: 1px solid #292929; margin-top: 6px; padding-top: 7px; }
maquinaria-terminal .mq-prompt { color: #d4d4d4; margin-right: 8px; font-weight: bold; font-size: 13px; }
maquinaria-terminal .mq-input { background: transparent; border: none; color: #f8fafc;
  font-family: inherit; font-size: 13px; outline: none; flex-grow: 1; min-width: 0; }

maquinaria-terminal.mq-max { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
  width: min(94vw, 150vh); height: 92vh; z-index: 9999;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8); }
.mq-fundo { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.75); z-index: 9998; }
`;

function injetarCssMq() {
  if (document.getElementById("mq-css")) return;
  const st = document.createElement("style");
  st.id = "mq-css";
  st.textContent = CSS_MQ;
  document.head.appendChild(st);
}

class MaquinariaTerminal extends HTMLElement {
  connectedCallback() {
    // foi só movido no DOM: volta a ligar (a sessão antiga foi fechada no disconnected)
    if (this._iniciado) {
      if (this._ligar) this._ligar();
      return;
    }
    this._iniciado = true;

    injetarCssMq();
    this.innerHTML = `
      <div class="mq-header">
        <span class="mq-terminal-icon" aria-label="Terminal">&gt;_</span>
        <span class="mq-cwd">~</span>
        <span class="mq-status" title="Connecting..." aria-label="Connecting..."></span>
        <button class="mq-refresh" type="button" title="Restart Workerman server" aria-label="Restart Workerman server">↻</button>
        <button class="mq-maximize" title="Toggle near-fullscreen mode" aria-label="Toggle near-fullscreen mode">⤢</button>
      </div>
      <div class="mq-log">
        <div class="mq-output"></div>
        <div class="mq-entrada">
          <span class="mq-prompt">&gt;</span>
          <input class="mq-input" type="text" spellcheck="false" autocomplete="off"
                 placeholder="Enter a command (e.g. php -v)...">
        </div>
      </div>`;
    iniciarMaquinaria(this);
  }

  disconnectedCallback() {
    if (this._desligar) this._desligar();
  }
}

function iniciarMaquinaria(host) {
  const logEl = host.querySelector(".mq-output");
  const input = host.querySelector(".mq-input");
  const status = host.querySelector(".mq-status");
  const cwdBar = host.querySelector(".mq-cwd");
  const btnMax = host.querySelector(".mq-maximize");
  const btnRefresh = host.querySelector(".mq-refresh");

  const PLACEHOLDER = "Enter a command (e.g. php -v)...";

  // =======================================================================
  // ESTADO
  // =======================================================================
  const MAX_LINHAS = 2000;

  const PALETA = [
    "#475569", "#ef4444", "#22c55e", "#eab308", "#3b82f6", "#d946ef", "#06b6d4", "#e2e8f0",
    "#64748b", "#f87171", "#4ade80", "#facc15", "#60a5fa", "#e879f9", "#22d3ee", "#ffffff"
  ];
  const ESTILO_PADRAO = { fg: "", bg: "", negrito: false, fraco: false, italico: false, sublinhado: false, inverso: false };
  const coresLog = { "log-in": "#d4d4d4", "log-sys": "#eab308", "log-err": "#f87171", "log-out": "#4ade80" };

  let tela = [];
  let cursorL = 0;
  let cursorC = 0;
  let estilo = ESTILO_PADRAO;
  let pendente = { stdout: "", stderr: "", sys: "" };
  let linhasSujas = new Set();
  let colunasTerminal = 80;
  let linhasTerminal = 24;
  let margemSuperior = 0;
  let margemInferior = linhasTerminal - 1;
  let telaAlternativa = false;
  let telaPrincipal = null;
  let cursorVisivel = true;
  let cursorAplicacao = false;
  const modosRato = new Set();
  let ratoSgr = false;
  let deltaScroll = 0;
  let wrapAtivo = true;
  let wrapPendente = false;
  let cursorSalvo = { linha: 0, coluna: 0 };

  let ws = null;
  let reinicioPendente = false;
  let tentativasReinicio = 0;
  let temporizadorReinicio = null;
  let ignorarArranque = true;
  let modoRaw = false;
  let modoSenha = false;
  let fundo = null;

  // =======================================================================
  // WEBSOCKET
  // =======================================================================
  function urlWs() {
    const base = host.getAttribute("ws") || "ws://127.0.0.1:8282";
    const tk = host.getAttribute("token");
    if (!tk) return base;
    return base + (base.includes("?") ? "&" : "?") + "token=" + encodeURIComponent(tk);
  }

  function agendarReconexaoReinicio() {
    if (!reinicioPendente || temporizadorReinicio !== null) return;
    if (tentativasReinicio >= 12) {
      reinicioPendente = false;
      btnRefresh.disabled = false;
      imprimirLog("SYSTEM", "Workerman restarted, but the terminal could not reconnect.", "log-err");
      return;
    }
    tentativasReinicio++;
    temporizadorReinicio = window.setTimeout(() => {
      temporizadorReinicio = null;
      if (!reinicioPendente) return;
      ws = null;
      ligar();
    }, 500);
  }

  function enviar(txt) {
    if (ws && ws.readyState === 1) ws.send(txt);
  }

  let ultimoRedimensionamento = "";

  function enviarRedimensionamento() {
    if (!ws || ws.readyState !== 1) return;
    if (host.hidden || logEl.clientWidth === 0 || logEl.clientHeight === 0) return;
    const estiloLog = getComputedStyle(logEl);
    const tamanhoFonte = parseFloat(estiloLog.fontSize);
    const larguraChar = tamanhoFonte * 0.6;
    const alturaLinha = parseFloat(estiloLog.lineHeight) || tamanhoFonte * 1.4;
    const paddingHorizontal = parseFloat(estiloLog.paddingLeft) + parseFloat(estiloLog.paddingRight);
    const cols = Math.max(20, Math.floor((logEl.clientWidth - paddingHorizontal) / larguraChar));
    const rows = Math.max(5, Math.floor(logEl.clientHeight / alturaLinha));
    const tamanho = cols + "x" + rows;

    if (cols > 0 && rows > 0 && tamanho !== ultimoRedimensionamento) {
      colunasTerminal = cols;
      linhasTerminal = rows;
      margemInferior = Math.max(margemSuperior, rows - 1);
      if (telaAlternativa) ajustarTelaAlternativa();
      enviar(JSON.stringify({ type: "resize", cols: cols, rows: rows }));
      ultimoRedimensionamento = tamanho;
    }
  }

  const observadorTamanho = new ResizeObserver(enviarRedimensionamento);
  observadorTamanho.observe(logEl);

  function resetarEntrada() {
    modoSenha = false;
    modoRaw = false;
    input.type = "text";
    input.placeholder = PLACEHOLDER;
  }

  function ligar() {
    if (ws && ws.readyState <= 1) return;       // já ligado ou a ligar
    observadorTamanho.observe(logEl);
    const socket = new WebSocket(urlWs());
    ws = socket;
    ignorarArranque = true;
    resetarEntrada();
    status.title = "Connecting...";
    status.setAttribute("aria-label", "Connecting...");
    status.classList.remove("mq-off");
    status.classList.remove("mq-online");

    socket.onopen = () => {
      if (ws !== socket) return;
      if (reinicioPendente) {
        reinicioPendente = false;
        tentativasReinicio = 0;
        btnRefresh.disabled = false;
        if (temporizadorReinicio !== null) window.clearTimeout(temporizadorReinicio);
        temporizadorReinicio = null;
      }
      status.title = "Online";
      status.setAttribute("aria-label", "Online");
      status.classList.remove("mq-off");
      status.classList.add("mq-online");
      ultimoRedimensionamento = "";
      enviarRedimensionamento();
      host.dispatchEvent(new CustomEvent("maquinaria:ligado"));
    };

    socket.onclose = () => {
      if (ws !== socket) return;
      host.dispatchEvent(new CustomEvent("maquinaria:desligado"));
      status.title = "Offline (click to reconnect)";
      status.setAttribute("aria-label", "Offline (click to reconnect)");
      status.classList.add("mq-off");
      status.classList.remove("mq-online");
      resetarEntrada();
      imprimirLog("SYSTEM", "WebSocket connection closed.", "log-sys");
      agendarReconexaoReinicio();
    };

    socket.onmessage = (event) => {
      if (ws !== socket) return;
      try {
        const r = JSON.parse(event.data);

        if (r.type === "cwd") {
          cwdBar.textContent = r.data;
          host.dispatchEvent(new CustomEvent("maquinaria:comando-terminou", { detail: { cwd: r.data } }));
        } else if (r.type === "stdout") {
          receber(r.data, "stdout");
          // prompt de password do sudo (com PTY chega no stdout)
          if (/\[sudo\] password.*:\s*$/.test(r.data)) {
            modoSenha = true;
            input.type = "password";
            input.placeholder = "sudo password...";
            input.focus();
          }
        } else if (r.type === "stderr") {
          receber(r.data, "stderr");
        } else {
          imprimirLog("SYSTEM", event.data, "log-sys");
        }
      } catch (e) {
        receber(event.data, "stdout");
      }
    };
  }

  function desligar() {
    const s = ws;
    ws = null;                                  // os handlers antigos passam a ser ignorados
    observadorTamanho.disconnect();
    if (s) s.close();
    if (fundo) { fundo.remove(); fundo = null; }
    host.classList.remove("mq-max");
    if (btnMax) btnMax.textContent = "⤢";
  }

  status.addEventListener("click", () => {
    if (status.classList.contains("mq-off")) { ws = null; ligar(); }
  });
  btnRefresh.addEventListener("click", reiniciarWorkerman);

  document.addEventListener("maquinaria:servidor-reiniciado", (event) => {
    if (!host.isConnected || event.detail?.origem === host.id) return;
    reinicioPendente = true;
    tentativasReinicio = 0;
    const socketAnterior = ws;
    if (socketAnterior && socketAnterior.readyState < 2) socketAnterior.close();
    else {
      ws = null;
      agendarReconexaoReinicio();
    }
  });

  function notificarReinicio() {
    document.dispatchEvent(new CustomEvent("maquinaria:servidor-reiniciado", { detail: { origem: host.id } }));
  }

  async function reiniciarWorkerman() {
    if (btnRefresh.disabled) return;
    btnRefresh.disabled = true;
    try {
      const api = (host.getAttribute("api") || "http://127.0.0.1:8283/api").replace(/\/+$/, "");
      const resposta = await fetch(`${api}/restart-server.php`, {
        method: "POST",
        headers: { "X-Wroude-Token": host.getAttribute("token") || "" },
      });
      let resultado;
      try { resultado = await resposta.json(); }
      catch { throw new Error("resposta inválida do servidor"); }
      if (!resposta.ok || resultado.ok !== true) {
        throw new Error(resultado.erro || "Could not restart Workerman.");
      }

      imprimirLog("SYSTEM", resultado.mensagem || "Workerman restarted.", "log-sys");
      reinicioPendente = true;
      tentativasReinicio = 0;
      notificarReinicio();
      const socketAnterior = ws;
      if (socketAnterior && socketAnterior.readyState < 2) socketAnterior.close();
      else {
        ws = null;
        agendarReconexaoReinicio();
      }
    } catch (erro) {
      imprimirLog("SYSTEM", "Failed to restart Workerman: " + erro.message, "log-err");
      reinicioPendente = true;
      tentativasReinicio = 0;
      notificarReinicio();
      const socketAnterior = ws;
      if (socketAnterior && socketAnterior.readyState < 2) socketAnterior.close();
      else {
        ws = null;
        agendarReconexaoReinicio();
      }
    } finally {
      if (!reinicioPendente) btnRefresh.disabled = false;
    }
  }

  host._ligar = ligar;
  host._desligar = desligar;

  // =======================================================================
  // MAXIMIZAR / RESTAURAR
  // =======================================================================
  function maximizar() {
    if (host.classList.contains("mq-max")) return;
    fundo = document.createElement("div");
    fundo.className = "mq-fundo";
    fundo.addEventListener("click", restaurar);
    document.body.appendChild(fundo);
    host.classList.add("mq-max");
    if (btnMax) {
      btnMax.textContent = "⤡";
      btnMax.title = "Restore";
    }
    focar();
  }

  function restaurar() {
    if (fundo) { fundo.remove(); fundo = null; }
    host.classList.remove("mq-max");
    if (btnMax) {
      btnMax.textContent = "⤢";
      btnMax.title = "Maximize";
    }
    focar();
  }

  function alternarMax() {
    if (host.classList.contains("mq-max")) restaurar();
    else maximizar();
  }

  // depois de ficar visível (display: none perde o scroll): desce ao fim e foca o input
  function focar() {
    requestAnimationFrame(() => {
      enviarRedimensionamento();
      logEl.scrollTop = logEl.scrollHeight;
      input.focus();
    });
  }

  if (btnMax) btnMax.addEventListener("click", alternarMax);
  host.maximizar = maximizar;
  host.restaurar = restaurar;
  host.alternarMax = alternarMax;
  host.focar = focar;
  host.executar = (comando) => {
    if (typeof comando !== "string" || !comando.trim() || !ws || ws.readyState !== 1) return false;
    imprimirLog("", comando, "log-in");
    enviar(`${comando}; echo "WROUDE_CWD:$USER@$HOSTNAME:\${PWD/#\$HOME/\\~}"`);
    focar();
    return true;
  };

  // =======================================================================
  // TECLADO (só no input)
  // =======================================================================
  const TECLAS = {
    ArrowUp: "\x1b[A", ArrowDown: "\x1b[B", ArrowRight: "\x1b[C", ArrowLeft: "\x1b[D",
    Home: "\x1b[H", End: "\x1b[F", PageUp: "\x1b[5~", PageDown: "\x1b[6~",
    Delete: "\x1b[3~", Backspace: "\x7f", Enter: "\r", Tab: "\t", Escape: "\x1b"
  };

  input.addEventListener("keydown", (e) => {
    // Ctrl+C: interrompe o programa (se houver texto selecionado, deixa copiar)
    if (e.ctrlKey && e.key === "c" && !window.getSelection().toString()) {
      e.preventDefault();
      enviar(JSON.stringify({ type: "raw", data: "\x03" }));
      modoRaw = false;
      if (modoSenha) {
        modoSenha = false;
        input.type = "text";
        input.value = "";
        input.placeholder = PLACEHOLDER;
      }
      return;
    }

    // modo raw: cada tecla vai direta ao PTY
    if (modoRaw) {
      e.preventDefault();
      let bytes = null;
      if (cursorAplicacao && e.key.startsWith("Arrow")) {
        const direcao = { ArrowUp: "A", ArrowDown: "B", ArrowRight: "C", ArrowLeft: "D" }[e.key];
        bytes = "\x1bO" + direcao;
      } else if (TECLAS[e.key]) bytes = TECLAS[e.key];
      else if (e.ctrlKey && e.key.toLowerCase() === "o") bytes = "\x0f";
      else if (e.ctrlKey && e.key.toLowerCase() === "x") bytes = "\x18";
      else if (e.ctrlKey && e.key.toLowerCase() === "g") bytes = "\x07";
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) bytes = e.key;
      if (bytes !== null) enviar(JSON.stringify({ type: "raw", data: bytes }));
      return;
    }

    // Esc fecha o modo maximizado
    if (e.key === "Escape" && host.classList.contains("mq-max")) {
      restaurar();
      return;
    }

    if (e.key !== "Enter") return;

    // password: envia crua, sem eco e sem marcador
    if (modoSenha) {
      enviar(input.value);
      input.value = "";
      input.type = "text";
      input.placeholder = PLACEHOLDER;
      modoSenha = false;
      return;
    }

    const cmd = input.value;
    if (!cmd.trim()) return;

    imprimirLog("", cmd, "log-in");
    enviar(`${cmd} && echo "WROUDE_CWD:$USER@$HOSTNAME:\${PWD/#\$HOME/\\~}"`);
    input.value = "";
  });

  // =======================================================================
  // ECRÃ
  // =======================================================================
  function estaNoFundo() {
    return (logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight) < 40;
  }

  function limparTela() {
    logEl.textContent = "";
    tela = [];
    if (telaAlternativa) {
      for (let i = 0; i < linhasTerminal; i++) garantirLinha(i);
      linhasSujas = new Set(tela);
    } else {
      linhasSujas.clear();
    }
  }

  function cor256(n) {
    if (n === undefined || isNaN(n) || n < 0 || n > 255) return "";
    if (n < 16) return PALETA[n];
    if (n < 232) {
      const niveis = [0, 95, 135, 175, 215, 255];
      const m = n - 16;
      return "rgb(" + niveis[Math.floor(m / 36)] + "," + niveis[Math.floor(m / 6) % 6] + "," + niveis[m % 6] + ")";
    }
    const c = 8 + (n - 232) * 10;
    return "rgb(" + c + "," + c + "," + c + ")";
  }

  function aplicarSgr(params) {
    if (params.length === 0) params = [0];
    let e = Object.assign({}, estilo);

    for (let i = 0; i < params.length; i++) {
      const n = params[i];
      if (n === 0) e = Object.assign({}, ESTILO_PADRAO);
      else if (n === 1) e.negrito = true;
      else if (n === 2) e.fraco = true;
      else if (n === 3) e.italico = true;
      else if (n === 4) e.sublinhado = true;
      else if (n === 7) e.inverso = true;
      else if (n === 22) { e.negrito = false; e.fraco = false; }
      else if (n === 23) e.italico = false;
      else if (n === 24) e.sublinhado = false;
      else if (n === 27) e.inverso = false;
      else if (n >= 30 && n <= 37) e.fg = PALETA[n - 30];
      else if (n === 39) e.fg = "";
      else if (n >= 40 && n <= 47) e.bg = PALETA[n - 40];
      else if (n === 49) e.bg = "";
      else if (n >= 90 && n <= 97) e.fg = PALETA[8 + n - 90];
      else if (n >= 100 && n <= 107) e.bg = PALETA[8 + n - 100];
      else if (n === 38 || n === 48) {
        const campo = (n === 38) ? "fg" : "bg";
        if (params[i + 1] === 5) { e[campo] = cor256(params[i + 2]); i += 2; }
        else if (params[i + 1] === 2) {
          e[campo] = "rgb(" + params[i + 2] + "," + params[i + 3] + "," + params[i + 4] + ")";
          i += 4;
        }
      }
    }
    estilo = e;
  }

  function garantirLinha(l) {
    while (tela.length <= l) {
      const div = document.createElement("div");
      div.className = "mq-linha";
      logEl.appendChild(div);
      tela.push({ div: div, celulas: [] });
    }
    return tela[l];
  }

  function escreverChar(ch, erro) {
    const lin = garantirLinha(cursorL);
    while (lin.celulas.length < cursorC) lin.celulas.push({ c: " ", e: ESTILO_PADRAO });

    let e = estilo;
    if (erro && e.fg === "") e = Object.assign({}, e, { fg: "#f87171" });

    lin.celulas[cursorC] = { c: ch, e: e };
    cursorC++;
    linhasSujas.add(lin);
  }

  function apagarNaLinha(modo) {
    const lin = garantirLinha(cursorL);
    if (modo === 0) lin.celulas.length = Math.min(lin.celulas.length, cursorC);
    if (modo === 1) {
      for (let i = 0; i < cursorC && i < lin.celulas.length; i++) lin.celulas[i] = { c: " ", e: ESTILO_PADRAO };
    }
    if (modo === 2) lin.celulas = [];
    linhasSujas.add(lin);
  }

  function ajustarTelaAlternativa() {
    while (tela.length < linhasTerminal) garantirLinha(tela.length);
    while (tela.length > linhasTerminal) tela.pop().div.remove();
    margemSuperior = Math.min(margemSuperior, linhasTerminal - 1);
    margemInferior = Math.max(margemSuperior, linhasTerminal - 1);
    cursorL = Math.min(cursorL, linhasTerminal - 1);
  }

  function alternarTelaAlternativa(ativar) {
    if (ativar === telaAlternativa) return;

    if (ativar) {
      telaPrincipal = { tela: tela, cursorL: cursorL, cursorC: cursorC, estilo: estilo };
      telaAlternativa = true;
      tela = [];
      cursorL = 0;
      cursorC = 0;
      margemSuperior = 0;
      margemInferior = linhasTerminal - 1;
      wrapPendente = false;
      logEl.textContent = "";
      ajustarTelaAlternativa();
      linhasSujas = new Set(tela);
    } else if (telaPrincipal) {
      telaAlternativa = false;
      tela = telaPrincipal.tela;
      cursorL = telaPrincipal.cursorL;
      cursorC = telaPrincipal.cursorC;
      estilo = telaPrincipal.estilo;
      telaPrincipal = null;
      margemSuperior = 0;
      margemInferior = linhasTerminal - 1;
      logEl.replaceChildren(...tela.map((linha) => linha.div));
      linhasSujas = new Set(tela);
    }
    modoRaw = telaAlternativa || !cursorVisivel;
  }

  function enviarScrollRato(event) {
    if (modosRato.size === 0) return;
    event.preventDefault();

    const estiloLog = getComputedStyle(logEl);
    const tamanhoFonte = parseFloat(estiloLog.fontSize) || 13;
    const alturaLinha = parseFloat(estiloLog.lineHeight) || tamanhoFonte * 1.4;
    const delta = event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE
      ? alturaLinha
      : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? logEl.clientHeight : 1);
    deltaScroll += delta;
    const passos = Math.min(5, Math.floor(Math.abs(deltaScroll) / 60));
    if (passos === 0) return;

    const direcao = deltaScroll > 0 ? 1 : -1;
    deltaScroll -= direcao * passos * 60;
    const rect = logEl.getBoundingClientRect();
    const coluna = Math.max(1, Math.min(colunasTerminal, Math.floor((event.clientX - rect.left) / (tamanhoFonte * 0.6)) + 1));
    const linha = Math.max(1, Math.min(linhasTerminal, Math.floor((event.clientY - rect.top) / alturaLinha) + 1));
    const botao = direcao > 0 ? 65 : 64;

    for (let i = 0; i < passos; i++) {
      const dados = ratoSgr
        ? `\x1b[<${botao};${coluna};${linha}M`
        : `\x1b[M${String.fromCharCode(32 + botao, 32 + Math.min(223, coluna), 32 + Math.min(223, linha))}`;
      enviar(JSON.stringify({ type: "raw", data: dados }));
    }
  }

  logEl.addEventListener("wheel", enviarScrollRato, { passive: false });

  function rolarRegiao(inicio, fim, quantidade) {
    const base = !telaAlternativa ? Math.max(0, tela.length - linhasTerminal) : 0;
    inicio = Math.max(0, Math.min(tela.length - 1, base + inicio));
    fim = Math.max(inicio, Math.min(tela.length - 1, base + fim));
    const paraBaixo = quantidade < 0;

    for (let i = 0; i < Math.abs(quantidade); i++) {
      if (inicio > fim) break;
      const removida = tela.splice(paraBaixo ? fim : inicio, 1)[0];
      removida.div.remove();
      const nova = { div: document.createElement("div"), celulas: [] };
      nova.div.className = "mq-linha";
      const destino = paraBaixo ? inicio : fim;
      tela.splice(destino, 0, nova);
      logEl.insertBefore(nova.div, tela[destino + 1] ? tela[destino + 1].div : null);
    }
    tela.forEach((linha) => linhasSujas.add(linha));
  }

  function avancarLinha() {
    if (cursorL === margemInferior) {
      if (telaAlternativa || margemSuperior > 0 || margemInferior < linhasTerminal - 1) {
        rolarRegiao(margemSuperior, margemInferior, 1);
      } else {
        cursorL++;
      }
    } else {
      cursorL++;
    }
    garantirLinha(cursorL);
  }

  function tratarCsi(params, final) {
    const privado = params !== "" && "?<=>".includes(params[0]);
    const prefixo = privado ? params[0] : "";
    const limpos = privado ? params.slice(1) : params;
    const nums = limpos.replace(/:/g, ";").split(";").map((x) => (x === "" ? 0 : Number(x)));
    const n = nums[0] || 1;

    if (privado) {
      if (prefixo === "?" && (final === "h" || final === "l")) {
        const ativar = final === "h";
        for (const modo of nums) {
          if (modo === 1049 || modo === 1047) alternarTelaAlternativa(ativar);
          else if (modo === 25) cursorVisivel = ativar;
          else if (modo === 1) cursorAplicacao = ativar;
          else if (modo === 7) wrapAtivo = ativar;
            else if (modo === 1000 || modo === 1002 || modo === 1003) {
              if (ativar) modosRato.add(modo);
              else modosRato.delete(modo);
            } else if (modo === 1006) ratoSgr = ativar;
        }
        modoRaw = telaAlternativa || !cursorVisivel;
        return;
      }
      return;
    }

    if (final === "m") { aplicarSgr(params === "" ? [] : nums); return; }
    if (final === "A") { cursorL = Math.max(0, cursorL - n); return; }
    if (final === "B") { cursorL = Math.min(telaAlternativa ? linhasTerminal - 1 : Number.MAX_SAFE_INTEGER, cursorL + n); garantirLinha(cursorL); return; }
    if (final === "C") { cursorC = Math.min(colunasTerminal - 1, cursorC + n); return; }
    if (final === "D") { cursorC = Math.max(0, cursorC - n); return; }
    if (final === "E") { cursorL += n; cursorC = 0; garantirLinha(cursorL); return; }
    if (final === "F") { cursorL = Math.max(0, cursorL - n); cursorC = 0; return; }
    if (final === "G") { cursorC = Math.max(0, (nums[0] || 1) - 1); return; }
    if (final === "d") { cursorL = Math.max(0, (nums[0] || 1) - 1); garantirLinha(cursorL); return; }
    if (final === "H" || final === "f") {
      cursorL = Math.max(0, (nums[0] || 1) - 1);
      cursorC = Math.max(0, (nums[1] || 1) - 1);
      if (telaAlternativa) cursorL = Math.min(cursorL, linhasTerminal - 1);
      cursorC = Math.min(cursorC, colunasTerminal - 1);
      garantirLinha(cursorL);
      wrapPendente = false;
      return;
    }
    if (final === "K") { apagarNaLinha(nums[0] || 0); return; }

    if (final === "J") {
      const modo = nums[0] || 0;
      if (modo === 2 || modo === 3) { limparTela(); return; }
      if (modo === 0) {
        apagarNaLinha(0);
        for (let l = cursorL + 1; l < tela.length; l++) {
          tela[l].celulas = [];
          linhasSujas.add(tela[l]);
        }
      } else if (modo === 1) {
        for (let l = 0; l < cursorL; l++) {
          tela[l].celulas = [];
          linhasSujas.add(tela[l]);
        }
        const linha = garantirLinha(cursorL);
        for (let c = 0; c <= cursorC && c < colunasTerminal; c++) linha.celulas[c] = { c: " ", e: ESTILO_PADRAO };
        linhasSujas.add(linha);
      }
      return;
    }

    if (final === "X") {
      const linha = garantirLinha(cursorL);
      for (let c = cursorC; c < Math.min(colunasTerminal, cursorC + n); c++) linha.celulas[c] = { c: " ", e: ESTILO_PADRAO };
      linhasSujas.add(linha);
      return;
    }
    if (final === "@" || final === "P") {
      const linha = garantirLinha(cursorL);
      const quantidade = Math.min(n, colunasTerminal - cursorC);
      if (final === "@") {
        linha.celulas.splice(cursorC, 0, ...Array.from({ length: quantidade }, () => ({ c: " ", e: ESTILO_PADRAO })));
      } else {
        linha.celulas.splice(cursorC, quantidade);
      }
      linha.celulas.length = Math.min(linha.celulas.length, colunasTerminal);
      linhasSujas.add(linha);
      return;
    }
    if (final === "L" || final === "M") {
      const fim = margemInferior;
      const inicio = Math.min(cursorL, fim);
      if (final === "L") rolarRegiao(inicio, fim, n);
      else rolarRegiao(inicio, fim, -n);
      return;
    }
    if (final === "S") { rolarRegiao(margemSuperior, margemInferior, n); return; }
    if (final === "T") { rolarRegiao(margemSuperior, margemInferior, -n); return; }
    if (final === "r") {
      margemSuperior = Math.max(0, (nums[0] || 1) - 1);
      margemInferior = Math.min(linhasTerminal - 1, (nums[1] || linhasTerminal) - 1);
      if (margemSuperior >= margemInferior) { margemSuperior = 0; margemInferior = linhasTerminal - 1; }
      cursorL = margemSuperior;
      cursorC = 0;
      return;
    }
    if (final === "s") { cursorSalvo = { linha: cursorL, coluna: cursorC }; return; }
    if (final === "u") { cursorL = cursorSalvo.linha; cursorC = cursorSalvo.coluna; return; }
    if (final === "n" && nums[0] === 6) {
      enviar(JSON.stringify({ type: "raw", data: `\x1b[${cursorL + 1};${cursorC + 1}R` }));
      return;
    }
  }

  function processar(texto, fluxo) {
    const erro = (fluxo === "stderr");

    texto = pendente[fluxo] + texto;
    pendente[fluxo] = "";

    for (let i = 0; i < texto.length; i++) {
      const c = texto[i];

      if (c === "\x1b") {
        if (i + 1 >= texto.length) { pendente[fluxo] = texto.slice(i); break; }
        const prox = texto[i + 1];

        if (prox === "[") {
          let j = i + 2;
          while (j < texto.length && texto.charCodeAt(j) >= 0x30 && texto.charCodeAt(j) <= 0x3F) j++;
          while (j < texto.length && texto.charCodeAt(j) >= 0x20 && texto.charCodeAt(j) <= 0x2F) j++;
          if (j >= texto.length) { pendente[fluxo] = texto.slice(i); break; }

          tratarCsi(texto.slice(i + 2, j), texto[j]);
          i = j;
          continue;
        }

        if (prox === "]") {
          let j = i + 2;
          let fim = -1;
          while (j < texto.length) {
            if (texto[j] === "\x07") { fim = j; break; }
            if (texto[j] === "\x1b" && texto[j + 1] === "\\") { fim = j + 1; break; }
            j++;
          }
          if (fim === -1) { pendente[fluxo] = texto.slice(i); break; }
          i = fim;
          continue;
        }

        i = i + 1;
        continue;
      }

      if (c === "\n") { avancarLinha(); cursorC = 0; wrapPendente = false; continue; }
      if (c === "\r") { cursorC = 0; wrapPendente = false; continue; }
      if (c === "\b") { cursorC = Math.max(0, cursorC - 1); continue; }
      if (c === "\t") {
        const espacos = 8 - (cursorC % 8);
        for (let k = 0; k < espacos; k++) escreverChar(" ", erro);
        continue;
      }
      if (c < " ") continue;

      if (wrapPendente) {
        if (wrapAtivo) {
          cursorC = 0;
          avancarLinha();
        }
        wrapPendente = false;
      }
      cursorC = Math.min(cursorC, colunasTerminal - 1);
      escreverChar(c, erro);
      if (cursorC >= colunasTerminal) {
        cursorC = colunasTerminal - 1;
        wrapPendente = true;
      }
    }
  }

  function chaveEstilo(e) {
    return e.fg + "|" + e.bg + "|" + e.negrito + e.fraco + e.italico + e.sublinhado + e.inverso;
  }

  function estilizarSpan(span, e) {
    let fg = e.fg;
    let bg = e.bg;
    if (e.inverso) {
      const troca = fg || "#d4d4d4";
      fg = bg || "#090d16";
      bg = troca;
    }
    if (fg !== "") span.style.color = fg;
    if (bg !== "") span.style.backgroundColor = bg;
    if (e.negrito) span.style.fontWeight = "bold";
    if (e.fraco) span.style.opacity = "0.6";
    if (e.italico) span.style.fontStyle = "italic";
    if (e.sublinhado) span.style.textDecoration = "underline";
  }

  function renderizarLinha(lin) {
    lin.div.textContent = "";
    let i = 0;
    const ehLinhaCursor = cursorVisivel && tela[cursorL] === lin;
    const total = Math.max(lin.celulas.length, ehLinhaCursor ? cursorC + 1 : 0);
    while (i < total) {
      const celula = lin.celulas[i] || { c: " ", e: ESTILO_PADRAO };
      const cursor = ehLinhaCursor && i === cursorC;
      const e = cursor ? Object.assign({}, celula.e, { inverso: !celula.e.inverso }) : celula.e;
      const k = chaveEstilo(e);
      let texto = "";
      while (i < total) {
        const atual = lin.celulas[i] || { c: " ", e: ESTILO_PADRAO };
        const noCursor = ehLinhaCursor && i === cursorC;
        const estiloAtual = noCursor ? Object.assign({}, atual.e, { inverso: !atual.e.inverso }) : atual.e;
        if (chaveEstilo(estiloAtual) !== k) break;
        texto += atual.c;
        i++;
      }
      const span = document.createElement("span");
      span.textContent = texto;
      estilizarSpan(span, e);
      lin.div.appendChild(span);
    }
  }

  function limitarLinhas() {
    while (tela.length > MAX_LINHAS) {
      tela.shift().div.remove();
      cursorL = Math.max(0, cursorL - 1);
    }
  }

  function receber(texto, fluxo) {
    if (fluxo === "stdout") {
      // filtra o eco do comando de arranque (só uma vez)
      if (ignorarArranque) {
        const antes = texto;
        texto = texto.replace(/(?:export TERM=xterm-256color COLORTERM=truecolor; )?stty -echo[^\r\n]*PS2=''\r?\n?/, "");
        if (texto !== antes) ignorarArranque = false;
        if (texto === "") return;
      }

      // remove o marcador do CWD e atualiza a barra quando a linha vem completa
      texto = texto.replace(/WROUDE_CWD:([^\r\n]*)(\r?\n)?/g, (m, cwd, nl) => {
        if (nl) cwdBar.textContent = cwd.trim();
        return "";
      });

      if (texto === "") return;
    }

    const fixarFundo = estaNoFundo();
    if (tela[cursorL]) linhasSujas.add(tela[cursorL]);
    processar(texto, fluxo);
    if (tela[cursorL]) linhasSujas.add(tela[cursorL]);

    linhasSujas.forEach((lin) => renderizarLinha(lin));
    linhasSujas.clear();
    limitarLinhas();

    if (fixarFundo) logEl.scrollTop = logEl.scrollHeight;
  }

  function imprimirLog(origem, mensagem, classeCss) {
    if (!mensagem || mensagem.trim() === "") return;

    const estiloSalvo = estilo;
    if (cursorC > 0) receber("\n", "sys");

    estilo = Object.assign({}, ESTILO_PADRAO, { fg: coresLog[classeCss] || "" });
    receber((origem ? "[" + origem + "]: " : "> ") + mensagem + "\n", "sys");
    estilo = estiloSalvo;
  }

  // =======================================================================
  // ARRANQUE
  // =======================================================================
  ligar();
}

if (!customElements.get("maquinaria-terminal")) {
  customElements.define("maquinaria-terminal", MaquinariaTerminal);
}