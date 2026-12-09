import { atualizarIdiomaComponente, prepararIdiomaComponente } from '../settings/language.js';

const CSS_SQL_PANEL = `
wroude-sql-panel { display: block; font-family: monospace; color: #dfe4e0; }
wroude-sql-panel *, wroude-sql-panel *::before, wroude-sql-panel *::after { box-sizing: border-box; }
wroude-sql-panel [hidden] { display: none !important; }
wroude-sql-panel button, wroude-sql-panel input, wroude-sql-panel textarea { font: inherit; }
wroude-sql-panel button { cursor: pointer; }
wroude-sql-panel button:focus-visible, wroude-sql-panel input:focus-visible, wroude-sql-panel textarea:focus-visible { outline: 2px solid #cbd2d6; outline-offset: 2px; }
wroude-sql-panel .sql-abrir { padding: 4px 12px; color: #e2e8ec; background: #292c2c; border: 1px solid #3b403e; border-radius: 4px; font-size: 13px; }
wroude-sql-panel .sql-abrir:hover { color: #fff; border-color: #c7cdd1; }
wroude-sql-panel .sql-fundo { position: fixed; inset: 0; z-index: 10010; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.78); }
wroude-sql-panel .sql-subfundo { position: fixed; inset: 0; z-index: 10015; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.78); }
wroude-sql-panel .sql-browser-fundo { z-index: 10025; }
wroude-sql-panel .sql-modal { width: min(840px, 96vw); height: min(690px, 92vh); display: flex; flex-direction: column; overflow: hidden; color: #dfe4e0; background: #1a1c1c; border: 1px solid #3b403e; border-radius: 8px; box-shadow: 0 16px 40px rgba(0,0,0,.4), inset 0 1px 1px rgba(255,255,255,.04); }
wroude-sql-panel .sql-topo { width: 100%; min-height: 54px; padding: 0 16px; align-self: stretch; display: flex; align-items: center; gap: 12px; background: linear-gradient(180deg,#333636,#292c2c); border-bottom: 1px solid #3b403e; }
wroude-sql-panel .sql-titulo { margin: 0; color: #d5dde2; font-size: 14px; font-weight: 600; }
wroude-sql-panel .sql-base-atual { min-width: 0; overflow: hidden; color: #94a3b8; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
wroude-sql-panel .sql-fechar { width: 28px; height: 28px; margin-left: auto; padding: 0; flex: 0 0 auto; color: #9ca69f; background: #292c2c; border: 1px solid #3b403e; border-radius: 4px; font-size: 18px; line-height: 1; }
wroude-sql-panel .sql-toolbar { min-height: 42px; padding: 6px 10px; display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #2d3330; background: #191a1c; }
wroude-sql-panel .sql-botao { min-height: 29px; padding: 0 9px; color: #cbd2d6; background: #292c2c; border: 1px solid #3b403e; border-radius: 4px; font-size: 10px; }
wroude-sql-panel .sql-botao:hover:not(:disabled) { color: #f1f3f4; background: #333636; border-color: #aeb8be; }
wroude-sql-panel .sql-botao:disabled { opacity: .48; cursor: not-allowed; }
wroude-sql-panel .sql-botao.sql-primario { color: #202426; background: linear-gradient(180deg,#e3e7e9,#b6bec3); border-color: #edf0f2; font-weight: 700; }
wroude-sql-panel .sql-corpo { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(200px, 30%); }
wroude-sql-panel .sql-editor-wrap { min-width: 0; min-height: 0; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
wroude-sql-panel .sql-label { color: #aab4bf; font-size: 10px; }
wroude-sql-panel .sql-editor { width: 100%; min-height: 180px; flex: 1; resize: none; padding: 11px; color: #dfe4e0; background: #111416; border: 1px solid #3b403e; border-radius: 4px; font: 12px/1.55 monospace; tab-size: 2; }
wroude-sql-panel .sql-nota { color: #94a3b8; font-size: 10px; line-height: 1.6; }
wroude-sql-panel .sql-resultados { min-height: 42px; max-height: 160px; overflow: auto; padding: 9px; color: #cbd5e1; background: #161818; border: 1px solid #34383b; border-radius: 3px; font-size: 10px; white-space: pre-wrap; overflow-wrap: anywhere; }
wroude-sql-panel .sql-aside { min-height: 0; padding: 12px; overflow: auto; background: #161818; border-left: 1px solid #2d3330; }
wroude-sql-panel .sql-aside h3 { margin: 0 0 8px; color: #dfe4e0; font-size: 11px; }
wroude-sql-panel .sql-ajuda { margin: 0 0 12px; color: #94a3b8; font-size: 10px; line-height: 1.6; }
wroude-sql-panel .sql-estado { min-height: 30px; padding: 7px 12px; color: #78847b; background: #161818; border-top: 1px solid #2d3330; font-size: 10px; }
wroude-sql-panel .sql-estado.sql-erro { color: #f0b5b5; }
wroude-sql-panel .sql-dialogo { width: min(520px, 94vw); max-height: 86vh; display: flex; flex-direction: column; overflow: hidden; color: #dfe4e0; background: #1a1c1c; border: 1px solid #3b403e; border-radius: 6px; box-shadow: 0 16px 40px rgba(0,0,0,.5); }
wroude-sql-panel .sql-dialogo-topo { min-height: 44px; padding: 0 13px; display: flex; align-items: center; color: #d5dde2; background: linear-gradient(180deg,#333636,#292c2c); border-bottom: 1px solid #3b403e; font-size: 12px; font-weight: 600; }
wroude-sql-panel .sql-dialogo-corpo { min-height: 0; padding: 12px; overflow: auto; }
wroude-sql-panel .sql-caminho { margin-bottom: 8px; overflow: hidden; color: #94a3b8; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
wroude-sql-panel .sql-lista button { width: 100%; padding: 8px 9px; display: block; color: #cbd5e1; background: transparent; border: 0; border-radius: 3px; text-align: left; font-size: 11px; }
wroude-sql-panel .sql-lista button:hover { color: #e2e8ec; background: #252a2e; }
wroude-sql-panel .sql-field { margin-bottom: 12px; display: grid; gap: 5px; color: #aab4bf; font-size: 10px; }
wroude-sql-panel .sql-field input { width: 100%; height: 32px; padding: 0 8px; color: #dfe4e0; background: #111416; border: 1px solid #3b403e; border-radius: 3px; font-size: 11px; }
wroude-sql-panel .sql-actions { min-height: 46px; padding: 7px 12px; display: flex; align-items: center; justify-content: flex-end; gap: 7px; border-top: 1px solid #2d3330; }
wroude-sql-panel .sql-confirm-text { margin: 0; color: #cbd5e1; font-size: 11px; line-height: 1.6; }
@media (max-width: 680px) {
  wroude-sql-panel .sql-fundo, wroude-sql-panel .sql-subfundo { padding: 7px; }
  wroude-sql-panel .sql-modal { width: 100%; height: 95vh; }
  wroude-sql-panel .sql-corpo { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) auto; }
  wroude-sql-panel .sql-aside { max-height: 140px; border-top: 1px solid #2d3330; border-left: 0; }
}`;

