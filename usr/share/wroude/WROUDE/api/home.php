<?php
require __DIR__ . '/_comum.php';   // equivalente a "cd ~"

$home = getenv('HOME') ?: ($_SERVER['HOME'] ?? '');
if ($home === '' || !is_dir($home)) falhar('home não encontrada');
responder(['ok' => true, 'caminho' => realpath($home)]);