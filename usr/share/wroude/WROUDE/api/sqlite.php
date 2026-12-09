<?php
require __DIR__ . '/_comum.php';

$entrada = corpo();
$acao = $entrada['acao'] ?? '';
$home = realpath(getenv('HOME') ?: ($_SERVER['HOME'] ?? ''));
if ($home === false || !is_dir($home)) falhar('pasta pessoal não encontrada', 500);

function estaDentroDaHome(string $caminho, string $home): bool {
  return $caminho === $home || strpos($caminho, rtrim($home, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR) === 0;
}

function exigirSQLite(): void {
  if (!class_exists('SQLite3')) falhar('a extensão SQLite3 do PHP não está instalada ou ativada; pdo_sqlite ainda não é suportado por esta API', 501);
}

function validarPastaHome($caminho, string $home): string {
  if (!is_string($caminho) || $caminho === '' || strpos($caminho, "\0") !== false) falhar('caminho de pasta inválido');
  $real = realpath($caminho);
  if ($real === false || !is_dir($real) || !is_readable($real) || !estaDentroDaHome($real, $home) || caminhoProtegido($real, false)) falhar('pasta fora da área permitida, protegida ou sem leitura', 403);
  return $real;
}

function validarFicheiroSqlite($caminho, string $home): string {
  if (!is_string($caminho) || $caminho === '' || strlen($caminho) > 4096 || strpos($caminho, "\0") !== false) falhar('caminho da base inválido');
  $real = realpath($caminho);
  if ($real === false || !is_file($real) || !is_readable($real) || !estaDentroDaHome($real, $home) || caminhoProtegido($real, false)) falhar('base de dados fora da área permitida, protegida ou sem leitura', 403);
  if (!preg_match('/\.(sqlite|sqlite3|db)$/i', $real)) falhar('só são aceites ficheiros .sqlite, .sqlite3 ou .db');
  return $real;
}

function abrirSqlite(string $caminho, bool $somenteLeitura = false): SQLite3 {
  exigirSQLite();
  $flags = $somenteLeitura ? SQLITE3_OPEN_READONLY : SQLITE3_OPEN_READWRITE;
  try {
    $db = new SQLite3($caminho, $flags);
    $db->busyTimeout(3000);
    $db->enableExceptions(true);
    return $db;
  } catch (Throwable $erro) {
    falhar('não foi possível abrir a base SQLite: ' . $erro->getMessage(), 400);
  }
}

function citarIdentificador(string $identificador): string {
  return '"' . str_replace('"', '""', $identificador) . '"';
}

function temUmaInstrucao(string $sql): bool {
  $aspas = null;
  $comentarioLinha = false;
  $comentarioBloco = false;
  $separadorEncontrado = false;
  $tamanho = strlen($sql);
  for ($i = 0; $i < $tamanho; $i++) {
    $char = $sql[$i];
    $proximo = $i + 1 < $tamanho ? $sql[$i + 1] : '';
    if ($comentarioLinha) {
      if ($char === "\n") $comentarioLinha = false;
      continue;
    }
    if ($comentarioBloco) {
      if ($char === '*' && $proximo === '/') { $comentarioBloco = false; $i++; }
      continue;
    }
    if ($aspas !== null) {
      if ($char === $aspas) {
        if (($aspas === "'" || $aspas === '"' || $aspas === '`') && $proximo === $aspas) { $i++; continue; }
        $aspas = null;
      }
      continue;
    }
    if ($char === '-' && $proximo === '-') { $comentarioLinha = true; $i++; continue; }
    if ($char === '/' && $proximo === '*') { $comentarioBloco = true; $i++; continue; }
    if ($char === "'" || $char === '"' || $char === '`' || $char === '[') { $aspas = $char === '[' ? ']' : $char; continue; }
    if ($char === ';') {
      if ($separadorEncontrado) return false;
      $separadorEncontrado = true;
      continue;
    }
    if ($separadorEncontrado && !ctype_space($char)) return false;
  }
  return $aspas === null && !$comentarioBloco;
}

function tipoInstrucao(string $sql): string {
  $limpo = preg_replace('~^\s*(?:(?:--[^\r\n]*(?:\r?\n|$))|(?:/\*.*?\*/\s*))*~s', '', $sql);
  if (!is_string($limpo) || !preg_match('/^([A-Za-z]+)/', $limpo, $partes)) return '';
  return strtoupper($partes[1]);
}

function normalizarValor($valor) {
  if (is_string($valor) && preg_match('//u', $valor) !== 1) return '[BLOB: ' . strlen($valor) . ' bytes]';
  return $valor;
}

if ($acao === 'check') {
  $pdoSqlite = class_exists('PDO') && in_array('sqlite', PDO::getAvailableDrivers(), true);
  responder(['ok' => true, 'sqlite' => class_exists('SQLite3'),
    'sqlite3' => class_exists('SQLite3'), 'pdoSqlite' => $pdoSqlite, 'php' => PHP_VERSION]);
}

if ($acao === 'browse') {
  exigirSQLite();
  $pasta = validarPastaHome($entrada['caminho'] ?? $home, $home);
  $pastas = [];
  $bases = [];
  foreach (@scandir($pasta) ?: [] as $nome) {
    if ($nome === '.' || $nome === '..' || $nome[0] === '.') continue;
    $candidato = $pasta . DIRECTORY_SEPARATOR . $nome;
    if (is_link($candidato)) continue;
    if (is_dir($candidato)) $pastas[] = $nome;
    elseif (is_file($candidato) && preg_match('/\.(sqlite|sqlite3|db)$/i', $nome) && is_readable($candidato)) $bases[] = $nome;
  }
  natcasesort($pastas); natcasesort($bases);
  $pai = dirname($pasta);
  responder(['ok' => true, 'caminho' => $pasta, 'pai' => $pai !== $pasta && estaDentroDaHome($pai, $home) ? $pai : null,
    'pastas' => array_values($pastas), 'bases' => array_values($bases)]);
}

if ($acao === 'create') {
  exigirSQLite();
  $pasta = validarPastaHome($entrada['pasta'] ?? '', $home);
  $nome = $entrada['nome'] ?? '';
  if (!is_string($nome) || !preg_match('/^[A-Za-z0-9][A-Za-z0-9._-]{0,62}\.sqlite$/iD', $nome)) falhar('use um nome simples terminado em .sqlite');
  if (!is_writable($pasta)) falhar('sem permissão para criar ficheiros nesta pasta', 403);
  $caminho = $pasta . DIRECTORY_SEPARATOR . $nome;
  if (file_exists($caminho) || is_link($caminho)) falhar('já existe um ficheiro com esse nome', 409);
  try {
    $db = new SQLite3($caminho, SQLITE3_OPEN_READWRITE | SQLITE3_OPEN_CREATE);
    $db->busyTimeout(3000);
    $db->exec('PRAGMA foreign_keys = ON');
    $db->close();
  } catch (Throwable $erro) {
    if (is_file($caminho)) @unlink($caminho);
    falhar('não foi possível criar a base SQLite: ' . $erro->getMessage(), 500);
  }
  responder(['ok' => true, 'caminho' => $caminho]);
}

if ($acao === 'tables') {
  exigirSQLite();
  $caminho = validarFicheiroSqlite($entrada['caminho'] ?? '', $home);
  $db = abrirSqlite($caminho, true);
  try {
    $resultado = $db->query("SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
    $tabelas = [];
    while ($linha = $resultado->fetchArray(SQLITE3_ASSOC)) {
      $colunasResultado = $db->query('PRAGMA table_info(' . citarIdentificador($linha['name']) . ')');
      $colunas = [];
      while ($coluna = $colunasResultado->fetchArray(SQLITE3_ASSOC)) {
        $colunas[] = ['nome' => $coluna['name'], 'tipo' => $coluna['type'], 'chave' => (bool)$coluna['pk'], 'nulo' => !(bool)$coluna['notnull']];
      }
      $colunasResultado->finalize();
      $tabelas[] = ['nome' => $linha['name'], 'sql' => $linha['sql'], 'colunas' => $colunas];
    }
    $resultado->finalize();
  } catch (Throwable $erro) {
    $db->close(); falhar('não foi possível ler o esquema: ' . $erro->getMessage());
  }
  $db->close();
  responder(['ok' => true, 'caminho' => $caminho, 'tabelas' => $tabelas]);
}

if ($acao === 'rows') {
  exigirSQLite();
  $caminho = validarFicheiroSqlite($entrada['caminho'] ?? '', $home);
  $tabela = $entrada['tabela'] ?? '';
  if (!is_string($tabela) || $tabela === '' || strlen($tabela) > 255) falhar('tabela inválida');
  $limite = max(1, min(200, (int)($entrada['limite'] ?? 100)));
  $offset = max(0, min(1000000, (int)($entrada['offset'] ?? 0)));
  $db = abrirSqlite($caminho, true);
  try {
    $verificar = $db->prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = :nome AND name NOT LIKE 'sqlite_%'");
    $verificar->bindValue(':nome', $tabela, SQLITE3_TEXT);
    $achou = $verificar->execute()->fetchArray(SQLITE3_NUM);
    if (!$achou) { $db->close(); falhar('tabela não encontrada'); }
    $resultado = $db->query('SELECT * FROM ' . citarIdentificador($tabela) . ' LIMIT ' . $limite . ' OFFSET ' . $offset);
    $colunas = [];
    for ($i = 0; $i < $resultado->numColumns(); $i++) $colunas[] = $resultado->columnName($i);
    $linhas = [];
    while ($linha = $resultado->fetchArray(SQLITE3_ASSOC)) {
      foreach ($linha as $nome => $valor) $linha[$nome] = normalizarValor($valor);
      $linhas[] = $linha;
    }
    $resultado->finalize();
  } catch (Throwable $erro) {
    $db->close(); falhar('não foi possível ler a tabela: ' . $erro->getMessage());
  }
  $db->close();
  responder(['ok' => true, 'colunas' => $colunas, 'linhas' => $linhas, 'limite' => $limite, 'offset' => $offset]);
}

if ($acao === 'query') {
  exigirSQLite();
  $caminho = validarFicheiroSqlite($entrada['caminho'] ?? '', $home);
  $sql = $entrada['sql'] ?? '';
  if (!is_string($sql) || trim($sql) === '' || strlen($sql) > 65536) falhar('consulta SQL vazia ou maior que 64 KB');
  if (!temUmaInstrucao($sql)) falhar('execute apenas uma instrução SQL de cada vez');
  $tipo = tipoInstrucao($sql);
  if (in_array($tipo, ['ATTACH', 'DETACH', 'VACUUM', 'PRAGMA', 'BEGIN', 'COMMIT', 'ROLLBACK', 'SAVEPOINT', 'RELEASE'], true)
      || preg_match('/\b(load_extension|writable_schema)\b/i', $sql)) falhar('esta instrução SQLite não é permitida');
  $somenteLeitura = in_array($tipo, ['SELECT', 'EXPLAIN', 'WITH'], true);
  if (!$somenteLeitura && !in_array($tipo, ['WITH', 'INSERT', 'UPDATE', 'DELETE', 'REPLACE', 'CREATE', 'ALTER', 'DROP'], true)) {
    falhar('tipo de instrução SQL não suportado');
  }
  if (!$somenteLeitura && empty($entrada['confirmar'])) {
    responder(['ok' => false, 'confirmacaoNecessaria' => true, 'erro' => 'confirme a execução desta instrução que pode alterar a base'], 409);
  }
  $db = abrirSqlite($caminho, $somenteLeitura);
  try {
    if ($somenteLeitura) {
      $resultado = $db->query($sql);
      if (!$resultado) throw new RuntimeException($db->lastErrorMsg());
      $colunas = [];
      for ($i = 0; $i < $resultado->numColumns(); $i++) $colunas[] = $resultado->columnName($i);
      $linhas = [];
      while (count($linhas) < 200 && ($linha = $resultado->fetchArray(SQLITE3_ASSOC))) {
        foreach ($linha as $nome => $valor) $linha[$nome] = normalizarValor($valor);
        $linhas[] = $linha;
      }
      $resultado->finalize();
      $resposta = ['colunas' => $colunas, 'linhas' => $linhas, 'limitadas' => count($linhas) === 200];
    } else {
      if (!$db->exec($sql)) throw new RuntimeException($db->lastErrorMsg());
      $resposta = ['alteracoes' => $db->changes(), 'ultimoId' => $db->lastInsertRowID()];
    }
  } catch (Throwable $erro) {
    $db->close(); falhar('erro SQL: ' . $erro->getMessage());
  }
  $db->close();
  responder(['ok' => true] + $resposta);
}

falhar('ação SQLite não permitida');