class WroudeSqlPanel extends HTMLElement {
  static get observedAttributes() { return ['lg']; }

  attributeChangedCallback(nome, antigo, novo) {
    if (nome === 'lg') atualizarIdiomaComponente(this, antigo, novo);
  }

  connectedCallback() {
    if (this._iniciado) return;
    this._iniciado = true;
    this.injetarEstilos();
    this.configurarEventos();
    this._idiomaPronto = prepararIdiomaComponente(this).then(() => {
      this.renderizarComIdioma();
      return this.atualizarDisponibilidade();
    });
  }

  renderizarComIdioma() {
    const texto = this.textos;
    const query = this.querySelector('.sql-editor')?.value || '';
    const painelAberto = this.querySelector('.sql-fundo') && !this.querySelector('.sql-fundo').hidden;
    const dialogosAbertos = [...this.querySelectorAll('.sql-subfundo')].map((dialogo) => !dialogo.hidden);
    this.innerHTML = `
      <button class="sql-abrir" type="button">&nbsp;<img src="./WROUDE%20ICON%20BUTTONS/sql.png" alt=""> SQL &nbsp;</button>
      <div class="sql-fundo" hidden><section class="sql-modal" role="dialog" aria-modal="true" aria-labelledby="sql-titulo">
        <header class="sql-topo"><h2 class="sql-titulo" id="sql-titulo">${texto['sql.database']}</h2><span class="sql-base-atual">${this.baseAtual || texto['sql.noDatabase']}</span>
          <button class="sql-fechar" type="button" aria-label="${texto['ui.close']}" title="${texto['ui.closeEsc']}">×</button></header>
        <div class="sql-toolbar"><button class="sql-botao" type="button" data-acao="abrir">${texto['sql.openDatabase']}</button>
          <button class="sql-botao" type="button" data-acao="criar">${texto['sql.newDatabase']}</button>
          <button class="sql-botao" type="button" data-acao="visualizar" disabled>${texto['sql.viewTables']}</button>
          <button class="sql-botao sql-primario" type="button" data-acao="executar" disabled>${texto['sql.runQuery']}</button></div>
        <div class="sql-corpo"><section class="sql-editor-wrap"><label class="sql-label" for="sql-editor">${texto['sql.oneStatement']}</label>
          <textarea class="sql-editor" id="sql-editor" spellcheck="false" placeholder="${texto['sql.queryPlaceholder']}"></textarea>
          <div class="sql-nota">${texto['sql.queryNote']}</div>
          <div class="sql-resultados" role="status">${this.baseAtual ? texto['sql.databaseReady'] : texto['sql.chooseDatabase']}</div></section>
          <aside class="sql-aside"><h3>${texto['sql.database']}</h3><p class="sql-ajuda">${texto['sql.databaseHelp']}</p>
            <div class="sql-detalhe-base">${this.baseAtual || texto['sql.noneSelected']}</div></aside></div>
        <footer class="sql-estado" aria-live="polite">${texto['sql.checking']}</footer></section></div>
      <div class="sql-subfundo sql-browser-fundo" hidden><section class="sql-dialogo" role="dialog" aria-modal="true" aria-labelledby="sql-browser-titulo">
        <div class="sql-dialogo-topo" id="sql-browser-titulo">${texto['sql.openSqlite']}</div><div class="sql-dialogo-corpo"><div class="sql-caminho"></div><div class="sql-lista"></div></div>
        <div class="sql-actions"><button class="sql-botao" type="button" data-browser="cancelar">${texto['ui.cancel']}</button></div></section></div>
      <div class="sql-subfundo sql-create-fundo" hidden><section class="sql-dialogo" role="dialog" aria-modal="true" aria-labelledby="sql-create-titulo">
        <div class="sql-dialogo-topo" id="sql-create-titulo">${texto['sql.createSqlite']}</div><div class="sql-dialogo-corpo">
          <label class="sql-field">${texto['sql.destination']}<div style="display:flex;gap:6px"><input name="pasta" readonly><button class="sql-botao" type="button" data-acao="pasta-criar">${texto['ui.search']}</button></div></label>
          <label class="sql-field">${texto['sql.databaseName']}<input name="nome" value="minha-base.sqlite" maxlength="72"></label>
        </div><div class="sql-actions"><button class="sql-botao" type="button" data-create="cancelar">${texto['ui.cancel']}</button><button class="sql-botao sql-primario" type="button" data-create="criar">${texto['ui.create']}</button></div></section></div>
      <div class="sql-subfundo sql-confirm-fundo" hidden><section class="sql-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="sql-confirm-titulo">
        <div class="sql-dialogo-topo" id="sql-confirm-titulo">${texto['sql.confirmChange']}</div><div class="sql-dialogo-corpo"><p class="sql-confirm-text">${texto['sql.confirmExecution']}</p></div>
        <div class="sql-actions"><button class="sql-botao" type="button" data-confirm="nao">${texto['ui.cancel']}</button><button class="sql-botao sql-primario" type="button" data-confirm="sim">${texto['sql.runQuery']}</button></div></section></div>`;
    this.overlay = this.querySelector('.sql-fundo');
    this.querySelector('.sql-editor').value = query;
    this.overlay.hidden = !painelAberto;
    this.querySelectorAll('.sql-subfundo').forEach((dialogo, indice) => { dialogo.hidden = !dialogosAbertos[indice]; });
    if (this.baseAtual) {
      this.querySelector('[data-acao="visualizar"]').disabled = false;
      this.querySelector('[data-acao="executar"]').disabled = false;
      this.querySelector('.sql-detalhe-base').textContent = texto['sql.tablesAtPath']
        .replace('{count}', this.tabelasCount || 0).replace('{path}', this.baseAtual);
    }
    if (this.sqliteDisponivel !== undefined) {
      this.querySelector('[data-acao="abrir"]').disabled = !this.sqliteDisponivel;
      this.querySelector('[data-acao="criar"]').disabled = !this.sqliteDisponivel;
      this.querySelector('.sql-editor').disabled = !this.sqliteDisponivel;
    }
  }

