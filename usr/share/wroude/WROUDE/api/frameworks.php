<?php
require __DIR__ . '/_comum.php';

$entrada = corpo();
$acao = $entrada['acao'] ?? '';

$gerenciadores = [
  'npm' => ['node', 'npm', 'npx'],
  'pnpm' => ['node', 'pnpm'],
  'yarn' => ['node', 'yarn'],
  'bun' => ['bun', 'bunx'],
  'composer' => ['php', 'composer'],
  'pip' => ['python3', 'pip3'],
  'uv' => ['python3', 'uv'],
  'poetry' => ['python3', 'poetry'],
  'opencode' => ['opencode'],
  'arduino-cli' => ['arduino-cli'],
  'flutter' => ['flutter'],
  'dotnet' => ['dotnet'],
  'gradle' => ['gradle', 'java'],
  'go' => ['go'],
  'spring' => ['java', 'curl'],
  'ktor' => ['java', 'curl'],
  'quarkus' => ['java', 'quarkus'],
  'wails' => ['go', 'node', 'npm', 'wails3'],
  'tauri' => ['node', 'npm', 'npx', 'cargo', 'rustc'],
  'qt' => ['cmake', 'qmake'],
];
$frameworkManagers = [
  'react' => ['npm', 'pnpm', 'yarn', 'bun'],
  'vue' => ['npm', 'pnpm', 'yarn', 'bun'],
  'angular' => ['npm', 'pnpm', 'yarn'],
  'svelte' => ['npm', 'pnpm', 'yarn', 'bun'],
  'laravel' => ['composer'],
  'express' => ['npm', 'pnpm', 'yarn', 'bun'],
  'fastapi' => ['pip', 'uv', 'poetry'],
  'expo' => ['npm', 'pnpm', 'yarn', 'bun'],
  'flutter' => ['flutter'],
  'nativescript' => ['npm', 'pnpm', 'yarn'],
  'blazor' => ['dotnet'],
  'ktor' => ['ktor'],
  'spring' => ['spring'],
  'aspnet' => ['dotnet'],
  'symfony' => ['composer'],
  'nestjs' => ['npm', 'pnpm', 'yarn', 'bun'],
  'fastify' => ['npm', 'pnpm', 'yarn', 'bun'],
  'quarkus' => ['quarkus'],
  'gin' => ['go'],
  'ionic' => ['npm', 'pnpm', 'yarn', 'bun'],
  'avalonia' => ['dotnet'],
  'tauri' => ['tauri'],
  'electron' => ['npm', 'pnpm', 'yarn', 'bun'],
  'wails' => ['wails'],
  'neutralino' => ['npm', 'pnpm', 'yarn', 'bun'],
  'qt' => ['qt'],
];

