import { atualizarIdiomaComponente, prepararIdiomaComponente, mudarLingua, guardarPreferencias, idiomaAtual, iniciarIdioma, preferenciasAtuais } from '../settings/language.js';

const CSS_HEADER_TOOLS = `
wroude-header-tools { display: contents; font-family: monospace; color: #e2e8f0; }
wroude-header-tools *, wroude-header-tools *::before, wroude-header-tools *::after { box-sizing: border-box; }
wroude-header-tools [hidden] { display: none !important; }
wroude-header-tools .wh-fundo { position: fixed; inset: 0; z-index: 10030; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.78); }
wroude-header-tools .wh-modal { width: min(680px, 94vw); max-height: 88vh; display: flex; flex-direction: column; overflow: hidden; background: #1b1d1f; border: 1px solid #52575b; border-radius: 6px; box-shadow: 0 18px 50px rgba(0,0,0,.6); }
wroude-header-tools .wh-arduino-modal { height: min(640px, 88vh); }
wroude-header-tools .wh-top { min-height: 48px; padding: 0 16px; display: flex; align-items: center; gap: 12px; background: linear-gradient(180deg,#36383a,#2d2e30); border-bottom: 1px solid #47494a; }
wroude-header-tools .wh-top h2 { margin: 0; color: #f8fafc; font-size: 14px; font-weight: 600; }
wroude-header-tools .wh-close { width: 30px; height: 30px; margin-left: auto; color: #fff; background: transparent; border: 1px solid #686d71; cursor: pointer; }
wroude-header-tools .wh-body { min-height: 0; overflow: auto; padding: 16px; display: grid; align-content: start; gap: 12px; font-size: 12px; }
wroude-header-tools .wh-arduino-body { position: relative; flex: 1; display: flex; min-height: 0; overflow: hidden; padding: 0; }
wroude-header-tools .wh-arduino-body [data-arduino-main] { width: 100%; height: 100%; min-height: 0; overflow: auto; padding: 16px; }
wroude-header-tools .wh-body p { margin: 0; color: #aeb7bd; line-height: 1.6; overflow-wrap: anywhere; }
wroude-header-tools .wh-controls { display: flex; flex-wrap: wrap; gap: 8px; }
wroude-header-tools .wh-action { min-height: 32px; padding: 0 10px; color: #f1f5f9; background: #24282b; border: 1px solid #555c61; border-radius: 3px; font: 11px monospace; cursor: pointer; }
wroude-header-tools .wh-action:hover { border-color: #fff; }
wroude-header-tools .wh-field { display: grid; gap: 5px; color: #aeb7bd; font-size: 11px;  }
wroude-header-tools input, wroude-header-tools select { min-width: 0; height: 34px; padding: 0 9px; color: #f8fafc; background: #111416; border: 1px solid #454c50; font: 12px monospace; margin-bottom: 6px; }
wroude-header-tools .wh-results { max-height: 48vh; overflow: auto; border-top: 1px solid #373c40; }
wroude-header-tools .wh-result { width: 100%; padding: 8px 9px; display: grid; grid-template-columns: 58px minmax(0,1fr); gap: 10px; color: #dce2e5; background: transparent; border: 0; border-bottom: 1px solid #303639; text-align: left; font: 11px/1.5 monospace; cursor: pointer; }
wroude-header-tools .wh-result:hover { background: #2b3033; }
wroude-header-tools .wh-result strong { color: #fff; font-weight: 500; }
wroude-header-tools .wh-sketch-field { display: grid; gap: 5px; margin-top: 1.6vh; margin-bottom: 1vh; }
wroude-header-tools .wh-sketch-control { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 8px; }
wroude-header-tools .wh-sketch-control input { width: 100%; margin-bottom: 0; }
wroude-header-tools .wh-sketch-control .wh-action { min-height: 34px; white-space: nowrap; }
wroude-header-tools .wh-tabs { display: flex; gap: 4px; border-bottom: 1px solid #373c40; }
wroude-header-tools .wh-tabs button { min-height: 34px; padding: 0 12px; color: #aeb7bd; background: transparent; border: 0; border-bottom: 2px solid transparent; font: 11px monospace; cursor: pointer; }
wroude-header-tools .wh-tabs button[aria-selected="true"] { color: #fff; border-bottom-color: #f07842; }
wroude-header-tools [data-arduino-view] { min-height: 0; }
wroude-header-tools .wh-table-wrap { max-width: 100%; overflow: auto; border-top: 1px solid #373c40; }
wroude-header-tools .wh-table { width: 100%; border-collapse: collapse; color: #dce2e5; font: 11px/1.5 monospace; text-align: left; }
wroude-header-tools .wh-table th, wroude-header-tools .wh-table td { min-width: 88px; padding: 7px 8px; border-bottom: 1px solid #303639; vertical-align: top; overflow-wrap: anywhere; }
wroude-header-tools .wh-table th { color: #aeb7bd; font-weight: 500; }
wroude-header-tools .wh-table td.wh-log-detail { white-space: pre-wrap; }
wroude-header-tools .wh-finder { position: absolute; inset: 0; z-index: 1; width: auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; color: #dfe4e0; background: #1a1c1c; border: 0; border-radius: 0; }
wroude-header-tools .wh-finder-head { min-height: 54px; padding: 0 16px; display: flex; align-items: center; gap: 12px; background: linear-gradient(180deg,#333636,#292c2c); border-bottom: 1px solid #3b403e; }
wroude-header-tools .wh-finder-head h3 { margin: 0; color: #f07842; font-size: 14px; font-weight: 600; }
wroude-header-tools .wh-finder-close { width: 28px; height: 28px; margin-left: auto; color: #9ca69f; background: #292c2c; border: 1px solid #3b403e; border-radius: 4px; font: 18px monospace; cursor: pointer; }
wroude-header-tools .wh-finder-path { min-height: 38px; padding: 9px 16px; overflow: hidden; color: #9ca69f; background: #161818; border-bottom: 1px solid #2d3330; font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }
wroude-header-tools .wh-finder-list { flex: 1; min-height: 0; overflow: auto; padding: 6px 8px; }
wroude-header-tools .wh-finder-item { min-height: 36px; padding: 7px 10px; display: flex; align-items: center; color: #f0a17b; border-radius: 4px; font-size: 12px; cursor: pointer; }
wroude-header-tools .wh-finder-item:hover { background: #292c2c; }
wroude-header-tools .wh-finder-item.wh-folder { color: inherit; }
wroude-header-tools .wh-finder-empty { padding: 14px 10px; color: #89938d; font-size: 11px; }
wroude-header-tools .wh-finder-foot { min-height: 52px; padding: 8px 12px; display: flex; align-items: center; justify-content: flex-end; gap: 8px; background: #161818; border-top: 1px solid #2d3330; }
wroude-header-tools .wh-finder-foot button { min-height: 30px; padding: 0 10px; color: #9ca69f; background: #161818; border: 1px solid #2d3330; border-radius: 4px; font: 11px monospace; cursor: pointer; }
wroude-header-tools .wh-finder-foot button:hover { color: #dfe4e0; background: #292c2c; border-color: #3b403e; }
wroude-header-tools .wh-log-ok { color: #9ee6bf; }
wroude-header-tools .wh-log-error { color: #ffaaaa; }
wroude-header-tools .wh-link { color: #d9e2e7; }
wroude-header-tools .wh-status { min-height: 18px; color: #b6c0c6; font-size: 11px; }
wroude-header-tools .wh-status.wh-error { color: #ffaaaa; }
wroude-header-tools .wh-check { display: flex; align-items: center; gap: 8px; color: #d7dfe3; }
wroude-header-tools .wh-check input { width: 15px; height: 15px; accent-color: #d7dfe3; }
wroude-header-tools .wh-about { margin-top: 4px; padding-top: 12px; border-top: 1px solid #373c40; }
wroude-header-tools .wh-about h3 { margin: 0 0 8px; color: #f8fafc; font-size: 12px; font-weight: 600; }
wroude-header-tools .wh-about p + p { margin-top: 4px; }
wroude-header-tools .wh-about strong { color: #dce2e5; font-weight: 500; }
wroude-header-tools .wh-license { color: #dce2e5; }
wroude-header-tools .wh-license summary { width: fit-content; color: #d9e2e7; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; }
wroude-header-tools .wh-license-text { max-height: 32vh; overflow: auto; margin: 8px 0 0; padding: 10px; color: #cbd5e1; background: #111416; border: 1px solid #373c40; white-space: pre-wrap; overflow-wrap: anywhere; font: 10px/1.5 monospace; }
@media (max-width: 600px) { wroude-header-tools .wh-fundo { padding: 7px; } wroude-header-tools .wh-modal { width: 100%; max-height: 94vh; } wroude-header-tools .wh-arduino-modal { height: min(640px, 94vh); } }
`;

