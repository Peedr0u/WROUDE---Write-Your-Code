import { atualizarIdiomaComponente, prepararIdiomaComponente } from '../settings/language.js';

const CSS_WINDOW_CONTROLS = `
window-controls { display: inline-flex; align-items: center; gap: 4px; }
window-controls .wwc-button { width: 34px; height: 34px; padding: 0; color: #fff; background: transparent; border: 1px solid #47494a; font: 18px monospace; cursor: pointer; }
window-controls .wwc-button:hover { border-color: #fff; }
window-controls .wwc-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`;

class WindowControls extends HTMLElement {
  static get observedAttributes() { return ['lg']; }

  attributeChangedCallback(nome, antigo, novo) {
    if (nome === 'lg') atualizarIdiomaComponente(this, antigo, novo);
  }

  connectedCallback() {
    if (this._iniciado) return;
    this._iniciado = true;
    if (!document.getElementById('wroude-window-controls-css')) {
      const style = document.createElement('style');
      style.id = 'wroude-window-controls-css';
      style.textContent = CSS_WINDOW_CONTROLS;
      document.head.appendChild(style);
    }
    this.addEventListener('click', (event) => {
      const botao = event.target.closest('[data-action]');
      if (botao) this.enviarAcao(botao.dataset.action);
    });
    this._idiomaPronto = prepararIdiomaComponente(this).then(() => this.renderizarComIdioma());
  }

  renderizarComIdioma() {
    const texto = this.textos;
    this.innerHTML = `
      <button class="wwc-button" type="button" data-action="minimize" title="${texto['window.minimize']}" aria-label="${texto['window.minimize']}">−</button>
      <button class="wwc-button" type="button" data-action="maximize" title="${texto['window.maximize']}" aria-label="${texto['window.maximize']}">□</button>
      <button class="wwc-button" type="button" data-action="close" title="${texto['ui.close']}" aria-label="${texto['ui.close']}">×</button>
      <span class="wwc-status" role="status" aria-live="polite"></span>`;
  }

  get apiUrl() {
    return (this.getAttribute('api') || './api').replace(/\/+$/, '');
  }

  async enviarAcao(acao) {
    const estado = this.querySelector('.wwc-status');
    estado.textContent = '';
    try {
      const resposta = await fetch(`${this.apiUrl}/window-action.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Wroude-Token': this.getAttribute('token') || '',
        },
        body: JSON.stringify({ action: acao }),
      });
      const dados = await resposta.json();
      if (!resposta.ok || dados.ok !== true) throw new Error(dados.erro || 'Não foi possível controlar a janela.');
      estado.textContent = dados.mensagem || 'Ação executada.';
    } catch (erro) {
      estado.textContent = erro.message;
    }
  }
}

customElements.define('window-controls', WindowControls);
