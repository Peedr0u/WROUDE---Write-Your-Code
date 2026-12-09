import { atualizarIdiomaComponente, prepararIdiomaComponente } from '../settings/language.js';

const CSS_GIT = `
wroude-git-panel { display: block; color: #dfe4e0; font-family: monospace; }
wroude-git-panel *, wroude-git-panel *::before, wroude-git-panel *::after { box-sizing: border-box; }
wroude-git-panel [hidden] { display: none !important; }
wroude-git-panel button, wroude-git-panel input, wroude-git-panel textarea { font: inherit; }
wroude-git-panel button { cursor: pointer; }
wroude-git-panel button:focus-visible { outline: 2px solid #f07842; outline-offset: 2px; }
wroude-git-panel button:disabled { cursor: not-allowed; }
wroude-git-panel .wg-abrir { padding: 4px 12px; color: #f5a078; background: #35221b;
  border: 1px solid #7d432f; border-radius: 4px; }
wroude-git-panel .wg-fundo { position: fixed; inset: 0; z-index: 10000; display: flex; align-items: center;
  justify-content: center; padding: 20px; background: rgba(0, 0, 0, 0.78); }
wroude-git-panel .wg-modal { display: flex; flex-direction: column; width: min(760px, 96vw); height: min(700px, 92vh);
  overflow: hidden; color: #dfe4e0; background: #1a1c1c; border: 1px solid #3b403e; border-radius: 8px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.04);
  font: 13px/1.5 monospace; }
wroude-git-panel .wg-topo { min-height: 64px; margin: 0; padding: 0 24px; display: flex; align-items: center;
  gap: 12px; background: linear-gradient(180deg, #333636, #292c2c); border-bottom: 1px solid #3b403e; }
wroude-git-panel .wg-topo h2 { margin: 0; color: #f07842; font-size: 16px; font-weight: 600; }
wroude-git-panel .wg-branch { min-width: 0; max-width: 65%; margin-right: auto; padding: 3px 7px; overflow: hidden;
  color: #9ca69f; background: #161818; border: 1px solid #3b403e; border-radius: 4px;
  font-size: 10px; line-height: 13px; text-overflow: ellipsis; white-space: nowrap; }
wroude-git-panel .wg-branch:empty { display: none; }
wroude-git-panel .wg-fechar { width: 28px; height: 28px; padding: 0; flex: 0 0 auto; color: #9ca69f;
  background: #292c2c; border: 1px solid #3b403e; border-radius: 4px; font-size: 18px; line-height: 1; }
wroude-git-panel .wg-fechar:hover { color: #dfe4e0; background: #333836; }
wroude-git-panel .wg-abas { min-height: 43px; padding: 0 8px; display: flex; overflow-x: auto; border-bottom: 1px solid #2d3330; }
wroude-git-panel .wg-abas button { position: relative; padding: 0 16px; flex: 0 0 auto; color: #9ca69f;
  background: transparent; border: 0; font-size: 11px; white-space: nowrap; }
wroude-git-panel .wg-abas button:hover { color: #dfe4e0; }
wroude-git-panel .wg-abas button[aria-selected="true"] { color: #f07842; font-weight: 600; }
wroude-git-panel .wg-abas button[aria-selected="true"]::after { position: absolute; right: 16px; bottom: 0; left: 16px;
  height: 2px; background: #f07842; border-radius: 1px; content: ""; }
wroude-git-panel .wg-conteudo { flex: 1; min-height: 0; overflow: auto; padding: 16px; }
wroude-git-panel .wg-toolbar { min-height: 57px; margin: -16px -16px 16px; padding: 14px 16px; display: flex;
  align-items: center; gap: 6px; overflow-x: auto; border-bottom: 1px solid #2d3330; }
wroude-git-panel .wg-acao { min-height: 29px; padding: 0 8px; flex: 0 0 auto; color: #9ca69f;
  background: #161818; border: 1px solid #2d3330; border-radius: 4px; font-size: 10px; white-space: nowrap; }
wroude-git-panel .wg-acao:hover:not(:disabled) { color: #dfe4e0; background: #292c2c; border-color: #3b403e; }
wroude-git-panel .wg-acao:disabled { color: #68716b; }
wroude-git-panel .wg-toolbar .wg-acao[data-acao="atualizar"] { color: #dfe4e0; background: #292c2c; border-color: #3b403e; }
wroude-git-panel .wg-tudo { display: inline-flex; align-items: center; gap: 6px; padding: 0 4px; flex: 0 0 auto;
  color: #9ca69f; font-size: 10px; white-space: nowrap; cursor: pointer; }
wroude-git-panel .wg-tudo:hover { color: #dfe4e0; }
wroude-git-panel .wg-tudo input { margin: 0; accent-color: #f07842; }
wroude-git-panel .wg-tudo:has(input:disabled) { color: #68716b; cursor: not-allowed; }
wroude-git-panel .wg-arquivos { display: flex; flex-direction: column; min-height: 120px; border-top: 1px solid #2d3330; }
wroude-git-panel .wg-arquivo { min-height: 38px; display: grid; grid-template-columns: 24px minmax(0, 1fr) 44px;
  align-items: center; gap: 8px; border-bottom: 1px solid #2d3330; }
wroude-git-panel .wg-arquivo input { accent-color: #f07842; }
wroude-git-panel .wg-caminho { overflow-wrap: anywhere; color: #dfe4e0; }
wroude-git-panel .wg-estado { color: #fbbf24; text-align: center; }
wroude-git-panel .wg-vazio, wroude-git-panel .wg-ajuda { color: #9ca69f; }
wroude-git-panel .wg-inicializar { min-height: 255px; padding: 34px 48px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 16px; text-align: center; }
wroude-git-panel .wg-inicializar p { margin: 0; color: #9ca69f; font-size: 11px; line-height: 1.7; }
wroude-git-panel .wg-inicializar .wg-acao, wroude-git-panel .wg-form > .wg-acao { min-height: 36px; padding: 0 16px;
  color: #fff3ed; background: linear-gradient(180deg, #a94c2d, #873b24); border-color: #7d432f; font-size: 11px; }
wroude-git-panel .wg-inicializar .wg-acao:hover, wroude-git-panel .wg-form > .wg-acao:hover {
  background: linear-gradient(180deg, #bd5a35, #a94c2d); }
wroude-git-panel .wg-form { max-width: 620px; display: grid; gap: 12px; }
wroude-git-panel .wg-commit-form { margin-top: 16px; }
wroude-git-panel .wg-form label { display: grid; gap: 5px; color: #9ca69f; }
wroude-git-panel .wg-form input, wroude-git-panel .wg-form textarea { width: 100%; padding: 9px 10px; color: #dfe4e0;
  background: #161818; border: 1px solid #3b403e; border-radius: 4px; }
wroude-git-panel .wg-form input:focus, wroude-git-panel .wg-form textarea:focus { outline: 2px solid #f07842; outline-offset: 1px; }
wroude-git-panel .wg-perigo { padding: 9px 10px; color: #fecaca; background: #3b1717; border: 1px solid #7f1d1d; border-radius: 4px; }
wroude-git-panel .wg-rodape { min-height: 38px; padding: 0 20px; display: flex; align-items: center;
  color: #78847b; background: #161818; border-top: 1px solid #2d3330; font-size: 10px; }
wroude-git-panel .wg-rodape.wg-erro { color: #fca5a5; }
wroude-git-panel .wg-historico { display: grid; gap: 9px; }
wroude-git-panel .wg-commit { padding: 9px 0; border-bottom: 1px solid #2d3330; }
wroude-git-panel .wg-commit strong { color: #f07842; }
@media (max-width: 600px) {
  wroude-git-panel .wg-fundo { padding: 8px; }
  wroude-git-panel .wg-modal { width: 100%; height: 96vh; }
  wroude-git-panel .wg-topo { padding: 0 16px; }
  wroude-git-panel .wg-conteudo { padding: 12px; }
  wroude-git-panel .wg-toolbar { margin: -12px -12px 12px; padding: 12px; }
  wroude-git-panel .wg-branch { max-width: 55%; }
  wroude-git-panel .wg-inicializar { padding: 32px 20px; }
  wroude-git-panel .wg-rodape { min-height: 38px; padding: 0 16px; }
}`;

