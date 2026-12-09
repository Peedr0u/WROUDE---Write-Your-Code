<?php
require __DIR__ . '/_comum.php';   // só ficheiros que já existem

$d = corpo();
$p = caminhoExistente($d['caminho'] ?? '');
if (!is_file($p)) falhar('não é um ficheiro');
if (caminhoProtegido($p)) falhar('caminho protegido', 403);
if (!is_writable($p)) falhar('sem permissão para escrever', 403);

$t = $d['texto'] ?? null;
if (!is_string($t)) falhar('texto em falta');
if (strlen($t) > 5 * 1024 * 1024) falhar('texto maior que 5 MB');

// escreve num temporário e faz rename, para uma falha a meio não deixar o ficheiro cortado
$tmp = $p . '.wroude-tmp';
if (file_put_contents($tmp, $t, LOCK_EX) === false) falhar('falha ao gravar', 500);
@chmod($tmp, fileperms($p) & 0777);
if (!rename($tmp, $p)) { @unlink($tmp); falhar('falha ao gravar', 500); }

responder(['ok' => true]);