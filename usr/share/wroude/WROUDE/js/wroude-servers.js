import { atualizarIdiomaComponente, prepararIdiomaComponente } from '../settings/language.js';

const CSS_SERVERS = `
wroude-servers { display: contents; font-family: monospace; color: #e2e8f0; }
wroude-servers *, wroude-servers *::before, wroude-servers *::after { box-sizing: border-box; }
wroude-servers [hidden] { display: none !important; }
wroude-servers .ws-trigger { width: 34px; height: 34px; padding: 6px; display: flex; align-items: center; justify-content: center; background: transparent; border: 1px solid #47494a; border-radius: 0; cursor: pointer; }
wroude-servers .ws-trigger:hover { border-color: #fff; }
wroude-servers .ws-icon { width: 18px; height: 18px; object-fit: contain; filter: brightness(0) invert(1); }
wroude-servers .ws-backdrop { position: fixed; inset: 0; z-index: 10040; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.78); }
wroude-servers .ws-modal { width: min(860px, 96vw); max-height: 88vh; display: flex; flex-direction: column; overflow: hidden; background: #1b1d1f; border: 1px solid #52575b; border-radius: 6px; box-shadow: 0 18px 50px rgba(0,0,0,.6); }
wroude-servers .ws-top { min-height: 48px; padding: 0 14px; display: flex; align-items: center; gap: 12px; background: linear-gradient(180deg,#36383a,#2d2e30); border-bottom: 1px solid #47494a; }
wroude-servers .ws-top h2 { margin: 0; color: #f8fafc; font-size: 14px; font-weight: 600; }
wroude-servers .ws-close { width: 30px; height: 30px; margin-left: auto; color: #fff; background: transparent; border: 1px solid #686d71; cursor: pointer; }
wroude-servers .ws-body { min-height: 0; overflow: auto; padding: 14px; display: grid; align-content: start; gap: 10px; font-size: 12px; }
wroude-servers .ws-tools { display: flex; justify-content: flex-end; }
wroude-servers .ws-action { min-height: 30px; padding: 0 9px; color: #f1f5f9; background: #24282b; border: 1px solid #555c61; border-radius: 3px; font: 11px monospace; cursor: pointer; }
wroude-servers .ws-table-wrap { max-height: 62vh; overflow: auto; border-top: 1px solid #373c40; }
wroude-servers table { width: 100%; min-width: 450px; border-collapse: collapse; text-align: left; }
wroude-servers th, wroude-servers td { padding: 9px 10px; border-bottom: 1px solid #303639; vertical-align: middle; }
wroude-servers th { position: sticky; top: 0; color: #aeb7bd; background: #202426; font-size: 10px; font-weight: 500; text-transform: uppercase; }
wroude-servers td { color: #dce2e5; font-size: 11px; }
wroude-servers .ws-status { min-height: 16px; margin: 0; color: #b6c0c6; font-size: 11px; }
wroude-servers .ws-status[data-error="true"] { color: #ffaaaa; }
@media (max-width: 600px) { wroude-servers .ws-backdrop { padding: 7px; } wroude-servers .ws-modal { width: 100%; max-height: 94vh; } wroude-servers .ws-body { padding: 9px; } }
`;

class WroudeServers extends HTMLElement {
  static get observedAttributes() { return ['lg']; }

  attributeChangedCallback(nome, antigo, novo) {
    if (nome === 'lg') atualizarIdiomaComponente(this, antigo, novo);
  }

  connectedCallback() {
    if (this._iniciado) return;
    this._iniciado = true;
    this.renderizarComIdiomaInicial();
  }

