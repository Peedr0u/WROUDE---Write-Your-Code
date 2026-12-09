<?php
// Ativar captura de erros para evitar output HTML inesperado que corrompa o JSON
error_reporting(E_ALL);
ini_set('display_errors', '0');

set_exception_handler(function($e) {
    header('Content-Type: application/json; charset=utf-8');
    http_response_code(500);
    echo json_encode(['ok' => false, 'erro' => 'Exceção: ' . $e->getMessage()]);
    exit;
});

set_error_handler(function($severity, $message, $file, $line) {
    if (!(error_reporting() & $severity)) {
        return;
    }
    header('Content-Type: application/json; charset=utf-8');
    http_response_code(500);
    echo json_encode(['ok' => false, 'erro' => "Erro PHP: $message em $file:$line"]);
    exit;
});

function ficheiroPreviewPermitido(string $caminho): ?string {
  $ficheiro = realpath($caminho);
  $home = realpath(getenv('HOME') ?: '');
  if ($ficheiro === false || $home === false || !is_file($ficheiro) || !is_readable($ficheiro)) return null;
  if ($ficheiro === $home || strpos($ficheiro, rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR) !== 0) return null;
  if (!in_array(strtolower(pathinfo($ficheiro, PATHINFO_EXTENSION)), ['html', 'htm'], true)) return null;
  return $ficheiro;
}

