<?php

$token = $_GET['WROUDE_TOKEN'] ?? '';

if ($token !== 'abc123') {
    http_response_code(404);
    exit('404 Not Found');
}
?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WROUDE</title>
  <style>
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }   /* o display:flex dos componentes sobrepõe o hidden */
    body, body * { -webkit-user-select: none; user-select: none; }
    maquinaria-terminal, input, textarea, select, [contenteditable="true"],
    wroude-jfsf, wroude-jfsf * { -webkit-user-select: text; user-select: text; }

    body { min-height: 100vh; margin: 0; padding: 16px; background: #1E1E1E;
           color: #f8fafc; font-family: monospace; }

    body > header {
      display: flex;
      flex-direction: row;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 1.5vh;
      padding: 1.2vh;
      background: linear-gradient(to bottom, #36383A, #2D2E30);
      border: 1px solid #47494A;
      border-radius: 7px;
      box-shadow: 0px 2px 4px 0px rgba(0, 0, 0, 0.3765);
    }

    h1 { margin: 0; font-size: 1.25rem; }
    .painel-botoes { display: flex; flex-direction: row; align-items: center; justify-content: center; }
    body > header .painel-botoes > button,
    body > header .wf-abrir,
    body > header .wg-abrir,
    body > header .sql-abrir,
    body > header .wh-btn {
      color: #fff;
      background-color: transparent;
      justify-content: center;
      align-items: center;
      display: flex;
      border-top: none;
      border-left: 1px solid transparent;
      border-bottom: none;
      gap: 1vw;
      border-right: 1px solid #47494A;
      border-radius: 0;
      flex: 1;
      height: 4.7vh;
    }

    .painel-botoes {
    flex: 1;
    justify-content: space-between;
    }
    .painel-botoes-two { display: flex; flex: 1; align-items: center; justify-content: flex-end; gap: 4px; }
    body > header .painel-botoes-two > button {
      width: 34px;
      height: 34px;
      color: #fff;
      background: transparent;
      border: 1px solid #47494A;
      font: 20px monospace;
      cursor: pointer;
    }
    body > header .painel-botoes-two > button:hover { border-color: #fff; }

    body > header .painel-botoes > button:hover,
    body > header .wf-abrir:hover,
    body > header .wg-abrir:hover,
    body > header .sql-abrir:hover,
    body > header .wh-btn:hover { color: #fff; border-left: 1px solid #fff !important; border-right: 1px solid #fff !important; }
    body > header .header-icone { width: 18px; height: 18px; object-fit: contain; filter: brightness(0) invert(1); }
    body > header .header-icone-svg { width: 18px; height: 18px; filter: brightness(0) invert(1); }
    body > header .wf-abrir img, body > header .wg-abrir img, body > header .sql-abrir img { width: 18px; height: 18px; filter: brightness(0) invert(1); }
    body > header .wf-abrir, body > header .wg-abrir, body > header .sql-abrir { color: #f8fafc !important; }
    body > header .wh-gear { font-size: 19px; line-height: 1; }
    body > header .logo { cursor: pointer; }
    body > header .logo { 
      height: 6vh;
      margin-right: 1vh;
      margin-left: 1.5vh;
      width: auto; }
    wroude-sql-panel { margin-left: 0; }
    wroude-git-panel { margin-left: 0; }

    wroude-jfsf { margin: 0 auto; }
    wroude-imagem { margin: 0 auto; }
    .workspace { display: flex; flex-direction: row; gap: 2.5vh; width: 100%; height: 78vh; }
    @media (max-width: 760px) {
      body > header { gap: 4px; padding: 6px; }
      .logo { height: 42px; margin-left: 4px; }
      wroude-sql-panel { margin-left: auto; }
      body > header .painel-botoes > button,
      body > header .wf-abrir,
      body > header .wg-abrir,
      body > header .sql-abrir,
      body > header .wh-btn { min-height: 34px; padding: 4px 7px; font-size: 11px; }
    }
  </style>
</head>
<body>
  <header>
    <img id="logo-wroude" class="logo" src="./WROUDE%20ICONS/wroude-logo.svg" alt="WROUDE">
    <div class="painel-botoes">
      <button id="btn-explorer" class="ativo"><img class="header-icone" src="./WROUDE%20ICON%20BUTTONS/explorer.svg" alt="">Explorer</button>
      <button id="btn-maquinaria"><img class="header-icone" src="./WROUDE%20ICON%20BUTTONS/terminal.png" alt="">Terminal</button>
      <button id="btn-ai" type="button" title="Abrir OpenCode"><img class="header-icone-svg" src="./WROUDE%20ICON%20BUTTONS/AI.svg" alt="">AI</button>
      <wroude-frameworks api="http://127.0.0.1:8283/api" token="abc123"></wroude-frameworks>
    <wroude-sql-panel id="wr-sql" api="http://127.0.0.1:8283/api" token="abc123"></wroude-sql-panel>
    <wroude-git-panel id="wr-git" api="http://127.0.0.1:8283/api" token="abc123"></wroude-git-panel>
    <wroude-header-tools id="wr-tl" api="http://127.0.0.1:8283/api" token="abc123"></wroude-header-tools>
    </div>
    
  </header>

  <script>
    let f = 1;
    const logoWroude = document.getElementById('logo-wroude');
    const painelBotoes = document.querySelector('.painel-botoes');
    const painelBotoesTwo = document.createElement('div');
    painelBotoesTwo.className = 'painel-botoes-two';
    const windowControls = document.createElement('window-controls');
    windowControls.setAttribute('api', 'http://127.0.0.1:8283/api');
    windowControls.setAttribute('token', 'abc123');
    const painelServidores = document.createElement('wroude-servers');
    painelServidores.setAttribute('api', 'http://127.0.0.1:8283/api');
    painelServidores.setAttribute('token', 'abc123');
    painelBotoesTwo.append(painelServidores,windowControls);

    function alternarPainelLogo() {
      f++;
      if (f % 2 === 0) painelBotoes.replaceWith(painelBotoesTwo);
      else painelBotoesTwo.replaceWith(painelBotoes);
    }

    logoWroude.addEventListener('click', alternarPainelLogo);
  </script>

  <main class="workspace">
    <wroude-explorer id="explorer" api="http://127.0.0.1:8283/api" token="abc123"></wroude-explorer>
    <maquinaria-terminal id="maquinaria" ws="ws://127.0.0.1:8282" token="abc123" hidden></maquinaria-terminal>
    <maquinaria-terminal id="maquinaria-ai" ws="ws://127.0.0.1:8282" token="abc123" hidden></maquinaria-terminal>
    <wroude-welwitschia id="welwitschia" api="http://127.0.0.1:8283/api" token="abc123" ww="77" hh="86" hidden></wroude-welwitschia>
    <wroude-imagem id="visualizador-imagem" hidden></wroude-imagem>
    <wroude-jfsf id="editor" ww="77" hh="86" wt="0"></wroude-jfsf>
  </main>

  <script type="module" src="./js/jovem-frustrado-sem-futuro.js"></script>
  <script type="module" src="./js/maquinaria-terminal.js"></script>
  <script type="module" src="./js/wroude-explorer.js"></script>
  <script type="module" src="./js/wroude-git-panel.js"></script>
  <script type="module" src="./js/wroude-frameworks.js"></script>
  <script type="module" src="./js/wroude-welwitschia.js"></script>
  <script type="module" src="./js/wroude-imagem.js"></script>
  <script type="module" src="./js/wroude-sql-panel.js"></script>
  <script type="module" src="./js/wroude-header-tools.js"></script>
  <script type="module" src="./js/wroude-servers.js"></script>
  <script type="module" src="./js/wroude-window-controls.js"></script>
  <script type="module">
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!link || link.hasAttribute('download')) return;

      let destino;
      try { destino = new URL(link.href, window.location.href); }
      catch { return; }
      if (!['http:', 'https:'].includes(destino.protocol) || destino.origin === window.location.origin) return;

      event.preventDefault();
      const largura = Math.min(1100, Math.max(640, window.screen.availWidth - 80));
      const altura = Math.min(820, Math.max(480, window.screen.availHeight - 80));
      const esquerda = Math.max(0, Math.round((window.screen.availWidth - largura) / 2));
      const topo = Math.max(0, Math.round((window.screen.availHeight - altura) / 2));
      window.open(destino.href, '_blank', `popup=yes,width=${largura},height=${altura},left=${esquerda},top=${topo},noopener,noreferrer`);
    }, true);

    const editor = document.querySelector("wroude-jfsf");
    const viewerSqlite = document.getElementById("welwitschia");
    const viewerImagem = document.getElementById("visualizador-imagem");
    window.wroudeJfsf = {
      setTexto(texto, ee = "") {
        editor.setAttribute("ee", ee || "");   // extensão antes do conteúdo
        editor.setAttribute("tt", texto);     // tt continua a transportar o texto
      },
      obterTexto() {
        return editor.obterTexto();
      },
    };

    window.wroudeJfsf.setTexto(`// Try editing this code
function greeting(name) {
  return "Hello, " + name;
}

greeting("world");`);
  //  const main = document.querySelector(".workspace");
    const explorer = document.getElementById("explorer");
    const mq = document.getElementById("maquinaria");
    const mqAI = document.getElementById("maquinaria-ai");
    const bExp = document.getElementById("btn-explorer");
    const bMq = document.getElementById("btn-maquinaria");
    const bAi = document.getElementById("btn-ai");
    let ficheiroAtual = null;

    function mostrarWelwitschia(caminho) {
      mostrar("explorer");
      editor.hidden = true;
      viewerImagem.hidden = true;
      mq.hidden = true;
      mqAI.hidden = true;
      viewerSqlite.hidden = false;
      if (caminho) viewerSqlite.abrirBase(caminho);
    }

    function mostrarEditor() {
      viewerSqlite.hidden = true;
      viewerImagem.hidden = true;
      editor.hidden = false;
    }

    document.addEventListener("wroude:abrir", (event) => {
      const detalhe = event.detail || {};
      ficheiroAtual = typeof detalhe.caminho === "string" ? detalhe.caminho : null;
      document.querySelector("wroude-header-tools").definirFicheiro(ficheiroAtual);
      if (detalhe.tipo === "imagem") {
        editor.hidden = true;
        viewerSqlite.hidden = true;
        viewerImagem.hidden = false;
        mq.hidden = true;
        mqAI.hidden = true;
      } else if (typeof detalhe.caminho === "string" && detalhe.caminho.toLowerCase().endsWith(".sqlite")) {
        mostrarWelwitschia(detalhe.caminho);
      } else {
        mostrarEditor();
      }
    });
    function mostrarWelwitschiaPainel() {
      mostrar("explorer");
      editor.hidden = true;
      viewerImagem.hidden = true;
      mq.hidden = true;
      mqAI.hidden = true;
      viewerSqlite.hidden = false;
    }

    document.addEventListener("welwitschia:abrir-base", mostrarWelwitschiaPainel);
    document.addEventListener("welwitschia:resultado-query", mostrarWelwitschiaPainel);
    document.addEventListener("welwitschia:fechar", mostrarEditor);

    function mostrar(qual) {
      const queMq = (qual === "maquinaria");
      const queAi = (qual === "ai");
      if (queAi) { explorer.hidden = true; mq.hidden = true; mqAI.hidden = false; mqAI.focar && mqAI.focar(); }
      else if (queMq) { mqAI.hidden = true; mq.restaurar && mq.restaurar(); explorer.hidden = true; mq.hidden = false; mq.focar && mq.focar(); }
      else { mq.restaurar && mq.restaurar(); mq.hidden = true; mqAI.hidden = true; explorer.hidden = false; }
      bExp.classList.toggle("ativo", !queMq && !queAi);
      bMq.classList.toggle("ativo", queMq);
      bAi.classList.toggle("ativo", queAi);
    }

    bExp.addEventListener("click", () => mostrar("explorer"));
    bMq.addEventListener("click", () => mostrar("maquinaria"));
    const ferramentasHeader = document.querySelector("wroude-header-tools");
    bAi.addEventListener("click", () => ferramentasHeader.abrirAI());
    ferramentasHeader.configurar({ editor, explorer, mq, mqAI, frameworks: document.querySelector("wroude-frameworks"), mostrarAI: () => mostrar("ai"), mostrarMaquinaria: () => mostrar("maquinaria"), obterFicheiro: () => ficheiroAtual });



    window.addEventListener('keydown', function (e) {

    if (e.ctrlKey && (e.key === 'F5' || (e.shiftKey && e.key.toLowerCase() === 'r'))) {
        e.preventDefault(); // Anula o comportamento padrão do browser
        console.log("Atualização forçada bloqueada pela IDE.");
        
        
    }
});
  </script>
</body>
</html>