import { atualizarIdiomaComponente, prepararIdiomaComponente } from '../settings/language.js';

const CSS_FRAMEWORKS = `
wroude-frameworks { display: block; font-family: monospace; color: #e2e8f0; }
wroude-frameworks *, wroude-frameworks *::before, wroude-frameworks *::after { box-sizing: border-box; }
wroude-frameworks [hidden] { display: none !important; }
wroude-frameworks button, wroude-frameworks input, wroude-frameworks select { font: inherit; }
wroude-frameworks button { cursor: pointer; }
wroude-frameworks button:focus-visible, wroude-frameworks input:focus-visible, wroude-frameworks select:focus-visible {
  outline: 2px solid #38bdf8; outline-offset: 2px; }
wroude-frameworks .wf-abrir { padding: 4px 12px; color: #bae6fd; background: #1e293b;
  border: 1px solid #334155; border-radius: 4px; font-size: 13px; }
wroude-frameworks .wf-abrir:hover { color: #38bdf8; border-color: #38bdf8; }
wroude-frameworks .wf-fundo, wroude-frameworks .wf-picker-fundo, wroude-frameworks .wf-confirm-fundo {
  position: fixed; inset: 0; z-index: 10010; display: flex; align-items: center; justify-content: center;
  padding: 20px; background: rgba(0, 0, 0, 0.78); }
wroude-frameworks .wf-modal { width: min(940px, 96vw); height: min(780px, 92vh); display: flex; flex-direction: column;
  overflow: hidden; color: #dfe4e0; background: #1a1c1c; border: 1px solid #3b403e; border-radius: 8px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.04); font: 13px/1.5 monospace; }
wroude-frameworks .wf-topo { min-height: 60px; padding: 0 20px; display: flex; align-items: center; gap: 12px;
  background: linear-gradient(180deg, #36383a, #2d2e30); border-bottom: 1px solid #47494a; }
wroude-frameworks .wf-titulo { margin: 0; color: #f1f5f9; font-size: 16px; font-weight: 600; }
wroude-frameworks .wf-topo small { color: #94a3b8; font-size: 10px; }
wroude-frameworks .wf-fechar { width: 28px; height: 28px; margin-left: auto; padding: 0; flex: 0 0 auto;
  color: #94a3b8; background: #292c2c; border: 1px solid #47494a; border-radius: 4px; font-size: 18px; line-height: 1; }
wroude-frameworks .wf-fechar:hover { color: #e2e8f0; background: #36383a; }
wroude-frameworks .wf-abas { min-height: 42px; padding: 0 8px; display: flex; gap: 0; overflow-x: auto;
  background: #191a1c; border-bottom: 1px solid #34383b; }
wroude-frameworks .wf-aba { position: relative; padding: 0 13px; flex: 0 0 auto; color: #94a3b8; background: transparent;
  border: 0; font-size: 11px; white-space: nowrap; }
wroude-frameworks .wf-aba:hover { color: #e2e8f0; }
wroude-frameworks .wf-aba[aria-selected="true"] { color: #38bdf8; font-weight: 600; }
wroude-frameworks .wf-aba[aria-selected="true"]::after { position: absolute; right: 12px; bottom: 0; left: 12px;
  height: 2px; background: #38bdf8; content: ""; }
wroude-frameworks .wf-separador { width: 1px; margin: 9px 5px; flex: 0 0 1px; background: #3b403e; }
wroude-frameworks .wf-categoria-topo { margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
wroude-frameworks .wf-categoria-topo h3 { margin: 0; color: #e2e8f0; font-size: 13px; }
wroude-frameworks .wf-tecnologias { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; }
wroude-frameworks .wf-tecnologia { width: 100%; min-height: 38px; padding: 0 14px; color: #cbd5e1; background: #202323;
  border: 1px solid #3b403e; border-left: 0; border-right: 0; border-radius: 0; font-size: 11px; text-align: left; }
wroude-frameworks .wf-tecnologia:hover { color: #38bdf8; background: #252a2e; border-color: #3b403e; }
wroude-frameworks .wf-checklist { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 12px; }
wroude-frameworks .wf-check { display: flex; align-items: center; gap: 7px; color: #cbd5e1; font-size: 10px; }
wroude-frameworks .wf-check input { width: 14px; height: 14px; margin: 0; padding: 0; accent-color: #38bdf8; }
wroude-frameworks .wf-conteudo { flex: 1; min-height: 0; overflow: auto; padding: 20px; }
wroude-frameworks .wf-config { display: grid; grid-template-columns: minmax(0, 1fr) minmax(220px, 0.72fr); gap: 20px; }
wroude-frameworks .wf-coluna { min-width: 0; display: grid; align-content: start; gap: 16px; }
wroude-frameworks .wf-bloco { padding: 0 0 16px; border-bottom: 1px solid #2d3330; }
wroude-frameworks .wf-bloco:last-child { padding-bottom: 0; border-bottom: 0; }
wroude-frameworks .wf-bloco-titulo { margin: 0 0 12px; color: #e2e8f0; font-size: 12px; font-weight: 600; }
wroude-frameworks .wf-campos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
wroude-frameworks .wf-campo { min-width: 0; display: grid; gap: 5px; color: #aab4bf; font-size: 11px; }
wroude-frameworks .wf-campo.wf-largo { grid-column: 1 / -1; }
wroude-frameworks .wf-campo input:not([type="checkbox"]), wroude-frameworks .wf-campo select { width: 100%; min-width: 0; height: 34px; padding: 0 9px;
  color: #e2e8f0; background: #111416; border: 1px solid #3b403e; border-radius: 4px; font-size: 11px; }
wroude-frameworks .wf-destino { display: flex; gap: 6px; }
wroude-frameworks .wf-destino input { flex: 1; }
wroude-frameworks .wf-botao { min-height: 32px; padding: 0 10px; color: #cbd5e1; background: #1e293b;
  border: 1px solid #334155; border-radius: 0; font-size: 11px; margin-bottom: 0.45vh; }
wroude-frameworks .wf-botao:hover:not(:disabled) { color: #38bdf8;  }
wroude-frameworks .wf-botao:disabled { opacity: 0.55; cursor: not-allowed; }
wroude-frameworks .wf-botao.wf-primario { min-height: 36px; color: #07131a; background: #38bdf8; border-color: #38bdf8; font-weight: 700; }
wroude-frameworks .wf-botao.wf-primario:hover:not(:disabled) { background: #7dd3fc; }
wroude-frameworks .wf-resumo { display: grid; gap: 7px; color: #94a3b8; font-size: 10px; }
wroude-frameworks .wf-resumo strong { color: #dbeafe; font-weight: 500; }
wroude-frameworks .wf-manager-linha { display: flex; align-items: end; gap: 7px; }
wroude-frameworks .wf-manager-linha .wf-campo { flex: 1; }
wroude-frameworks .wf-status-ferramenta { min-height: 16px; color: #94a3b8; font-size: 10px; }
wroude-frameworks .wf-campos > .wf-status-ferramenta { grid-column: 2; text-align: right; }
wroude-frameworks .wf-status-ferramenta.wf-ok { color: #86efac; }
wroude-frameworks .wf-status-ferramenta.wf-falta, wroude-frameworks .wf-status.wf-erro { color: #fca5a5; }
wroude-frameworks .wf-opcoes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
wroude-frameworks .wf-opcoes .wf-campo input[type="text"] { width: 100%; }
wroude-frameworks .wf-criar-linha { display: flex; align-items: center; gap: 10px; }
wroude-frameworks .wf-criar-linha .wf-botao { flex: 1; }
wroude-frameworks .wf-status { min-height: 18px; color: #94a3b8; font-size: 10px; }
wroude-frameworks .wf-ferramentas { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
wroude-frameworks .wf-tool { min-width: 0; padding: 11px 12px; display: flex; align-items: center; gap: 10px;
  background: #161818; border: 1px solid #34383b; border-radius: 0; }
wroude-frameworks .wf-tool-info { min-width: 0; flex: 1; display: grid; gap: 2px; }
wroude-frameworks .wf-tool-info strong { color: #dfe4e0; font-size: 11px; }
wroude-frameworks .wf-tool-info span { color: #94a3b8; font-size: 10px; }
wroude-frameworks .wf-ponto { width: 7px; height: 7px; flex: 0 0 7px; border-radius: 50%; background: #64748b; }
wroude-frameworks .wf-ponto.wf-online { background: #4ade80; }
wroude-frameworks .wf-guia-topo { margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
wroude-frameworks .wf-guia-topo h3 { margin: 0; color: #e2e8f0; font-size: 13px; }
wroude-frameworks .wf-sistemas { margin-bottom: 16px; display: flex; gap: 6px; border-bottom: 1px solid #34383b; }
wroude-frameworks .wf-sistema { min-height: 34px; padding: 0 12px; color: #94a3b8; background: transparent; border: 0; font-size: 11px; }
wroude-frameworks .wf-sistema[aria-selected="true"] { color: #38bdf8; border-bottom: 2px solid #38bdf8; }
wroude-frameworks .wf-guia-corpo { max-width: 760px; }
wroude-frameworks .wf-guia-nota { margin: 0 0 14px; color: #aab4bf; font-size: 11px; }
wroude-frameworks .wf-passos { margin: 0 0 16px; padding-left: 22px; color: #cbd5e1; font-size: 11px; }
wroude-frameworks .wf-passos li { margin: 0 0 8px; padding-left: 3px; }
wroude-frameworks .wf-comando { margin: 10px 0; padding: 9px 11px; overflow-x: auto; color: #bae6fd; background: #101213;
  border: 1px solid #34383b; border-radius: 4px; font-size: 11px; white-space: pre-wrap; overflow-wrap: anywhere; }
wroude-frameworks .wf-guia-link { display: inline-block; margin-top: 6px; color: #38bdf8; font-size: 11px; }
wroude-frameworks .wf-guia-link:hover { color: #7dd3fc; }
wroude-frameworks .wf-progresso { margin-top: 16px; padding: 12px 14px; background: #161818; border: 1px solid #34383b; border-radius: 4px; }
wroude-frameworks .wf-progresso-topo { margin-bottom: 7px; display: flex; justify-content: space-between; gap: 10px; color: #cbd5e1; font-size: 10px; }
wroude-frameworks .wf-trilho { height: 5px; overflow: hidden; background: #30363b; border-radius: 3px; }
wroude-frameworks .wf-barra { width: 0; height: 100%; background: #38bdf8; transition: width 180ms ease; }
wroude-frameworks .wf-logs { max-height: 150px; margin-top: 8px; padding: 8px 10px; overflow: auto; color: #aab4bf;
  background: #101213; border: 1px solid #292e31; border-radius: 3px; font-size: 10px; white-space: pre-wrap; overflow-wrap: anywhere; }
wroude-frameworks .wf-log { margin: 0 0 4px; }
wroude-frameworks .wf-log:last-child { margin-bottom: 0; }
wroude-frameworks .wf-rodape { min-height: 38px; padding: 0 16px; display: flex; align-items: center;
  color: #78847b; background: #161818; border-top: 1px solid #2d3330; font-size: 10px; }
wroude-frameworks .wf-picker, wroude-frameworks .wf-confirm { width: min(520px, 94vw); max-height: min(560px, 82vh); display: flex; flex-direction: column;
  overflow: hidden; color: #dfe4e0; background: #1a1c1c; border: 1px solid #3b403e; border-radius: 6px; box-shadow: 0 16px 40px rgba(0,0,0,.5); }
wroude-frameworks .wf-picker-topo, wroude-frameworks .wf-confirm-topo { min-height: 44px; padding: 0 14px; display: flex; align-items: center; color: #38bdf8;
  background: linear-gradient(180deg, #333636, #292c2c); border-bottom: 1px solid #3b403e; font-size: 12px; font-weight: 600; }
wroude-frameworks .wf-picker-path { padding: 8px 12px; overflow: hidden; color: #94a3b8; background: #161818; border-bottom: 1px solid #2d3330; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
wroude-frameworks .wf-picker-lista { min-height: 140px; flex: 1; overflow: auto; padding: 6px; }
wroude-frameworks .wf-picker-lista button { width: 100%; padding: 8px 10px; display: block; color: #cbd5e1; background: transparent; border: 0; border-radius: 3px; text-align: left; font-size: 11px; }
wroude-frameworks .wf-picker-lista button:hover { color: #38bdf8; background: #252a2e; }
wroude-frameworks .wf-picker-rodape { min-height: 48px; padding: 8px 12px; display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid #2d3330; }
wroude-frameworks .wf-confirm-body { padding: 16px; color: #cbd5e1; font-size: 12px; }
wroude-frameworks .wf-confirm-body p { margin: 0 0 12px; }
wroude-frameworks .wf-confirm-actions { padding: 0 16px 16px; display: flex; justify-content: flex-end; gap: 8px; }
@media (max-width: 680px) {
  wroude-frameworks .wf-fundo, wroude-frameworks .wf-picker-fundo, wroude-frameworks .wf-confirm-fundo { padding: 8px; }
  wroude-frameworks .wf-modal { width: 100%; height: 96vh; }
  wroude-frameworks .wf-topo { padding: 0 14px; }
  wroude-frameworks .wf-conteudo { padding: 14px; }
  wroude-frameworks .wf-config { grid-template-columns: 1fr; gap: 16px; }
  wroude-frameworks .wf-ferramentas { grid-template-columns: 1fr; }
  wroude-frameworks .wf-opcoes { grid-template-columns: 1fr; }
  wroude-frameworks .wf-tool { padding: 9px; }
}`;

