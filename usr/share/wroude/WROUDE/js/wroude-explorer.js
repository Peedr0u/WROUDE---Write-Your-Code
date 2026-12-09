// =========================================================================
// wroude-explorer.js: Web Component <wroude-explorer> (sem Shadow DOM)
// Atributos: api (URL base do PHP), token (X-Wroude-Token)
// =========================================================================
import { atualizarIdiomaComponente, prepararIdiomaComponente } from '../settings/language.js';

const CSS_EXPLORER = `
wroude-explorer { 
display: flex; 
flex-direction:  column ;  width :  49vw ;  height :  86vh ;
  box-sizing: border-box; background: #191A1C; color: #e2e8f0; font-family: monospace;
  border-radius: 8px; 
  overflow: hidden;
  box-shadow:  inset 0 2px 4px rgba(255, 255, 255, 0.15),  /* Topo */
        inset 2px 0 4px rgba(255, 255, 255, 0.1),   /* Lateral esquerda */
        inset -2px 0 4px rgba(255, 255, 255, 0.1),
        0 20px 30px -10px rgba(0, 0, 0, 0.25),
        0 4px 8px -2px rgba(0, 0, 0, 0.15),
        0px 2px 4px 0px rgba(0, 0, 0, 0.3765);
  }
wroude-explorer * { box-sizing: border-box; }

wroude-explorer .we-barra { display: flex; flex-wrap: wrap; gap: 4px; padding: 6px;
  border-bottom: 1px solid #334155; 
  background: linear-gradient(to bottom, #36383A, #2D2E30);
  justify-content: center;
  }

wroude-explorer .we-barra button { 
  border: none;
  background: transparent; 
  color: #e2e8f0;
  width: 32px;
  height: 32px; 
  display: inline-flex; 
  align-items: center; 
  justify-content: center;
  border-radius: 4px; 
  padding: 5px; 
  cursor: pointer; 
}

wroude-explorer .we-barra button:hover { background: #a8a9aa4b; }
wroude-explorer .we-barra button.we-ativo { border-color: #38bdf8; color: #38bdf8; }
wroude-explorer .we-icone { width: auto; height: 2.7vh; object-fit: contain;
  filter: brightness(0) invert(1); opacity: 0.68; transition: opacity 150ms ease; }
wroude-explorer .we-barra button:hover .we-icone { opacity: 1; }

wroude-explorer .we-raiz { padding: 5px 8px; font-size: 1.68vh; color: #94a3b8;
  border-bottom: 1px solid #334155; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

wroude-explorer .we-lista { flex: 1; overflow: auto; padding: 4px 0; }
wroude-explorer .we-item { display: flex; align-items: center; gap: 6px; padding: 2px 8px;
  font-size: 1.68vh; cursor: pointer; white-space: nowrap; user-select: none; }
wroude-explorer .we-item:hover { background: #1e293b; }
wroude-explorer .we-item.we-sel { background: #1e3a5f; }
wroude-explorer .we-item.we-aberto-ficheiro { color: #38bdf8; }
.we-menu-contextual { position: fixed; z-index: 10020; min-width: 144px; padding: 4px; background: #202323;
  border: 1px solid #3b403e; box-shadow: 0 8px 24px rgba(0, 0, 0, .45); font: 12px monospace; }
.we-menu-contextual button { display: block; width: 100%; min-height: 30px; padding: 5px 10px; color: #dfe4e0;
  background: transparent; border: 0; text-align: left; font: inherit; cursor: pointer; }
.we-menu-contextual button:hover, .we-menu-contextual button:focus-visible { color: #fff; background: #37413c; outline: none; }
wroude-explorer .we-trac { color: #64748b; }
wroude-explorer .we-pasta { color: #e0ff82; }
wroude-explorer .we-info { padding: 2px 8px; font-size: 1.68vh; color: #64748b; }
wroude-explorer .we-input { background: #020617; color: #e2e8f0; border: 1px solid #38bdf8;
  border-radius: 3px; font-family: monospace; font-size: 1.68vh; padding: 1px 4px; width: 150px; }

wroude-explorer .we-msg { padding: 4px 8px; font-size: 1.68vh; color: #fca5a5; background: #3b1d1d;
  border-top: 1px solid #7f1d1d; display: none; }
wroude-explorer .we-msg.we-vis { display: block; }
wroude-explorer .we-msg.we-ok { color: #bbf7d0; background: #123126; border-color: #166534; }

wroude-explorer .we-fundo { position: fixed; inset: 0; z-index: 10001; display: flex; align-items: center;
  justify-content: center; padding: 20px; background: rgba(0, 0, 0, 0.78); }
wroude-explorer .we-modal { width: min(560px, 92vw); height: min(560px, 80vh); display: flex; flex-direction: column;
  overflow: hidden; color: #dfe4e0; background: #1a1c1c; border: 1px solid #3b403e; border-radius: 8px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.04); font: 13px/1.5 monospace; }
wroude-explorer .we-confirm { width: min(520px, 92vw); height: auto; max-height: min(560px, 82vh); }
wroude-explorer .we-confirm-titulo { margin: 0; color: #f07842; font-size: 13px; font-weight: 600; }
wroude-explorer .we-confirm-mensagem { padding: 16px; color: #cbd5e1; font-size: 12px; overflow-wrap: anywhere; }
wroude-explorer .we-confirm-acoes { padding: 0 16px 16px; display: flex; justify-content: flex-end; gap: 8px; }
wroude-explorer .we-confirm-acoes button { min-height: 32px; padding: 0 10px; color: #cbd5e1; background: #1e293b;
  border: 1px solid #334155; border-radius: 3px; font: 11px monospace; cursor: pointer; }
wroude-explorer .we-confirm-acoes button:hover { color: #fff; border-color: #94a3b8; }
wroude-explorer .we-confirm-acoes button.we-perigo { color: #fff3ed; background: linear-gradient(180deg, #a94c2d, #873b24); border-color: #7d432f; }
wroude-explorer .we-confirm-acoes button.we-perigo:hover { background: linear-gradient(180deg, #bd5a35, #a94c2d); }
wroude-explorer .we-modal-cabecalho { min-height: 64px; padding: 0 20px; display: flex; align-items: center;
  justify-content: space-between; gap: 16px; background: linear-gradient(180deg, #333636, #292c2c); border-bottom: 1px solid #3b403e; }
wroude-explorer .we-modal-titulo { margin: 0; color: #f07842; font-size: 15px; font-weight: 600; }
wroude-explorer .we-modal-fechar { width: 28px; height: 28px; padding: 0; flex: 0 0 auto; color: #9ca69f;
  background: #292c2c; border: 1px solid #3b403e; border-radius: 4px; font: inherit; font-size: 18px; line-height: 1; cursor: pointer; }
wroude-explorer .we-modal-fechar:hover { color: #dfe4e0; background: #333836; }
wroude-explorer .we-modal-topo { min-height: 38px; padding: 9px 16px; overflow-x: auto; color: #9ca69f;
  background: #161818; border-bottom: 1px solid #2d3330; font-size: 11px; white-space: nowrap; }
wroude-explorer .we-modal-lista { flex: 1; min-height: 0; overflow: auto; padding: 6px 8px; }
wroude-explorer .we-modal-lista .we-item { min-height: 36px; padding: 7px 10px; border-radius: 4px; color: #f0a17b;
  font-size: 12px; }
wroude-explorer .we-modal-lista .we-item:hover { background: #292c2c; }
wroude-explorer .we-modal-lista .we-pasta { color: inherit; }
wroude-explorer .we-modal-rodape { min-height: 56px; padding: 9px 16px; display: flex; align-items: center;
  justify-content: flex-end; gap: 8px; background: #161818; border-top: 1px solid #2d3330; }
wroude-explorer .we-modal-rodape button { min-height: 30px; padding: 0 10px; color: #9ca69f; background: #161818;
  border: 1px solid #2d3330; border-radius: 4px; font: inherit; font-size: 11px; cursor: pointer; }
wroude-explorer .we-modal-rodape button:hover { color: #dfe4e0; background: #292c2c; border-color: #3b403e; }
wroude-explorer .we-modal-rodape button.we-primario { color: #fff3ed; background: linear-gradient(180deg, #a94c2d, #873b24); border-color: #7d432f; }
wroude-explorer .we-modal-rodape button.we-primario:hover { background: linear-gradient(180deg, #bd5a35, #a94c2d); }
wroude-explorer .we-favoritos-modal { width: min(680px, 94vw); height: min(640px, 86vh); }
wroude-explorer .we-favoritos-abas { display: flex; gap: 4px; padding: 8px 12px 0; background: #202323; border-bottom: 1px solid #2d3330; }
wroude-explorer .we-favoritos-abas button { min-height: 34px; padding: 0 12px; color: #aeb7bd; background: transparent; border: 0; border-bottom: 2px solid transparent; font: 11px monospace; cursor: pointer; }
wroude-explorer .we-favoritos-abas button[aria-selected="true"] { color: #fff; border-bottom-color: #9ee6bf; }
wroude-explorer .we-fav-linha { min-height: 36px; display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; align-items: center; gap: 8px; padding: 5px 10px; border-bottom: 1px solid #292f2c; }
wroude-explorer .we-fav-linha input[type="checkbox"] { width: 15px; height: 15px; margin: auto; accent-color: #9ee6bf; }
wroude-explorer .we-fav-nome { min-width: 0; overflow: hidden; color: #dfe4e0; background: transparent; border: 0; text-align: left; text-overflow: ellipsis; white-space: nowrap; font: 12px monospace; cursor: pointer; }
wroude-explorer .we-fav-nome:hover { color: #9ee6bf; }
wroude-explorer .we-fav-acoes { display: flex; align-items: center; gap: 6px; }
wroude-explorer .we-fav-caminho { min-width: 0; overflow: hidden; color: #89938d; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; }
wroude-explorer .we-fav-abrir, wroude-explorer .we-fav-remover { min-height: 28px; padding: 0 8px; color: #dfe4e0; background: #202323; border: 1px solid #3b403e; font: 10px monospace; cursor: pointer; }
wroude-explorer .we-fav-abrir:hover, wroude-explorer .we-fav-remover:hover { border-color: #9ee6bf; }
wroude-explorer .we-fav-vazio { padding: 18px 10px; color: #89938d; font-size: 11px; }
@media (max-width: 600px) {
  wroude-explorer .we-fundo { padding: 8px; }
  wroude-explorer .we-modal { width: 100%; height: min(560px, 90vh); }
  wroude-explorer .we-favoritos-modal { height: min(640px, 90vh); }
  wroude-explorer .we-modal-cabecalho { padding: 0 16px; }
  wroude-explorer .we-modal-rodape { min-height: 52px; padding: 8px 12px; }
}
`;

