<?php
require __DIR__ . '/_comum.php';

$d = corpo();
$p = caminhoExistente($d['caminho'] ?? '');
if (caminhoProtegido($p)) falhar('caminho protegido', 403);

if (is_link($d['caminho'])) falhar('links simbólicos não são apagados');

if (is_dir($p)) {
  $home = realpath(getenv('HOME') ?: ($_SERVER['HOME'] ?? ''));
  if ($home !== false && $p !== $home && strpos($home, rtrim($p, '/') . '/') === 0) {
    falhar('não é permitido apagar uma pasta que contenha a pasta pessoal', 403);
  }

  try {
    $itens = new RecursiveIteratorIterator(
      new RecursiveDirectoryIterator($p, FilesystemIterator::SKIP_DOTS),
      RecursiveIteratorIterator::CHILD_FIRST
    );
    foreach ($itens as $item) {
      $itemPath = $item->getPathname();
      if ($item->isLink() || !$item->isDir()) {
        if (!@unlink($itemPath)) falhar('não foi possível apagar o conteúdo da pasta', 500);
      } elseif (!@rmdir($itemPath)) {
        falhar('não foi possível apagar o conteúdo da pasta', 500);
      }
    }
  } catch (Throwable $erro) {
    falhar('não foi possível apagar o conteúdo da pasta', 500);
  }

  if (!@rmdir($p)) falhar('não foi possível apagar a pasta', 500);
} else {
  if (!@unlink($p)) falhar('não foi possível apagar o ficheiro', 500);
}

responder(['ok' => true]);