import { atualizarIdiomaComponente, prepararIdiomaComponente } from '../settings/language.js';

const CSS_WELWITSCHIA = `
wroude-welwitschia { display: flex; width: min(var(--ww-width, 77vw), 100%); height: var(--ww-height, 86vh); min-width: 0; flex: 0 0 auto; font-family: monospace; color: #dfe4e0; }
wroude-welwitschia *, wroude-welwitschia *::before, wroude-welwitschia *::after { box-sizing: border-box; }
wroude-welwitschia [hidden] { display: none !important; }
wroude-welwitschia button, wroude-welwitschia input, wroude-welwitschia textarea { font: inherit; }
wroude-welwitschia button { cursor: pointer; }
wroude-welwitschia button:focus-visible, wroude-welwitschia input:focus-visible, wroude-welwitschia textarea:focus-visible { outline: 2px solid #cbd2d6; outline-offset: 2px; }
wroude-welwitschia .ww-abrir { padding: 4px 12px; color: #e2e8ec; background: #292c2c; border: 1px solid #3b403e; border-radius: 4px; font-size: 13px; }
wroude-welwitschia .ww-abrir:hover { color: #fff; border-color: #c7cdd1; }
wroude-welwitschia .ww-fundo { position: relative; inset: auto; z-index: auto; width: 100%; height: 100%; min-width: 0; display: flex; align-items: stretch; justify-content: stretch; padding: 0; background: transparent; }
wroude-welwitschia .ww-modal { width: 100%; height: 100%; min-width: 0; display: flex; flex-direction: column; overflow: hidden; color: #dfe4e0; background: #1a1c1c; border: 1px solid #3b403e; border-radius: 8px; box-shadow: 0 16px 40px rgba(0,0,0,.4), inset 0 1px 1px rgba(255,255,255,.04); }
wroude-welwitschia .ww-topo { width: 100%; min-height: 54px; margin: 0; padding: 0 16px; display: flex; align-items: center; gap: 12px; background: linear-gradient(180deg, #333636, #292c2c); border-bottom: 1px solid #3b403e; }
wroude-welwitschia .ww-titulo { margin: 0; color: #d5dde2; font-size: 14px; font-weight: 600; }
wroude-welwitschia .ww-subtitulo { min-width: 0; overflow: hidden; color: #94a3b8; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
wroude-welwitschia .ww-fechar { width: 28px; height: 28px; margin-left: auto; padding: 0; flex: 0 0 auto; color: #9ca69f; background: #292c2c; border: 1px solid #3b403e; border-radius: 4px; font-size: 18px; line-height: 1; }
wroude-welwitschia .ww-toolbar { min-height: 43px; padding: 6px 10px; display: flex; align-items: center; gap: 6px; overflow-x: auto; background: #191a1c; border-bottom: 1px solid #2d3330; }
wroude-welwitschia .ww-botao { min-height: 29px; padding: 0 9px; color: #cbd2d6; background: #292c2c; border: 1px solid #3b403e; border-radius: 4px; font-size: 10px; white-space: nowrap; }
wroude-welwitschia .ww-botao:hover:not(:disabled) { color: #f1f3f4; background: #333636; border-color: #aeb8be; }
wroude-welwitschia .ww-botao:disabled { opacity: .48; cursor: not-allowed; }
wroude-welwitschia .ww-botao.ww-primario { color: #202426; background: linear-gradient(180deg,#e3e7e9,#b6bec3); border-color: #edf0f2; font-weight: 700; }
wroude-welwitschia .ww-corpo { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(190px, 240px) minmax(0, 1fr); }
wroude-welwitschia .ww-esquema { min-height: 0; display: flex; flex-direction: column; background: #161818; border-right: 1px solid #2d3330; }
wroude-welwitschia .ww-esquema-titulo { min-height: 34px; padding: 0 11px; display: flex; align-items: center; color: #aab4bf; border-bottom: 1px solid #2d3330; font-size: 10px; font-weight: 600; }
wroude-welwitschia .ww-tabelas { flex: 1; min-height: 0; overflow: auto; padding: 5px; }
wroude-welwitschia .ww-tabela { width: 100%; padding: 7px 8px; display: block; overflow: hidden; color: #cbd5e1; background: transparent; border: 0; border-radius: 3px; text-align: left; text-overflow: ellipsis; white-space: nowrap; font-size: 11px; }
wroude-welwitschia .ww-tabela:hover { color: #e2e8ec; background: #252a2e; }
wroude-welwitschia .ww-tabela.ww-selecionada { color: #e2e8ec; background: #1e293b; box-shadow: inset 2px 0 #cbd2d6; }
wroude-welwitschia .ww-vazio { padding: 14px; color: #94a3b8; font-size: 11px; line-height: 1.65; }
wroude-welwitschia .ww-conteudo { min-width: 0; min-height: 0; display: flex; flex-direction: column; }
wroude-welwitschia .ww-dados-topo { min-height: 34px; padding: 0 11px; display: flex; align-items: center; justify-content: space-between; gap: 8px; color: #aab4bf; background: #191a1c; border-bottom: 1px solid #2d3330; font-size: 10px; }
wroude-welwitschia .ww-grid-wrap { flex: 1; min-height: 0; overflow: auto; }
wroude-welwitschia .ww-grid { width: 100%; border-collapse: collapse; font-size: 11px; }
wroude-welwitschia .ww-grid th { position: sticky; top: 0; z-index: 1; padding: 8px 10px; color: #d5dde2; background: #1e293b; border-right: 1px solid #334155; border-bottom: 1px solid #334155; text-align: left; white-space: nowrap; }
wroude-welwitschia .ww-grid td { max-width: 360px; padding: 7px 10px; color: #dfe4e0; border-right: 1px solid #292e30; border-bottom: 1px solid #292e30; overflow-wrap: anywhere; white-space: pre-wrap; }
wroude-welwitschia .ww-grid tbody tr:nth-child(even) { background: #1e2224; }
wroude-welwitschia .ww-grid tbody tr:hover { background: #252a2e; }
wroude-welwitschia .ww-navegacao { min-height: 38px; padding: 4px 10px; display: flex; align-items: center; justify-content: flex-end; gap: 8px; border-top: 1px solid #2d3330; color: #94a3b8; font-size: 10px; }
wroude-welwitschia .ww-status { min-height: 28px; padding: 6px 12px; color: #78847b; background: #161818; border-top: 1px solid #2d3330; font-size: 10px; }
wroude-welwitschia .ww-status.ww-erro { color: #f0b5b5; }
wroude-welwitschia .ww-status.ww-ok { color: #d4e4d8; }
wroude-welwitschia .ww-dialogo { width: min(700px, 94vw); max-height: min(700px, 90vh); display: flex; flex-direction: column; overflow: hidden; color: #dfe4e0; background: #1a1c1c; border: 1px solid #3b403e; border-radius: 6px; box-shadow: 0 16px 40px rgba(0,0,0,.5); }
wroude-welwitschia .ww-dialogo-topo { min-height: 44px; padding: 0 13px; display: flex; align-items: center; color: #d5dde2; background: linear-gradient(180deg, #333636, #292c2c); border-bottom: 1px solid #3b403e; font-size: 12px; font-weight: 600; }
wroude-welwitschia .ww-dialogo-corpo { min-height: 0; padding: 13px; overflow: auto; }
wroude-welwitschia .ww-campo { display: grid; gap: 5px; color: #bfc8cd; font-size: 10px; }
wroude-welwitschia .ww-campo input, wroude-welwitschia .ww-campo textarea { width: 100%; padding: 8px 9px; color: #dfe4e0; background: #111416; border: 1px solid #3b403e; border-radius: 3px; font-size: 11px; }
wroude-welwitschia .ww-campo textarea { min-height: 170px; resize: vertical; font: 12px/1.5 monospace; tab-size: 2; }
wroude-welwitschia .ww-dialogo-acoes { min-height: 45px; padding: 7px 12px; display: flex; align-items: center; justify-content: flex-end; gap: 7px; border-top: 1px solid #41494e; }
wroude-welwitschia .ww-browser-lista { max-height: 45vh; overflow: auto; }
wroude-welwitschia .ww-browser-lista button { width: 100%; padding: 8px 9px; display: block; color: #cbd5e1; background: transparent; border: 0; border-radius: 3px; text-align: left; font-size: 11px; }
wroude-welwitschia .ww-browser-lista button:hover { color: #e2e8ec; background: #252a2e; }
wroude-welwitschia .ww-query-result { margin-top: 12px; max-height: 260px; overflow: auto; }
wroude-welwitschia .ww-alerta { padding: 18px; color: #e0e5e8; background: #30373c; border: 1px solid #5d686f; border-radius: 4px; font-size: 11px; line-height: 1.7; }
wroude-welwitschia .ww-alerta strong { display: block; margin-bottom: 5px; color: #fff; font-size: 12px; }
@media (max-width: 680px) {
  wroude-welwitschia { width: min(var(--ww-width, 77vw), 100%); height: var(--ww-height, 86vh); }
  wroude-welwitschia .ww-corpo { grid-template-columns: minmax(110px, 34%) minmax(0, 1fr); }
  wroude-welwitschia .ww-grid { font-size: 10px; }
  wroude-welwitschia .ww-grid th, wroude-welwitschia .ww-grid td { padding: 6px 7px; }
}`;