function prepararHtmlAutonomo(string $ficheiroHtml): string {
  $baseDir = dirname($ficheiroHtml);
  $html = file_get_contents($ficheiroHtml);
  if ($html === false) {
    throw new Exception("Não foi possível ler o ficheiro HTML principal.");
  }

  // 1. Extrai todas as tags de abertura
  preg_match_all('/<([a-zA-Z0-9:-]+)([^>]*)>/', $html, $tags, PREG_SET_ORDER);

  $elementos = [];
  foreach ($tags as $tag) {
    $tagOriginal    = $tag[0];
    $nomeTag        = strtolower($tag[1]);
    $blocoAtributos = $tag[2];

    preg_match_all('/([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|\'([^\']*)\')/', $blocoAtributos, $attrs, PREG_SET_ORDER);

    $atributos = [];
    foreach ($attrs as $attr) {
      $chave = strtolower($attr[1]);
      $valor = $attr[2] !== '' ? $attr[2] : ($attr[3] ?? '');
      $atributos[$chave] = $valor;
    }

    $elementos[] = (object) [
      'tag'       => $nomeTag,
      'original'  => $tagOriginal,
      'atributos' => (object) $atributos,
    ];
  }

  // 2. Percorre os elementos em busca de dependências (src ou href)
  foreach ($elementos as $el) {
    $caminhoAttr = null;

    if (isset($el->atributos->src)) {
      $caminhoAttr = $el->atributos->src;
    } elseif (isset($el->atributos->href)) {
      $caminhoAttr = $el->atributos->href;
    }

    if ($caminhoAttr === null) {
      continue;
    }

    // Ignora links externos, âncoras ou data URIs (delimitador correto com tilde ~)
    if (preg_match('~^(https?:|//|data:|mailto:|tel:|#)~i', $caminhoAttr)) {
      continue;
    }

    $caminhoRelativo = parse_url($caminhoAttr, PHP_URL_PATH);
    if (!is_string($caminhoRelativo) || $caminhoRelativo === '') {
      continue;
    }

    $caminhoArquivo = realpath($baseDir . DIRECTORY_SEPARATOR . ltrim($caminhoRelativo, '/\\'));
    $home = realpath(getenv('HOME') ?: '');

    // Validação estrita de segurança para garantir que o recurso está dentro da pasta HOME
    if (!$caminhoArquivo || !is_file($caminhoArquivo) || !$home || strpos($caminhoArquivo, $home) !== 0) {
      continue;
    }

    $conteudoArquivo = @file_get_contents($caminhoArquivo);
    if ($conteudoArquivo === false) {
      continue;
    }

    $novaTag      = null;
    $trechoAntigo = $el->original;

    if ($el->tag === 'script') {
      $jsSeguro = str_ireplace('</script>', '<\/script>', $conteudoArquivo);
      $novaTag  = "<script>\n{$jsSeguro}\n</script>";

      $padraoBloco = '/' . preg_quote($el->original, '/') . '\s*<\/script\s*>/is';
      if (preg_match($padraoBloco, $html, $achouBloco)) {
        $trechoAntigo = $achouBloco[0];
      } else {
        $trechoAntigo = $el->original . '</script>';
      }
    } elseif ($el->tag === 'link' && (($el->atributos->rel ?? '') === 'stylesheet')) {
      $novaTag = "<style>\n{$conteudoArquivo}\n</style>";
    } elseif ($el->tag === 'img') {
      $extensao = strtolower(pathinfo($caminhoArquivo, PATHINFO_EXTENSION));
      $mimeMap  = [
        'jpg'  => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png'  => 'image/png',
        'gif'  => 'image/gif',
        'webp' => 'image/webp',
        'svg'  => 'image/svg+xml',
      ];
      $mime   = $mimeMap[$extensao] ?? 'application/octet-stream';
      $base64 = base64_encode($conteudoArquivo);

      $novaTag = str_replace($caminhoAttr, "data:{$mime};base64,{$base64}", $el->original);
    }

    if ($novaTag !== null) {
      $html = str_replace($trechoAntigo, $novaTag, $html);
    }
  }

  return $html;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
  $origemLocal = in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
  $id = $_GET['id'] ?? '';
  if (!$origemLocal || !is_string($id) || !preg_match('/^[a-f0-9]{32}$/D', $id)) {
    http_response_code(404);
    exit;
  }
  $ticket = sys_get_temp_dir() . '/wroude-preview-' . $id;
  $dadosTicket = @json_decode((string)@file_get_contents($ticket), true);
  @unlink($ticket);

  $htmlConteudo = is_array($dadosTicket) ? ($dadosTicket['html_conteudo'] ?? '') : '';

  if (!is_string($htmlConteudo) || $htmlConteudo === '' || ($dadosTicket['expira'] ?? 0) < time()) {
    http_response_code(404);
    exit;
  }

  // Limpar tickets antigos
  foreach (glob(sys_get_temp_dir() . '/wroude-preview-*') ?: [] as $antigo) {
    if (is_file($antigo) && filemtime($antigo) < time() - 300) @unlink($antigo);
  }

  header('Content-Type: text/html; charset=utf-8');
  header('Cache-Control: no-store');
  header('X-Content-Type-Options: nosniff');
  header('Referrer-Policy: no-referrer');
  header("Content-Security-Policy: default-src 'self' 'unsafe-inline' 'unsafe-eval' data:; frame-src 'self'");
  echo $htmlConteudo;
  exit;
}

require __DIR__ . '/_comum.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') falhar('método não permitido', 405);

$entrada = corpo();
$caminho = $entrada['file_path'] ?? null;
if (!is_string($caminho) || $caminho === '') falhar('caminho do ficheiro inválido');

$ficheiro = ficheiroPreviewPermitido($caminho);
if ($ficheiro === null) falhar('ficheiro HTML inválido, fora da pasta pessoal ou sem permissão', 403);

// Gera o HTML autónomo com CSS, JS e imagens já embutidos!
$htmlAutonomo = prepararHtmlAutonomo($ficheiro);

foreach (glob(sys_get_temp_dir() . '/wroude-preview-*') ?: [] as $antigo) {
  if (is_file($antigo) && filemtime($antigo) < time() - 300) @unlink($antigo);
}

$id = bin2hex(random_bytes(16));
$ticket = sys_get_temp_dir() . '/wroude-preview-' . $id;
$conteudoTicket = json_encode([
  'html_conteudo' => $htmlAutonomo,
  'expira' => time() + 300
]);

if (@file_put_contents($ticket, $conteudoTicket, LOCK_EX) === false) falhar('não foi possível preparar o preview', 500);
@chmod($ticket, 0600);
responder(['ok' => true, 'url' => 'preview.php?id=' . $id]);