  get apiUrl() { return (this.getAttribute('api') || 'http://127.0.0.1:8283/api').replace(/\/+$/, ''); }
  get token() { return this.getAttribute('token') || ''; }
  injetarEstilos() {
    if (document.getElementById('wroude-sql-css')) return;
    const style = document.createElement('style'); style.id = 'wroude-sql-css'; style.textContent = CSS_SQL_PANEL; document.head.appendChild(style);
  }
  configurarEventos() {
    this.addEventListener('click', (event) => this.tratarClique(event));
    this._tecla = (event) => {
      if (event.key !== 'Escape') return;
      const fundo = [...this.querySelectorAll('.sql-subfundo')].reverse().find((item) => !item.hidden);
      if (fundo) fundo.hidden = true; else this.fechar();
    };
    document.addEventListener('keydown', this._tecla);
  }
  disconnectedCallback() { if (this._tecla) document.removeEventListener('keydown', this._tecla); }
  async api(dados) {
    const resposta = await fetch(this.apiUrl + '/sqlite.php', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Wroude-Token': this.token }, body: JSON.stringify(dados) });
    let json; try { json = await resposta.json(); } catch { throw new Error('resposta inválida da API SQLite'); }
    if (!resposta.ok || json.ok !== true) { const erro = new Error(json.erro || 'operação SQLite falhou'); erro.dados = json; throw erro; }
    return json;
  }
  async obterHome() {
    const resposta = await fetch(this.apiUrl + '/home.php', { headers: { 'X-Wroude-Token': this.token } });
    const dados = await resposta.json();
    if (!resposta.ok || !dados.ok) throw new Error(dados.erro || 'não foi possível localizar a pasta pessoal');
    return dados.caminho;
  }
  async atualizarDisponibilidade() {
    try {
      const dados = await this.api({ acao: 'check' });
      this.sqliteDisponivel = dados.sqlite;
      this.definirStatus(dados.sqlite
        ? this.textos['sql.sqliteAvailable'].replace('{version}', dados.php)
        : this.textos['sql.sqliteDisabled']);
      this.querySelector('[data-acao="abrir"]').disabled = !dados.sqlite;
      this.querySelector('[data-acao="criar"]').disabled = !dados.sqlite;
      this.querySelector('.sql-editor').disabled = !dados.sqlite;
    } catch (erro) { this.definirStatus(erro.message, true); }
  }
  definirStatus(texto, erro = false) {
    const status = this.querySelector('.sql-estado'); status.textContent = texto; status.classList.toggle('sql-erro', erro);
  }
  abrir() { this.overlay.hidden = false; this.atualizarDisponibilidade(); }
  fechar() { this.overlay.hidden = true; }
  async tratarClique(event) {
    if (event.target === this.overlay) { this.fechar(); return; }
    const fundo = event.target.closest('.sql-subfundo');
    if (fundo && event.target === fundo) { fundo.hidden = true; return; }
    const botao = event.target.closest('button'); if (!botao) return;
    if (botao.matches('.sql-abrir')) this.abrir();
    else if (botao.matches('.sql-fechar')) this.fechar();
    else if (botao.dataset.acao === 'abrir') await this.abrirBrowser(false);
    else if (botao.dataset.acao === 'criar') await this.abrirCriar();
    else if (botao.dataset.acao === 'executar') await this.executarQuery();
    else if (botao.dataset.acao === 'visualizar') this.mostrarVisor();
    else if (botao.dataset.acao === 'pasta-criar') await this.abrirBrowser(true);
    else if (botao.dataset.browser === 'cancelar') this.querySelector('.sql-browser-fundo').hidden = true;
    else if (botao.dataset.create === 'cancelar') this.querySelector('.sql-create-fundo').hidden = true;
    else if (botao.dataset.create === 'criar') await this.criarBase();
    else if (botao.dataset.confirm === 'nao') this.resolverConfirmacao(false);
    else if (botao.dataset.confirm === 'sim') this.resolverConfirmacao(true);
    else if (botao.dataset.pasta) await this.listarBrowser(botao.dataset.pasta);
    else if (botao.dataset.base) await this.selecionarBase(botao.dataset.base);
    else if (botao.dataset.usarPasta) {
      this.querySelector('[name="pasta"]').value = this.browserAtual;
      this.querySelector('.sql-browser-fundo').hidden = true;
    }
  }
  async abrirBrowser(modoCriar, caminho) {
    this.modoBrowserCriar = modoCriar;
    if (!this.home) this.home = await this.obterHome();
    const atual = modoCriar ? this.querySelector('[name="pasta"]')?.value : this.baseAtual ? this.baseAtual.substring(0, this.baseAtual.lastIndexOf('/')) : this.home;
    this.querySelector('.sql-browser-fundo').hidden = false;
    await this.listarBrowser(caminho || atual || this.home);
  }
  async listarBrowser(pasta) {
    const lista = this.querySelector('.sql-lista'); lista.textContent = this.textos['sql.loading'];
    try {
      const dados = await this.api({ acao: 'browse', caminho: pasta });
      this.browserAtual = dados.caminho; this.querySelector('.sql-caminho').textContent = dados.caminho; lista.textContent = '';
      if (dados.pai) { const subir = document.createElement('button'); subir.type = 'button'; subir.dataset.pasta = dados.pai; subir.textContent = '../'; lista.appendChild(subir); }
      if (this.modoBrowserCriar) {
        const usar = document.createElement('button'); usar.type = 'button'; usar.dataset.usarPasta = 'true'; usar.textContent = this.textos['ui.useFolder']; lista.appendChild(usar);
      }
      for (const nome of dados.pastas) { const item = document.createElement('button'); item.type = 'button'; item.dataset.pasta = dados.caminho.replace(/\/+$/, '') + '/' + nome; item.textContent = '▸ ' + nome + '/'; lista.appendChild(item); }
      for (const nome of dados.bases) { const item = document.createElement('button'); item.type = 'button'; item.dataset.base = dados.caminho.replace(/\/+$/, '') + '/' + nome; item.textContent = '▤ ' + nome; lista.appendChild(item); }
      if (!dados.pastas.length && !dados.bases.length) { const vazio = document.createElement('div'); vazio.className = 'sql-ajuda'; vazio.textContent = this.textos['sql.noItems']; lista.appendChild(vazio); }
    } catch (erro) { lista.textContent = erro.message; }
  }
  async abrirCriar() {
    if (!this.home) this.home = await this.obterHome();
    this.querySelector('[name="pasta"]').value = this.baseAtual ? this.baseAtual.substring(0, this.baseAtual.lastIndexOf('/')) : this.home;
    this.querySelector('.sql-create-fundo').hidden = false;
  }
  async criarBase() {
    try {
      const dados = await this.api({ acao: 'create', pasta: this.querySelector('[name="pasta"]').value, nome: this.querySelector('[name="nome"]').value.trim() });
      this.querySelector('.sql-create-fundo').hidden = true;
      await this.selecionarBase(dados.caminho);
      this.definirStatus(this.textos['sql.databaseCreated'] + ' ' + dados.caminho);
    } catch (erro) { this.definirStatus(erro.message, true); }
  }
  async selecionarBase(caminho) {
    try {
      const dados = await this.api({ acao: 'tables', caminho });
      this.baseAtual = dados.caminho;
      this.tabelasCount = dados.tabelas.length;
      this.querySelector('.sql-base-atual').textContent = this.baseAtual;
      this.querySelector('.sql-detalhe-base').textContent = this.textos['sql.tablesAtPath'].replace('{count}', dados.tabelas.length).replace('{path}', this.baseAtual);
      this.querySelector('.sql-browser-fundo').hidden = true;
      this.querySelector('[data-acao="visualizar"]').disabled = false;
      this.querySelector('[data-acao="executar"]').disabled = false;
      this.querySelector('.sql-resultados').textContent = this.textos['sql.databaseReady'];
      document.dispatchEvent(new CustomEvent('welwitschia:abrir-base', { detail: { caminho: this.baseAtual } }));
      this.definirStatus(this.textos['sql.databaseOpened']);
      this.fechar();
    } catch (erro) { this.definirStatus(erro.message, true); }
  }
  mostrarVisor() {
    if (!this.baseAtual) return;
    document.dispatchEvent(new CustomEvent('welwitschia:abrir-base', { detail: { caminho: this.baseAtual } }));
  }
  async executarQuery(confirmar = false) {
    if (!this.baseAtual) return;
    const sql = this.querySelector('.sql-editor').value.trim();
    const resultado = this.querySelector('.sql-resultados');
    try {
      const dados = await this.api({ acao: 'query', caminho: this.baseAtual, sql, confirmar });
      if (dados.colunas) {
        resultado.textContent = this.textos[dados.limitadas ? 'sql.queryRowsLimited' : 'sql.queryRows'].replace('{count}', dados.linhas.length);
        document.dispatchEvent(new CustomEvent('welwitschia:resultado-query', { detail: { caminho: this.baseAtual, colunas: dados.colunas, linhas: dados.linhas } }));
      } else {
        resultado.textContent = this.textos['sql.affectedRows'].replace('{count}', dados.alteracoes);
        document.dispatchEvent(new CustomEvent('welwitschia:abrir-base', { detail: { caminho: this.baseAtual } }));
      }
      this.definirStatus(this.textos['sql.queryExecuted']);
      this.fechar();
    } catch (erro) {
      if (erro.dados?.confirmacaoNecessaria && !confirmar) {
        this.queryPendente = sql;
        this.querySelector('.sql-confirm-text').textContent = this.textos['sql.confirmExecution'];
        this.querySelector('.sql-confirm-fundo').hidden = false; return;
      }
      resultado.textContent = erro.message; this.definirStatus(erro.message, true);
    }
  }
  resolverConfirmacao(aceitar) {
    this.querySelector('.sql-confirm-fundo').hidden = true;
    const sql = this.queryPendente; this.queryPendente = '';
    if (aceitar && sql) { this.querySelector('.sql-editor').value = sql; this.executarQuery(true); }
  }
}

customElements.define('wroude-sql-panel', WroudeSqlPanel);