const FRAMEWORKS = {
  react: { label: 'React', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [{ id: 'template', label: 'Linguagem', options: [['react-ts', 'TypeScript'], ['react', 'JavaScript']], value: 'react-ts' }] },
  vue: { label: 'Vue', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [{ id: 'template', label: 'Linguagem', options: [['vue-ts', 'TypeScript'], ['vue', 'JavaScript']], value: 'vue-ts' }] },
  angular: { label: 'Angular', managers: ['npm', 'pnpm', 'yarn'], fields: [{ id: 'style', label: 'Estilos', options: [['css', 'CSS'], ['scss', 'SCSS'], ['less', 'Less']], value: 'scss' }] },
  svelte: { label: 'SvelteKit', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [
    { id: 'template', label: 'Base', options: [['minimal', 'Minimal'], ['demo', 'Demonstração']], value: 'minimal' },
    { id: 'types', label: 'Linguagem', options: [['ts', 'TypeScript'], ['js', 'JavaScript']], value: 'ts' },
  ] },
  laravel: { label: 'Laravel', managers: ['composer'], fields: [{ id: 'database', label: 'Base de dados', options: [['sqlite', 'SQLite'], ['mysql', 'MySQL'], ['pgsql', 'PostgreSQL']], value: 'sqlite' }] },
  express: { label: 'Express', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [{ id: 'view', label: 'Motor de vistas', options: [['none', 'Sem motor'], ['ejs', 'EJS'], ['pug', 'Pug']], value: 'none' }] },
  fastapi: { label: 'FastAPI', managers: ['pip', 'uv', 'poetry'], fields: [{ id: 'database', label: 'Base de dados', options: [['sqlite', 'SQLite'], ['postgresql', 'PostgreSQL']], value: 'sqlite' }] },
  expo: { label: 'React Native · Expo', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [{ id: 'template', label: 'Template', options: [
    ['blank-typescript', 'Blank + TypeScript'], ['blank', 'Blank + JavaScript'], ['tabs', 'Navegação por abas'], ['with-router', 'Expo Router'],
  ], value: 'blank-typescript' }] },
  flutter: { label: 'Flutter', managers: ['flutter'], fields: [
    { id: 'template', label: 'Tipo de projeto', options: [['app', 'Aplicação'], ['package', 'Pacote Dart'], ['plugin', 'Plugin Flutter']], value: 'app' },
    { id: 'platforms', label: 'Plataformas', options: [['android,ios,web', 'Android, iOS e Web'], ['android,web', 'Android e Web'], ['android,ios,web,linux', 'Android, iOS, Web e Linux']], value: 'android,ios,web' },
    { id: 'organization', label: 'Organização (reverse DNS)', type: 'text', value: 'com.example' },
  ] },
  nativescript: { label: 'NativeScript', managers: ['npm', 'pnpm', 'yarn'], fields: [{ id: 'template', label: 'Template', options: [
    ['@nativescript/template-blank-ts', 'Blank + TypeScript'], ['@nativescript/template-blank-js', 'Blank + JavaScript'], ['@nativescript/template-tabs-ts', 'Abas + TypeScript'],
  ], value: '@nativescript/template-blank-ts' }] },
  blazor: { label: 'Blazor', managers: ['dotnet'], fields: [{ id: 'template', label: 'Tipo de aplicação', options: [['blazorwasm', 'Blazor WebAssembly'], ['blazor', 'Blazor Web App']], value: 'blazorwasm' }] },
  ktor: { label: 'Ktor', managers: ['ktor'], fields: [
    { id: 'engine', label: 'Servidor', source: 'ktorEngines', options: [], value: '' },
    { id: 'buildSystem', label: 'Build system', source: 'ktorBuildSystems', options: [], value: '' },
    { id: 'ktorVersion', label: 'Versão Ktor', source: 'ktorVersions', options: [], value: '' },
    { id: 'kotlinVersion', label: 'Versão Kotlin', source: 'kotlinVersions', options: [], value: '' },
    { id: 'configuration', label: 'Configuração', options: [['YAML', 'YAML'], ['HOCON', 'HOCON'], ['CODE', 'Código']], value: 'YAML' },
  ] },
  spring: { label: 'Spring Boot', managers: ['spring'], fields: [
    { id: 'buildTool', label: 'Build system', options: [['maven', 'Maven'], ['gradle', 'Gradle']], value: 'maven' },
    { id: 'language', label: 'Linguagem', source: 'springLanguages', options: [], value: 'java' },
    { id: 'bootVersion', label: 'Versão Spring Boot', source: 'springBootVersions', options: [], value: '' },
    { id: 'javaVersion', label: 'Versão Java', source: 'springJavaVersions', options: [], value: '' },
    { id: 'groupId', label: 'Group ID', type: 'text', value: 'com.example' },
    { id: 'dependencies', label: 'Dependências', type: 'checkboxes', source: 'springDependencies', options: [], value: [] },
  ] },
  aspnet: { label: 'ASP.NET Core', managers: ['dotnet'], fields: [{ id: 'template', label: 'Tipo de aplicação', options: [['webapi', 'Web API'], ['mvc', 'MVC'], ['webapp', 'Razor Pages']], value: 'webapi' }] },
  symfony: { label: 'Symfony', managers: ['composer'], fields: [{ id: 'template', label: 'Base', options: [['skeleton', 'Skeleton'], ['webapp', 'Aplicação Web']], value: 'skeleton' }] },
  nestjs: { label: 'NestJS', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [{ id: 'language', label: 'Linguagem', options: [['ts', 'TypeScript'], ['js', 'JavaScript']], value: 'ts' }] },
  fastify: { label: 'Fastify', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [{ id: 'language', label: 'Linguagem', options: [['ts', 'TypeScript'], ['js', 'JavaScript']], value: 'ts' }] },
  quarkus: { label: 'Quarkus', managers: ['quarkus'], fields: [{ id: 'language', label: 'Linguagem', options: [['java', 'Java']], value: 'java' }] },
  gin: { label: 'Gin', managers: ['go'], fields: [{ id: 'template', label: 'Estrutura', options: [['api', 'API REST'], ['minimal', 'Mínima']], value: 'api' }] },
  ionic: { label: 'Ionic', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [
    { id: 'framework', label: 'Interface', options: [['react', 'React'], ['angular', 'Angular'], ['vue', 'Vue']], value: 'react' },
    { id: 'template', label: 'Template', options: [['blank', 'Vazio'], ['tabs', 'Abas'], ['sidemenu', 'Menu lateral']], value: 'blank' },
  ] },
  avalonia: { label: 'Avalonia', managers: ['dotnet'], fields: [{ id: 'template', label: 'Tipo de projeto', options: [['app', 'Aplicação']], value: 'app' }] },
  tauri: { label: 'Tauri', managers: ['tauri'], fields: [{ id: 'template', label: 'Frontend', options: [['vanilla-ts', 'JavaScript / TypeScript'], ['react-ts', 'React + TypeScript'], ['vue-ts', 'Vue + TypeScript']], value: 'vanilla-ts' }] },
  electron: { label: 'Electron', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [{ id: 'template', label: 'Frontend', options: [['webpack', 'Webpack'], ['webpack-typescript', 'Webpack + TypeScript'], ['vite', 'Vite'], ['vite-typescript', 'Vite + TypeScript']], value: 'vite-typescript' }] },
  wails: { label: 'Wails', managers: ['wails'], fields: [{ id: 'template', label: 'Frontend', options: [['vanilla', 'Web simples']], value: 'vanilla' }] },
  neutralino: { label: 'Neutralino', managers: ['npm', 'pnpm', 'yarn', 'bun'], fields: [{ id: 'template', label: 'Frontend', options: [['vanilla', 'Web simples'], ['react', 'React'], ['vue', 'Vue']], value: 'vanilla' }] },
  qt: { label: 'Qt', managers: ['qt'], fields: [{ id: 'template', label: 'Interface', options: [['widgets', 'Qt Widgets'], ['quick', 'Qt Quick / QML']], value: 'widgets' }] },
};