class WroudeWelwitschia extends HTMLElement {
  static get observedAttributes() { return ['ww', 'hh', 'api', 'token', 'lg']; }

  connectedCallback() {
    if (this._iniciado) return;
    this._iniciado = true;
    this.aplicarTamanho();
    this.injetarEstilos();
    this._idiomaPronto = prepararIdiomaComponente(this).then(() => {
      this.renderizarComIdioma();
      this.configurarEventos();
    });
  }

  renderizarComIdioma() {
    const texto = this.textos;
    if (this.overlay) {
      this.querySelector('.ww-esquema-titulo').textContent = texto['welwitschia.tables'];
      this.querySelector('.ww-fechar').title = texto['ui.closeEsc'];
      this.querySelector('.ww-fechar').setAttribute('aria-label', texto['ui.close']);
      const botoesNavegacao = this.querySelectorAll('.ww-navegacao button');
      if (botoesNavegacao[0]) botoesNavegacao[0].textContent = texto['welwitschia.previous'];
      if (botoesNavegacao[1]) botoesNavegacao[1].textContent = texto['welwitschia.next'];
      if (this.contagemAtual) {
        this.querySelector('.ww-contagem').textContent = texto[this.contagemAtual.chave].replace('{count}', this.contagemAtual.count);
      }
      if (this.tabelaAtual) this.querySelector('.ww-pagina').textContent = texto['welwitschia.from'] + ' ' + (this.offset + 1);
      if (!this.esquema?.length) this.painelTabelas.innerHTML = `<div class="ww-vazio">${texto['welwitschia.openDatabaseFirst']}</div>`;
      if (!this.baseAtual) this.definirStatus('welwitschia.waiting');
      else if (this.statusKey) this.definirStatus(this.statusKey, this.statusErro, this.statusOk);
      return;
    }
    this.innerHTML = `
      <div class="ww-fundo" hidden>
        <section class="ww-modal" role="dialog" aria-modal="true" aria-labelledby="ww-titulo">
          <header class="ww-topo"><h2 class="ww-titulo" id="ww-titulo">SQLite</h2><span class="ww-subtitulo"></span>
            <button class="ww-fechar" type="button" aria-label="${texto['ui.close']}" title="${texto['ui.closeEsc']}">×</button></header>
          <div class="ww-corpo"><aside class="ww-esquema"><div class="ww-esquema-titulo">${texto['welwitschia.tables']}</div><div class="ww-tabelas"><div class="ww-vazio">${texto['welwitschia.openDatabaseFirst']}</div></div></aside>
            <section class="ww-conteudo"><div class="ww-dados-topo"><span class="ww-tabela-atual">${texto['welwitschia.noTableSelected']}</span><span class="ww-contagem"></span></div>
              <div class="ww-grid-wrap"><div class="ww-vazio">${texto['welwitschia.recordsHere']}</div></div>
              <div class="ww-navegacao" hidden><button class="ww-botao" type="button" data-acao="anterior">${texto['welwitschia.previous']}</button><span class="ww-pagina"></span>
                <button class="ww-botao" type="button" data-acao="seguinte">${texto['welwitschia.next']}</button></div></section></div>
          <footer class="ww-status" aria-live="polite">${texto['welwitschia.waiting']}</footer>
        </section>
      </div>
      `;
    this.overlay = this.querySelector('.ww-fundo');
    this.subtitulo = this.querySelector('.ww-subtitulo');
    this.status = this.querySelector('.ww-status');
    this.painelTabelas = this.querySelector('.ww-tabelas');
    this.gridWrap = this.querySelector('.ww-grid-wrap');
  }

