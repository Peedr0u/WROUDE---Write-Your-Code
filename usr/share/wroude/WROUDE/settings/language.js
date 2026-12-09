const LANGUAGE_URL = new URL('./languages.json', import.meta.url);
const DEFAULT_LANGUAGE = 'en';
const HTML_LANGUAGES = { pt: 'pt-BR', en: 'en', fr: 'fr', es: 'es', de: 'de', it: 'it' };

let translations;
let loadingTranslations;
let preferences = { idioma: DEFAULT_LANGUAGE, wrap: false };
let idiomaGlobal = DEFAULT_LANGUAGE;
let preferenceSaveQueue = Promise.resolve();

export async function carregarTraducoes() {
  if (translations) return translations;
  if (!loadingTranslations) {
    loadingTranslations = fetch(LANGUAGE_URL)
      .then((response) => {
        if (!response.ok) throw new Error('Não foi possível carregar settings/languages.json.');
        return response.json();
      })
      .then((data) => {
        translations = data;
        return translations;
      });
  }
  return loadingTranslations;
}

export function idiomaAtual() {
  return idiomaGlobal;
}

export function atualizarIdiomaComponente(componente, antigo, novo) {
  if (antigo === novo || !novo || !componente.isConnected) return;
  componente._idiomaPronto = prepararIdiomaComponente(componente, novo)
    .then(() => componente.renderizarComIdioma?.())
    .catch((erro) => console.error(erro));
}

export async function prepararIdiomaComponente(componente, idioma = componente.getAttribute('lg') || idiomaGlobal) {
  const catalogo = await carregarTraducoes();
  const selecionado = Object.hasOwn(catalogo, idioma) ? idioma : DEFAULT_LANGUAGE;
  componente.dicionario = catalogo;
  componente.lang = selecionado;
  componente.textos = catalogo[selecionado] || catalogo[DEFAULT_LANGUAGE];
  return componente.textos;
}

export async function mudarLingua(idioma) {
  const catalogo = await carregarTraducoes();
  if (!Object.hasOwn(catalogo, idioma)) return false;

  idiomaGlobal = idioma;
  document.documentElement.lang = HTML_LANGUAGES[idioma] || idioma;
  const componentes = [];
  document.querySelectorAll('*').forEach((elemento) => {
    if (elemento.localName.includes('-') && !['wroude-jfsf', 'maquinaria-terminal'].includes(elemento.localName)) {
      componentes.push(elemento);
      elemento.setAttribute('lg', idioma);
    }
  });
  await Promise.all(componentes.map((componente) => componente._idiomaPronto).filter(Boolean));
  document.dispatchEvent(new CustomEvent('wroude:idioma-alterado', { detail: { idioma } }));
  return true;
}

export const definirIdioma = mudarLingua;

export async function consultarPreferencias(api, token) {
  const base = (api || './api').replace(/\/+$/, '');
  const resposta = await fetch(`${base}/settings.php`, { headers: { 'X-Wroude-Token': token || '' } });
  const dados = await resposta.json();
  if (!resposta.ok || dados.ok !== true) throw new Error(dados.erro || 'Não foi possível consultar settings.json.');
  return dados.preferencias;
}

export function guardarPreferencias(api, token, alteracoes) {
  const base = (api || './api').replace(/\/+$/, '');
  preferenceSaveQueue = preferenceSaveQueue.catch(() => {}).then(async () => {
    const resposta = await fetch(`${base}/settings.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Wroude-Token': token || '' },
      body: JSON.stringify(alteracoes),
    });
    const dados = await resposta.json();
    if (!resposta.ok || dados.ok !== true) throw new Error(dados.erro || 'Não foi possível guardar settings.json.');
    preferences = dados.preferencias;
    return preferences;
  });
  return preferenceSaveQueue;
}

export function preferenciasAtuais() {
  return { ...preferences };
}

export async function iniciarIdioma(api, token) {
  const catalogo = await carregarTraducoes();
  try {
    preferences = await consultarPreferencias(api, token);
  } catch (erro) {
    console.error(erro);
  }
  const guardado = preferences.idioma;
  const idioma = Object.hasOwn(catalogo, guardado) ? guardado : DEFAULT_LANGUAGE;
  preferences.idioma = idioma;
  preferences.wrap = preferences.wrap === true;
  await mudarLingua(idioma);
  return idioma;
}