function localizarExecutavel(string $nome): ?string {
  $caminhos = explode(PATH_SEPARATOR, getenv('PATH') ?: '');
  $home = getenv('HOME');
  if ($home) {
    $caminhos[] = rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '.local' . DIRECTORY_SEPARATOR . 'bin';
    $caminhos[] = rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'go' . DIRECTORY_SEPARATOR . 'bin';
    $caminhos[] = rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '.opencode' . DIRECTORY_SEPARATOR . 'bin';
  }
  foreach ($caminhos as $diretorio) {
    if ($diretorio === '') continue;
    $candidato = rtrim($diretorio, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . $nome;
    if (is_file($candidato) && is_executable($candidato)) return $candidato;
  }
  return null;
}

function executarCaptura(array $argumentos): array {
  $primeiro = (string)($argumentos[0] ?? '');
  $executavel = is_file($primeiro) && is_executable($primeiro) ? $primeiro : localizarExecutavel($primeiro);
  if ($executavel === null) return ['codigo' => 127, 'saida' => '', 'erro' => 'Executável necessário não encontrado: ' . $primeiro];
  $argumentos[0] = $executavel;
  $pipes = [];
  $processo = @proc_open($argumentos, [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes);
  if (!is_resource($processo)) return ['codigo' => 127, 'saida' => '', 'erro' => 'Não foi possível iniciar o processo.'];
  fclose($pipes[0]);
  $saida = stream_get_contents($pipes[1]);
  $erro = stream_get_contents($pipes[2]);
  fclose($pipes[1]);
  fclose($pipes[2]);
  return ['codigo' => proc_close($processo), 'saida' => is_string($saida) ? $saida : '', 'erro' => is_string($erro) ? $erro : ''];
}

function buscarJsonRemoto(string $url): array {
  $partesUrl = parse_url($url);
  if (!is_array($partesUrl) || ($partesUrl['scheme'] ?? '') !== 'https' || isset($partesUrl['port']) && $partesUrl['port'] !== 443
      || !in_array($partesUrl['host'] ?? '', ['start.spring.io', 'start.ktor.io', 'code.quarkus.io'], true)) {
    throw new RuntimeException('Origem de metadata não permitida.');
  }
  $curl = localizarExecutavel('curl');
  if ($curl === null) throw new RuntimeException('curl é necessário para obter as opções oficiais.');
  $resposta = executarCaptura([$curl, '--fail', '--silent', '--show-error', '--proto', '=https', '--max-time', '20', $url]);
  $dados = $resposta['codigo'] === 0 ? json_decode($resposta['saida'], true) : null;
  if (!is_array($dados)) throw new RuntimeException(trim($resposta['erro']) ?: 'Não foi possível ler a metadata do gerador oficial.');
  return $dados;
}

function metadataSpring(): array {
  $metadata = buscarJsonRemoto('https://start.spring.io/metadata/client');
  $tipos = array_values(array_filter($metadata['type']['values'] ?? [], static function ($item) {
    return in_array($item['id'] ?? '', ['maven-project', 'gradle-project', 'gradle-project-kotlin'], true);
  }));
  $dependenciasPermitidas = ['web', 'webflux', 'data-jpa', 'data-jdbc', 'security', 'validation', 'actuator', 'devtools', 'lombok', 'jdbc', 'h2', 'postgresql', 'mysql', 'mariadb', 'data-mongodb', 'data-redis', 'flyway', 'liquibase', 'testcontainers'];
  $dependencias = [];
  foreach ($metadata['dependencies']['values'] ?? [] as $grupo) {
    foreach ($grupo['values'] ?? [] as $dependencia) {
      if (in_array($dependencia['id'] ?? '', $dependenciasPermitidas, true)) {
        $dependencias[] = ['id' => $dependencia['id'], 'name' => $dependencia['name'] ?? $dependencia['id']];
      }
    }
  }
  $versoes = array_values(array_filter($metadata['bootVersion']['values'] ?? [], static function ($item) {
    return is_string($item['id'] ?? null) && !preg_match('/(SNAPSHOT|RC[0-9]*|M[0-9]+)$/i', $item['id']);
  }));
  if (!$versoes || !$tipos || !$dependencias) throw new RuntimeException('Metadata Spring Initializr incompleta.');
  return [
    'bootVersions' => $versoes,
    'bootVersionDefault' => $metadata['bootVersion']['default'] ?? $versoes[0]['id'],
    'types' => $tipos,
    'languages' => $metadata['language']['values'] ?? [],
    'javaVersions' => $metadata['javaVersion']['values'] ?? [],
    'javaVersionDefault' => $metadata['javaVersion']['default'] ?? '17',
    'dependencies' => $dependencias,
  ];
}

function caminhoZipPermitido(string $nome): bool {
  $normalizado = str_replace('\\', '/', $nome);
  return $normalizado !== '' && $normalizado[0] !== '/' && !preg_match('/^[A-Za-z]:/', $normalizado)
    && !preg_match('#(^|/)\.\.(/|$)#', $normalizado) && strpos($normalizado, "\0") === false;
}

function removerArvore(string $caminho): void {
  if (is_link($caminho) || is_file($caminho)) { @unlink($caminho); return; }
  if (!is_dir($caminho)) return;
  foreach (scandir($caminho) ?: [] as $item) {
    if ($item === '.' || $item === '..') continue;
    removerArvore($caminho . DIRECTORY_SEPARATOR . $item);
  }
  @rmdir($caminho);
}

function baixarEExtrairProjeto(string $url, string $destino, string $projeto, string $nome, ?array $payload = null): array {
  $partesUrl = parse_url($url);
  $hosts = ['start.spring.io', 'start.ktor.io', 'code.quarkus.io'];
  if (!is_array($partesUrl) || ($partesUrl['scheme'] ?? '') !== 'https' || isset($partesUrl['port']) && $partesUrl['port'] !== 443 || !in_array($partesUrl['host'] ?? '', $hosts, true)) {
    return ['ok' => false, 'erro' => 'A origem do gerador não é permitida.'];
  }
  $temporario = tempnam(sys_get_temp_dir(), 'wroude-zip-');
  if ($temporario === false) return ['ok' => false, 'erro' => 'Não foi possível criar o arquivo temporário.'];
  $staging = rtrim($destino, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . '.wroude-extract-' . bin2hex(random_bytes(8));
  try {
    $curl = localizarExecutavel('curl');
    if ($curl === null) return ['ok' => false, 'erro' => 'curl é necessário para descarregar o projeto.'];
    $argumentos = [$curl, '--fail', '--silent', '--show-error', '--proto', '=https', '--max-time', '120', '--output', $temporario];
    if ($payload !== null) {
      $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
      if (!is_string($json)) return ['ok' => false, 'erro' => 'Não foi possível preparar a configuração do gerador.'];
      $argumentos = array_merge($argumentos, ['--request', 'POST', '--header', 'Accept: application/zip', '--header', 'Content-Type: application/json', '--data-binary', $json]);
    }
    $argumentos[] = $url;
    $processo = executarCaptura($argumentos);
    if ($processo['codigo'] !== 0 || !is_file($temporario) || filesize($temporario) === 0 || filesize($temporario) > 200 * 1024 * 1024) {
      return ['ok' => false, 'erro' => trim($processo['erro']) ?: 'O gerador não devolveu um arquivo ZIP válido.'];
    }
    if (!mkdir($staging, 0700)) return ['ok' => false, 'erro' => 'Não foi possível preparar a extração.'];

    if (class_exists('ZipArchive')) {
      $zip = new ZipArchive();
      if ($zip->open($temporario) !== true) return ['ok' => false, 'erro' => 'O gerador devolveu um ZIP inválido.'];
      try {
        for ($indice = 0; $indice < $zip->numFiles; $indice++) {
          $entradaZip = $zip->getNameIndex($indice);
          if (!is_string($entradaZip) || !caminhoZipPermitido($entradaZip)) return ['ok' => false, 'erro' => 'O ZIP contém um caminho não permitido.'];
          $sistema = 0; $atributos = 0;
          if ($zip->getExternalAttributesIndex($indice, $sistema, $atributos) && (($atributos >> 16) & 0170000) === 0120000) {
            return ['ok' => false, 'erro' => 'O ZIP contém ligações simbólicas não permitidas.'];
          }
        }
        if (!$zip->extractTo($staging)) return ['ok' => false, 'erro' => 'Não foi possível extrair o projeto.'];
      } finally { $zip->close(); }
    } else {
      $unzip = localizarExecutavel('unzip');
      if ($unzip === null) return ['ok' => false, 'erro' => 'Instale a extensão PHP ZipArchive ou o executável unzip.'];
      $listagem = executarCaptura([$unzip, '-Z1', $temporario]);
      if ($listagem['codigo'] !== 0) return ['ok' => false, 'erro' => 'O gerador devolveu um ZIP inválido.'];
      foreach (preg_split('/\r?\n/', trim($listagem['saida'])) as $entradaZip) {
        if (!caminhoZipPermitido($entradaZip)) return ['ok' => false, 'erro' => 'O ZIP contém um caminho não permitido.'];
      }
      $extracao = executarCaptura([$unzip, '-q', $temporario, '-d', $staging]);
      if ($extracao['codigo'] !== 0) return ['ok' => false, 'erro' => trim($extracao['erro']) ?: 'Não foi possível extrair o projeto.'];
    }

    $raizProjeto = is_dir($staging . DIRECTORY_SEPARATOR . $nome) ? $staging . DIRECTORY_SEPARATOR . $nome : $staging;
    if (!@rename($raizProjeto, $projeto)) return ['ok' => false, 'erro' => 'Não foi possível mover o projeto para a pasta de destino.'];
    return ['ok' => true];
  } catch (Throwable $erro) {
    return ['ok' => false, 'erro' => 'Falha ao obter ou extrair o projeto: ' . $erro->getMessage()];
  } finally {
    @unlink($temporario);
    removerArvore($staging);
  }
}

function estadoGerenciador(string $nome, array $gerenciadores): array {
  if (!isset($gerenciadores[$nome])) falhar('gerenciador inválido');
  $instalados = [];
  $emFalta = [];
  foreach ($gerenciadores[$nome] as $binario) {
    if (localizarExecutavel($binario)) $instalados[] = $binario;
    else $emFalta[] = $binario;
  }
  if (in_array($nome, ['spring', 'ktor'], true) && !class_exists('ZipArchive') && !localizarExecutavel('unzip')) {
    $emFalta[] = 'PHP ZipArchive ou unzip';
  }
  return ['instalado' => count($emFalta) === 0, 'disponiveis' => $instalados, 'emFalta' => $emFalta];
}

function comandoInstalacaoGerenciador(string $nome): ?array {
  if ($nome === 'arduino-cli' && DIRECTORY_SEPARATOR === '/' && localizarExecutavel('sh') && localizarExecutavel('curl')) {
    return ['sh', '-c', 'mkdir -p "$HOME/.local/bin" && curl -fsSL https://raw.githubusercontent.com/arduino/arduino-cli/master/install.sh | BINDIR="$HOME/.local/bin" sh'];
  }
  if ($nome === 'pnpm' || $nome === 'yarn') {
    return localizarExecutavel('corepack') ? ['corepack', 'prepare', $nome . '@latest', '--activate']
      : (localizarExecutavel('npm') ? ['npm', 'install', '--global', $nome] : null);
  }
  if ($nome === 'bun' && localizarExecutavel('npm')) return ['npm', 'install', '--global', 'bun'];
  if (($nome === 'uv' || $nome === 'poetry') && localizarExecutavel('pip3')) return ['pip3', 'install', '--user', $nome];
  if ($nome === 'wails' && localizarExecutavel('go')) return ['go', 'install', 'github.com/wailsapp/wails/v3/cmd/wails3@v3.0.0'];
  if ($nome === 'quarkus' && localizarExecutavel('jbang')) return ['jbang', 'app', 'install', '--fresh', '--force', 'quarkus@quarkusio'];
  return null;
}

function enviarEvento(string $tipo, array $dados = []): void {
  echo json_encode(['tipo' => $tipo] + $dados, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) . "\n";
  flush();
}

function executarComEventos(array $argumentos, string $diretorio, int &$linhas): int {
  $primeiro = (string)($argumentos[0] ?? '');
  $executavel = is_file($primeiro) && is_executable($primeiro) ? $primeiro : localizarExecutavel($primeiro);
  if ($executavel === null) {
    enviarEvento('erro', ['mensagem' => 'Executável necessário não encontrado: ' . ($argumentos[0] ?? '')]);
    return 127;
  }
  $argumentos[0] = $executavel;
  $pipes = [];
  $ambiente = getenv();
  if (!is_array($ambiente)) $ambiente = [];
  $ambiente['CI'] = '1';
  $ambiente['COMPOSER_NO_INTERACTION'] = '1';
  $ambiente['GIT_TERMINAL_PROMPT'] = '0';
  $ambiente['npm_config_yes'] = 'true';
  $processo = @proc_open($argumentos, [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes, $diretorio, $ambiente);
  if (!is_resource($processo)) {
    enviarEvento('erro', ['mensagem' => 'Não foi possível iniciar o gerador.']);
    return 127;
  }
  fclose($pipes[0]);
  stream_set_blocking($pipes[1], false);
  stream_set_blocking($pipes[2], false);
  $buffers = [1 => '', 2 => ''];
  $leituras = [1 => $pipes[1], 2 => $pipes[2]];

  while ($leituras) {
    $prontos = array_values($leituras);
    $escritas = null;
    $excecoes = null;
    $resultado = @stream_select($prontos, $escritas, $excecoes, 1);
    if ($resultado === false) continue;
    foreach ($prontos as $pipe) {
      $id = $pipe === $pipes[1] ? 1 : 2;
      $trecho = fread($pipe, 8192);
      if ($trecho !== false && $trecho !== '') $buffers[$id] .= $trecho;
      while (($posicao = strpos($buffers[$id], "\n")) !== false) {
        $linha = trim(substr($buffers[$id], 0, $posicao));
        $buffers[$id] = substr($buffers[$id], $posicao + 1);
        if ($linha !== '') {
          enviarEvento('log', ['mensagem' => substr($linha, 0, 2000), 'canal' => $id === 2 ? 'erro' : 'saida']);
          $linhas++;
          enviarEvento('progresso', ['percentual' => min(92, 12 + $linhas), 'mensagem' => 'A gerar projeto e instalar dependências...']);
        }
      }
      if (feof($pipe)) {
        if (trim($buffers[$id]) !== '') enviarEvento('log', ['mensagem' => substr(trim($buffers[$id]), 0, 2000), 'canal' => $id === 2 ? 'erro' : 'saida']);
        $buffers[$id] = '';
        fclose($pipe);
        unset($leituras[$id]);
      }
    }
  }
  return proc_close($processo);
}

function opcao(array $opcoes, string $chave, array $permitidas, string $padrao): string {
  $valor = $opcoes[$chave] ?? $padrao;
  return is_string($valor) && in_array($valor, $permitidas, true) ? $valor : $padrao;
}

function planoCriacao(string $framework, string $gerenciador, string $nome, string $destino, array $opcoes): array {
  $projeto = rtrim($destino, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . $nome;
  $npmCreate = function (string $pacote, array $argumentos) use ($gerenciador, $nome): array {
    if ($gerenciador === 'pnpm') return array_merge(['pnpm', 'create', $pacote, $nome], $argumentos);
    if ($gerenciador === 'yarn') return array_merge(['yarn', 'create', $pacote, $nome], $argumentos);
    if ($gerenciador === 'bun') return array_merge(['bun', 'create', $pacote, $nome], $argumentos);
    return array_merge(['npm', 'create', $pacote, $nome, '--'], $argumentos);
  };
  $executarPacote = function (string $pacote, array $argumentos) use ($gerenciador): array {
    if ($gerenciador === 'pnpm') return array_merge(['pnpm', 'dlx', $pacote], $argumentos);
    if ($gerenciador === 'yarn') return array_merge(['yarn', 'dlx', $pacote], $argumentos);
    if ($gerenciador === 'bun') return array_merge(['bunx', $pacote], $argumentos);
    return array_merge(['npx', '--yes', $pacote], $argumentos);
  };

  $arquivos = [];
  switch ($framework) {
    case 'react':
      $template = opcao($opcoes, 'template', ['react-ts', 'react'], 'react-ts');
      $comando = $npmCreate('vite@latest', ['--template', $template]);
      break;
    case 'vue':
      $template = opcao($opcoes, 'template', ['vue-ts', 'vue'], 'vue-ts');
      $comando = $npmCreate('vite@latest', ['--template', $template]);
      break;
    case 'angular':
      $estilo = opcao($opcoes, 'style', ['css', 'scss', 'less'], 'css');
      $comando = $executarPacote('@angular/cli@latest', ['new', $nome, '--defaults', '--skip-git', '--style=' . $estilo, '--package-manager=' . $gerenciador]);
      break;
    case 'svelte':
      $template = opcao($opcoes, 'template', ['minimal', 'demo'], 'minimal');
      $tipos = opcao($opcoes, 'types', ['ts', 'js'], 'ts');
      $comando = $executarPacote('sv@latest', ['create', $nome, '--template', $template, '--types', $tipos, '--no-add-ons']);
      break;
    case 'laravel':
      $comando = ['composer', 'create-project', 'laravel/laravel', $projeto, '--no-interaction'];
      break;
    case 'express':
      $view = opcao($opcoes, 'view', ['none', 'ejs', 'pug'], 'none');
      $comando = $executarPacote('express-generator@latest', [$nome]);
      if ($view === 'none') $comando[] = '--no-view';
      else $comando[] = '--view=' . $view;
      break;
    case 'fastapi':
      $comando = $gerenciador === 'pip'
        ? ['python3', '-m', 'venv', $projeto . DIRECTORY_SEPARATOR . '.venv']
        : ($gerenciador === 'uv' ? ['uv', 'sync', '--project', $projeto] : ['poetry', '-C', $projeto, 'install']);
      break;
    case 'expo':
      $template = opcao($opcoes, 'template', ['blank-typescript', 'blank', 'tabs', 'with-router'], 'blank-typescript');
      $comando = $npmCreate('expo-app@latest', ['--template', $template]);
      break;
    case 'flutter':
      $template = opcao($opcoes, 'template', ['app', 'package', 'plugin'], 'app');
      $plataformas = opcao($opcoes, 'platforms', ['android,ios,web', 'android,web', 'android,ios,web,linux'], 'android,ios,web');
      $organizacao = $opcoes['organization'] ?? 'com.example';
      if (!is_string($organizacao) || !preg_match('/^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/D', $organizacao)) {
        $organizacao = 'com.example';
      }
      $comando = ['flutter', 'create', '--template', $template, '--platforms', $plataformas, '--org', $organizacao, '--project-name', $nome, $projeto];
      break;
    case 'nativescript':
      $template = opcao($opcoes, 'template', ['@nativescript/template-blank-ts', '@nativescript/template-blank-js', '@nativescript/template-tabs-ts'], '@nativescript/template-blank-ts');
      $comando = $executarPacote('nativescript@latest', ['create', $nome, '--template', $template]);
      break;
    case 'blazor':
      $template = opcao($opcoes, 'template', ['blazorwasm', 'blazor'], 'blazorwasm');
      $comando = ['dotnet', 'new', $template, '--name', $nome, '--output', $projeto];
      break;
    case 'aspnet':
      $template = opcao($opcoes, 'template', ['webapi', 'mvc', 'webapp'], 'webapi');
      $comando = ['dotnet', 'new', $template, '--name', $nome, '--output', $projeto];
      break;
    case 'symfony':
      $template = opcao($opcoes, 'template', ['skeleton', 'webapp'], 'skeleton');
      $pacote = $template === 'webapp' ? 'symfony/website-skeleton' : 'symfony/skeleton';
      $comando = ['composer', 'create-project', $pacote, $projeto, '--no-interaction'];
      break;
    case 'nestjs':
      $linguagem = opcao($opcoes, 'language', ['ts', 'js'], 'ts');
      $comando = $executarPacote('@nestjs/cli@latest', ['new', $nome, '--package-manager', $gerenciador, '--skip-git', '--language', $linguagem]);
      break;
    case 'fastify':
      $linguagem = opcao($opcoes, 'language', ['ts', 'js'], 'ts');
      $comando = $executarPacote('fastify-cli@latest', ['generate', $nome, '--lang=' . $linguagem]);
      break;
    case 'ionic':
      $interface = opcao($opcoes, 'framework', ['react', 'angular', 'vue'], 'react');
      $template = opcao($opcoes, 'template', ['blank', 'tabs', 'sidemenu'], 'blank');
      $comando = $executarPacote('@ionic/cli@latest', ['start', $nome, $template, '--type=' . $interface, '--no-interactive']);
      break;
    case 'electron':
      $template = opcao($opcoes, 'template', ['webpack', 'webpack-typescript', 'vite', 'vite-typescript'], 'vite-typescript');
      $comando = $npmCreate('electron-app@latest', ['--template=' . $template]);
      break;
    case 'tauri':
      $template = opcao($opcoes, 'template', ['vanilla-ts', 'react-ts', 'vue-ts'], 'vanilla-ts');
      $comando = $npmCreate('tauri-app@latest', ['--template', $template]);
      break;
    case 'neutralino':
      $template = opcao($opcoes, 'template', ['vanilla', 'react', 'vue'], 'vanilla');
      $comando = $executarPacote('@neutralinojs/neu@latest', ['create', $nome, '--template', $template]);
      break;
    case 'ktor':
      $metadata = buscarJsonRemoto('https://start.ktor.io/project/settings');
      $engines = array_column($metadata['engine']['options'] ?? [], 'id');
      $buildSystems = array_column($metadata['build_system']['options'] ?? [], 'id');
      $engine = opcao($opcoes, 'engine', $engines, $metadata['engine']['default_id'] ?? 'NETTY');
      $buildSystem = opcao($opcoes, 'buildSystem', $buildSystems, $metadata['build_system']['default_id'] ?? 'GRADLE_KTS');
      $ktorVersions = array_column($metadata['ktor_version']['options'] ?? [], 'id');
      $kotlinVersions = array_column($metadata['kotlin_version']['options'] ?? [], 'id');
      $ktorVersion = opcao($opcoes, 'ktorVersion', $ktorVersions, $metadata['ktor_version']['default_id'] ?? '');
      $kotlinVersion = opcao($opcoes, 'kotlinVersion', $kotlinVersions, $metadata['kotlin_version']['default_id'] ?? '');
      $configuration = opcao($opcoes, 'configuration', ['CODE', 'HOCON', 'YAML'], 'YAML');
      $download = [
        'url' => 'https://start.ktor.io/project/generate',
        'payload' => [
          'settings' => [
            'project_name' => $nome, 'company_website' => 'example.com', 'ktor_version' => $ktorVersion,
            'kotlin_version' => $kotlinVersion, 'build_system' => $buildSystem,
            'build_system_args' => $buildSystem === 'GRADLE_KTS' ? ['version_catalog' => true] : (object)[], 'engine' => $engine,
          ],
          'features' => [], 'configurationOption' => $configuration, 'addDefaultRoutes' => true, 'addWrapper' => true,
        ],
      ];
      $comando = [];
      break;
    case 'spring':
      $metadata = metadataSpring();
      $tipos = array_column($metadata['types'], 'id');
      $linguagens = array_column($metadata['languages'], 'id');
      $bootVersions = array_column($metadata['bootVersions'], 'id');
      $javaVersions = array_column($metadata['javaVersions'], 'id');
      $buildTool = opcao($opcoes, 'buildTool', ['maven', 'gradle'], 'maven');
      $language = opcao($opcoes, 'language', $linguagens, 'java');
      $version = opcao($opcoes, 'bootVersion', $bootVersions, $metadata['bootVersionDefault']);
      $javaVersion = opcao($opcoes, 'javaVersion', $javaVersions, $metadata['javaVersionDefault']);
      $type = $buildTool === 'maven' ? 'maven-project' : ($language === 'kotlin' ? 'gradle-project-kotlin' : 'gradle-project');
      if (!in_array($type, $tipos, true)) $type = 'maven-project';
      $groupId = $opcoes['groupId'] ?? 'com.example';
      if (!is_string($groupId) || !preg_match('/^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)*$/D', $groupId)) $groupId = 'com.example';
      $packageSuffix = strtolower(preg_replace('/[^A-Za-z0-9_]/', '', $nome) ?: 'app');
      if (preg_match('/^[0-9]/', $packageSuffix)) $packageSuffix = 'app' . $packageSuffix;
      $dependenciasPermitidas = array_column($metadata['dependencies'], 'id');
      $dependenciasSelecionadas = [];
      foreach (is_array($opcoes['dependencies'] ?? null) ? $opcoes['dependencies'] : [] as $dependencia) {
        if (is_string($dependencia) && in_array($dependencia, $dependenciasPermitidas, true)) $dependenciasSelecionadas[] = $dependencia;
      }
      $parametros = [
        'type' => $type, 'language' => $language, 'bootVersion' => $version, 'javaVersion' => $javaVersion,
        'baseDir' => $nome, 'name' => $nome, 'artifactId' => $nome, 'groupId' => $groupId,
        'packageName' => $groupId . '.' . $packageSuffix, 'dependencies' => implode(',', array_unique($dependenciasSelecionadas)),
      ];
      $download = ['url' => 'https://start.spring.io/starter.zip?' . http_build_query($parametros, '', '&', PHP_QUERY_RFC3986)];
      $comando = [];
      break;
    case 'quarkus':
      $comando = ['quarkus', 'create', 'app', 'org.acme:' . $nome];
      break;
    case 'gin':
      $template = opcao($opcoes, 'template', ['api', 'minimal'], 'api');
      $handler = $template === 'minimal'
        ? "router.GET(\"/\", func(c *gin.Context) { c.String(http.StatusOK, \"Hello from Gin\") })"
        : "router.GET(\"/\", func(c *gin.Context) { c.JSON(http.StatusOK, gin.H{\"message\": \"Hello from Gin\"}) })";
      $arquivos = [
        'go.mod' => "module github.com/example/" . $nome . "\n\ngo 1.22\n\nrequire github.com/gin-gonic/gin v1.10.0\n",
        'main.go' => "package main\n\nimport (\n    \"net/http\"\n    \"github.com/gin-gonic/gin\"\n)\n\nfunc main() {\n    router := gin.Default()\n    " . $handler . "\n    router.Run(\":8080\")\n}\n",
      ];
      $comando = [];
      break;
    case 'avalonia':
      $preparacao = [['dotnet', 'new', 'install', 'Avalonia.Templates']];
      $comando = ['dotnet', 'new', 'avalonia.mvvm', '--output', $projeto];
      break;
    case 'wails':
      $comando = ['wails3', 'init', '-n', $nome, '-t', 'vanilla', '-d', $projeto];
      break;
    case 'qt':
      $template = opcao($opcoes, 'template', ['widgets', 'quick'], 'widgets');
      if ($template === 'quick') {
        $arquivos = [
          'CMakeLists.txt' => "cmake_minimum_required(VERSION 3.16)\nproject(" . $nome . " LANGUAGES CXX)\nset(CMAKE_CXX_STANDARD 17)\nset(CMAKE_AUTOMOC ON)\nset(CMAKE_AUTORCC ON)\nfind_package(Qt6 REQUIRED COMPONENTS Quick)\nqt_add_executable(" . $nome . " src/main.cpp)\nqt_add_resources(" . $nome . " \"qml\" PREFIX \"/\" FILES src/Main.qml)\ntarget_link_libraries(" . $nome . " PRIVATE Qt6::Quick)\n",
          'src/main.cpp' => "#include <QGuiApplication>\n#include <QQmlApplicationEngine>\n\nint main(int argc, char *argv[]) {\n    QGuiApplication app(argc, argv);\n    QQmlApplicationEngine engine;\n    engine.load(QUrl(QStringLiteral(\"qrc:/src/Main.qml\")));\n    if (engine.rootObjects().isEmpty()) return -1;\n    return app.exec();\n}\n",
          'src/Main.qml' => "import QtQuick\nimport QtQuick.Controls\n\nApplicationWindow {\n    visible: true\n    width: 900\n    height: 600\n    title: \"" . $nome . "\"\n    Label { anchors.centerIn: parent; text: \"Hello from Qt Quick\" }\n}\n",
        ];
      } else {
        $arquivos = [
          'CMakeLists.txt' => "cmake_minimum_required(VERSION 3.16)\nproject(" . $nome . " LANGUAGES CXX)\nset(CMAKE_CXX_STANDARD 17)\nset(CMAKE_AUTOMOC ON)\nfind_package(Qt6 REQUIRED COMPONENTS Widgets)\nqt_add_executable(" . $nome . " src/main.cpp)\ntarget_link_libraries(" . $nome . " PRIVATE Qt6::Widgets)\n",
          'src/main.cpp' => "#include <QApplication>\n#include <QLabel>\n#include <QWidget>\n\nint main(int argc, char *argv[]) {\n    QApplication app(argc, argv);\n    QWidget window;\n    window.setWindowTitle(\"" . $nome . "\");\n    auto *label = new QLabel(\"Hello from Qt Widgets\", &window);\n    label->move(24, 24);\n    window.resize(900, 600);\n    window.show();\n    return app.exec();\n}\n",
        ];
      }
      $comando = [];
      break;
    default:
      falhar('framework não permitido');
  }

  if ($framework === 'fastapi') {
    $banco = opcao($opcoes, 'database', ['sqlite', 'postgresql'], 'sqlite');
    $dependencias = "fastapi\nuvicorn[standard]\nSQLAlchemy>=2.0\n" . ($banco === 'postgresql' ? "psycopg[binary]\n" : '');
    $dependenciasProjeto = '"fastapi", "uvicorn[standard]", "sqlalchemy>=2.0"' . ($banco === 'postgresql' ? ', "psycopg[binary]"' : '');
    $databaseUrl = $banco === 'postgresql' ? 'postgresql+psycopg://user:password@localhost:5432/' . $nome : 'sqlite:///./' . $nome . '.db';
    $connectArgs = $banco === 'sqlite' ? ', connect_args={"check_same_thread": False}' : '';
    $mainPy = "import os\nfrom fastapi import FastAPI\nfrom sqlalchemy import create_engine, text\n\nDATABASE_URL = os.getenv(\"DATABASE_URL\", \"" . $databaseUrl . "\")\nengine = create_engine(DATABASE_URL" . $connectArgs . ")\napp = FastAPI(title=\"" . $nome . "\")\n\n@app.get(\"/\")\ndef read_root():\n    return {\"message\": \"Hello from FastAPI\"}\n\n@app.get(\"/health/database\")\ndef database_health():\n    with engine.connect() as connection:\n        connection.execute(text(\"SELECT 1\"))\n    return {\"database\": \"connected\"}\n";
    $arquivos = [
      'requirements.txt' => $dependencias,
      'main.py' => $mainPy,
      '.gitignore' => ".venv/\n__pycache__/\n*.py[cod]\n.env\n*.db\n",
    ];
    if ($gerenciador === 'uv') {
      $arquivos['pyproject.toml'] = "[project]\nname = \"" . $nome . "\"\nversion = \"0.1.0\"\nrequires-python = \">=3.10\"\ndependencies = [" . $dependenciasProjeto . "]\n";
    } elseif ($gerenciador === 'poetry') {
      $dependenciasPoetry = "fastapi = \"*\"\nuvicorn = {version = \"*\", extras = [\"standard\"]}\nsqlalchemy = \"^2.0\"\n" . ($banco === 'postgresql' ? "psycopg = {version = \"*\", extras = [\"binary\"]}\n" : '');
      $arquivos['pyproject.toml'] = "[tool.poetry]\nname = \"" . $nome . "\"\nversion = \"0.1.0\"\ndescription = \"\"\nauthors = []\npackage-mode = false\n\n[tool.poetry.dependencies]\npython = \"^3.10\"\n" . $dependenciasPoetry . "\n[build-system]\nrequires = [\"poetry-core>=1.0.0\"]\nbuild-backend = \"poetry.core.masonry.api\"\n";
    }
  }
  return ['comando' => $comando, 'projeto' => $projeto, 'arquivos' => $arquivos, 'download' => $download ?? null, 'preparacao' => $preparacao ?? []];
}

if ($acao === 'metadata') {
  $framework = (string)($entrada['framework'] ?? '');
  try {
    if ($framework === 'spring') responder(['ok' => true, 'metadata' => metadataSpring()]);
    if ($framework === 'ktor') responder(['ok' => true, 'metadata' => buscarJsonRemoto('https://start.ktor.io/project/settings')]);
  } catch (Throwable $erro) { falhar($erro->getMessage(), 502); }
  falhar('metadata não disponível para este framework', 404);
}

if ($acao === 'check') {
  $gerenciador = $entrada['gerenciador'] ?? '';
  if ($gerenciador === 'all') {
    $estados = [];
    foreach (array_keys($gerenciadores) as $nome) {
      $estados[$nome] = estadoGerenciador($nome, $gerenciadores);
      $estados[$nome]['instalavel'] = comandoInstalacaoGerenciador($nome) !== null;
    }
    responder(['ok' => true, 'gerenciadores' => $estados]);
  }
  $estado = estadoGerenciador((string)$gerenciador, $gerenciadores);
  responder(['ok' => true, 'gerenciador' => $gerenciador] + $estado + ['instalavel' => comandoInstalacaoGerenciador($gerenciador) !== null]);
}

if ($acao === 'browse') {
  $caminho = $entrada['caminho'] ?? '';
  $real = is_string($caminho) && $caminho !== '' ? realpath($caminho) : false;
  if ($real === false || !is_dir($real) || !is_readable($real)) falhar('pasta não encontrada ou sem permissão', 404);
  $pastas = [];
  foreach (scandir($real) ?: [] as $nome) {
    if ($nome === '.' || $nome === '..' || $nome[0] === '.') continue;
    $alvo = $real . DIRECTORY_SEPARATOR . $nome;
    if (is_dir($alvo) && !is_link($alvo)) $pastas[] = $nome;
  }
  natcasesort($pastas);
  $pai = dirname($real);
  responder(['ok' => true, 'caminho' => $real, 'pai' => $pai !== $real ? $pai : null, 'pastas' => array_values($pastas)]);
}

if ($acao === 'install') {
  $gerenciador = (string)($entrada['gerenciador'] ?? '');
  if (!isset($gerenciadores[$gerenciador])) falhar('gerenciador inválido');
  $estado = estadoGerenciador($gerenciador, $gerenciadores);
  if ($estado['instalado']) falhar('este gerenciador já está instalado');
  $comando = comandoInstalacaoGerenciador($gerenciador);
  if ($comando === null) falhar('a instalação automática deste gerenciador não está disponível neste sistema; instale-o pelo instalador oficial e volte a verificar', 501);
  set_time_limit(0);
  header('Content-Type: application/x-ndjson; charset=utf-8');
  header('Cache-Control: no-cache, no-transform');
  header('X-Accel-Buffering: no');
  while (ob_get_level() > 0) ob_end_flush();
  enviarEvento('progresso', ['percentual' => 5, 'mensagem' => 'Instalando ' . $gerenciador . '...']);
  $linhas = 0;
  $codigo = executarComEventos($comando, sys_get_temp_dir(), $linhas);
  enviarEvento($codigo === 0 ? 'concluido' : 'erro', ['ok' => $codigo === 0, 'mensagem' => $codigo === 0 ? 'Instalação concluída. Verifique novamente.' : 'A instalação terminou com código ' . $codigo . '.']);
  exit;
}

if ($acao === 'create') {
  $framework = (string)($entrada['framework'] ?? '');
  $gerenciador = (string)($entrada['gerenciador'] ?? '');
  $nome = $entrada['nome'] ?? '';
  $destino = $entrada['destino'] ?? '';
  $opcoes = $entrada['opcoes'] ?? [];
  if (!isset($frameworkManagers[$framework]) || !in_array($gerenciador, $frameworkManagers[$framework], true)) falhar('framework ou gerenciador inválido');
  if (!is_string($nome) || !preg_match('/^[A-Za-z0-9][A-Za-z0-9._-]{0,62}$/D', $nome) || $nome === '.' || $nome === '..') falhar('nome de projeto inválido');
  if (!is_string($destino) || $destino === '' || strpos($destino, "\0") !== false) falhar('pasta de destino inválida');
  $destinoReal = realpath($destino);
  if ($destinoReal === false || !is_dir($destinoReal) || !is_writable($destinoReal)) falhar('a pasta de destino tem de existir e permitir escrita');
  if (caminhoProtegido($destinoReal, false)) falhar('não é permitido criar projetos nesta pasta protegida', 403);
  $estado = estadoGerenciador($gerenciador, $gerenciadores);
  if (!$estado['instalado']) falhar('faltam pré-requisitos: ' . implode(', ', $estado['emFalta']), 409);
  $plano = planoCriacao($framework, $gerenciador, $nome, $destinoReal, is_array($opcoes) ? $opcoes : []);
  if (file_exists($plano['projeto'])) falhar('já existe um item com esse nome no destino', 409);

  set_time_limit(0);
  header('Content-Type: application/x-ndjson; charset=utf-8');
  header('Cache-Control: no-cache, no-transform');
  header('X-Accel-Buffering: no');
  while (ob_get_level() > 0) ob_end_flush();
  enviarEvento('progresso', ['percentual' => 5, 'mensagem' => 'A preparar o projeto...']);
  if (!empty($plano['download'])) {
    $resultadoDownload = baixarEExtrairProjeto($plano['download']['url'], $destinoReal, $plano['projeto'], $nome, $plano['download']['payload'] ?? null);
    if (!$resultadoDownload['ok']) {
      enviarEvento('erro', ['ok' => false, 'mensagem' => $resultadoDownload['erro']]);
      exit;
    }
    enviarEvento('log', ['mensagem' => 'Projeto oficial descarregado e extraído.']);
  } elseif ($plano['arquivos']) {
    if (!mkdir($plano['projeto'], 0755)) {
      enviarEvento('erro', ['ok' => false, 'mensagem' => 'Não foi possível criar a pasta do projeto.']);
      exit;
    }
    foreach ($plano['arquivos'] as $ficheiro => $conteudo) {
      $caminhoFicheiro = $plano['projeto'] . DIRECTORY_SEPARATOR . $ficheiro;
      $diretorioFicheiro = dirname($caminhoFicheiro);
      if (!is_dir($diretorioFicheiro) && !mkdir($diretorioFicheiro, 0755, true)) {
        enviarEvento('erro', ['ok' => false, 'mensagem' => 'Não foi possível criar a estrutura do projeto.']);
        exit;
      }
      if (file_put_contents($caminhoFicheiro, $conteudo, LOCK_EX) === false) {
        enviarEvento('erro', ['ok' => false, 'mensagem' => 'Não foi possível escrever ' . $ficheiro . '.']);
        exit;
      }
    }
    enviarEvento('log', ['mensagem' => 'Estrutura inicial criada.']);
  }
  $linhas = 0;
  $codigo = 0;
  if (!empty($plano['preparacao'])) {
    foreach ($plano['preparacao'] as $comandoPreparacao) {
      enviarEvento('progresso', ['percentual' => 10, 'mensagem' => 'A instalar o template oficial...']);
      $codigo = executarComEventos($comandoPreparacao, $destinoReal, $linhas);
      if ($codigo !== 0) break;
    }
  }
  if ($codigo === 0 && $plano['comando']) {
    enviarEvento('progresso', ['percentual' => 12, 'mensagem' => 'A executar o gerador oficial...']);
    $codigo = executarComEventos($plano['comando'], $destinoReal, $linhas);
  }
  if ($codigo === 0 && $framework === 'fastapi' && $gerenciador === 'pip') {
    $pip = $plano['projeto'] . DIRECTORY_SEPARATOR . '.venv' . DIRECTORY_SEPARATOR . 'bin' . DIRECTORY_SEPARATOR . 'pip';
    $codigo = executarComEventos([$pip, 'install', '-r', $plano['projeto'] . DIRECTORY_SEPARATOR . 'requirements.txt'], $destinoReal, $linhas);
  }
  if ($codigo === 0 && $framework === 'laravel') {
    $banco = opcao(is_array($opcoes) ? $opcoes : [], 'database', ['sqlite', 'mysql', 'pgsql'], 'sqlite');
    $envPath = $plano['projeto'] . DIRECTORY_SEPARATOR . '.env';
    $envModelo = $plano['projeto'] . DIRECTORY_SEPARATOR . '.env.example';
    if (!is_file($envPath) && is_file($envModelo)) @copy($envModelo, $envPath);
    if (is_file($envPath) && is_writable($envPath)) {
      $conteudo = file_get_contents($envPath);
      if (is_string($conteudo)) {
        $conteudo = preg_replace('/^DB_CONNECTION=.*$/m', 'DB_CONNECTION=' . $banco, $conteudo, 1);
        if ($conteudo !== null) file_put_contents($envPath, $conteudo, LOCK_EX);
      }
    }
  }
  if ($codigo === 0) {
    enviarEvento('progresso', ['percentual' => 100, 'mensagem' => 'Projeto criado com sucesso.']);
    enviarEvento('concluido', ['ok' => true, 'caminho' => $plano['projeto'], 'mensagem' => 'Projeto criado com sucesso.']);
  } else {
    enviarEvento('erro', ['ok' => false, 'mensagem' => 'A criação terminou com código ' . $codigo . '. Consulte os logs.']);
  }
  exit;
}

falhar('ação não permitida');