class WroudeGitPanel extends HTMLElement {
  static get observedAttributes() { return ['lg']; }

  attributeChangedCallback(nome, antigo, novo) {
    if (nome === 'lg') atualizarIdiomaComponente(this, antigo, novo);
  }

  connectedCallback() {
    if (this._iniciado) {
      if (this._tecla) document.addEventListener("keydown", this._tecla);
      return;
    }
    this._iniciado = true;
    this.usuario = "";
    this.tokenGitHub = "";
    if (!document.getElementById("wroude-git-css")) {
      const style = document.createElement("style");
      style.id = "wroude-git-css";
      style.textContent = CSS_GIT;
      document.head.appendChild(style);
    }
    this._tecla = (event) => { if (event.key === "Escape" && this.fundo && !this.fundo.hidden) this.fechar(); };
    document.addEventListener("keydown", this._tecla);
    this._idiomaPronto = prepararIdiomaComponente(this).then(() => this.renderizarComIdioma());
  }

  renderizarComIdioma() {
    const texto = this.textos;
    const aberto = this.fundo && !this.fundo.hidden;
    const aba = this.fundo?.querySelector('[data-aba][aria-selected="true"]')?.dataset.aba;
    const valores = Object.fromEntries(['mensagem', 'url', 'usuario', 'token'].map((nome) => [nome, this.fundo?.querySelector(`[name="${nome}"]`)?.value || '']));
    this.innerHTML = `<button class="wg-abrir" type="button">&nbsp;<img src="./WROUDE%20ICON%20BUTTONS/git.png" alt="">Git &nbsp;</button>`;
    this.criarModal();
    this.querySelector('.wg-abrir').addEventListener('click', () => this.abrir());
    for (const [nome, valor] of Object.entries(valores)) {
      const campo = this.fundo.querySelector(`[name="${nome}"]`);
      if (campo && valor) campo.value = valor;
    }
    this.fundo.hidden = !aberto;
    if (aberto && aba) this.selecionarAba(aba);
    if (aberto) this.carregarEstado();
  }