const LICENSE_TEXT = `MIT License

Copyright (c) 2026 Pedro Henriques Soares da Silva

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

class WroudeHeaderTools extends HTMLElement {
  static get observedAttributes() {
    return ['lg'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name !== 'lg' || oldValue === newValue || !this.isConnected) return;
    atualizarIdiomaComponente(this, oldValue, newValue);
  }

  connectedCallback() {
    if (this._iniciado) return;
    this._iniciado = true;
    this.addEventListener('click', (event) => this.aoClique(event));
    this.addEventListener('change', (event) => this.aoAlteracao(event));
    this.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.fecharPainel();
    });
    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        this.abrir('search');
      }
    });
    this._idiomaPronto = prepararIdiomaComponente(this).then(() => this.renderizarComIdioma());
    this._idiomaPronto.then(() => {
      this._preferenciasProntas = iniciarIdioma(this.getAttribute('api'), this.getAttribute('token')).then((idioma) => {
        this.preferencias = preferenciasAtuais();
        const seletor = this.querySelector('[data-language]');
        if (seletor) seletor.value = idioma;
        const wrap = this.querySelector('[data-wrap]');
        if (wrap) wrap.checked = this.preferencias.wrap;
        this.aplicarWrap(this.preferencias.wrap);
        return this.preferencias;
      }).catch((erro) => {
        const estado = this.querySelector('[data-settings-status]');
        if (estado) estado.textContent = erro.message;
        console.error(erro);
        return null;
      });
    });
  }

  renderizarComIdioma() {
    const texto = this.textos;
    const painelAberto = this.querySelector('.wh-fundo:not([hidden])')?.dataset.panel;
    const wrapAnterior = this.querySelector('[data-wrap]')?.checked;
    this.innerHTML = `
      <button class="wh-btn" type="button" data-open="arduino"><img class="header-icone" src="./WROUDE%20ICON%20BUTTONS/arduino.png" alt="">${texto['header.arduino']}</button>
      <button class="wh-btn" type="button" data-open="debug"><img class="header-icone" src="./WROUDE%20ICON%20BUTTONS/debug.png" alt="">${texto['header.debug']}</button>
      <button class="wh-btn" type="button" data-open="search"><img class="header-icone-svg" src="./WROUDE%20ICON%20BUTTONS/search-magnifying-glass-svgrepo-com.svg" alt="">${texto['header.search']}</button>
      <button class="wh-btn" type="button" data-open="settings"><span class="wh-gear" aria-hidden="true">⚙</span><span>${texto['header.settings']}</span></button>
      <div class="wh-fundo" data-panel="ai-install" hidden><section class="wh-modal" role="dialog" aria-modal="true" aria-labelledby="wh-ai-title">
        <header class="wh-top"><h2 id="wh-ai-title">OpenCode</h2><button class="wh-close" data-close type="button" aria-label="${texto['ui.close']}">×</button></header>
        <div class="wh-body"><p data-ai-status aria-live="polite">${texto['header.openCodeMissing']}</p>
          <div class="wh-controls"><button class="wh-action" data-ai-action="install" type="button">${texto['header.installAutomatically']}</button>
            <button class="wh-action" data-ai-action="manual" type="button">${texto['header.manualInstructions']}</button>
            <button class="wh-action" data-ai-action="cancel" type="button">${texto['ui.cancel']}</button></div></div></section></div>
      <div class="wh-fundo" data-panel="arduino" hidden><section class="wh-modal wh-arduino-modal" role="dialog" aria-modal="true" aria-labelledby="wh-arduino-title">
        <header class="wh-top"><h2 id="wh-arduino-title">Arduino</h2><button class="wh-close" data-close type="button" aria-label="${texto['ui.close']}">×</button></header>
        <div class="wh-body wh-arduino-body">
          <div data-arduino-main>
            <p class="wh-status" data-arduino-status aria-live="polite">${texto['header.arduinoStatus']}</p>
            <nav class="wh-tabs" role="tablist" aria-label="Arduino">
              <button type="button" role="tab" data-arduino-tab="sketch" aria-selected="true">${texto['header.sketch']}</button>
              <button type="button" role="tab" data-arduino-tab="boards" aria-selected="false">${texto['header.listBoards']}</button>
              <button type="button" role="tab" data-arduino-tab="output" aria-selected="false">${texto['header.outputAction']}</button>
            </nav>
            <section data-arduino-view="sketch">
              <label class="wh-field wh-sketch-field">${texto['header.sketch']}<span class="wh-sketch-control"><input data-ino type="text" readonly placeholder="${texto['header.sketchPath']}"><button class="wh-action" data-finder-open type="button">${texto['header.selectSketch']}</button></span></label>
              <label class="wh-field">${texto['header.boardFqbn']}<input data-fqbn type="text" placeholder="ex.: arduino:avr:uno"></label>
              <label class="wh-field">${texto['header.boardPort']}<input data-port type="text" placeholder="ex.: /dev/ttyACM0"></label>
              <label class="wh-field" style="margin-bottom: 1.6vh;">${texto['header.serialSpeed']}<input data-baud type="number" min="300" step="300" value="9600"></label>
              <div class="wh-controls"><button class="wh-action" data-arduino-action="compile" type="button">${texto['header.compile']}</button><button class="wh-action" data-arduino-action="upload" type="button">${texto['header.upload']}</button><button class="wh-action" data-arduino-action="monitor" type="button">${texto['header.serialMonitor']}</button></div>
              <div class="wh-install" data-arduino-install hidden></div>
            </section>
            <section data-arduino-view="boards" hidden>
              <div class="wh-controls"><button class="wh-action" data-arduino-action="boards" style="
              margin-top: 1vh; 
              margin-bottom: 1vh;
              border-radius: 0;" type="button">${texto['header.listBoards']}</button>
              
              <button class="wh-action"
              style="
              margin-top: 1vh; 
              margin-bottom: 1vh;
              border-radius: 0;" data-arduino-use-uno type="button">${texto['header.useUno']}</button></div>
              <div class="wh-table-wrap" data-arduino-boards></div>
            </section>
            <section data-arduino-view="output" hidden>
              <div class="wh-table-wrap"><table class="wh-table"><thead><tr><th>${texto['header.outputAction']}</th><th>${texto['header.outputStatus']}</th><th>${texto['header.outputDetail']}</th></tr></thead><tbody data-arduino-output></tbody></table></div>
            </section>
          </div>
          <section class="wh-finder" data-arduino-finder hidden>
            <div class="wh-finder-path" data-finder-path></div>
            <div class="wh-finder-list" data-finder-list></div>
            <footer class="wh-finder-foot"><button data-finder-up type="button">${texto['ui.back']}</button><button data-finder-cancel type="button">${texto['ui.cancel']}</button></footer>
          </section>
        </div></section></div>
      <div class="wh-fundo" data-panel="debug" hidden><section class="wh-modal" role="dialog" aria-modal="true" aria-labelledby="wh-debug-title">
        <header class="wh-top"><h2 id="wh-debug-title">${texto['header.debug']}</h2><button class="wh-close" data-close type="button" aria-label="${texto['ui.close']}">×</button></header>
        <div class="wh-body"><p data-debug-file>${this.ficheiroAtual || texto['header.noFile']}</p><div class="wh-controls"><button class="wh-action" data-debug="file" type="button">${texto['header.runFile']}</button><button class="wh-action" data-debug="project" type="button">${texto['header.runProject']}</button></div><p class="wh-status" data-debug-status aria-live="polite"></p></div></section></div>
      <div class="wh-fundo" data-panel="search" hidden><section class="wh-modal" role="dialog" aria-modal="true" aria-labelledby="wh-search-title">
        <header class="wh-top"><h2 id="wh-search-title">${texto['header.searchTitle']}</h2><button class="wh-close" data-close type="button" aria-label="${texto['ui.close']}">×</button></header>
        <div class="wh-body"><input data-search type="search" placeholder="${texto['header.searchPlaceholder']}" autocomplete="off"><p class="wh-status" data-search-status>${texto['header.searchHint']}</p><div class="wh-results" data-search-results></div></div></section></div>
      <div class="wh-fundo" data-panel="settings" hidden><section class="wh-modal" role="dialog" aria-modal="true" aria-labelledby="wh-settings-title">
        <header class="wh-top"><h2 id="wh-settings-title">${texto['settings.title']}</h2><button class="wh-close" data-close type="button" aria-label="${texto['ui.close']}">×</button></header>
        <div class="wh-body">
          <label class="wh-field"><span>${texto['settings.language']}</span>
            <select data-language>
              <option value="pt">Português</option><option value="en">English</option><option value="fr">Français</option>
              <option value="es">Español</option><option value="de">Deutsch</option><option value="it">Italiano</option>
            </select>
          </label>
              <label class="wh-check"><input data-wrap type="checkbox"><span>${texto['settings.wrap']}</span></label>
          <div class="wh-about" aria-labelledby="wh-about-title">
            <h3 id="wh-about-title">${texto['settings.aboutTitle']}</h3>
            <p>WROUDE - Write Your Code</p>
            <p><strong>${texto['settings.aboutVersion']}</strong> 1.0.0A</p>
            <p><strong>${texto['settings.aboutDeveloper']}</strong></p>
            <details class="wh-license">
              <summary data-license-toggle>ERMENENTUM (Peedr0u)</summary>
              <div class="wh-license-text">${LICENSE_TEXT}</div>
            </details>
            <p>${texto['settings.aboutLicense']}</p>
          </div>
          <p class="wh-status" data-settings-status aria-live="polite"></p>
        </div></section></div>`;
            if (painelAberto) this.querySelectorAll('.wh-fundo').forEach((painel) => { painel.hidden = painel.dataset.panel !== painelAberto; });
            const seletorIdioma = this.querySelector('[data-language]');
            if (seletorIdioma) seletorIdioma.value = this.lang;
            const wrap = this.querySelector('[data-wrap]');
            if (wrap) wrap.checked = wrapAnterior ?? this.preferencias?.wrap ?? false;
            this.searchInput = this.querySelector('[data-search]');
            this.searchInput.addEventListener('input', () => this.pesquisar());
    if (!document.getElementById('wroude-header-tools-css')) {
      const style = document.createElement('style');
      style.id = 'wroude-header-tools-css';
      style.textContent = CSS_HEADER_TOOLS;
      document.head.appendChild(style);
    }
  }

  configurar(contexto) {
    this.contexto = contexto;
    this.openCodeAtivo = false;
    this.openCodeEmExecucao = false;
    this._preferenciasProntas?.then((preferencias) => {
      if (preferencias) this.aplicarWrap(preferencias.wrap);
    });
    contexto.mqAI.addEventListener('maquinaria:comando-terminou', () => {
      this.openCodeAtivo = false;
      this.openCodeEmExecucao = false;
    });
    contexto.mqAI.addEventListener('maquinaria:desligado', () => {
      this.openCodeEmExecucao = false;
    });
    contexto.mqAI.addEventListener('maquinaria:ligado', () => {
      if (!this.openCodeAtivo || this.openCodeEmExecucao) return;
      try { this.iniciarOpenCode(this.comandoOpenCode(), true); }
      catch (erro) {
        const estado = this.querySelector('[data-ai-status]');
        estado.textContent = erro.message;
        estado.classList.add('wh-error');
      }
    });
  }

  definirFicheiro(caminho) {
    this.ficheiroAtual = caminho;
    const label = this.querySelector('[data-debug-file]');
    if (label) label.textContent = caminho || this.textos['header.noFile'];
    const input = this.querySelector('[data-ino]');
    if (input && caminho?.toLowerCase().endsWith('.ino')) input.value = caminho;
  }

  abrir(nome) {
    this.querySelectorAll('.wh-fundo').forEach((painel) => { painel.hidden = painel.dataset.panel !== nome; });
    if (nome === 'search') {
      this.searchInput.value = '';
      this.querySelector('[data-search-results]').textContent = '';
      this.querySelector('[data-search-status]').textContent = this.textos['header.searchHint'];
      requestAnimationFrame(() => this.searchInput.focus());
    } else if (nome === 'arduino') this.verificarArduino();
    else if (nome === 'settings') {
      const wrap = this.querySelector('[data-wrap]');
      wrap.checked = this.preferencias?.wrap ?? this.contexto.editor.getAttribute('wt') === '1';
      this.querySelector('[data-language]').value = idiomaAtual();
    }
  }

  async aoAlteracao(event) {
    const estado = this.querySelector('[data-settings-status]');
    if (!event.target.matches('[data-language], [data-wrap]')) return;
    const anteriores = this.preferencias || preferenciasAtuais();
    const alteracoes = event.target.matches('[data-language]')
      ? { idioma: event.target.value }
      : { wrap: event.target.checked };
    try {
      await this._preferenciasProntas;
      this.preferencias = await guardarPreferencias(this.getAttribute('api'), this.getAttribute('token'), alteracoes);
      if (alteracoes.idioma) await mudarLingua(alteracoes.idioma);
      if (Object.hasOwn(alteracoes, 'wrap')) this.aplicarWrap(alteracoes.wrap);
      estado.textContent = '';
      estado.classList.remove('wh-error');
    } catch (erro) {
      if (alteracoes.idioma) event.target.value = anteriores.idioma;
      if (Object.hasOwn(alteracoes, 'wrap')) event.target.checked = anteriores.wrap;
      this.preferencias = anteriores;
      estado.textContent = erro.message;
      estado.classList.add('wh-error');
    }
  }

  aplicarWrap(ativo) {
    if (this.contexto?.editor?.aplicarWrap) this.contexto.editor.aplicarWrap(ativo ? 1 : 0);
  }

  fecharPainel() {
    if (this.serialReader) this.pararMonitorSerial();
    this.querySelectorAll('.wh-fundo').forEach((painel) => { painel.hidden = true; });
  }

  async aoClique(event) {
    const abrir = event.target.closest('[data-open]');
    if (abrir) { this.abrir(abrir.dataset.open); return; }
    if (event.target.closest('[data-close]')) { this.fecharPainel(); return; }
    const acaoAI = event.target.closest('[data-ai-action]');
    if (acaoAI) { await this.acaoAI(acaoAI.dataset.aiAction); return; }
    if (event.target.closest('[data-arduino-install-auto]')) { this.instalarArduinoAutomaticamente(); return; }
    const fundo = event.target.closest('.wh-fundo');
    if (fundo && event.target === fundo) { this.fecharPainel(); return; }
    const acaoArduino = event.target.closest('[data-arduino-action]');
    if (acaoArduino) { this.executarArduino(acaoArduino.dataset.arduinoAction); return; }
    const abaArduino = event.target.closest('[data-arduino-tab]');
    if (abaArduino) { this.abrirAbaArduino(abaArduino.dataset.arduinoTab); return; }
    if (event.target.closest('[data-arduino-use-uno]')) {
      this.querySelector('[data-fqbn]').value = 'arduino:avr:uno';
      this.abrirAbaArduino('sketch');
      return;
    }
    if (event.target.closest('[data-finder-open]')) { this.abrirFinderArduino(); return; }
    if (event.target.closest('[data-finder-cancel]')) { this.fecharFinderArduino(); return; }
    if (event.target.closest('[data-finder-up]')) { this.subirFinderArduino(); return; }
    const itemFinder = event.target.closest('[data-finder-item]');
    if (itemFinder) { this.selecionarFinderArduino(itemFinder.dataset.finderPath, itemFinder.dataset.finderType); return; }
    const board = event.target.closest('[data-board-select]');
    if (board) {
      if (board.dataset.fqbn) this.querySelector('[data-fqbn]').value = board.dataset.fqbn;
      if (board.dataset.port) this.querySelector('[data-port]').value = board.dataset.port;
      this.abrirAbaArduino('sketch');
      return;
    }
    const acaoDebug = event.target.closest('[data-debug]');
    if (acaoDebug) { await this.debug(acaoDebug.dataset.debug); return; }
    const resultado = event.target.closest('[data-linha]');
    if (resultado) {
      this.contexto.editor.localizarLinha(Number(resultado.dataset.linha));
      this.fecharPainel();
      return;
    }
  }

  pesquisar() {
    const termo = this.searchInput.value.trim();
    const resultados = this.querySelector('[data-search-results]');
    const estado = this.querySelector('[data-search-status]');
    resultados.textContent = '';
    if (!termo) { estado.textContent = this.textos['header.searchHint']; return; }
    const linhas = this.contexto.editor.obterTexto().split('\n');
    const termoMinusculo = termo.toLocaleLowerCase();
    let total = 0;
    linhas.forEach((texto, indice) => {
      if (!texto.toLocaleLowerCase().includes(termoMinusculo)) return;
      total++;
      if (total > 200) return;
      const botao = document.createElement('button');
      botao.className = 'wh-result';
      botao.type = 'button';
      botao.dataset.linha = String(indice + 1);
      const numero = document.createElement('strong');
      numero.textContent = this.textos['header.line'] + ' ' + (indice + 1);
      const trecho = document.createElement('span');
      trecho.textContent = texto.trim() || this.textos['header.emptyLine'];
      botao.append(numero, trecho);
      resultados.appendChild(botao);
    });
    estado.textContent = total
      ? this.textos[total > 200 ? 'header.searchMatchesLimited' : 'header.searchMatches'].replace('{count}', total > 200 ? total : Math.min(total, 200))
      : this.textos['header.noResults'];
  }

  apiUrl(arquivo) {
    return (this.getAttribute('api') || './api').replace(/\/$/, '') + '/' + arquivo;
  }

  async apiGet(arquivo, parametros = {}) {
    const url = new URL(this.apiUrl(arquivo), window.location.href);
    Object.entries(parametros).forEach(([chave, valor]) => url.searchParams.set(chave, valor));
    const resposta = await fetch(url, { headers: { 'X-Wroude-Token': this.getAttribute('token') || '' } });
    const dados = await resposta.json();
    if (!resposta.ok || dados.ok !== true) throw new Error(dados.erro || 'Não foi possível consultar a API.');
    return dados;
  }

  async apiPost(arquivo, dados) {
    const resposta = await fetch(this.apiUrl(arquivo), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Wroude-Token': this.getAttribute('token') || '' },
      body: JSON.stringify(dados),
    });
    const resultado = await resposta.json();
    if (!resposta.ok || resultado.ok !== true) throw new Error(resultado.erro || 'Não foi possível executar a operação Arduino.');
    return resultado;
  }

  async ferramentas() {
    const dados = await this.apiGet('arduino.php');
    return dados.ferramentas;
  }

  async executarNoMaquinaria(comando) {
    const { mq } = this.contexto;
    this.contexto.mostrarMaquinaria();
    if (!mq.executar(comando)) throw new Error('O terminal não está ligado. Verifique a ligação do Maquinaria.');
  }

  async abrirAI() {
    if (this.openCodeAtivo) {
      this.contexto.mostrarAI();
      return;
    }

    const estado = this.querySelector('[data-ai-status]');
    const instalar = this.querySelector('[data-ai-action="install"]');
    estado.classList.remove('wh-error');
    try {
      const ferramentas = await this.ferramentas();
      if (ferramentas.opencode) {
        this.iniciarOpenCode(this.comandoOpenCode());
        return;
      }
      estado.textContent = this.textos['header.openCodeMissing'];
      instalar.hidden = !ferramentas.curl || !ferramentas.bash;
    } catch (erro) {
      estado.textContent = erro.message;
      estado.classList.add('wh-error');
      instalar.hidden = true;
    }
    this.abrir('ai-install');
  }

  async acaoAI(acao) {
    if (acao === 'cancel') { this.fecharPainel(); return; }
    if (acao === 'manual') {
      window.open('https://opencode.ai/docs/', '_blank', 'noopener,noreferrer');
      this.fecharPainel();
      return;
    }
    if (acao !== 'install') return;
    let comando;
    try {
      comando = 'curl -fsSL https://opencode.ai/v2/install | bash && ' + this.comandoOpenCode();
    } catch (erro) {
      const estado = this.querySelector('[data-ai-status]');
      estado.textContent = erro.message;
      estado.classList.add('wh-error');
      return;
    }
    try {
      await this.reiniciarWorkermanAntesOpenCode();
    } catch (erro) {
      const estado = this.querySelector('[data-ai-status]');
      estado.textContent = erro.message;
      estado.classList.add('wh-error');
      return;
    }
    this.fecharPainel();
    this.iniciarOpenCode(comando);
  }

  async reiniciarWorkermanAntesOpenCode() {
    const resposta = await fetch(this.apiUrl('restart-server.php'), {
      method: 'POST',
      headers: { 'X-Wroude-Token': this.getAttribute('token') || '' },
    });
    let resultado;
    try { resultado = await resposta.json(); }
    catch { throw new Error('Resposta inválida ao reiniciar o Workerman.'); }
    if (!resposta.ok || resultado.ok !== true) {
      throw new Error(resultado.erro || 'Não foi possível reiniciar o Workerman.');
    }

    const terminal = this.contexto.mqAI;
    if (!terminal?._desligar || !terminal?._ligar) throw new Error(this.textos['header.aiDisconnected']);
    document.dispatchEvent(new CustomEvent('maquinaria:servidor-reiniciado', { detail: { origem: terminal.id } }));
    await new Promise((resolve, reject) => {
      let temporizador;
      const terminar = (erro) => {
        clearTimeout(temporizador);
        terminal.removeEventListener('maquinaria:ligado', aoLigar);
        if (erro) reject(erro);
        else resolve();
      };
      const aoLigar = () => terminar();
      temporizador = setTimeout(() => terminar(new Error(this.textos['header.aiDisconnected'])), 20000);
      terminal.addEventListener('maquinaria:ligado', aoLigar, { once: true });
      terminal._desligar();
      terminal._ligar();
    });
  }

  comandoOpenCode() {
    const pasta = this.contexto.explorer?.raiz;
    if (!pasta) throw new Error(this.textos['header.openProjectFolder']);
    return `export PATH="$HOME/.opencode/bin:$PATH" && cd ${this.shellQuote(pasta)} && opencode`;
  }

  iniciarOpenCode(comando, restaurar = false) {
    if (!restaurar) this.contexto.mostrarAI();
    if (this.openCodeEmExecucao || this.openCodeAtivo && !restaurar) return;
    if (this.contexto.mqAI.executar(comando)) {
      this.openCodeAtivo = true;
      this.openCodeEmExecucao = true;
    } else {
      this.openCodeAtivo = false;
      this.openCodeEmExecucao = false;
      const estado = this.querySelector('[data-ai-status]');
      estado.textContent = this.textos['header.aiDisconnected'];
      estado.classList.add('wh-error');
      this.abrir('ai-install');
    }
  }

  shellQuote(valor) {
    return "'" + String(valor).replace(/'/g, "'\\''") + "'";
  }

  async runtimeExiste(runtime) {
    const ferramentas = await this.ferramentas();
    return Boolean(ferramentas[runtime]);
  }

  abrirFrameworks(guia) {
    const painel = this.contexto.frameworks;
    painel.querySelector('.wf-abrir')?.click();
    if (guia && typeof painel.abrirGuia === 'function') painel.abrirGuia(guia);
  }

  async runtimeEmFalta(runtime, guia) {
    this.fecharPainel();
    this.abrirFrameworks(guia);
    throw new Error(`${runtime} não está instalado. Consulte as ferramentas no painel Framework.`);
  }

  async debug(tipo) {
    const estado = this.querySelector('[data-debug-status]');
    estado.classList.remove('wh-error');
    try {
      if (tipo === 'file') await this.executarFicheiro();
      else await this.executarProjeto();
      this.fecharPainel();
    } catch (erro) {
      estado.textContent = erro.message;
      estado.classList.add('wh-error');
    }
  }

  async executarFicheiro() {
    const caminho = this.ficheiroAtual;
    if (!caminho) throw new Error(this.textos['header.openInExplorer']);
    const extensao = caminho.split('.').pop().toLowerCase();
    if (extensao === 'html' || extensao === 'htm') {
      await this.abrirJanelaHtmlTeste(caminho);
      return;
    }
    const comandos = {
      js: ['node', 'node ' + this.shellQuote(caminho), 'node'],
      mjs: ['node', 'node ' + this.shellQuote(caminho), 'node'],
      cjs: ['node', 'node ' + this.shellQuote(caminho), 'node'],
      php: ['php', 'php ' + this.shellQuote(caminho), 'composer'],
      py: ['python3', 'python3 ' + this.shellQuote(caminho), 'pip'],
      sh: ['bash', 'bash ' + this.shellQuote(caminho), ''],
      java: ['javac', 'cd ' + this.shellQuote(caminho.replace(/\/[^/]*$/, '')) + ' && javac ' + this.shellQuote(caminho) + ' && java ' + this.shellQuote(caminho.split('/').pop().replace(/\.java$/i, '')), ''],
      ino: ['arduino-cli', '', ''],
    };
    const plano = comandos[extensao];
    if (!plano) throw new Error('Ainda não há executor configurado para .' + extensao + '.');
    if (extensao === 'ino') { this.abrir('arduino'); return; }
    let runtime = plano[0];
    let comando = plano[1];
    if (extensao === 'py' && !await this.runtimeExiste(runtime) && await this.runtimeExiste('python')) {
      runtime = 'python';
      comando = 'python ' + this.shellQuote(caminho);
    }
    if (!await this.runtimeExiste(runtime)) await this.runtimeEmFalta(runtime, plano[2]);
    if (extensao === 'java' && !await this.runtimeExiste('java')) await this.runtimeEmFalta('java', '');
    await this.executarNoMaquinaria('cd ' + this.shellQuote(caminho.replace(/\/[^/]*$/, '')) + ' && ' + comando);
  }

  async abrirJanelaHtmlTeste(caminhoDoFicheiro) {
    const janela = window.open('about:blank', '_blank', 'width=900,height=700');
    if (!janela) throw new Error('O navegador bloqueou a janela de preview.');
    janela.opener = null;
    try {
      const resposta = await fetch(this.apiUrl('preview.php'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Wroude-Token': this.getAttribute('token') || '',
        },
        body: JSON.stringify({ file_path: caminhoDoFicheiro }),
      });
      const dados = await resposta.json();
      if (!resposta.ok || dados.ok !== true) throw new Error(dados.erro || 'Não foi possível abrir o preview.');
      janela.location.replace(new URL(dados.url, this.apiUrl('')).href);
    } catch (erro) {
      janela.close();
      throw erro;
    }
  }

  async lerFicheiro(caminho) {
    return (await this.apiGet('read.php', { caminho })).texto;
  }

  async listarPasta(caminho) {
    return (await this.apiGet('ls.php', { caminho })).itens;
  }

  async analisarProjeto(raiz) {
    const ignorar = new Set(['.git', 'node_modules', '.dart_tool', 'build', 'vendor', '.venv']);
    const fila = [raiz];
    const ficheiros = new Set();
    let visitadas = 0;
    while (fila.length && visitadas < 300) {
      const pasta = fila.shift();
      visitadas++;
      const itens = await this.listarPasta(pasta);
      for (const item of itens) {
        const caminho = pasta.replace(/\/$/, '') + '/' + item.nome;
        if (item.tipo === 'pasta') {
          if (!ignorar.has(item.nome)) fila.push(caminho);
        } else ficheiros.add(caminho);
      }
    }
    return ficheiros;
  }

  async executarProjeto() {
    const raiz = this.contexto.explorer.raiz;
    if (!raiz) throw new Error(this.textos['header.openProjectFolder']);
    const estado = this.querySelector('[data-debug-status]');
    estado.textContent = this.textos['header.analyzingProject'];
    const ficheiros = await this.analisarProjeto(raiz);
    const relativo = (diretorio, nome) => [...ficheiros].find((caminho) => caminho === diretorio.replace(/\/$/, '') + '/' + nome);
    const localizar = (nome) => relativo(raiz, nome) || [...ficheiros].find((caminho) => caminho.split('/').pop() === nome);
    const pastaDe = (caminho) => caminho.slice(0, caminho.lastIndexOf('/')) || '/';
    let comando = '';
    let runtime = '';
    let guia = '';
    let pastaProjeto = raiz;
    const pubspec = localizar('pubspec.yaml');
    const packageFile = localizar('package.json');
    if (pubspec) {
      pastaProjeto = pastaDe(pubspec);
      runtime = 'flutter'; guia = 'flutter'; comando = 'flutter run';
    } else if (packageFile) {
      pastaProjeto = pastaDe(packageFile);
      const manifesto = JSON.parse(await this.lerFicheiro(packageFile));
      const scripts = manifesto.scripts || {};
      const lock = relativo(pastaProjeto, 'pnpm-lock.yaml') ? 'pnpm' : relativo(pastaProjeto, 'yarn.lock') ? 'yarn' : relativo(pastaProjeto, 'bun.lockb') || relativo(pastaProjeto, 'bun.lock') ? 'bun' : 'npm';
      runtime = lock;
      const script = ['dev', 'start', 'serve'].find((nome) => typeof scripts[nome] === 'string');
      if (script) comando = lock === 'npm' ? 'npm run ' + script : lock === 'pnpm' ? 'pnpm run ' + script : lock === 'yarn' ? 'yarn ' + script : 'bun run ' + script;
      else if (relativo(pastaProjeto, 'metro.config.js') || relativo(pastaProjeto, 'metro.config.ts')) comando = lock === 'npm' ? 'npx expo start' : lock === 'pnpm' ? 'pnpm exec expo start' : lock === 'yarn' ? 'yarn expo start' : 'bunx expo start';
      else if ([...ficheiros].some((caminho) => caminho.startsWith(pastaProjeto.replace(/\/$/, '') + '/') && /\/vite\.config\.[^/]+$/.test(caminho))) comando = lock === 'npm' ? 'npx vite' : lock === 'pnpm' ? 'pnpm exec vite' : lock === 'yarn' ? 'yarn vite' : 'bun vite';
      else if ([...ficheiros].some((caminho) => caminho.startsWith(pastaProjeto.replace(/\/$/, '') + '/') && /^next\.config\./.test(caminho.split('/').pop()))) comando = lock === 'npm' ? 'npx next dev' : lock === 'pnpm' ? 'pnpm exec next dev' : lock === 'yarn' ? 'yarn next dev' : 'bunx next dev';
      else if (relativo(pastaProjeto, 'angular.json')) comando = lock === 'npm' ? 'npm start' : lock + ' start';
      if (!comando) throw new Error('O package.json não define um script dev/start/serve nem uma configuração reconhecida.');
      guia = lock === 'npm' ? '' : lock;
    } else if (localizar('vite.config.js') || localizar('vite.config.ts') || localizar('vite.config.mjs')) {
      pastaProjeto = pastaDe(localizar('vite.config.js') || localizar('vite.config.ts') || localizar('vite.config.mjs'));
      runtime = 'npm'; comando = 'npx vite';
    } else throw new Error('Não encontrei package.json, pubspec.yaml ou uma configuração de projeto reconhecida.');
    if (!await this.runtimeExiste(runtime)) await this.runtimeEmFalta(runtime, guia);
    if (['npm', 'pnpm', 'yarn', 'bun'].includes(runtime) && !await this.runtimeExiste('node')) {
      await this.runtimeEmFalta('Node.js', '');
    }
    estado.textContent = this.textos['header.startingProject'] + ' ' + pastaProjeto;
    await this.executarNoMaquinaria('cd ' + this.shellQuote(pastaProjeto) + ' && ' + comando);
  }

  async verificarArduino() {
    const estado = this.querySelector('[data-arduino-status]');
    const instalacao = this.querySelector('[data-arduino-install]');
    estado.classList.remove('wh-error');
    instalacao.hidden = true;
    try {
      const ferramentas = await this.ferramentas();
      if (ferramentas['arduino-cli']) {
        estado.textContent = this.textos['header.arduinoInstalled'];
        instalacao.hidden = true;
      } else {
        estado.textContent = this.textos['header.arduinoMissing'];
        instalacao.hidden = false;
        instalacao.innerHTML = `<p>${this.textos['header.arduinoInstallHelp']}</p><div class="wh-controls"><button class="wh-action" data-arduino-install-auto type="button">${this.textos['header.installAutomatically']}</button><a class="wh-link" href="https://docs.arduino.cc/arduino-cli/installation/" target="_blank" rel="noopener noreferrer">${this.textos['header.officialInstallGuide']}</a></div>`;
      }
    } catch (erro) {
      estado.textContent = erro.message;
      estado.classList.add('wh-error');
    }
  }

  async instalarArduinoAutomaticamente() {
    const frameworks = this.contexto.frameworks;
    if (!frameworks?.selecionarFerramentas || !frameworks?.perguntarInstalacao) return;
    this.fecharPainel();
    frameworks.querySelector('.wf-abrir')?.click();
    frameworks.selecionarFerramentas();
    try {
      const instalado = await frameworks.perguntarInstalacao('arduino-cli');
      if (!instalado) return;
      frameworks.querySelector('.wf-fechar')?.click();
      this.abrir('arduino');
    } catch (erro) {
      this.abrir('arduino');
      const estado = this.querySelector('[data-arduino-status]');
      estado.textContent = erro.message;
      estado.classList.add('wh-error');
    }
  }

  async executarArduino(acao) {
    try {
      const ferramentas = await this.ferramentas();
      if (!ferramentas['arduino-cli']) throw new Error(this.textos['header.arduinoMissing'] + ' ' + this.textos['header.officialInstallGuide']);
      if (acao === 'monitor') { await this.alternarMonitorSerial(); return; }
      const entrada = { acao };
      if (acao !== 'boards') {
        entrada.arquivo = this.querySelector('[data-ino]').value.trim();
        if (!entrada.arquivo) throw new Error(this.textos['header.sketch']);
        entrada.fqbn = this.querySelector('[data-fqbn]').value.trim();
        entrada.porta = this.querySelector('[data-port]').value.trim();
      }
      const resultado = await this.apiPost('arduino.php', entrada);
      const estado = this.querySelector('[data-arduino-status]');
      estado.textContent = resultado.sucesso ? this.textos['header.arduinoSucceeded'] : resultado.saida || this.textos['header.arduinoFailed'];
      estado.classList.toggle('wh-error', !resultado.sucesso);
      if (acao === 'boards') {
        this.renderizarBoardsArduino(resultado.placas || []);
        this.abrirAbaArduino('boards');
        return;
      }
      const rotuloAcao = acao === 'boards' ? this.textos['header.listBoards'] : this.textos[`header.${acao}`] || acao;
      this.adicionarSaidaArduino(rotuloAcao, resultado.sucesso, resultado.saida || '');
      this.abrirAbaArduino('output');
    } catch (erro) {
      const estado = this.querySelector('[data-arduino-status]');
      estado.textContent = erro.message;
      estado.classList.add('wh-error');
      const rotuloAcao = acao === 'boards' ? this.textos['header.listBoards'] : this.textos[`header.${acao}`] || acao;
      this.adicionarSaidaArduino(rotuloAcao, false, erro.message);
    }
  }

  async abrirFinderArduino() {
    this.querySelector('[data-arduino-main]').hidden = true;
    this.querySelector('[data-arduino-finder]').hidden = false;
    const atual = this.querySelector('[data-ino]').value.trim();
    const raiz = this.contexto?.explorer?.raiz || (await this.apiGet('home.php')).caminho;
    this.raizFinderArduino = raiz;
    this.pastaFinderArduino = atual ? atual.replace(/\/[^/]*$/, '') : raiz;
    await this.carregarFinderArduino();
  }

  async carregarFinderArduino() {
    const lista = this.querySelector('[data-finder-list]');
    const local = this.querySelector('[data-finder-path]');
    const cima = this.querySelector('[data-finder-up]');
    local.textContent = this.pastaFinderArduino;
    cima.disabled = this.pastaFinderArduino === this.raizFinderArduino;
    lista.textContent = this.textos['ui.loading'];
    try {
      const itens = await this.listarPasta(this.pastaFinderArduino);
      lista.replaceChildren();
      if (this.pastaFinderArduino !== this.raizFinderArduino) {
        const linhaPai = document.createElement('div');
        linhaPai.className = 'wh-finder-item wh-folder';
        linhaPai.textContent = '..';
        linhaPai.dataset.finderUp = '';
        lista.appendChild(linhaPai);
      }
      const filtrados = itens.filter((item) => item.tipo === 'pasta' || (!item.oculto && item.nome.toLowerCase().endsWith('.ino')));
      filtrados.forEach((item) => {
        const linha = document.createElement('div');
        linha.className = 'wh-finder-item' + (item.tipo === 'pasta' ? ' wh-folder' : '');
        linha.textContent = item.nome + (item.tipo === 'pasta' ? '/' : '');
        linha.dataset.finderPath = this.pastaFinderArduino.replace(/\/$/, '') + '/' + item.nome;
        linha.dataset.finderItem = '';
        linha.dataset.finderType = item.tipo;
        lista.appendChild(linha);
      });
      if (!filtrados.length) {
        const vazio = document.createElement('div');
        vazio.className = 'wh-finder-empty';
        vazio.textContent = this.textos['header.finderEmpty'];
        lista.appendChild(vazio);
      }
    } catch (erro) {
      lista.textContent = erro.message;
    }
  }

  async selecionarFinderArduino(caminho, tipo) {
    if (tipo === 'pasta') {
      this.pastaFinderArduino = caminho;
      await this.carregarFinderArduino();
      return;
    }
    this.definirFicheiro(caminho);
    this.fecharFinderArduino();
  }

  async subirFinderArduino() {
    if (this.pastaFinderArduino === this.raizFinderArduino) return;
    const pai = this.pastaFinderArduino.replace(/\/[^/]*$/, '') || '/';
    this.pastaFinderArduino = pai.startsWith(this.raizFinderArduino) ? pai : this.raizFinderArduino;
    await this.carregarFinderArduino();
  }

  fecharFinderArduino() {
    this.querySelector('[data-arduino-finder]').hidden = true;
    this.querySelector('[data-arduino-main]').hidden = false;
  }

  renderizarBoardsArduino(placas) {
    const area = this.querySelector('[data-arduino-boards]');
    area.hidden = false;
    const tabela = document.createElement('table');
    tabela.className = 'wh-table';
    const cabecalho = document.createElement('thead');
    cabecalho.innerHTML = `<tr><th>${this.textos['header.boardPort']}</th><th>${this.textos['header.boardName']}</th><th>${this.textos['header.boardFqbn']}</th><th></th></tr>`;
    const corpo = document.createElement('tbody');
    placas.forEach((placa) => {
      const linha = document.createElement('tr');
      [placa.porta || '-', placa.nome || this.textos['header.unknownBoard'], placa.fqbn || '-'].forEach((valor) => {
        const celula = document.createElement('td');
        celula.textContent = valor;
        linha.appendChild(celula);
      });
      const acoes = document.createElement('td');
      if (placa.fqbn || placa.porta) {
        const selecionar = document.createElement('button');
        selecionar.type = 'button';
        selecionar.className = 'wh-action';
        selecionar.dataset.boardSelect = '';
        selecionar.dataset.fqbn = placa.fqbn || '';
        selecionar.dataset.port = placa.porta || '';
        selecionar.textContent = placa.fqbn ? this.textos['header.selectBoard'] : this.textos['header.usePort'];
        acoes.appendChild(selecionar);
      }
      linha.appendChild(acoes);
      corpo.appendChild(linha);
    });
    if (!placas.length) {
      const linha = document.createElement('tr');
      const vazio = document.createElement('td');
      vazio.colSpan = 4;
      vazio.textContent = this.textos['header.finderEmpty'];
      linha.appendChild(vazio);
      corpo.appendChild(linha);
    }
    tabela.append(cabecalho, corpo);
    area.replaceChildren(tabela);
  }

  abrirAbaArduino(nome) {
    this.querySelectorAll('[data-arduino-tab]').forEach((aba) => {
      aba.setAttribute('aria-selected', String(aba.dataset.arduinoTab === nome));
    });
    this.querySelectorAll('[data-arduino-view]').forEach((vista) => {
      vista.hidden = vista.dataset.arduinoView !== nome;
    });
  }

  adicionarSaidaArduino(acao, sucesso, saida) {
    const corpo = this.querySelector('[data-arduino-output]');
    if (!corpo) return;
    const linhas = String(saida).trim().split(/\r?\n/).filter(Boolean);
    (linhas.length ? linhas : ['-']).slice(0, 100).forEach((detalhe) => {
      const linha = document.createElement('tr');
      const nome = document.createElement('td');
      nome.textContent = acao;
      const estado = document.createElement('td');
      estado.className = sucesso ? 'wh-log-ok' : 'wh-log-error';
      estado.textContent = sucesso ? this.textos['header.arduinoSucceeded'] : this.textos['header.arduinoFailed'];
      const mensagem = document.createElement('td');
      mensagem.className = 'wh-log-detail';
      mensagem.textContent = detalhe;
      linha.append(nome, estado, mensagem);
      corpo.prepend(linha);
    });
    while (corpo.rows.length > 200) corpo.deleteRow(corpo.rows.length - 1);
  }

  async alternarMonitorSerial() {
    if (this.serialReader) {
      await this.pararMonitorSerial();
      return;
    }
    if (!navigator.serial) throw new Error(this.textos['header.serialUnsupported']);
    const porta = await navigator.serial.requestPort();
    const baudRate = Number(this.querySelector('[data-baud]').value) || 9600;
    await porta.open({ baudRate });
    const leitor = porta.readable.getReader();
    this.serialPort = porta;
    this.serialReader = leitor;
    this.querySelector('[data-arduino-action="monitor"]').textContent = this.textos['header.stopSerialMonitor'];
    this.querySelector('[data-arduino-status]').textContent = this.textos['header.serialConnected'];
    this.serialMonitorPromise = this.receberMonitorSerial(porta, leitor);
  }

  async receberMonitorSerial(porta, leitor) {
    const descodificador = new TextDecoder();
    let buffer = '';
    try {
      while (true) {
        const { value, done } = await leitor.read();
        if (done) break;
        buffer += descodificador.decode(value, { stream: true });
        const linhas = buffer.split(/\r?\n/);
        buffer = linhas.pop() || '';
        linhas.forEach((linha) => { if (linha) this.adicionarSaidaArduino(this.textos['header.serialMonitor'], true, linha); });
      }
    } catch (erro) {
      this.adicionarSaidaArduino(this.textos['header.serialMonitor'], false, erro.message);
    } finally {
      leitor.releaseLock();
      if (this.serialReader === leitor) {
        this.serialReader = null;
        this.serialPort = null;
        await porta.close().catch(() => {});
        const botao = this.querySelector('[data-arduino-action="monitor"]');
        if (botao) botao.textContent = this.textos['header.serialMonitor'];
      }
    }
  }

  async pararMonitorSerial() {
    const leitor = this.serialReader;
    if (!leitor) return;
    try { await leitor.cancel(); } catch (erro) {}
    await this.serialMonitorPromise;
    const estado = this.querySelector('[data-arduino-status]');
    if (estado) estado.textContent = this.textos['header.arduinoInstalled'];
  }
}

customElements.define('wroude-header-tools', WroudeHeaderTools);