  async renderizarComIdiomaInicial() {
    await prepararIdiomaComponente(this);
    this.renderizarComIdioma();
    this.addEventListener('click', (event) => this.aoClique(event));
    this.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.fechar();
    });
  }

  renderizarComIdioma() {
    const texto = this.textos;
    const aberto = this.querySelector('[data-panel]') && !this.querySelector('[data-panel]').hidden;
    this.innerHTML = `
      <button class="ws-trigger" type="button" data-open title="${texto['servers.title']}" aria-label="${texto['servers.title']}"><img class="ws-icon" src="./WROUDE%20ICON%20BUTTONS/server.svg" alt=""></button>
      <div class="ws-backdrop" data-panel hidden>
        <section class="ws-modal" role="dialog" aria-modal="true" aria-labelledby="ws-title">
          <header class="ws-top"><h2 id="ws-title">${texto['servers.title']}</h2><button class="ws-close" data-close type="button" aria-label="${texto['ui.close']}">×</button></header>
          <div class="ws-body">
            <div class="ws-tools"><button class="ws-action" data-refresh type="button">${texto['ui.refresh']}</button></div>
            <p class="ws-status" data-status aria-live="polite">${texto['servers.loading']}</p>
            <div class="ws-table-wrap"><table>
              <thead><tr><th>${texto['servers.name']}</th><th>${texto['servers.address']}</th><th>${texto['servers.pid']}</th></tr></thead>
              <tbody data-rows></tbody>
            </table></div>
          </div>
        </section>
      </div>`;
    if (!document.getElementById('wroude-servers-css')) {
      const style = document.createElement('style');
      style.id = 'wroude-servers-css';
      style.textContent = CSS_SERVERS;
      document.head.appendChild(style);
    }
    const painel = this.querySelector('[data-panel]');
    painel.hidden = !aberto;
    if (aberto) this.carregarServidores();
  }

  get apiUrl() {
    return (this.getAttribute('api') || 'http://127.0.0.1:8283/api').replace(/\/+$/, '');
  }

  async requisitar(caminho, opcoes = {}) {
    const resposta = await fetch(`${this.apiUrl}/${caminho}`, {
      ...opcoes,
      headers: {
        'X-Wroude-Token': this.getAttribute('token') || '',
        ...(opcoes.body ? { 'Content-Type': 'application/json' } : {}),
        ...opcoes.headers,
      },
    });
    const dados = await resposta.json();
    if (!resposta.ok || dados.ok === false) throw new Error(dados.erro || 'Falha ao comunicar com o servidor.');
    return dados;
  }

  async carregarServidores() {
    const estado = this.querySelector('[data-status]');
    const linhas = this.querySelector('[data-rows]');
    estado.dataset.error = 'false';
    estado.textContent = this.textos['servers.finding'];
    linhas.replaceChildren();
    try {
      const dados = await this.requisitar('servers.php');
      if (!dados.servidores.length) {
        estado.textContent = this.textos['servers.none'];
        return;
      }
      dados.servidores.forEach((servidor) => linhas.append(this.criarLinha(servidor)));
      estado.textContent = this.textos['servers.activeCount'].replace('{count}', dados.servidores.length);
    } catch (erro) {
      estado.dataset.error = 'true';
      estado.textContent = erro.message;
    }
  }

  criarLinha(servidor) {
    const linha = document.createElement('tr');
    const nome = document.createElement('td');
    nome.textContent = servidor.nome.slice(0, 16);
    nome.title = servidor.nome;
    const endereco = document.createElement('td');
    endereco.textContent = servidor.enderecos.join(', ');
    const pid = document.createElement('td');
    pid.textContent = String(servidor.pid);
    linha.append(nome, endereco, pid);
    return linha;
  }

  aoClique(event) {
    if (event.target.closest('[data-open]')) {
      this.querySelector('[data-panel]').hidden = false;
      this.carregarServidores();
    } else if (event.target.closest('[data-close]') || event.target.matches('[data-panel]')) {
      this.fechar();
    } else if (event.target.closest('[data-refresh]')) {
      this.carregarServidores();
    }
  }

  fechar() {
    const painel = this.querySelector('[data-panel]');
    if (painel) painel.hidden = true;
  }
}

customElements.define('wroude-servers', WroudeServers);