  disconnectedCallback() {
    if (this._tecla) document.removeEventListener("keydown", this._tecla);
  }

  get apiUrl() { return (this.getAttribute("api") || "http://127.0.0.1:8283/api").replace(/\/+$/, ""); }
  get apiToken() { return this.getAttribute("token") || ""; }

  criarModal() {
    const texto = this.textos;
    this.fundo = document.createElement("div");
    this.fundo.className = "wg-fundo";
    this.fundo.hidden = true;
    this.fundo.innerHTML = `
      <section class="wg-modal" role="dialog" aria-modal="true" aria-labelledby="wg-titulo">
        <header class="wg-topo"><h2 id="wg-titulo">Git</h2><span class="wg-branch"></span>
          <button class="wg-fechar" type="button" title="${texto['ui.closeEsc']}" aria-label="${texto['ui.close']}">×</button></header>
        <nav class="wg-abas" role="tablist">
          <button type="button" role="tab" data-aba="alteracoes" aria-selected="true">${texto['git.changes']}</button>
          <button type="button" role="tab" data-aba="remoto" aria-selected="false">${texto['git.remote']}</button>
          <button type="button" role="tab" data-aba="credenciais" aria-selected="false">${texto['git.credentials']}</button>
          <button type="button" role="tab" data-aba="historico" aria-selected="false">${texto['git.history']}</button>
        </nav>
        <main class="wg-conteudo">
          <section data-painel="alteracoes">
            <div class="wg-toolbar"><button class="wg-acao" data-acao="atualizar">${texto['ui.refresh']}</button>
              <label class="wg-tudo"><input type="checkbox" class="wg-selecionar-tudo" disabled>${texto['git.selectAll']}</label>
              <button class="wg-acao" data-acao="stage">${texto['git.addSelected']}</button>
              <button class="wg-acao" data-acao="unstage">${texto['git.unstageSelected']}</button>
              <button class="wg-acao" data-acao="pull">${texto['git.pull']}</button>
              <button class="wg-acao" data-acao="push">${texto['git.push']}</button></div>
            <div class="wg-inicializar" hidden><p>${texto['git.noRepository']}</p>
              <button class="wg-acao" data-acao="init">${texto['git.initialize']}</button></div>
            <div class="wg-arquivos"></div>
            <form class="wg-form wg-commit-form"><label>${texto['git.commitMessage']}
              <input name="mensagem" maxlength="200" required placeholder="${texto['git.describePlaceholder']}"></label>
              <button class="wg-acao" type="submit">${texto['git.createCommit']}</button></form>
          </section>
          <section data-painel="remoto" hidden>
            <form class="wg-form wg-remoto-form"><label>${texto['git.originUrl']}
              <input name="url" maxlength="2048" placeholder="https://github.com/usuario/repositorio.git" required></label>
              <button class="wg-acao" type="submit">${texto['git.saveOrigin']}</button></form>
          </section>
          <section data-painel="credenciais" hidden>
            <form class="wg-form wg-credenciais-form">
              <label>${texto['git.githubUser']}<input name="usuario" autocomplete="username"></label>
              <label>${texto['git.personalToken']}<input name="token" type="password" autocomplete="new-password"></label>
              <button class="wg-acao" type="submit">${texto['git.useSession']}</button></form>
            <p class="wg-ajuda">${texto['git.credentialsHelp']}</p>
          </section>
          <section data-painel="historico" hidden><div class="wg-historico"></div></section>
        </main>
        <footer class="wg-rodape" aria-live="polite">${texto['ui.ready']}</footer>
      </section>`;
    this.appendChild(this.fundo);
    this.branchEl = this.fundo.querySelector(".wg-branch");
    this.arquivosEl = this.fundo.querySelector(".wg-arquivos");
    this.rodapeEl = this.fundo.querySelector(".wg-rodape");
    this.selecionarTudoEl = this.fundo.querySelector(".wg-selecionar-tudo");
    this.selecionarTudoEl.addEventListener("change", () => {
      const marcar = this.selecionarTudoEl.checked;
      this.selecionarTudoEl.indeterminate = false;
      this.arquivosEl.querySelectorAll('input[type="checkbox"]').forEach((caixa) => { caixa.checked = marcar; });
    });
    this.arquivosEl.addEventListener("change", (event) => {
      if (event.target.matches('input[type="checkbox"]')) this.atualizarSelecionarTudo();
    });
    this.fundo.querySelector(".wg-fechar").addEventListener("click", () => this.fechar());
    this.fundo.addEventListener("click", (event) => { if (event.target === this.fundo) this.fechar(); });
    this.fundo.querySelector(".wg-abas").addEventListener("click", (event) => {
      const botao = event.target.closest("[data-aba]");
      if (botao) this.selecionarAba(botao.dataset.aba);
    });
    this.fundo.addEventListener("click", (event) => {
      const botao = event.target.closest("[data-acao]");
      if (botao) this.acao(botao.dataset.acao);
    });
    this.fundo.querySelector(".wg-commit-form").addEventListener("submit", (event) => {
      event.preventDefault();
      this.acao("commit", { mensagem: new FormData(event.currentTarget).get("mensagem") });
    });
    this.fundo.querySelector(".wg-remoto-form").addEventListener("submit", (event) => {
      event.preventDefault();
      this.acao("remote", { url: new FormData(event.currentTarget).get("url") });
    });
    this.fundo.querySelector(".wg-credenciais-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const dados = new FormData(event.currentTarget);
      this.usuario = String(dados.get("usuario") || "").trim();
      this.tokenGitHub = String(dados.get("token") || "");
      this.mensagem(this.textos['git.credentialsSessionOnly']);
    });
  }

  abrir() {
    this.fundo.hidden = false;
    this.carregarEstado();
    this.fundo.querySelector(".wg-fechar").focus();
  }

  fechar() { this.fundo.hidden = true; }

  selecionarAba(aba) {
    this.fundo.querySelectorAll("[data-aba]").forEach((botao) => {
      botao.setAttribute("aria-selected", String(botao.dataset.aba === aba));
    });
    this.fundo.querySelectorAll("[data-painel]").forEach((painel) => {
      painel.hidden = painel.dataset.painel !== aba;
    });
    if (aba === "historico") this.carregarHistorico();
  }

  mensagem(texto, erro = false) {
    this.rodapeEl.textContent = texto;
    this.rodapeEl.classList.toggle("wg-erro", erro);
  }

  async chamar(acao, dados = {}) {
    const explorer = document.querySelector('wroude-explorer');
    const raizExplorer = explorer ? explorer.raiz : '';
    const corpo = { acao, raiz: raizExplorer, ...dados };
    if (acao === "push" || acao === "pull") {
      corpo.usuario = this.usuario;
      corpo.tokenGitHub = this.tokenGitHub;
    }
    const resposta = await fetch(this.apiUrl + "/git.php", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Wroude-Token": this.apiToken },
      body: JSON.stringify(corpo),
    });
    let json;
    try { json = await resposta.json(); } catch { throw new Error("resposta inválida do servidor"); }
    if (!resposta.ok || !json || json.ok !== true) throw new Error((json && json.erro) || "operação Git falhou");
    return json;
  }

  async carregarEstado() {
    this.mensagem(this.textos['git.loadingStatus']);
    try {
      const resposta = await this.chamar("status");
      this.renderizarEstado(resposta);
      this.mensagem(this.textos[resposta.inicializado ? 'git.statusUpdated' : 'git.repositoryNotInitialized']);
    } catch (erro) { this.mensagem(erro.message, true); }
  }

  renderizarEstado(resposta) {
    const inicializado = resposta.inicializado;
    this.fundo.querySelector(".wg-inicializar").hidden = inicializado;
    this.fundo.querySelector(".wg-commit-form").hidden = !inicializado;
    if (inicializado) {
      const chave = resposta.estado.origin ? 'git.branchWithOrigin' : 'git.branchWithoutOrigin';
      this.branchEl.textContent = this.textos[chave].replace('{branch}', resposta.estado.branch);
    } else {
      this.branchEl.textContent = this.textos['git.noRepositoryShort'];
    }
    const arquivos = inicializado ? resposta.estado.arquivos : [];
    this.arquivosEl.textContent = "";
    if (!arquivos.length) {
      const vazio = document.createElement("p");
      vazio.className = "wg-vazio";
      vazio.textContent = inicializado ? this.textos['git.noChanges'] : "";
      this.arquivosEl.appendChild(vazio);
    }
    arquivos.forEach((arquivo) => {
      const linha = document.createElement("label");
      linha.className = "wg-arquivo";
      const check = document.createElement("input");
      check.type = "checkbox";
      check.value = arquivo.caminho;
      const caminho = document.createElement("span");
      caminho.className = "wg-caminho";
      caminho.textContent = arquivo.caminho;
      const estado = document.createElement("span");
      estado.className = "wg-estado";
      estado.textContent = arquivo.estado;
      linha.append(check, caminho, estado);
      this.arquivosEl.appendChild(linha);
    });
    const remoto = this.fundo.querySelector('[name="url"]');
    if (inicializado && resposta.estado.origin) remoto.value = resposta.estado.origin;
    this.selecionarTudoEl.disabled = arquivos.length === 0;
    this.atualizarSelecionarTudo();
  }

  atualizarSelecionarTudo() {
    const caixas = this.arquivosEl.querySelectorAll('input[type="checkbox"]');
    const marcadas = this.arquivosEl.querySelectorAll('input[type="checkbox"]:checked').length;
    this.selecionarTudoEl.checked = caixas.length > 0 && marcadas === caixas.length;
    this.selecionarTudoEl.indeterminate = marcadas > 0 && marcadas < caixas.length;
  }

  async carregarHistorico() {
    const destino = this.fundo.querySelector(".wg-historico");
    destino.textContent = this.textos['git.loadingHistory'];
    try {
      const resposta = await this.chamar("history");
      destino.textContent = "";
      if (!resposta.historico.length) {
        destino.textContent = this.textos['git.noCommits'];
        return;
      }
      resposta.historico.forEach((commit) => {
        const linha = document.createElement("div");
        linha.className = "wg-commit";
        const titulo = document.createElement("strong");
        titulo.textContent = `${commit.hash} `;
        const mensagem = document.createElement("span");
        mensagem.textContent = commit.mensagem;
        const detalhe = document.createElement("div");
        detalhe.className = "wg-ajuda";
        detalhe.textContent = `${commit.autor} · ${commit.quando}`;
        linha.append(titulo, mensagem, detalhe);
        destino.appendChild(linha);
      });
    } catch (erro) { destino.textContent = erro.message; }
  }

  async acao(acao, dados = {}) {
    const selecionados = Array.from(this.arquivosEl.querySelectorAll("input:checked"), (item) => item.value);
    if (acao === "stage" || acao === "unstage") dados.caminhos = selecionados;
    this.mensagem(this.textos['git.running']);
    try {
      const resposta = await this.chamar(acao, dados);
      if (resposta.inicializado !== undefined) this.renderizarEstado(resposta);
      if (acao === "remote") this.selecionarAba("alteracoes");
      if (acao === "commit") this.fundo.querySelector('[name="mensagem"]').value = "";
      this.mensagem(this.textos['git.operationComplete']);
    } catch (erro) { this.mensagem(erro.message, true); }
  }
}

customElements.define("wroude-git-panel", WroudeGitPanel);