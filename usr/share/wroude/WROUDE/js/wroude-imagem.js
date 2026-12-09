const CSS_IMAGEM = `
wroude-imagem { display: block; width: 77vw; height: 86vh; box-sizing: border-box; }
wroude-imagem .wi-moldura {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 2.3vh 0;
  overflow: hidden;
  background: #191A1C;
  border-radius: 12px;
  box-shadow: inset 0 2px 4px rgba(255, 255, 255, 0.1),
    inset 2px 0 4px rgba(255, 255, 255, 0.1),
    inset -2px 0 4px rgba(255, 255, 255, 0.1),
    0 20px 30px -10px rgba(0, 0, 0, 0.25),
    0 4px 8px -2px rgba(0,  0, 0, 0.15),
    0 2px 4px rgba(0, 0, 0, 0.3765);
}
wroude-imagem img { display: block; width: 100%; height: 100%; object-fit: contain; }
`;

class WroudeImagem extends HTMLElement {
  static get observedAttributes() { return ['ii']; }

  connectedCallback() {
    if (!this.querySelector('img')) {
      const style = document.createElement('style');
      style.textContent = CSS_IMAGEM;
      const moldura = document.createElement('div');
      moldura.className = 'wi-moldura';
      const imagem = document.createElement('img');
      imagem.alt = '';
      imagem.draggable = false;
      moldura.appendChild(imagem);
      this.append(style, moldura);
    }
    this.atualizarImagem(this.getAttribute('ii'));
  }

  attributeChangedCallback(nome, antigo, novo) {
    if (nome === 'ii' && antigo !== novo) this.atualizarImagem(novo);
  }

  atualizarImagem(caminho) {
    const imagem = this.querySelector('img');
    if (!imagem) return;
    if (caminho) imagem.src = caminho;
    else imagem.removeAttribute('src');
  }
}

customElements.define('wroude-imagem', WroudeImagem);