const CATEGORIAS = [
  { id: 'web', label: 'Web', frameworks: ['react', 'vue', 'angular', 'svelte', 'blazor'] },
  { id: 'backend', label: 'Backend', frameworks: ['ktor', 'spring', 'express', 'laravel', 'aspnet', 'symfony', 'nestjs', 'fastify', 'quarkus', 'gin', 'fastapi'] },
  { id: 'mobile', label: 'Mobile', frameworks: ['flutter', 'nativescript', 'expo', 'ionic', 'avalonia'] },
  { id: 'desktop', label: 'Desktop', frameworks: ['tauri', 'electron', 'flutter', 'wails', 'avalonia', 'neutralino', 'qt'] },
];

const NOMES_GERENCIADORES = {
  npm: 'npm + Node.js', pnpm: 'pnpm', yarn: 'Yarn', bun: 'Bun', composer: 'Composer + PHP',
  pip: 'pip + Python', uv: 'uv', poetry: 'Poetry', opencode: 'OpenCode', flutter: 'Flutter SDK',
  'arduino-cli': 'Arduino CLI',
  dotnet: '.NET SDK', gradle: 'Gradle + JDK', go: 'Go', spring: 'Java + Spring Initializr', ktor: 'Java + Ktor Generator',
  quarkus: 'Java + Quarkus CLI', wails: 'Go + Node.js + Wails v3 CLI', tauri: 'Node.js + Rust', qt: 'CMake + Qt',
};