function extensaoDoCaminho(caminho) {
  const base = String(caminho || "").split(/[\\/]/).pop() || "";
  const ponto = base.lastIndexOf(".");
  return ponto >= 0 ? base.slice(ponto).toLowerCase() : "";
}

function injetarCssExplorer() {
  if (document.getElementById("wroude-explorer-css")) return;
  const st = document.createElement("style");
  st.id = "wroude-explorer-css";
  st.textContent = CSS_EXPLORER;
  document.head.appendChild(st);
}

class WroudeExplorer extends HTMLElement {
  static get observedAttributes() { return ["api", "token", "lg"]; }

  attributeChangedCallback(nome, antigo, novo) {
    if (nome === 'lg') atualizarIdiomaComponente(this, antigo, novo);
  }

  connectedCallback() {
    if (this._iniciado) {
      document.addEventListener("jfsf:alterado", this._aoAlterarJFSF);
      return;
    }
    this._iniciado = true;
    this._filaGravacao = Promise.resolve();
    this._aoAlterarJFSF = () => this.guardarAutomaticamente();
    document.addEventListener("jfsf:alterado", this._aoAlterarJFSF);
    this.addEventListener('click', (event) => this.tratarCliqueConfirmacao(event));
    this.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this._resolverConfirmacaoApagar) {
        event.preventDefault();
        this._resolverConfirmacaoApagar(false);
      }
    });

    injetarCssExplorer();

    this.raiz = null;                 // caminho absoluto da raiz da árvore
    this.cache = new Map();           // caminho -> itens da pasta
    this.expandidas = new Set();      // caminhos de pastas abertas
    this.selecionado = null;          // { caminho, tipo }
    this.renomeando = null;
    this.ficheiroAberto = null;       // caminho do ficheiro no editor
    this.mostrarOcultos = false;
    this.criando = null;              // { pai, tipo } enquanto há um input inline
    this.ultimoClique = 0;            // para ignorar respostas antigas de /read

    this._idiomaPronto = prepararIdiomaComponente(this).then(() => {
      this.renderizarComIdioma();
      return this.iniciarRaiz();
    });
  }

  renderizarComIdioma() {
    const texto = this.textos;
    const acoes = [...this.querySelectorAll('.we-barra button')];
    const chaves = ['explorer.newFile', 'explorer.newFolder', 'explorer.deleteSelected', 'explorer.openFavorites', 'explorer.openFolder', 'ui.refresh', 'explorer.showHidden'];
    if (!acoes.length) {
      this.innerHTML = `
        <div class="we-barra">
          <button data-acao="novo-ficheiro" title="${texto['explorer.newFile']}" aria-label="${texto['explorer.newFile']}"><img class="we-icone" src="./WROUDE%20ICONS/new-file.png" alt=""></button>
          <button data-acao="nova-pasta" title="${texto['explorer.newFolder']}" aria-label="${texto['explorer.newFolder']}"><img class="we-icone" src="./WROUDE%20ICONS/new-folder.png" alt=""></button>
          <button data-acao="apagar" title="${texto['explorer.deleteSelected']}" aria-label="${texto['explorer.deleteSelected']}"><img class="we-icone" src="./WROUDE%20ICONS/delete.png" alt=""></button>
          <button data-acao="favoritos" title="${texto['explorer.openFavorites']}" aria-label="${texto['explorer.openFavoritesButton']}"><img class="we-icone"
          style="width: auto;
                 height: 1.7vh;"
          src="./WROUDE%20ICONS/favourite.svg" alt=""></button>
          <button data-acao="abrir-pasta" title="${texto['explorer.openFolder']}" aria-label="${texto['explorer.openFolder']}"><img class="we-icone" src="./WROUDE%20ICONS/open-folder.png" alt=""></button>
          <button data-acao="atualizar" title="${texto['ui.refresh']}" aria-label="${texto['ui.refresh']}"><img class="we-icone" src="./WROUDE%20ICONS/refresh.png" alt=""></button>
          <button data-acao="ocultos" title="${texto['explorer.showHidden']}" aria-label="${texto['explorer.showHidden']}"><img class="we-icone" src="./WROUDE%20ICONS/ocultos.png" alt=""></button>
        </div><div class="we-raiz"></div><div class="we-lista"></div><div class="we-msg"></div>
        <div class="we-fundo" data-confirm-delete hidden>
          <section class="we-modal we-confirm" role="alertdialog" aria-modal="true" aria-labelledby="we-confirm-delete-title" aria-describedby="we-confirm-delete-message">
            <header class="we-modal-cabecalho"><h2 class="we-confirm-titulo" id="we-confirm-delete-title">${texto['explorer.confirmDeleteTitle']}</h2></header>
            <div class="we-confirm-mensagem" id="we-confirm-delete-message"></div>
            <footer class="we-confirm-acoes"><button type="button" data-confirmar-apagar="nao">${texto['ui.cancel']}</button><button type="button" class="we-perigo" data-confirmar-apagar="sim">${texto['ui.delete']}</button></footer>
          </section>
        </div>`;
      this.elRaiz = this.querySelector('.we-raiz');
      this.elLista = this.querySelector('.we-lista');
      this.elMsg = this.querySelector('.we-msg');
      this.querySelector('.we-barra').addEventListener('click', (event) => {
        const botao = event.target.closest('button');
        if (botao) this.aoBotao(botao.dataset.acao, botao);
      });
    } else {
      this.desenhar();
    }
    const confirmar = this.querySelector('[data-confirm-delete]');
    if (confirmar) {
      confirmar.querySelector('#we-confirm-delete-title').textContent = texto['explorer.confirmDeleteTitle'];
      confirmar.querySelector('[data-confirmar-apagar="nao"]').textContent = texto['ui.cancel'];
      confirmar.querySelector('[data-confirmar-apagar="sim"]').textContent = texto['ui.delete'];
    }
    const botoes = this.querySelectorAll('.we-barra button');
    botoes.forEach((botao, indice) => {
      botao.title = texto[chaves[indice]];
      botao.setAttribute('aria-label', texto[chaves[indice]]);
    });
  }

  disconnectedCallback() {
    this.fecharMenuContextual();
    if (this._resolverConfirmacaoApagar) this._resolverConfirmacaoApagar(false);
    if (this._aoAlterarJFSF) {
      document.removeEventListener("jfsf:alterado", this._aoAlterarJFSF);
    }
  }

  // ---------------------------------------------------------------------
  // BACKEND: um único sítio que fala com o PHP e valida a resposta
  // ---------------------------------------------------------------------
  get apiUrl() { return (this.getAttribute("api") || "http://127.0.0.1:8283").replace(/\/+$/, ""); }
  get token() { return this.getAttribute("token") || ""; }

  async chamar(rota, dados, metodo) {
    const post = metodo === "POST";
    let url = this.apiUrl + "/" + rota + ".php";
    const opts = { headers: { "X-Wroude-Token": this.token } };

    if (post) {
      opts.method = "POST";
      opts.body = JSON.stringify(dados || {});
    } else if (dados) {
      url += "?" + new URLSearchParams(dados).toString();
    }

    let r;
    try {
      r = await fetch(url, opts);
    } catch (err) {
      throw new Error(this.textos['explorer.networkError']);
    }

    let json;
    try {
      json = await r.json();
    } catch (err) {
      throw new Error(this.textos['explorer.invalidResponse']);
    }
    if (!json || json.ok !== true) throw new Error((json && json.erro) || this.textos['explorer.unknownError']);
    return json;
  }

  mostrarErro(msg) {
    this.elMsg.textContent = msg;
    this.elMsg.classList.remove("we-ok");
    this.elMsg.classList.add("we-vis");
    clearTimeout(this._timerMsg);
    this._timerMsg = setTimeout(() => this.elMsg.classList.remove("we-vis"), 5000);
    this.dispatchEvent(new CustomEvent("wroude:erro", { bubbles: true, detail: { mensagem: msg } }));
  }

  mostrarSucesso(msg) {
    this.elMsg.textContent = msg;
    this.elMsg.classList.add("we-vis", "we-ok");
    clearTimeout(this._timerMsg);
    this._timerMsg = setTimeout(() => this.elMsg.classList.remove("we-vis", "we-ok"), 3000);
  }

  // ---------------------------------------------------------------------
  // RAIZ E ÁRVORE
  // ---------------------------------------------------------------------
  async iniciarRaiz() {
    try {
      const r = await this.chamar("home");
      await this.definirRaiz(r.caminho);
    } catch (err) {
      this.mostrarErro(err.message);
    }
  }

  async definirRaiz(caminho) {
    this.raiz = caminho;
    this.cache.clear();
    this.expandidas.clear();
    this.selecionado = { caminho: caminho, tipo: "pasta" };
    this.elRaiz.textContent = caminho;
    this.elRaiz.title = caminho;
    await this.carregarPasta(caminho);
    this.desenhar();
  }

  async carregarPasta(caminho, forcar) {
    if (!forcar && this.cache.has(caminho)) return this.cache.get(caminho);
    const r = await this.chamar("ls", { caminho: caminho });
    this.cache.set(caminho, r.itens);
    return r.itens;
  }

  juntar(pai, nome) { return pai.replace(/\/+$/, "") + "/" + nome; }

  desenhar() {
    this.elLista.textContent = "";
    if (this.raiz === null) return;

    // a pasta onde o input inline aparece tem de estar visível
    this.desenharNivel(this.raiz, 1, this.elLista);
  }

  desenharNivel(pai, nivel, destino) {
    const itens = this.cache.get(pai) || [];
    const visiveis = itens.filter((i) => this.mostrarOcultos || !i.oculto);

    if (this.criando && this.criando.pai === pai) destino.appendChild(this.criarLinhaInput(nivel));

    if (visiveis.length === 0 && !(this.criando && this.criando.pai === pai)) {
      const v = document.createElement("div");
      v.className = "we-info";
      v.textContent = this.textos['ui.empty'];
      v.style.paddingLeft = (8 + nivel * 10) + "px";
      destino.appendChild(v);
      return;
    }

    for (const it of visiveis) {
      const caminho = this.juntar(pai, it.nome);
      destino.appendChild(this.criarLinhaItem(it, caminho, nivel));

      if (it.tipo === "pasta" && this.expandidas.has(caminho)) {
        if (this.cache.has(caminho)) this.desenharNivel(caminho, nivel + 1, destino);
        else {
          const c = document.createElement("div");
          c.className = "we-info";
          c.style.paddingLeft = (8 + (nivel + 1) * 10) + "px";
          c.textContent = this.textos['ui.loading'];
          destino.appendChild(c);
        }
      }
    }
  }

  criarLinhaItem(it, caminho, nivel) {
    const el = document.createElement("div");
    el.className = "we-item";
    el.dataset.caminho = caminho;
    el.dataset.tipo = it.tipo;

    if (this.selecionado && this.selecionado.caminho === caminho) el.classList.add("we-sel");
    if (it.tipo === "ficheiro" && this.ficheiroAberto === caminho) el.classList.add("we-aberto-ficheiro");

    const trac = document.createElement("span");
    trac.className = "we-trac";
    trac.textContent = "-".repeat(nivel);

    if (this.renomeando === caminho) {
      const input = document.createElement("input");
      input.className = "we-input";
      input.value = it.nome;
      input.setAttribute("aria-label", it.tipo === "pasta" ? this.textos['explorer.folderName'] : this.textos['explorer.fileName']);
      let terminado = false;
      const confirmar = async () => {
        if (terminado) return;
        terminado = true;
        const nome = input.value.trim();
        this.renomeando = null;
        if (nome && nome !== it.nome) await this.renomearItem(caminho, nome, it.tipo);
        else this.desenhar();
      };
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") { event.preventDefault(); confirmar(); }
        if (event.key === "Escape") { terminado = true; this.renomeando = null; this.desenhar(); }
      });
      input.addEventListener("blur", confirmar);
      el.append(trac, input);
      setTimeout(() => { input.focus(); input.select(); }, 0);
      return el;
    }

    const nome = document.createElement("span");
    nome.className = it.tipo === "pasta" ? "we-pasta" : "";
    nome.textContent = it.nome + (it.tipo === "pasta" ? "/" : "");

    el.append(trac, nome);
    el.addEventListener("click", () => this.aoClicarItem(it, caminho));
    el.addEventListener("contextmenu", (event) => this.abrirMenuContextual(event, it, caminho));
    return el;
  }

  abrirMenuContextual(event, item, caminho) {
    event.preventDefault();
    this.fecharMenuContextual();
    this.selecionado = { caminho, tipo: item.tipo };
    this.desenhar();

    const rotulos = [
      this.textos['explorer.rename'],
      this.textos['explorer.cut'],
      this.textos['explorer.copy'],
    ];
    const menu = document.createElement("div");
    menu.className = "we-menu-contextual";
    menu.setAttribute("role", "menu");
    [['rename', rotulos[0]], ['cut', rotulos[1]], ['copy', rotulos[2]]].forEach(([acao, rotulo]) => {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.dataset.acaoContextual = acao;
      botao.setAttribute("role", "menuitem");
      botao.textContent = rotulo;
      menu.appendChild(botao);
    });
    menu.style.left = Math.max(4, Math.min(event.clientX, window.innerWidth - 152)) + "px";
    menu.style.top = Math.max(4, Math.min(event.clientY, window.innerHeight - 104)) + "px";
    document.body.appendChild(menu);
    this._menuContextual = menu;

    this._fecharMenuPointer = (pointerEvent) => {
      if (!menu.contains(pointerEvent.target)) this.fecharMenuContextual();
    };
    this._fecharMenuTecla = (keyEvent) => {
      if (keyEvent.key === "Escape") this.fecharMenuContextual();
    };
    document.addEventListener("pointerdown", this._fecharMenuPointer);
    document.addEventListener("keydown", this._fecharMenuTecla);
    menu.addEventListener("click", (clickEvent) => {
      const botao = clickEvent.target.closest("[data-acao-contextual]");
      if (!botao) return;
      const acao = botao.dataset.acaoContextual;
      this.fecharMenuContextual();
      if (acao === "rename") {
        if (caminho === this.raiz) { this.mostrarErro(this.textos['explorer.cannotRenameRoot']); return; }
        this.renomeando = caminho;
        this.desenhar();
      } else {
        this.abrirModal((destino) => this.transferirItem(acao, caminho, item.tipo, destino));
      }
    });
    menu.querySelector("button")?.focus();
  }

  fecharMenuContextual() {
    if (!this._menuContextual) return;
    this._menuContextual.remove();
    this._menuContextual = null;
    document.removeEventListener("pointerdown", this._fecharMenuPointer);
    document.removeEventListener("keydown", this._fecharMenuTecla);
    this._fecharMenuPointer = null;
    this._fecharMenuTecla = null;
  }

  async atualizarArvoreDepoisOperacao(caminhoSelecionado, tipo) {
    this.cache.clear();
    this.expandidas.clear();
    await this.carregarPasta(this.raiz, true);
    this.selecionado = { caminho: this.raiz, tipo: "pasta" };

    const prefixo = this.raiz === "/" ? "/" : this.raiz + "/";
    if (caminhoSelecionado.startsWith(prefixo)) {
      const relativo = caminhoSelecionado.slice(prefixo.length);
      const pastas = relativo.split("/").slice(0, -1);
      let atual = this.raiz;
      for (const pasta of pastas) {
        atual = this.juntar(atual, pasta);
        this.expandidas.add(atual);
        await this.carregarPasta(atual, true);
      }
      this.selecionado = { caminho: caminhoSelecionado, tipo };
    }
    this.desenhar();
  }

  async renomearItem(caminho, nome, tipo) {
    if (!await this.guardarAutomaticamente()) { this.desenhar(); return; }
    try {
      const dados = await this.chamar("ficheiro", { acao: "rename", caminho, nome }, "POST");
      if (this.ficheiroAberto === caminho) this.ficheiroAberto = dados.caminho;
      else if (tipo === "pasta" && this.ficheiroAberto?.startsWith(caminho + "/")) {
        this.ficheiroAberto = dados.caminho + this.ficheiroAberto.slice(caminho.length);
      }
      await this.atualizarArvoreDepoisOperacao(dados.caminho, tipo);
      this.mostrarSucesso(this.textos['explorer.itemRenamed']);
    } catch (err) {
      this.mostrarErro(err.message);
      this.desenhar();
    }
  }

  async transferirItem(acao, caminho, tipo, destino) {
    if (!await this.guardarAutomaticamente()) return;
    const operacao = acao === "cut" ? "move" : "copy";
    try {
      const dados = await this.chamar("ficheiro", { acao: operacao, caminho, destino }, "POST");
      if (operacao === "move" && this.ficheiroAberto === caminho) this.ficheiroAberto = dados.caminho;
      else if (operacao === "move" && tipo === "pasta" && this.ficheiroAberto?.startsWith(caminho + "/")) {
        this.ficheiroAberto = dados.caminho + this.ficheiroAberto.slice(caminho.length);
      }
      await this.atualizarArvoreDepoisOperacao(dados.caminho, tipo);
      this.mostrarSucesso(operacao === "move" ? this.textos['explorer.itemMoved'] : this.textos['explorer.itemCopied']);
    } catch (err) {
      this.mostrarErro(err.message);
    }
  }

  criarLinhaInput(nivel) {
    const el = document.createElement("div");
    el.className = "we-item";

    const trac = document.createElement("span");
    trac.className = "we-trac";
    trac.textContent = "-".repeat(nivel);

    const input = document.createElement("input");
    input.className = "we-input";
    input.placeholder = this.criando.tipo === "pasta" ? this.textos['explorer.folderName'] : this.textos['explorer.fileName'];

    let terminado = false;
    const confirmar = async () => {
      if (terminado) return;
      terminado = true;
      const nome = input.value.trim();
      const info = this.criando;
      this.criando = null;
      if (nome === "") { this.desenhar(); return; }
      await this.criar(info.pai, info.tipo, nome);
    };

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); confirmar(); }
      if (e.key === "Escape") { terminado = true; this.criando = null; this.desenhar(); }
    });
    input.addEventListener("blur", confirmar);

    el.append(trac, input);
    setTimeout(() => input.focus(), 0);
    return el;
  }

  // ---------------------------------------------------------------------
  // INTERAÇÃO COM A ÁRVORE
  // ---------------------------------------------------------------------
  async aoClicarItem(it, caminho) {
    const mesmaPastaSelecionada = it.tipo === "pasta"
      && this.selecionado?.tipo === "pasta"
      && this.selecionado.caminho === caminho;
    this.selecionado = mesmaPastaSelecionada ? null : { caminho: caminho, tipo: it.tipo };

    if (it.tipo === "pasta") {
      if (this.expandidas.has(caminho)) {
        this.expandidas.delete(caminho);
        this.desenhar();
        return;
      }
      this.expandidas.add(caminho);
      this.desenhar();
      try {
        await this.carregarPasta(caminho);
      } catch (err) {
        this.expandidas.delete(caminho);
        this.mostrarErro(err.message);
      }
      this.desenhar();
      return;
    }

    this.desenhar();
    await this.abrirFicheiro(caminho);
  }

  async abrirFicheiro(caminho) {
    const meu = ++this.ultimoClique;
    try {
      if (!await this.guardarAutomaticamente()) return;
      if (caminho.toLowerCase().endsWith('.sqlite')) {
        if (meu !== this.ultimoClique) return;
        this.ficheiroAberto = null;
        this.desenhar();
        this.dispatchEvent(new CustomEvent("wroude:abrir", { bubbles: true, detail: { caminho: caminho, tipo: "sqlite" } }));
        return;
      }
      if (/\.(avif|bmp|gif|ico|jpe?g|png|svg|webp)$/i.test(caminho)) {
        if (meu !== this.ultimoClique) return;
        const urlImagem = new URL(`${this.apiUrl}/imagem.php`);
        urlImagem.searchParams.set('caminho', caminho);
        urlImagem.searchParams.set('token', this.token);
        this.ficheiroAberto = null;
        document.getElementById('visualizador-imagem')?.setAttribute('ii', urlImagem.toString());
        this.desenhar();
        this.dispatchEvent(new CustomEvent("wroude:abrir", { bubbles: true, detail: { caminho: caminho, tipo: "imagem" } }));
        return;
      }
      const r = await this.chamar("read", { caminho: caminho });
      if (meu !== this.ultimoClique) return;        // houve um clique mais recente: ignora esta resposta
      this.ficheiroAberto = caminho;
      this.desenhar();
      window.wroudeJfsf.setTexto(r.texto, extensaoDoCaminho(caminho));
      this.dispatchEvent(new CustomEvent("wroude:abrir", { bubbles: true, detail: { caminho: r.caminho, texto: r.texto } }));
    } catch (err) {
      if (meu === this.ultimoClique) {
        const chave = {
          'ficheiro binário': 'explorer.binaryFile',
          'ficheiro maior que 5 MB': 'explorer.fileTooLarge'
        }[err.message];
        this.mostrarErro(chave ? this.textos[chave] : err.message);
      }
    }
  }

  // pasta onde se cria algo: a selecionada, ou a pasta do ficheiro selecionado
  pastaAlvo() {
    if (!this.selecionado) return this.raiz;
    if (this.selecionado.tipo === "pasta") return this.selecionado.caminho;
    return this.selecionado.caminho.replace(/\/[^/]*$/, "") || "/";
  }

  async aoBotao(acao, botao) {
    if (this.raiz === null) return;

    if (acao === "novo-ficheiro" || acao === "nova-pasta") {
      const pai = this.pastaAlvo();
      this.expandidas.add(pai);
      try { await this.carregarPasta(pai); } catch (err) { this.mostrarErro(err.message); return; }
      this.criando = { pai: pai, tipo: acao === "nova-pasta" ? "pasta" : "ficheiro" };
      this.desenhar();
      return;
    }

    if (acao === "apagar") { await this.apagarSelecionado(); return; }
    if (acao === "favoritos") { this.abrirPainelFavoritos(); return; }
    if (acao === "abrir-pasta") { this.abrirModal(); return; }

    if (acao === "atualizar") {
      this.cache.clear();
      try {
        await this.carregarPasta(this.raiz, true);
        for (const p of [...this.expandidas]) {
          try { await this.carregarPasta(p, true); } catch (err) { this.expandidas.delete(p); }
        }
      } catch (err) { this.mostrarErro(err.message); }
      this.desenhar();
      return;
    }

    if (acao === "ocultos") {
      this.mostrarOcultos = !this.mostrarOcultos;
      botao.classList.toggle("we-ativo", this.mostrarOcultos);
      this.desenhar();
    }
  }

  async guardarFicheiro() {
    if (!this.ficheiroAberto) {
      this.mostrarErro(this.textos['explorer.openFileBeforeSaving']);
      return;
    }

    const caminho = this.ficheiroAberto;
    try {
      await this.enfileirarGravacao(caminho, window.wroudeJfsf.obterTexto());
      this.mostrarSucesso(this.textos['explorer.fileSaved']);
      this.dispatchEvent(new CustomEvent("wroude:guardar", {
        bubbles: true,
        detail: { caminho: caminho },
      }));
    } catch (err) {
      this.mostrarErro(err.message);
    }
  }

  enfileirarGravacao(caminho, texto) {
    const anterior = this._filaGravacao || Promise.resolve();
    this._filaGravacao = anterior.catch(() => {}).then(() => this.chamar("write", {
      caminho: caminho,
      texto: texto,
    }, "POST"));
    return this._filaGravacao;
  }

  async guardarAutomaticamente() {
    if (!this.ficheiroAberto) return true;

    const caminho = this.ficheiroAberto;
    const texto = window.wroudeJfsf.obterTexto();
    try {
      await this.enfileirarGravacao(caminho, texto);
      return true;
    } catch (err) {
      this.mostrarErro(this.textos['explorer.autoSaveFailed'].replace('{error}', err.message));
      return false;
    }
  }

  // ---------------------------------------------------------------------
  // CRIAR E APAGAR
  // ---------------------------------------------------------------------
  tratarCliqueConfirmacao(event) {
    const modal = this.querySelector('[data-confirm-delete]');
    if (!modal || modal.hidden || !this._resolverConfirmacaoApagar) return;
    const botao = event.target.closest('[data-confirmar-apagar]');
    if (botao) {
      event.preventDefault();
      this._resolverConfirmacaoApagar(botao.dataset.confirmarApagar === 'sim');
    } else if (event.target === modal) {
      this._resolverConfirmacaoApagar(false);
    }
  }

  confirmarApagar(mensagem) {
    const modal = this.querySelector('[data-confirm-delete]');
    const focoAnterior = document.activeElement;
    modal.querySelector('#we-confirm-delete-message').textContent = mensagem;
    modal.hidden = false;

    return new Promise((resolve) => {
      this._resolverConfirmacaoApagar = (confirmado) => {
        modal.hidden = true;
        this._resolverConfirmacaoApagar = null;
        if (focoAnterior?.isConnected) focoAnterior.focus();
        resolve(confirmado);
      };
      requestAnimationFrame(() => modal.querySelector('[data-confirmar-apagar="nao"]').focus());
    });
  }

  async criar(pai, tipo, nome) {
    try {
      await this.chamar("criar", { pai: pai, tipo: tipo, nome: nome }, "POST");
      await this.carregarPasta(pai, true);
      this.desenhar();
    } catch (err) {
      this.mostrarErro(err.message);
      this.desenhar();
    }
  }

  async apagarSelecionado() {
    const s = this.selecionado;
    if (!s || s.caminho === this.raiz) { this.mostrarErro(this.textos['explorer.selectInsideRoot']); return; }

    const nome = s.caminho.split("/").pop();
    const chaveAviso = s.tipo === 'pasta' ? 'explorer.confirmDeleteFolder' : 'explorer.confirmDeleteFile';
    const aviso = this.textos[chaveAviso].replace('{name}', nome);
    if (!await this.confirmarApagar(aviso)) return;

    try {
      await this.chamar("apagar", { caminho: s.caminho }, "POST");
      const pai = s.caminho.replace(/\/[^/]*$/, "") || "/";
      const pertenceAoAlvo = (caminho) => caminho === s.caminho
        || (s.tipo === "pasta" && caminho.startsWith(s.caminho + "/"));
      for (const caminho of this.cache.keys()) {
        if (pertenceAoAlvo(caminho)) this.cache.delete(caminho);
      }
      for (const caminho of this.expandidas) {
        if (pertenceAoAlvo(caminho)) this.expandidas.delete(caminho);
      }
      if (this.ficheiroAberto && pertenceAoAlvo(this.ficheiroAberto)) this.ficheiroAberto = null;
      this.selecionado = { caminho: pai, tipo: "pasta" };
      await this.carregarPasta(pai, true);
      this.desenhar();
    } catch (err) {
      this.mostrarErro(err.message);
    }
  }

  async lerFavoritos() {
    const dados = await this.chamar("bookmarks");
    return new Map(dados.favoritos.map((item) => [item.caminho, item.tipo]));
  }

  guardarFavoritos(favoritos) {
    const itens = [...favoritos].map(([caminho, tipo]) => ({ caminho, tipo }));
    const anterior = this._filaBookmarks || Promise.resolve();
    this._filaBookmarks = anterior.catch(() => {}).then(() => this.chamar("bookmarks", { favoritos: itens }, "POST"));
    return this._filaBookmarks;
  }

  abrirPainelFavoritos() {
    const texto = this.textos;
    const fundo = document.createElement("div");
    fundo.className = "we-fundo";
    fundo.innerHTML = `
      <div class="we-modal we-favoritos-modal" role="dialog" aria-modal="true" aria-labelledby="we-favoritos-titulo">
        <div class="we-modal-cabecalho">
          <h2 class="we-modal-titulo" id="we-favoritos-titulo">${texto['explorer.favoritesTitle']}</h2>
          <button class="we-modal-fechar" type="button" data-fechar-fav aria-label="${texto['ui.close']}" title="${texto['ui.close']}">×</button>
        </div>
        <div class="we-favoritos-abas" role="tablist" aria-label="${texto['explorer.favorites']}">
          <button type="button" role="tab" data-aba-fav="finder" aria-selected="true">${texto['explorer.finder']}</button>
          <button type="button" role="tab" data-aba-fav="favoritos" aria-selected="false">${texto['explorer.favoritesTab']}</button>
        </div>
        <div class="we-modal-topo" data-fav-local></div>
        <div class="we-modal-lista" data-fav-lista></div>
        <div class="we-modal-rodape">
          <span data-fav-contagem></span>
          <button type="button" data-fechar-fav>${texto['ui.close']}</button>
        </div>
      </div>`;
    this.appendChild(fundo);

    const lista = fundo.querySelector("[data-fav-lista]");
    const local = fundo.querySelector("[data-fav-local]");
    const contagem = fundo.querySelector("[data-fav-contagem]");
    const favoritos = new Map();
    let aba = "finder";
    let pastaAtual = this.raiz || "/";
    let pedido = 0;
    let pedidoBookmarks = 0;
    let favoritosCarregados = false;
    let erroFavoritos = null;

    const atualizarContagem = () => {
      if (erroFavoritos) contagem.textContent = `${texto['explorer.favoritesLoadError']} ${erroFavoritos}`;
      else contagem.textContent = this.textos['explorer.favoriteCount'].replace('{count}', favoritos.size);
    };

    const criarLinhaFinder = (item, caminho) => {
      const linha = document.createElement("div");
      linha.className = "we-fav-linha";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = favoritos.has(caminho);
      checkbox.disabled = !favoritosCarregados;
      checkbox.dataset.favCaminho = caminho;
      checkbox.dataset.favTipo = item.tipo;
      checkbox.setAttribute("aria-label", texto['explorer.addFavorite'] + ': ' + item.nome);
      const nome = document.createElement("button");
      nome.type = "button";
      nome.className = "we-fav-nome";
      nome.dataset.favAbrir = caminho;
      nome.dataset.favTipo = item.tipo;
      nome.textContent = item.nome + (item.tipo === "pasta" ? "/" : "");
      nome.title = caminho;
      linha.append(checkbox, nome);
      return linha;
    };

    const carregarFinder = async (caminho) => {
      const meuPedido = ++pedido;
      pastaAtual = caminho;
      local.textContent = caminho;
      lista.replaceChildren();
      const carregando = document.createElement("div");
      carregando.className = "we-fav-vazio";
      carregando.textContent = texto['ui.loading'];
      lista.appendChild(carregando);
      try {
        const resultado = await this.chamar("ls", { caminho });
        if (meuPedido !== pedido || aba !== "finder") return;
        pastaAtual = resultado.caminho;
        local.textContent = resultado.caminho;
        lista.replaceChildren();
        if (resultado.pai !== null) {
          const linhaPai = document.createElement("div");
          linhaPai.className = "we-fav-linha";
          const espaco = document.createElement("span");
          const subir = document.createElement("button");
          subir.type = "button";
          subir.className = "we-fav-nome";
          subir.dataset.favPasta = resultado.pai;
          subir.textContent = "..";
          linhaPai.append(espaco, subir);
          lista.appendChild(linhaPai);
        }
        const itensVisiveis = resultado.itens.filter((item) => this.mostrarOcultos || !item.oculto);
        for (const item of itensVisiveis) {
          lista.appendChild(criarLinhaFinder(item, this.juntar(resultado.caminho, item.nome)));
        }
        if (itensVisiveis.length === 0) {
          const vazio = document.createElement("div");
          vazio.className = "we-fav-vazio";
          vazio.textContent = texto['explorer.emptyFolder'];
          lista.appendChild(vazio);
        }
      } catch (err) {
        if (meuPedido !== pedido) return;
        lista.replaceChildren();
        const erro = document.createElement("div");
        erro.className = "we-fav-vazio";
        erro.textContent = err.message;
        lista.appendChild(erro);
      }
    };

    const mostrarFavoritos = () => {
      pedido++;
      local.textContent = this.textos['explorer.favorites'];
      lista.replaceChildren();
      if (erroFavoritos || !favoritosCarregados) {
        const estado = document.createElement("div");
        estado.className = "we-fav-vazio";
        estado.textContent = erroFavoritos ? texto['explorer.favoritesLoadError'] + ' ' + erroFavoritos : texto['explorer.loadingFavorites'];
        lista.appendChild(estado);
        return;
      }
      if (favoritos.size === 0) {
        const vazio = document.createElement("div");
        vazio.className = "we-fav-vazio";
        vazio.textContent = texto['explorer.noFavorites'];
        lista.appendChild(vazio);
        return;
      }
      for (const [caminho, tipo] of favoritos) {
        const linha = document.createElement("div");
        linha.className = "we-fav-linha";
        const marcador = document.createElement("span");
        marcador.textContent = tipo === "pasta" ? texto['ui.folder'] : texto['ui.file'];
        marcador.className = "we-pasta";
        marcador.title = tipo === "pasta" ? texto['ui.folder'] : texto['ui.file'];
        const caminhoItem = document.createElement("span");
        caminhoItem.className = "we-fav-caminho";
        caminhoItem.textContent = caminho;
        caminhoItem.title = caminho;
        const acoes = document.createElement("div");
        acoes.className = "we-fav-acoes";
        const abrir = document.createElement("button");
        abrir.type = "button";
        abrir.className = "we-fav-abrir";
        abrir.dataset.favAbrir = caminho;
        abrir.dataset.favTipo = tipo;
        abrir.textContent = texto['ui.open'];
        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "we-fav-remover";
        remover.dataset.favRemover = caminho;
        remover.textContent = "×";
        remover.title = texto['explorer.removeFavorite'];
        remover.setAttribute("aria-label", texto['explorer.removeFavoriteAccessible'] + ' ' + caminho);
        acoes.append(abrir, remover);
        linha.append(marcador, caminhoItem, acoes);
        lista.appendChild(linha);
      }
    };

    const sincronizarFavoritos = async () => {
      const meuPedido = ++pedidoBookmarks;
      favoritosCarregados = false;
      erroFavoritos = null;
      lista.querySelectorAll("[data-fav-caminho]").forEach((checkbox) => { checkbox.disabled = true; });
      atualizarContagem();
      if (aba === "favoritos") mostrarFavoritos();
      try {
        const itens = await this.lerFavoritos();
        if (meuPedido !== pedidoBookmarks) return;
        favoritos.clear();
        itens.forEach((tipo, caminho) => favoritos.set(caminho, tipo));
        favoritosCarregados = true;
        lista.querySelectorAll("[data-fav-caminho]").forEach((checkbox) => {
          checkbox.disabled = false;
          checkbox.checked = favoritos.has(checkbox.dataset.favCaminho);
        });
        atualizarContagem();
        if (aba === "favoritos") mostrarFavoritos();
      } catch (err) {
        if (meuPedido !== pedidoBookmarks) return;
        erroFavoritos = err.message;
        atualizarContagem();
        if (aba === "favoritos") mostrarFavoritos();
      }
    };

    const abrirFavorito = async (caminho, tipo) => {
      fundo.remove();
      if (tipo === "pasta") {
        if (!await this.guardarAutomaticamente()) return;
        try { await this.definirRaiz(caminho); } catch (err) { this.mostrarErro(err.message); }
        return;
      }
      await this.abrirFicheiro(caminho);
    };

    fundo.addEventListener("change", async (event) => {
      const checkbox = event.target.closest("[data-fav-caminho]");
      if (!checkbox || !favoritosCarregados) return;
      const caminho = checkbox.dataset.favCaminho;
      const tipoAnterior = favoritos.get(caminho);
      if (checkbox.checked) favoritos.set(checkbox.dataset.favCaminho, checkbox.dataset.favTipo);
      else favoritos.delete(checkbox.dataset.favCaminho);
      atualizarContagem();
      try {
        await this.guardarFavoritos(favoritos);
        erroFavoritos = null;
      } catch (err) {
        if (tipoAnterior) favoritos.set(caminho, tipoAnterior);
        else favoritos.delete(caminho);
        checkbox.checked = Boolean(tipoAnterior);
        erroFavoritos = err.message;
        this.mostrarErro(this.textos['explorer.saveFavoritesError'].replace('{error}', err.message));
      }
      atualizarContagem();
      if (aba === "favoritos") mostrarFavoritos();
    });

    fundo.addEventListener("click", async (event) => {
      const abaClicada = event.target.closest("[data-aba-fav]");
      if (abaClicada) {
        aba = abaClicada.dataset.abaFav;
        fundo.querySelectorAll("[data-aba-fav]").forEach((botao) => {
          botao.setAttribute("aria-selected", String(botao === abaClicada));
        });
        if (aba === "finder") await carregarFinder(pastaAtual);
        else await sincronizarFavoritos();
        return;
      }
      if (event.target.closest("[data-fechar-fav]") || event.target === fundo) { fundo.remove(); return; }
      const remover = event.target.closest("[data-fav-remover]");
      if (remover) {
        const caminho = remover.dataset.favRemover;
        const tipo = favoritos.get(caminho);
        favoritos.delete(caminho);
        atualizarContagem();
        try {
          await this.guardarFavoritos(favoritos);
          erroFavoritos = null;
          mostrarFavoritos();
        } catch (err) {
          if (tipo) favoritos.set(caminho, tipo);
          erroFavoritos = err.message;
          atualizarContagem();
          mostrarFavoritos();
          this.mostrarErro(this.textos['explorer.removeFavoriteError'].replace('{error}', err.message));
        }
        return;
      }
      const pasta = event.target.closest("[data-fav-pasta]");
      if (pasta) { await carregarFinder(pasta.dataset.favPasta); return; }
      const abrir = event.target.closest("[data-fav-abrir]");
      if (abrir) {
        if (aba === "finder" && abrir.dataset.favTipo === "pasta") {
          await carregarFinder(abrir.dataset.favAbrir);
        } else {
          await abrirFavorito(abrir.dataset.favAbrir, abrir.dataset.favTipo);
        }
      }
    });

    atualizarContagem();
    carregarFinder(pastaAtual);
    sincronizarFavoritos();
  }

  // ---------------------------------------------------------------------
  // MODAL "ABRIR PASTA": navega uma pasta de cada vez
  // ---------------------------------------------------------------------
  abrirModal(aoSelecionar = null) {
    const texto = this.textos;
    const fundo = document.createElement("div");
    fundo.className = "we-fundo";
    fundo.innerHTML = `
      <div class="we-modal" role="dialog" aria-modal="true" aria-labelledby="we-modal-titulo">
        <div class="we-modal-cabecalho">
          <h2 class="we-modal-titulo" id="we-modal-titulo">${aoSelecionar ? texto['framework.destination'] : texto['explorer.openFolder']}</h2>
          <button class="we-modal-fechar" type="button" data-m="cancelar" aria-label="${texto['ui.close']}" title="${texto['ui.close']}">×</button>
        </div>
        <div class="we-modal-topo"></div>
        <div class="we-modal-lista"></div>
        <div class="we-modal-rodape">
          <button data-m="cancelar">${texto['ui.cancel']}</button>
          <button data-m="abrir" class="we-primario">${aoSelecionar ? texto['ui.useFolder'] : texto['ui.openThisFolder']}</button>
        </div>
      </div>`;
    this.appendChild(fundo);

    const topo = fundo.querySelector(".we-modal-topo");
    const lista = fundo.querySelector(".we-modal-lista");
    let atual = this.raiz;
    let pai = null;
    let pedido = 0;

    const fechar = () => fundo.remove();

    const ir = async (caminho) => {
      const meu = ++pedido;
      lista.textContent = texto['ui.loading'];
      try {
        const r = await this.chamar("ls", { caminho: caminho });
        if (meu !== pedido) return;
        atual = r.caminho;
        pai = r.pai;
        topo.textContent = atual;
        lista.textContent = "";

        if (pai !== null) lista.appendChild(this.linhaModal("..", () => ir(pai)));
        for (const it of r.itens) {
          if (it.tipo !== "pasta") continue;
          if (it.oculto && !this.mostrarOcultos) continue;
          lista.appendChild(this.linhaModal(it.nome + "/", () => ir(this.juntar(atual, it.nome))));
        }
      } catch (err) {
        lista.textContent = err.message;
        this.mostrarErro(err.message);
      }
    };

    fundo.addEventListener("click", async (e) => {
      if (e.target === fundo) { fechar(); return; }
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.m === "cancelar") fechar();
      if (b.dataset.m === "abrir") {
        fechar();
        if (aoSelecionar) { await aoSelecionar(atual); return; }
        try { await this.definirRaiz(atual); } catch (err) { this.mostrarErro(err.message); }
      }
    });

    ir(atual);
  }

  linhaModal(texto, aoClicar) {
    const el = document.createElement("div");
    el.className = "we-item";
    const t = document.createElement("span");
    t.className = "we-pasta";
    t.textContent = texto;
    el.appendChild(t);
    el.addEventListener("click", aoClicar);
    return el;
  }
}

customElements.define("wroude-explorer", WroudeExplorer);