  attributeChangedCallback(nome, antigo, novo) {
    if (nome === 'lg') atualizarIdiomaComponente(this, antigo, novo);
    if (nome === 'ww' || nome === 'hh') this.aplicarTamanho();
  }
  aplicarTamanho() {
    const largura = Number(this.getAttribute('ww'));
    const altura = Number(this.getAttribute('hh'));
    this.style.setProperty('--ww-width', `${Number.isFinite(largura) && largura > 0 ? largura : 88}vw`);
    this.style.setProperty('--ww-height', `${Number.isFinite(altura) && altura > 0 ? altura : 84}vh`);
  }
  get apiUrl() { return (this.getAttribute('api') || 'http://127.0.0.1:8283/api').replace(/\/+$/, ''); }
  get token() { return this.getAttribute('token') || ''; }

  injetarEstilos() {
    if (document.getElementById('welwitschia-css')) return;
    const style = document.createElement('style'); style.id = 'welwitschia-css'; style.textContent = CSS_WELWITSCHIA;
    document.head.appendChild(style);
  }

  configurarEventos() {
    this.querySelector('.ww-fechar').addEventListener('click', () => this.fechar());
    this.overlay.addEventListener('click', (event) => { if (event.target === this.overlay) this.fechar(); });
    this.addEventListener('click', (event) => this.tratarClique(event));
    this._abrirBase = (event) => this.abrirBase(event.detail.caminho);
    this._mostrarQuery = (event) => this.mostrarResultadoQuery(event.detail);
    this._atualizarBase = (event) => {
      if (event.detail.caminho === this.baseAtual) this.carregarEsquema();
    };
    document.addEventListener('welwitschia:abrir-base', this._abrirBase);
    document.addEventListener('welwitschia:resultado-query', this._mostrarQuery);
    document.addEventListener('welwitschia:atualizar-base', this._atualizarBase);
    this._tecla = (event) => {
      if (event.key === 'Escape' && !this.overlay.hidden) this.fechar();
    };
    document.addEventListener('keydown', this._tecla);
  }