const GUIAS_INSTALACAO = {
  'arduino-cli': {
    nome: 'Arduino CLI', docs: 'https://docs.arduino.cc/arduino-cli/installation/',
    linux: { comandos: ['mkdir -p "$HOME/.local/bin" && curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | BINDIR="$HOME/.local/bin" sh'], links: [{ url: 'https://docs.arduino.cc/arduino-cli/installation/' }] },
    macos: { comandos: ['brew install arduino-cli'], links: [{ url: 'https://docs.arduino.cc/arduino-cli/installation/' }] },
    windows: { links: [{ url: 'https://docs.arduino.cc/arduino-cli/installation/' }] },
  },
  composer: {
    nome: 'Composer', docs: 'https://getcomposer.org/download/',
    linux: { comandos: ['sudo apt update && sudo apt install php-cli curl unzip'] },
    macos: { comandos: ['brew install php composer'] },
    windows: { links: [{ url: 'https://getcomposer.org/Composer-Setup.exe' }, { url: 'https://windows.php.net/download/' }] },
  },
  pip: {
    nome: 'pip', docs: 'https://pip.pypa.io/en/stable/installation/',
    linux: { comandos: ['sudo apt update && sudo apt install python3 python3-pip python3-venv', 'python3 -m ensurepip --upgrade'] },
    macos: { comandos: ['python3 -m ensurepip --upgrade'] },
    windows: { comandos: ['py -m ensurepip --upgrade'], links: [{ url: 'https://www.python.org/downloads/' }] },
  },
  uv: {
    nome: 'uv', docs: 'https://docs.astral.sh/uv/getting-started/installation/',
    linux: { comandos: ['curl -LsSf https://astral.sh/uv/install.sh | sh'] },
    macos: { comandos: ['brew install uv', 'curl -LsSf https://astral.sh/uv/install.sh | sh'] },
    windows: { comandos: ['winget install --id=astral-sh.uv -e'] },
  },
  poetry: {
    nome: 'Poetry', docs: 'https://python-poetry.org/docs/#installation',
    linux: { comandos: ['pipx install poetry'] },
    macos: { comandos: ['brew install pipx', 'pipx ensurepath', 'pipx install poetry'] },
    windows: { comandos: ['py -m pip install --user pipx', 'py -m pipx ensurepath', 'pipx install poetry'], links: [{ url: 'https://www.python.org/downloads/' }] },
  },
  opencode: {
    nome: 'OpenCode', docs: 'https://opencode.ai/docs/',
    linux: { comandos: ['mkdir -p "$HOME/.local/bin"', 'npm config set prefix "$HOME/.local"', 'echo \'export PATH="$HOME/.local/bin:$PATH"\' >> "$HOME/.bashrc"', 'source "$HOME/.bashrc"', 'npm install --global opencode-ai'] },
    macos: { comandos: ['mkdir -p "$HOME/.local/bin"', 'npm config set prefix "$HOME/.local"', 'echo \'export PATH="$HOME/.local/bin:$PATH"\' >> "$HOME/.zshrc"', 'source "$HOME/.zshrc"', 'npm install --global opencode-ai'] },
    windows: { comandos: ['npm install --global opencode-ai'] },
  },
  flutter: {
    nome: 'Flutter SDK', docs: 'https://docs.flutter.dev/install/manual',
    linux: { comandos: ['sudo snap install flutter --classic'], links: [{ url: 'https://snapcraft.io/docs/installing-snapd' }, { url: 'https://snapcraft.io/flutter' }] },
    macos: { links: [{ url: 'https://docs.flutter.dev/install/macos' }] },
    windows: { links: [{ url: 'https://docs.flutter.dev/install/windows' }] },
  },
      spring: {
        nome: 'Java + Spring Initializr', docs: 'https://start.spring.io/',
        linux: { links: [{ url: 'https://adoptium.net/temurin/releases/' }, { url: 'https://start.spring.io/' }] },
        macos: { comandos: ['brew install --cask temurin'], links: [{ url: 'https://start.spring.io/' }] },
        windows: { links: [{ url: 'https://adoptium.net/temurin/releases/' }, { url: 'https://start.spring.io/' }] },
      },
      ktor: {
        nome: 'Java + Ktor Generator', docs: 'https://start.ktor.io/',
        linux: { links: [{ url: 'https://start.ktor.io/' }] },
        macos: { comandos: ['brew install --cask temurin'], links: [{ url: 'https://start.ktor.io/' }] },
        windows: { links: [{ url: 'https://start.ktor.io/' }] },
      },
      quarkus: {
        nome: 'Java + Quarkus CLI', docs: 'https://quarkus.io/guides/cli-tooling',
        linux: { links: [{ url: 'https://quarkus.io/guides/cli-tooling' }] },
        macos: { links: [{ url: 'https://quarkus.io/guides/cli-tooling' }] },
        windows: { links: [{ url: 'https://quarkus.io/guides/cli-tooling' }] },
      },
  dotnet: {
    nome: '.NET SDK', docs: 'https://learn.microsoft.com/dotnet/core/install/',
    linux: { links: [{ url: 'https://learn.microsoft.com/dotnet/core/install/linux' }] },
    macos: { comandos: ['brew install --cask dotnet-sdk'], links: [{ url: 'https://learn.microsoft.com/dotnet/core/install/macos' }] },
    windows: { links: [{ url: 'https://learn.microsoft.com/dotnet/core/install/windows' }] },
  },
  gradle: {
    nome: 'Gradle + JDK', docs: 'https://gradle.org/install/',
    linux: { comandos: ['sudo apt install default-jdk gradle'], links: [{ url: 'https://gradle.org/install/' }] },
    macos: { comandos: ['brew install gradle'], links: [{ url: 'https://gradle.org/install/' }] },
    windows: { comandos: ['winget install Gradle.Gradle'], links: [{ url: 'https://gradle.org/install/' }] },
  },
  go: {
    nome: 'Go', docs: 'https://go.dev/doc/install',
    linux: { comandos: ['sudo apt install golang-go'], links: [{ url: 'https://go.dev/doc/install' }] },
    macos: { comandos: ['brew install go'], links: [{ url: 'https://go.dev/doc/install' }] },
    windows: { comandos: ['winget install GoLang.Go'], links: [{ url: 'https://go.dev/doc/install' }, { url: 'https://wails.io/docs/gettingstarted/installation' }] },
  },
  wails: {
    nome: 'Go + Node.js + Wails v3 CLI', docs: 'https://wails.io/quick-start/installation',
    linux: { links: [{ url: 'https://wails.io/quick-start/installation' }] },
    macos: { comandos: ['xcode-select --install'], links: [{ url: 'https://wails.io/quick-start/installation' }] },
    windows: { links: [{ url: 'https://wails.io/quick-start/installation' }] },
  },
  tauri: {
    nome: 'Node.js + Rust (Tauri)', docs: 'https://v2.tauri.app/start/prerequisites/',
    linux: { links: [{ url: 'https://v2.tauri.app/start/prerequisites/' }, { url: 'https://www.rust-lang.org/tools/install' }] },
    macos: { comandos: ['xcode-select --install'], links: [{ url: 'https://v2.tauri.app/start/prerequisites/' }] },
    windows: { links: [{ url: 'https://v2.tauri.app/start/prerequisites/' }, { url: 'https://www.rust-lang.org/tools/install' }] },
  },
  qt: {
    nome: 'CMake + Qt', docs: 'https://doc.qt.io/qt-6/gettingstarted.html',
    linux: { links: [{ url: 'https://doc.qt.io/qt-6/gettingstarted.html' }] },
    macos: { links: [{ url: 'https://doc.qt.io/qt-6/gettingstarted.html' }] },
    windows: { links: [{ url: 'https://doc.qt.io/qt-6/gettingstarted.html' }] },
  },
};

class WroudeFrameworks extends HTMLElement {
  static get observedAttributes() { return ['lg']; }

  attributeChangedCallback(nome, antigo, novo) {
    if (nome === 'lg') atualizarIdiomaComponente(this, antigo, novo);
  }

  connectedCallback() {
    if (this._iniciado) return;
    this._iniciado = true;
    this.operacaoAtiva = false;
    this.operacaoConcluida = false;
    this.estado = { framework: 'react', categoria: 'web', nome: 'meu-app', destino: '', opcoes: {} };
    this.injetarEstilos();
    this._idiomaPronto = prepararIdiomaComponente(this).then(() => this.renderizarComIdioma());
  }

  renderizarComIdioma() {
    if (this.operacaoAtiva && this.fundo) {
      this._idiomaPendente = true;
      return;
    }
    const texto = this.textos;
    const estavaAberto = this.fundo && !this.fundo.hidden;
    const statusAnterior = this.rodape?.textContent;
    const statusKey = this.rodape?.dataset.i18nKey;
    this.innerHTML = `
      <button class="wf-abrir" type="button"><img src="./WROUDE%20ICON%20BUTTONS/framework.svg" alt="">${texto['framework.newProject']}</button>
      <div class="wf-fundo" hidden>
        <div class="wf-modal" role="dialog" aria-modal="true" aria-labelledby="wf-titulo">
          <div class="wf-topo"><h2 class="wf-titulo" id="wf-titulo">${texto['framework.createProject']}</h2><small>${texto['framework.officialGenerators']}</small>
            <button class="wf-fechar" type="button" aria-label="${texto['ui.close']}" title="${texto['ui.closeEsc']}">×</button></div>
          <nav class="wf-abas" role="tablist" aria-label="${texto['ui.projectCategories']}"></nav>
          <div class="wf-conteudo"><div class="wf-painel"></div>
            <div class="wf-progresso" hidden><div class="wf-progresso-topo"><span class="wf-progresso-texto">${texto['ui.preparing']}</span><span class="wf-percentual">0%</span></div>
              <div class="wf-trilho" role="progressbar" aria-label="${texto['ui.createProgress']}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="wf-barra"></div></div>
              <div class="wf-logs" role="log" aria-live="polite"></div></div>
          </div>
          <footer class="wf-rodape" aria-live="polite">${texto['ui.ready']}</footer>
        </div>
      </div>
      <div class="wf-picker-fundo" hidden><div class="wf-picker" role="dialog" aria-modal="true" aria-labelledby="wf-picker-titulo">
        <div class="wf-picker-topo" id="wf-picker-titulo">${texto['ui.selectDestination']}</div><div class="wf-picker-path"></div>
        <div class="wf-picker-lista"></div><div class="wf-picker-rodape">
          <button class="wf-botao" type="button" data-picker="cancelar">${texto['ui.cancel']}</button>
          <button class="wf-botao wf-primario" type="button" data-picker="selecionar">${texto['ui.useFolder']}</button>
        </div></div></div>
      <div class="wf-confirm-fundo" hidden><div class="wf-confirm" role="alertdialog" aria-modal="true" aria-labelledby="wf-confirm-titulo">
        <div class="wf-confirm-topo" id="wf-confirm-titulo">${texto['ui.installTool']}</div><div class="wf-confirm-body"><p class="wf-confirm-texto"></p></div>
        <div class="wf-confirm-actions"><button class="wf-botao" type="button" data-confirmar="nao">${texto['ui.cancel']}</button>
          <button class="wf-botao wf-primario" type="button" data-confirmar="sim">${texto['ui.install']}</button></div></div></div>`;
    this.fundo = this.querySelector('.wf-fundo');
    this.painel = this.querySelector('.wf-painel');
    this.rodape = this.querySelector('.wf-rodape');
    this.injetarEstilos();
    this.configurarEventos();
    this.criarAbas();
    this.fundo.hidden = !estavaAberto;
    if (this.estado.categoria === 'ferramentas') {
      if (this.guiaAtual && this.sistemaAtual) this.renderizarGuia();
      else this.renderizarFerramentas();
    } else if (estavaAberto) this.selecionarCategoria(this.estado.categoria);
    else this.renderizarFramework();
    if (statusKey) this.mensagem(statusKey);
    else if (statusAnterior && statusAnterior !== texto['ui.ready']) this.rodape.textContent = statusAnterior;
  }