  disconnectedCallback() {
    if (this._tecla) document.removeEventListener('keydown', this._tecla);
    if (this._abrirBase) document.removeEventListener('welwitschia:abrir-base', this._abrirBase);
    if (this._mostrarQuery) document.removeEventListener('welwitschia:resultado-query', this._mostrarQuery);
    if (this._atualizarBase) document.removeEventListener('welwitschia:atualizar-base', this._atualizarBase);
  }
  fechar() {
    this.hidden = true;
    this.dispatchEvent(new CustomEvent('welwitschia:fechar', { bubbles: true }));
  }

  async api(dados) {
    const resposta = await fetch(this.apiUrl + '/sqlite.php', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Wroude-Token': this.token }, body: JSON.stringify(dados),
    });
    let json; try { json = await resposta.json(); } catch { throw new Error('resposta inválida da API SQLite'); }
    if (!resposta.ok || json.ok !== true) { const erro = new Error(json.erro || 'operação SQLite falhou'); erro.dados = json; throw erro; }
    return json;
  }
  definirStatus(texto, erro = false, ok = false) {
    this.statusKey = Object.hasOwn(this.textos || {}, texto) ? texto : null;
    this.statusErro = erro;
    this.statusOk = ok;
    this.status.textContent = this.statusKey ? this.textos[this.statusKey] : texto;
    this.status.classList.toggle('ww-erro', erro); this.status.classList.toggle('ww-ok', ok);
  }
  async tratarClique(event) {
    const botao = event.target.closest('button');
    if (botao?.dataset.tabela) { await this.carregarLinhas(botao.dataset.tabela, 0); return; }
    if (!botao) return;
    if (botao.dataset.acao === 'anterior') await this.carregarLinhas(this.tabelaAtual, Math.max(0, this.offset - 100));
    else if (botao.dataset.acao === 'seguinte') await this.carregarLinhas(this.tabelaAtual, this.offset + 100);
  }
  async abrirBase(caminho) {
    this.baseAtual = caminho; this.tabelaAtual = ''; this.offset = 0;
    this.hidden = false;
    this.overlay.hidden = false;
    this.subtitulo.textContent = caminho; this.definirStatus('welwitschia.readingSchema');
    try {
      await this.carregarEsquema();
      this.definirStatus('sql.databaseOpened', false, true);
    } catch (erro) { this.definirStatus(erro.message, true); }
  }

  mostrarResultadoQuery(dados) {
    this.baseAtual = dados.caminho || this.baseAtual;
    this.hidden = false;
    this.overlay.hidden = false;
    this.subtitulo.textContent = this.baseAtual || this.textos['welwitschia.queryResult'];
    this.querySelector('.ww-tabela-atual').textContent = this.textos['welwitschia.queryResult'];
    this.contagemAtual = { chave: 'welwitschia.recordCount', count: (dados.linhas || []).length };
    this.querySelector('.ww-contagem').textContent = this.textos[this.contagemAtual.chave].replace('{count}', this.contagemAtual.count);
    this.querySelector('.ww-navegacao').hidden = true;
    this.painelTabelas.innerHTML = `<div class="ww-vazio">${this.textos['welwitschia.queryResultSql']}</div>`;
    this.renderizarGrelha(dados.colunas || [], dados.linhas || []);
    this.definirStatus('welwitschia.queryResultSql', false, true);
  }
  async carregarEsquema() {
    if (!this.baseAtual) return;
    const dados = await this.api({ acao: 'tables', caminho: this.baseAtual });
    this.esquema = dados.tabelas;
    this.painelTabelas.textContent = '';
    if (!dados.tabelas.length) { this.painelTabelas.innerHTML = `<div class="ww-vazio">${this.textos['welwitschia.noTables']}</div>`; this.limparDados(); return; }
    dados.tabelas.forEach((tabela) => {
      const botao = document.createElement('button'); botao.type = 'button'; botao.className = 'ww-tabela';
      botao.dataset.tabela = tabela.nome; botao.title = tabela.colunas.map((coluna) => coluna.nome + (coluna.tipo ? ' · ' + coluna.tipo : '')).join('\n');
      botao.textContent = '▦ ' + tabela.nome; this.painelTabelas.appendChild(botao);
    });
    await this.carregarLinhas(dados.tabelas[0].nome, 0);
  }
  async carregarLinhas(tabela, offset) {
    if (!this.baseAtual) return;
    this.tabelaAtual = tabela; this.offset = offset;
    this.querySelectorAll('.ww-tabela').forEach((botao) => botao.classList.toggle('ww-selecionada', botao.dataset.tabela === tabela));
    this.definirStatus(this.textos['welwitschia.readingTable'] + ' ' + tabela + '...');
    try {
      const dados = await this.api({ acao: 'rows', caminho: this.baseAtual, tabela, limite: 100, offset });
      this.renderizarGrelha(dados.colunas, dados.linhas);
      this.querySelector('.ww-tabela-atual').textContent = tabela;
      this.contagemAtual = { chave: 'welwitschia.recordsThisPage', count: dados.linhas.length };
      this.querySelector('.ww-contagem').textContent = this.contagemAtual.count + ' ' + this.textos[this.contagemAtual.chave];
      this.querySelector('.ww-navegacao').hidden = false;
      this.querySelector('.ww-pagina').textContent = this.textos['welwitschia.from'] + ' ' + (offset + 1);
      this.querySelector('[data-acao="anterior"]').disabled = offset === 0;
      this.querySelector('[data-acao="seguinte"]').disabled = dados.linhas.length < 100;
      this.definirStatus(this.textos['welwitschia.tableLoaded'] + ' ' + tabela, false, true);
    } catch (erro) { this.definirStatus(erro.message, true); }
  }
  renderizarGrelha(colunas, linhas) {
    this.gridWrap.textContent = '';
    if (!colunas.length) { this.gridWrap.innerHTML = `<div class="ww-vazio">${this.textos['welwitschia.noColumns']}</div>`; return; }
    const tabela = document.createElement('table'); tabela.className = 'ww-grid';
    const cabecalho = document.createElement('thead'); const trCabecalho = document.createElement('tr');
    colunas.forEach((coluna) => { const th = document.createElement('th'); th.textContent = coluna; trCabecalho.appendChild(th); });
    cabecalho.appendChild(trCabecalho); tabela.appendChild(cabecalho);
    const corpo = document.createElement('tbody');
    linhas.forEach((linha) => {
      const tr = document.createElement('tr');
      colunas.forEach((coluna) => { const td = document.createElement('td'); td.textContent = linha[coluna] === null ? 'NULL' : String(linha[coluna]); if (linha[coluna] === null) td.style.color = '#98a3aa'; tr.appendChild(td); });
      corpo.appendChild(tr);
    });
    tabela.appendChild(corpo); this.gridWrap.appendChild(tabela);
    if (!linhas.length) { const vazio = document.createElement('div'); vazio.className = 'ww-vazio'; vazio.textContent = this.textos['welwitschia.noRecords']; this.gridWrap.appendChild(vazio); }
  }
  limparDados() {
    this.querySelector('.ww-tabela-atual').textContent = this.textos['welwitschia.noTableSelected'];
    this.querySelector('.ww-contagem').textContent = '';
    this.querySelector('.ww-navegacao').hidden = true;
    this.gridWrap.innerHTML = `<div class="ww-vazio">${this.textos['welwitschia.recordsHere']}</div>`;
  }
}

customElements.define('wroude-welwitschia', WroudeWelwitschia);