  injetarEstilos() {
    if (document.getElementById('wroude-frameworks-css')) return;
    const style = document.createElement('style');
    style.id = 'wroude-frameworks-css';
    style.textContent = CSS_FRAMEWORKS;
    document.head.appendChild(style);
  }

  get apiUrl() { return (this.getAttribute('api') || 'http://127.0.0.1:8283/api').replace(/\/+$/, ''); }
  get apiToken() { return this.getAttribute('token') || ''; }

  async api(dados) {
    const resposta = await fetch(this.apiUrl + '/frameworks.php', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Wroude-Token': this.apiToken },
      body: JSON.stringify(dados),
    });
    let json;
    try { json = await resposta.json(); } catch { throw new Error('resposta inválida do servidor'); }
    if (!resposta.ok || json.ok !== true) throw new Error(json.erro || 'operação falhou');
    return json;
  }

  configurarEventos() {
    if (this._tecla) document.removeEventListener('keydown', this._tecla);
    this.querySelector('.wf-abrir').addEventListener('click', () => this.abrir());
    this.querySelector('.wf-fechar').addEventListener('click', () => this.fechar());
    this.fundo = this.querySelector('.wf-fundo');
    this.fundo.addEventListener('click', (event) => { if (event.target === this.fundo) this.fechar(); });
    this.querySelector('.wf-abas').addEventListener('click', (event) => {
      const aba = event.target.closest('[data-categoria]');
      if (!aba) return;
      if (aba.dataset.categoria === 'ferramentas') this.selecionarFerramentas();
      else this.selecionarCategoria(aba.dataset.categoria);
    });
    this.painel = this.querySelector('.wf-painel');
    this.painel.addEventListener('click', (event) => this.acaoPainel(event));
    this.painel.addEventListener('change', (event) => this.alterarCampo(event));
    this.painel.addEventListener('input', (event) => this.alterarCampo(event));
    this.querySelector('.wf-picker-fundo').addEventListener('click', (event) => this.acaoPicker(event));
    this.querySelector('.wf-confirm-fundo').addEventListener('click', (event) => {
      const botao = event.target.closest('[data-confirmar]');
      if (botao) this.resolverConfirmacao(botao.dataset.confirmar === 'sim');
    });
    this._tecla = (event) => {
      if (event.key === 'Escape') {
        if (!this.querySelector('.wf-confirm-fundo').hidden) this.resolverConfirmacao(false);
        else if (!this.querySelector('.wf-picker-fundo').hidden) this.fecharPicker();
        else if (!this.fundo.hidden) this.fechar();
      }
    };
    document.addEventListener('keydown', this._tecla);
  }

  disconnectedCallback() { if (this._tecla) document.removeEventListener('keydown', this._tecla); }

  criarAbas() {
    const nav = this.querySelector('.wf-abas');
    nav.textContent = '';
    for (const categoria of CATEGORIAS) {
      const button = document.createElement('button');
      button.className = 'wf-aba'; button.type = 'button'; button.role = 'tab';
      button.dataset.categoria = categoria.id; button.textContent = this.textoCategoria(categoria);
      nav.appendChild(button);
    }
    const separator = document.createElement('span'); separator.className = 'wf-separador'; separator.setAttribute('aria-hidden', 'true');
    nav.appendChild(separator);
    const tools = document.createElement('button'); tools.className = 'wf-aba'; tools.type = 'button'; tools.role = 'tab';
    tools.dataset.categoria = 'ferramentas'; tools.textContent = this.textos['ui.tools']; nav.appendChild(tools);
  }

  textoCategoria(categoria) {
    const chaves = { backend: 'framework.categoryBackend', mobile: 'framework.categoryMobile', desktop: 'framework.categoryDesktop' };
    return this.textos[chaves[categoria.id]] || categoria.label;
  }

  textoCampo(rotulo) {
    const chaves = {
      Linguagem: 'framework.language', Estilos: 'framework.styles', Base: 'framework.base',
      'Base de dados': 'framework.database', 'Motor de vistas': 'framework.viewEngine', Template: 'framework.template',
      'Tipo de projeto': 'framework.projectType', 'Tipo de aplicação': 'framework.applicationType', Plataformas: 'framework.platforms',
      'Organização (reverse DNS)': 'framework.organization', Servidor: 'framework.server', 'Build system': 'framework.buildSystem',
      'Versão Ktor': 'framework.ktorVersion', 'Versão Kotlin': 'framework.kotlinVersion', Configuração: 'framework.configuration',
      'Versão Spring Boot': 'framework.springVersion', 'Versão Java': 'framework.javaVersion', Dependências: 'framework.dependencies',
      Estrutura: 'framework.structure', Interface: 'framework.interface', Frontend: 'framework.frontend',
    };
    return this.textos[chaves[rotulo]] || rotulo;
  }

  abrir() {
    this.fundo.hidden = false;
    this.querySelector('.wf-fechar').focus();
    this.carregarDestinoInicial();
    this.selecionarCategoria(this.estado.categoria || 'web');
  }

  fechar() {
    this.limparProgressoConcluido();
    this.fundo.hidden = true;
  }

  limparProgressoConcluido() {
    if (this.operacaoAtiva || !this.operacaoConcluida) return;
    const progresso = this.querySelector('.wf-progresso');
    progresso.hidden = true;
    this.querySelector('.wf-logs').textContent = '';
    this.querySelector('.wf-barra').style.width = '0%';
    this.querySelector('.wf-percentual').textContent = '0%';
    this.querySelector('.wf-trilho').setAttribute('aria-valuenow', '0');
    this.querySelector('.wf-progresso-texto').textContent = this.textos['ui.preparing'];
    this.operacaoConcluida = false;
  }

  async carregarDestinoInicial() {
    if (this.estado.destino) return;
    try {
      const resposta = await fetch(this.apiUrl + '/home.php', { headers: { 'X-Wroude-Token': this.apiToken } });
      const dados = await resposta.json();
      if (resposta.ok && dados.ok && !this.estado.destino) {
        this.estado.destino = dados.caminho;
        const input = this.painel.querySelector('[name="destino"]');
        if (input) input.value = this.estado.destino;
      }
    } catch (erro) { this.mensagem(erro.message, true); }
  }

  selecionarFramework(id) {
    if (this.operacaoAtiva) return;
    if (!FRAMEWORKS[id]) return;
    this.limparProgressoConcluido();
    this.estado.framework = id;
    if (!CATEGORIAS.find((categoria) => categoria.id === this.estado.categoria)?.frameworks.includes(id)) {
      this.estado.categoria = CATEGORIAS.find((categoria) => categoria.frameworks.includes(id))?.id || 'web';
    }
    this.atualizarCategoriaSelecionada();
    this.renderizarFramework();
    this.verificarGerenciador(false);
    if (id === 'spring' || id === 'ktor') this.carregarMetadataFramework(id);
  }

  async carregarMetadataFramework(id) {
    try {
      const resposta = await this.api({ acao: 'metadata', framework: id });
      if (this.estado.framework !== id || !this.painel.querySelector('.wf-config')) return;
      if (!this.estado.metadata) this.estado.metadata = {};
      this.estado.metadata[id] = resposta.metadata;
      this.renderizarFramework();
    } catch (erro) {
      if (this.estado.framework === id) this.mensagem(erro.message, true);
    }
  }

  atualizarCategoriaSelecionada() {
    this.querySelectorAll('.wf-aba').forEach((botao) => {
      botao.setAttribute('aria-selected', String(botao.dataset.categoria === this.estado.categoria));
    });
  }

  selecionarCategoria(id) {
    if (this.operacaoAtiva) return;
    const categoria = CATEGORIAS.find((item) => item.id === id);
    if (!categoria) return;
    this.limparProgressoConcluido();
    this.estado.categoria = id;
    this.atualizarCategoriaSelecionada();
    this.renderizarCategoria(categoria);
  }

  renderizarCategoria(categoria) {
    const rotulo = this.textoCategoria(categoria);
    const botoes = categoria.frameworks.map((id) => {
      const info = FRAMEWORKS[id];
      return `<button class="wf-tecnologia" type="button" data-framework="${id}">${info.label}</button>`;
    }).join('');
    this.painel.innerHTML = `<section aria-labelledby="wf-categoria-titulo">
      <div class="wf-categoria-topo"><h3 id="wf-categoria-titulo">${rotulo}</h3></div>
      <div class="wf-tecnologias">${botoes}</div></section>`;
    this.painel.querySelector('.wf-tecnologias').addEventListener('click', (event) => {
      const botao = event.target.closest('[data-framework]');
      if (botao) this.selecionarFramework(botao.dataset.framework);
    });
  }

  selecionarFerramentas() {
    if (this.operacaoAtiva) return;
    this.limparProgressoConcluido();
    this.estado.categoria = 'ferramentas';
    this.atualizarCategoriaSelecionada();
    this.renderizarFerramentas();
  }

  renderizarFramework() {
    const texto = this.textos;
    const info = FRAMEWORKS[this.estado.framework];
    if (!info) return;
    if (!this.estado.gerenciadores) this.estado.gerenciadores = {};
    if (!info.managers.includes(this.estado.gerenciadores[this.estado.framework])) this.estado.gerenciadores[this.estado.framework] = info.managers[0];
    if (!this.estado.opcoes[this.estado.framework]) this.estado.opcoes[this.estado.framework] = {};
    const opcoes = this.estado.opcoes[this.estado.framework];
        const metadata = this.estado.metadata?.[this.estado.framework] || {};
        const opcoesDinamicas = {
          springBootVersions: metadata.bootVersions, springLanguages: metadata.languages,
          springJavaVersions: metadata.javaVersions, springDependencies: metadata.dependencies,
          ktorEngines: metadata.engine?.options, ktorBuildSystems: metadata.build_system?.options,
          ktorVersions: metadata.ktor_version?.options, kotlinVersions: metadata.kotlin_version?.options,
        };
        const padroesDinamicos = {
          springBootVersions: metadata.bootVersionDefault, springLanguages: metadata.languageDefault || 'java',
          springJavaVersions: metadata.javaVersionDefault, ktorEngines: metadata.engine?.default_id,
          ktorBuildSystems: metadata.build_system?.default_id, ktorVersions: metadata.ktor_version?.default_id,
          kotlinVersions: metadata.kotlin_version?.default_id,
        };
    const managerOptions = info.managers.map((id) => `<option value="${id}" ${id === this.estado.gerenciadores[this.estado.framework] ? 'selected' : ''}>${NOMES_GERENCIADORES[id]}</option>`).join('');
    const optionFields = info.fields.map((field) => {
      const rawChoices = field.source ? opcoesDinamicas[field.source] || [] : field.options || [];
      const choices = rawChoices.map((choice) => Array.isArray(choice) ? choice : [choice.id, choice.name || choice.id]);
      const value = Object.prototype.hasOwnProperty.call(opcoes, field.id) ? opcoes[field.id] : (field.value || padroesDinamicos[field.source] || '');
      if (field.type === 'text') {
        return `<label class="wf-campo">${this.textoCampo(field.label)}<input type="text" name="opt:${field.id}" maxlength="100" value="${this.escapar(value)}"></label>`;
      }
      if (field.type === 'checkboxes') {
        const selected = Array.isArray(value) ? value : [];
        const checkboxes = choices.map(([id, label]) => `<label class="wf-check"><input type="checkbox" name="opt:${field.id}" value="${this.escapar(id)}" ${selected.includes(id) ? 'checked' : ''}><span>${this.escapar(label)}</span></label>`).join('');
        return `<div class="wf-campo"><span>${this.textoCampo(field.label)}</span><div class="wf-checklist">${checkboxes || `<span>${texto['ui.loading']}</span>`}</div></div>`;
      }
      const optionHtml = choices.map(([id, label]) => `<option value="${this.escapar(id)}" ${id === value ? 'selected' : ''}>${this.escapar(label)}</option>`).join('');
      return `<label class="wf-campo">${this.textoCampo(field.label)}<select name="opt:${field.id}">${optionHtml || `<option value="">${texto['ui.loading']}</option>`}</select></label>`;
    }).join('');
    this.painel.innerHTML = `<div class="wf-categoria-topo"><h3>${info.label}</h3>
        <button class="wf-botao" type="button" data-acao="voltar-categoria">${texto['ui.back']} ${this.textoCategoria(CATEGORIAS.find((categoria) => categoria.id === this.estado.categoria) || { id: 'web', label: 'Web' })}</button></div>
      <div class="wf-config">
      <div class="wf-coluna">
        <div class="wf-bloco"><h3 class="wf-bloco-titulo">${texto['framework.newProject']} · ${info.label}</h3>
          <div class="wf-campos">
            <label class="wf-campo">${texto['framework.projectName']}<input name="nome" maxlength="63" value="${this.escapar(this.estado.nome)}" autocomplete="off" placeholder="meu-app"></label>
            <div class="wf-campo"><span>${texto['framework.manager']}</span><div class="wf-manager-linha"><select name="gerenciador">${managerOptions}</select>
              <button class="wf-botao" type="button" data-acao="verificar-gerenciador">${texto['framework.verify']}</button></div>
</div>
              <span class="wf-status-ferramenta">${texto['framework.pending']}</span>
            <label class="wf-campo wf-largo">${texto['framework.destination']}<div class="wf-destino"><input name="destino" value="${this.escapar(this.estado.destino)}" placeholder="${texto['framework.selectFolder']}">
              <button class="wf-botao" type="button" data-acao="procurar">${texto['ui.search']}</button></div></label>
          </div>
        </div>
        ${info.fields.length ? `<div class="wf-bloco"><h3 class="wf-bloco-titulo">${texto['framework.customization']}</h3><div class="wf-opcoes">${optionFields}</div></div>` : ''}
      </div>
      <div class="wf-coluna">
        <div class="wf-bloco"><h3 class="wf-bloco-titulo">${texto['framework.summary']}</h3><div class="wf-resumo">
          <div>Framework: <strong>${info.label}</strong></div><div>${texto['framework.manager']}: <strong class="wf-resumo-manager">${NOMES_GERENCIADORES[this.estado.gerenciadores[this.estado.framework]]}</strong></div>
          <div>${texto['framework.destination']}: <strong class="wf-resumo-destino">${this.escapar(this.estado.destino || texto['ui.loading'])}</strong></div></div>
        </div>
        <div class="wf-bloco"><h3 class="wf-bloco-titulo">${texto['framework.requirements']}</h3><p class="wf-status-ferramenta">${texto['framework.prerequisitesHint']}</p></div>
        <div class="wf-criar-linha"><button class="wf-botao wf-primario" type="button" data-acao="criar">${texto['framework.create']}</button></div>
        <div class="wf-status" role="status"></div>
      </div>
    </div>`;
  }

  renderizarFerramentas() {
    const texto = this.textos;
    this.painel.innerHTML = `<div class="wf-bloco"><h3 class="wf-bloco-titulo">${texto['ui.developmentTools']}</h3>
      <p class="wf-status-ferramenta">${texto['framework.toolsDescription']}</p>
      <button class="wf-botao" type="button" data-acao="verificar-todos">${texto['framework.checkAll']}</button>
      <div class="wf-ferramentas" aria-live="polite"></div></div>`;
    this.verificarTodas();
  }

  async verificarTodas() {
    const destino = this.painel.querySelector('.wf-ferramentas');
    if (!destino) return;
    destino.textContent = this.textos['framework.checking'];
    try {
      const resposta = await this.api({ acao: 'check', gerenciador: 'all' });
      destino.textContent = '';
      for (const [id, estado] of Object.entries(resposta.gerenciadores)) {
        const linha = document.createElement('div'); linha.className = 'wf-tool';
        const ponto = document.createElement('span'); ponto.className = 'wf-ponto' + (estado.instalado ? ' wf-online' : '');
        const texto = document.createElement('div'); texto.className = 'wf-tool-info';
        const nome = document.createElement('strong'); nome.textContent = NOMES_GERENCIADORES[id] || id;
        const detalhe = document.createElement('span'); detalhe.textContent = estado.instalado
          ? this.textos['ui.availablePrefix'] + ' ' + estado.disponiveis.join(', ')
          : this.textos['ui.missingPrefix'] + ' ' + estado.emFalta.join(', ');
        texto.append(nome, detalhe); linha.append(ponto, texto);
        if (!estado.instalado && estado.instalavel) {
          const instalar = document.createElement('button'); instalar.className = 'wf-botao'; instalar.type = 'button'; instalar.textContent = this.textos['ui.install'];
          instalar.addEventListener('click', async () => {
            try { await this.perguntarInstalacao(id); await this.verificarTodas(); }
            catch (erro) { this.mensagem(erro.message, true); }
          });
          linha.appendChild(instalar);
        } else if (!estado.instalado) {
          const guia = document.createElement('button'); guia.className = 'wf-botao'; guia.type = 'button'; guia.textContent = this.textos['ui.installHow'];
          guia.addEventListener('click', () => this.abrirGuia(id));
          linha.appendChild(guia);
        }
        destino.appendChild(linha);
      }
    } catch (erro) { destino.textContent = erro.message; }
  }

  async acaoPainel(event) {
    const sistema = event.target.closest('[data-sistema]');
    if (sistema) {
      this.sistemaAtual = sistema.dataset.sistema;
      this.renderizarGuia();
      return;
    }
    const botao = event.target.closest('[data-acao]');
    if (!botao) return;
    if (botao.dataset.acao === 'procurar') this.abrirPicker();
    else if (botao.dataset.acao === 'voltar-categoria') this.selecionarCategoria(this.estado.categoria);
    else if (botao.dataset.acao === 'verificar-gerenciador') this.verificarGerenciador(true);
    else if (botao.dataset.acao === 'verificar-todos') this.verificarTodas();
    else if (botao.dataset.acao === 'criar') this.criarProjeto();
    else if (botao.dataset.acao === 'voltar-ferramentas') this.selecionarFerramentas();
  }

  abrirGuia(gerenciador) {
    if (!GUIAS_INSTALACAO[gerenciador]) return;
    this.guiaAtual = gerenciador;
    if (!this.sistemaAtual) {
      const plataforma = navigator.userAgentData?.platform || navigator.platform || '';
      this.sistemaAtual = /win/i.test(plataforma) ? 'windows' : /mac/i.test(plataforma) ? 'macos' : 'linux';
    }
    this.selecionarInstalacao(gerenciador);
  }

  selecionarInstalacao(gerenciador) {
    if (this.operacaoAtiva) return;
    if (!GUIAS_INSTALACAO[gerenciador]) return;
    this.limparProgressoConcluido();
    this.guiaAtual = gerenciador;
    this.estado.categoria = 'ferramentas';
    this.atualizarCategoriaSelecionada();
    this.renderizarGuia();
  }

  renderizarGuia() {
    const guia = GUIAS_INSTALACAO[this.guiaAtual];
    if (!guia) return;
    const sistema = guia[this.sistemaAtual] ? this.sistemaAtual : 'linux';
    const textoGuia = this.textos['framework.guideText']?.[this.guiaAtual]?.[sistema]
      || this.textos['framework.guideText']?.[this.guiaAtual]?.linux;
    if (!textoGuia) return;
    this.painel.textContent = '';
    const cabecalho = document.createElement('div'); cabecalho.className = 'wf-guia-topo';
    const titulo = document.createElement('h3'); titulo.textContent = this.textos['ui.installHow'] + ' · ' + guia.nome;
    const voltar = document.createElement('button'); voltar.className = 'wf-botao'; voltar.type = 'button';
    voltar.dataset.acao = 'voltar-ferramentas'; voltar.textContent = this.textos['ui.tools'];
    cabecalho.append(titulo, voltar); this.painel.appendChild(cabecalho);

    const abas = document.createElement('div'); abas.className = 'wf-sistemas'; abas.setAttribute('role', 'tablist');
    for (const [id, label] of [['linux', 'Linux'], ['macos', 'macOS'], ['windows', 'Windows']]) {
      const botao = document.createElement('button'); botao.className = 'wf-sistema'; botao.type = 'button';
      botao.dataset.sistema = id; botao.setAttribute('role', 'tab'); botao.setAttribute('aria-selected', String(id === sistema));
      botao.textContent = label; abas.appendChild(botao);
    }
    this.painel.appendChild(abas);

    const corpo = document.createElement('div'); corpo.className = 'wf-guia-corpo';
    const instrucoes = guia[sistema];
    const [notaTexto, ...passosTexto] = textoGuia.split('\n');
    const nota = document.createElement('p'); nota.className = 'wf-guia-nota'; nota.textContent = notaTexto;
    corpo.appendChild(nota);
    const passos = document.createElement('ol'); passos.className = 'wf-passos';
    passosTexto.forEach((passo) => { const item = document.createElement('li'); item.textContent = passo.replace(/^\d+\.\s*/, ''); passos.appendChild(item); });
    corpo.appendChild(passos);
    (instrucoes.comandos || []).forEach((comando) => {
      const bloco = document.createElement('pre'); bloco.className = 'wf-comando';
      const codigo = document.createElement('code'); codigo.textContent = comando; bloco.appendChild(codigo); corpo.appendChild(bloco);
    });
    const links = [...(instrucoes.links || []), { url: guia.docs }];
    links.forEach((link) => {
      const ancora = document.createElement('a'); ancora.className = 'wf-guia-link'; ancora.href = link.url;
      ancora.target = '_blank'; ancora.rel = 'noopener noreferrer';
      ancora.textContent = this.textos['framework.officialLink'].replace('{name}', guia.nome);
      corpo.appendChild(ancora); corpo.appendChild(document.createElement('br'));
    });
    this.painel.appendChild(corpo);
  }

  alterarCampo(event) {
    const alvo = event.target;
    if (alvo.name === 'nome') this.estado.nome = alvo.value;
    else if (alvo.name === 'destino') this.estado.destino = alvo.value;
    else if (alvo.name === 'gerenciador') {
      this.estado.gerenciadores[this.estado.framework] = alvo.value;
      const resumo = this.painel.querySelector('.wf-resumo-manager');
      if (resumo) resumo.textContent = NOMES_GERENCIADORES[alvo.value];
      this.verificarGerenciador(false);
    } else if (alvo.name.startsWith('opt:')) {
      const campo = alvo.name.slice(4);
      this.estado.opcoes[this.estado.framework][campo] = alvo.type === 'checkbox'
        ? Array.from(this.painel.querySelectorAll('input[type="checkbox"]')).filter((item) => item.name === alvo.name && item.checked).map((item) => item.value)
        : alvo.value;
    }
    const destino = this.painel.querySelector('.wf-resumo-destino');
    if (destino && alvo.name === 'destino') destino.textContent = alvo.value || this.textos['framework.selectFolder'];
  }

  async verificarGerenciador(exibirMensagem) {
    const gerenciador = this.estado.gerenciadores?.[this.estado.framework] || FRAMEWORKS[this.estado.framework].managers[0];
    const status = this.painel.querySelector('.wf-campos > .wf-status-ferramenta');
    if (!status) return;
    status.className = 'wf-status-ferramenta'; status.textContent = this.textos['framework.checking'];
    try {
      const resultado = await this.api({ acao: 'check', gerenciador });
      status.classList.toggle('wf-ok', resultado.instalado);
      status.classList.toggle('wf-falta', !resultado.instalado);
      status.textContent = resultado.instalado
        ? this.textos['ui.availablePrefix'] + ' ' + resultado.disponiveis.join(', ')
        : this.textos['ui.missingPrefix'] + ' ' + resultado.emFalta.join(', ');
      if (exibirMensagem && resultado.instalado) this.mensagem('framework.available');
      else if (exibirMensagem && resultado.instalavel) await this.perguntarInstalacao(gerenciador);
      else if (exibirMensagem) this.mensagem('framework.missing', true);
    } catch (erro) { status.classList.add('wf-falta'); status.textContent = erro.message; }
  }

  async perguntarInstalacao(gerenciador) {
    const estado = await this.api({ acao: 'check', gerenciador });
    if (estado.instalado) { this.mensagem('framework.available'); return true; }
    if (!estado.instalavel) {
      this.mensagem('framework.missing', true);
      return false;
    }
    const podeInstalar = await this.confirmar(this.textos['framework.installConfirm'].replace('{manager}', gerenciador));
    if (!podeInstalar) return false;
    await this.transmitir({ acao: 'install', gerenciador });
    const atualizado = await this.api({ acao: 'check', gerenciador });
    if (!atualizado.instalado) throw new Error(this.textos['framework.missing'] + ': ' + gerenciador);
    await this.verificarGerenciador(false);
    return true;
  }

  confirmar(texto) {
    const fundo = this.querySelector('.wf-confirm-fundo');
    this.querySelector('.wf-confirm-texto').textContent = texto;
    fundo.hidden = false;
    return new Promise((resolve) => { this._resolverConfirmacao = resolve; });
  }

  resolverConfirmacao(valor) {
    const fundo = this.querySelector('.wf-confirm-fundo');
    if (fundo.hidden) return;
    fundo.hidden = true;
    if (this._resolverConfirmacao) this._resolverConfirmacao(valor);
    this._resolverConfirmacao = null;
  }

  async criarProjeto() {
    const gerenciador = this.estado.gerenciadores[this.estado.framework];
    const nome = this.estado.nome.trim();
    const destino = this.estado.destino.trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$/.test(nome) || nome === '.' || nome === '..') {
      this.mensagem('framework.projectNameHelp', true); return;
    }
    if (!destino) { this.mensagem('framework.selectDestination', true); return; }
    const botao = this.painel.querySelector('[data-acao="criar"]');
    botao.disabled = true;
    try {
      const estado = await this.api({ acao: 'check', gerenciador });
      if (!estado.instalado) {
        const instalado = await this.perguntarInstalacao(gerenciador);
        if (!instalado) { botao.disabled = false; return; }
      }
      const info = FRAMEWORKS[this.estado.framework];
      const opcoes = {};
      for (const campo of info.fields) opcoes[campo.id] = this.estado.opcoes[this.estado.framework][campo.id] || campo.value;
      await this.transmitir({ acao: 'create', framework: this.estado.framework, gerenciador, nome, destino, opcoes });
    } catch (erro) { this.mensagem(erro.message, true); }
    finally { botao.disabled = false; }
  }

  async transmitir(dados) {
    if (this.operacaoAtiva) throw new Error('já existe uma operação em curso');
    this.operacaoAtiva = true;
    this.operacaoConcluida = false;
    try { return await this.transmitirEventos(dados); }
    finally {
      this.operacaoAtiva = false;
      this.operacaoConcluida = true;
      if (this._idiomaPendente) {
        this._idiomaPendente = false;
        this.renderizarComIdioma();
      }
    }
  }

  async transmitirEventos(dados) {
    const progresso = this.querySelector('.wf-progresso');
    const barra = this.querySelector('.wf-barra');
    const texto = this.querySelector('.wf-progresso-texto');
    const percentual = this.querySelector('.wf-percentual');
    const trilho = this.querySelector('.wf-trilho');
    const logs = this.querySelector('.wf-logs');
    progresso.hidden = false;
    logs.textContent = '';
    barra.style.width = '0%'; percentual.textContent = '0%'; texto.textContent = this.textos['framework.starting'];
    this.mensagem(dados.acao === 'install' ? 'framework.installing' : 'framework.creating');
    const resposta = await fetch(this.apiUrl + '/frameworks.php', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Wroude-Token': this.apiToken }, body: JSON.stringify(dados),
    });
    if (!resposta.ok || !resposta.body) {
      let erro; try { erro = await resposta.json(); } catch { erro = null; }
      progresso.hidden = true;
      throw new Error(erro?.erro || 'operação recusada pelo servidor');
    }
    const leitor = resposta.body.getReader();
    const descodificador = new TextDecoder();
    let buffer = '';
    let finalizado = null;
    const receber = (evento) => {
      if (evento.tipo === 'progresso') {
        const valor = Math.max(0, Math.min(100, Number(evento.percentual) || 0));
        barra.style.width = valor + '%'; percentual.textContent = valor + '%';
        trilho.setAttribute('aria-valuenow', String(valor)); texto.textContent = evento.mensagem || this.textos['framework.processing'];
      } else if (evento.tipo === 'log') {
        const linha = document.createElement('div'); linha.className = 'wf-log';
        linha.textContent = (evento.canal === 'erro' ? '[erro] ' : '') + (evento.mensagem || '');
        logs.appendChild(linha); logs.scrollTop = logs.scrollHeight;
      } else if (evento.tipo === 'erro') {
        finalizado = evento; texto.textContent = evento.mensagem || this.textos['framework.failed'];
      } else if (evento.tipo === 'concluido') {
        finalizado = evento; texto.textContent = evento.mensagem || this.textos['framework.completed'];
      }
    };
    while (true) {
      const { value, done } = await leitor.read();
      buffer += descodificador.decode(value || new Uint8Array(), { stream: !done });
      const linhas = buffer.split('\n'); buffer = linhas.pop() || '';
      for (const linha of linhas) { if (!linha.trim()) continue; try { receber(JSON.parse(linha)); } catch { /* ignora linha malformada */ } }
      if (done) break;
    }
    if (buffer.trim()) { try { receber(JSON.parse(buffer)); } catch { /* ignora linha malformada */ } }
    if (!finalizado || finalizado.ok !== true) throw new Error(finalizado?.mensagem || 'a operação terminou sem confirmação do servidor');
    if (dados.acao === 'create') this.mensagem(this.textos['framework.projectCreated'] + ' ' + finalizado.caminho);
    else this.mensagem('framework.completed');
    return finalizado;
  }

  async abrirPicker() {
    const atual = this.estado.destino || await this.obterHome();
    this.pickerAtual = atual;
    this.querySelector('.wf-picker-fundo').hidden = false;
    await this.carregarPicker(atual);
  }

  async obterHome() {
    const resposta = await fetch(this.apiUrl + '/home.php', { headers: { 'X-Wroude-Token': this.apiToken } });
    const dados = await resposta.json();
    if (!resposta.ok || !dados.ok) throw new Error(dados.erro || 'não foi possível localizar a pasta pessoal');
    return dados.caminho;
  }

  async carregarPicker(caminho) {
    const lista = this.querySelector('.wf-picker-lista');
    lista.textContent = this.textos['ui.loading'];
    try {
      const dados = await this.api({ acao: 'browse', caminho });
      this.pickerAtual = dados.caminho;
      this.querySelector('.wf-picker-path').textContent = dados.caminho;
      lista.textContent = '';
      if (dados.pai) {
        const subir = document.createElement('button'); subir.type = 'button'; subir.textContent = '../';
        subir.addEventListener('click', () => this.carregarPicker(dados.pai)); lista.appendChild(subir);
      }
      for (const pasta of dados.pastas) {
        const item = document.createElement('button'); item.type = 'button'; item.textContent = pasta + '/';
        item.addEventListener('click', () => this.carregarPicker(dados.caminho.replace(/\/+$/, '') + '/' + pasta)); lista.appendChild(item);
      }
      if (!dados.pastas.length && !dados.pai) lista.textContent = this.textos['ui.noSubfolders'];
    } catch (erro) { lista.textContent = erro.message; }
  }

  acaoPicker(event) {
    const botao = event.target.closest('[data-picker]');
    if (!botao) return;
    if (botao.dataset.picker === 'cancelar') this.fecharPicker();
    else {
      this.estado.destino = this.pickerAtual;
      const input = this.painel.querySelector('[name="destino"]');
      if (input) input.value = this.estado.destino;
      const resumo = this.painel.querySelector('.wf-resumo-destino');
      if (resumo) resumo.textContent = this.estado.destino;
      this.fecharPicker();
    }
  }

  fecharPicker() { this.querySelector('.wf-picker-fundo').hidden = true; }
  mensagem(texto, erro = false) {
    const status = this.painel.querySelector('.wf-status');
    const chave = Object.hasOwn(this.textos, texto) ? texto : '';
    const mensagem = chave ? this.textos[chave] : texto;
    this.rodape.dataset.i18nKey = chave;
    this.rodape.textContent = mensagem;
    if (status) { status.textContent = erro ? mensagem : ''; status.classList.toggle('wf-erro', erro); }
  }
  escapar(texto) { return String(texto).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }
}

customElements.define('wroude-frameworks', WroudeFrameworks);
