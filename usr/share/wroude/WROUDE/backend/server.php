<?php
// server.php - Maquinaria Terminal Wroude IDE (com proc_open)
require_once __DIR__ . '/autoload.php';

use Workerman\Worker;
use Workerman\Timer;

// Os ficheiros de estado do Workerman têm de ficar fora do AppImage, que é só de leitura.
$diretorioDados = getenv('WROUDE_DATA');
if ($diretorioDados === false || $diretorioDados === '') {
    $home = getenv('HOME');
    if ($home === false || $home === '') {
        fwrite(STDERR, "[TERMINAL]: HOME or WROUDE_DATA must be set.\n");
        exit(1);
    }
    $diretorioDados = rtrim($home, DIRECTORY_SEPARATOR) . '/.local/share/wroude';
}

$diretorioWorkerman = rtrim($diretorioDados, DIRECTORY_SEPARATOR) . '/workerman';
if (!is_dir($diretorioWorkerman) && !@mkdir($diretorioWorkerman, 0700, true) && !is_dir($diretorioWorkerman)) {
    fwrite(STDERR, "[TERMINAL]: Could not create the writable Workerman directory: {$diretorioWorkerman}\n");
    exit(1);
}
if (!is_writable($diretorioWorkerman)) {
    fwrite(STDERR, "[TERMINAL]: Workerman directory is not writable: {$diretorioWorkerman}\n");
    exit(1);
}

Worker::$pidFile = $diretorioWorkerman . '/server.pid';
Worker::$logFile = $diretorioWorkerman . '/workerman.log';
Worker::$statusFile = $diretorioWorkerman . '/server.status';

$ws_worker = new Worker("websocket://127.0.0.1:8282");
$ws_worker->count = 1;

$ws_worker->onWorkerStart = function($worker) {
    echo "[TERMINAL]: Terminal bridge using proc_open is active on port 8282.\n";
    if (!getenv('WROUDE_TOKEN')) {
        echo "[TERMINAL]: WARNING: WROUDE_TOKEN is not set; all connections will be rejected.\n";
    }
};

// abre a sessão bash (só é chamada DEPOIS de validar origem e token)
function iniciarSessao($connection) {
    $descriptorspec = [
        0 => ['pipe', 'r'],
        1 => ['pipe', 'w'],
        2 => ['pipe', 'w']
    ];

        putenv('TERM=xterm-256color');
        putenv('COLORTERM=truecolor');
    $process = proc_open('script -qfc \'printf "WROUDE_TTY:%s\\n" "$(tty)"; exec bash --noediting -i\' /dev/null', $descriptorspec, $pipes);

    if (!is_resource($process)) {
        $connection->send(json_encode(['type' => 'stderr', 'data' => "Error starting the terminal process."]));
        $connection->close();
        return;
    }

    stream_set_blocking($pipes[1], false);
    stream_set_blocking($pipes[2], false);

    $connection->process = $process;
    $connection->pipes = $pipes;

    fwrite($pipes[0], "export TERM=xterm-256color COLORTERM=truecolor; stty -echo; PS2=''\n");

    $connection->timer_id = Timer::add(0.05, function() use ($connection) {
        if (!is_resource($connection->process)) {
            return;
        }

        $stdout = fread($connection->pipes[1], 8192);
        $stderr = fread($connection->pipes[2], 8192);

        if ($stdout !== '') {
            if (!isset($connection->tty_path)) {
                $connection->startup_buffer = ($connection->startup_buffer ?? '') . $stdout;
                $markerStart = strpos($connection->startup_buffer, 'WROUDE_TTY:');
                $markerEnd = $markerStart === false ? false : strpos($connection->startup_buffer, "\n", $markerStart);

                if ($markerEnd === false) {
                    $stdout = '';
                } else {
                    $ttyPath = trim(substr($connection->startup_buffer, $markerStart + strlen('WROUDE_TTY:'), $markerEnd - $markerStart - strlen('WROUDE_TTY:')));
                    if (preg_match('#^/dev/pts/[0-9]+$#D', $ttyPath)) {
                        $connection->tty_path = $ttyPath;
                        if (isset($connection->pending_resize)) {
                            [$cols, $rows] = $connection->pending_resize;
                            unset($connection->pending_resize);
                            aplicarRedimensionamento($ttyPath, $cols, $rows);
                        }
                    }
                    $stdout = substr($connection->startup_buffer, $markerEnd + 1);
                    $connection->startup_buffer = '';
                }
            }

            $linhas = explode("\n", $stdout);
            $linhasReais = [];

            foreach ($linhas as $linha) {
                if (strpos($linha, 'WROUDE_CWD:') === 0) {
                    $cwdAtualizado = trim(str_replace('WROUDE_CWD:', '', $linha));
                    $connection->send(json_encode(['type' => 'cwd', 'data' => $cwdAtualizado]));
                } else {
                    $linhasReais[] = $linha;
                }
            }

            $outputReal = implode("\n", $linhasReais);
            if (trim($outputReal) !== '') {
                $connection->send(json_encode(['type' => 'stdout', 'data' => $outputReal]));
            }
        }

        if ($stderr !== '') {
            $connection->send(json_encode(['type' => 'stderr', 'data' => $stderr]));
        }
    });
}

function aplicarRedimensionamento($ttyPath, $cols, $rows) {
    if (!preg_match('#^/dev/pts/[0-9]+$#D', $ttyPath)) return;

    $cols = max(20, min(400, (int)$cols));
    $rows = max(5, min(200, (int)$rows));
    $resizePipes = [];
    $resizeProcess = @proc_open(
        ['stty', '-F', $ttyPath, 'cols', (string)$cols, 'rows', (string)$rows],
        [0 => ['pipe', 'r'], 1 => ['pipe', 'w'], 2 => ['pipe', 'w']],
        $resizePipes
    );

    if (is_resource($resizeProcess)) {
        foreach ($resizePipes as $pipe) {
            fclose($pipe);
        }
        proc_close($resizeProcess);
    }
}

// origem + token: só depois disto existe um bash
$ORIGENS_OK = [
    'http://127.0.0.1:8283',
    'http://localhost:8283',
    'http://127.0.0.1:8282',
    'http://localhost:8282',
    'tauri://localhost',
    'http://tauri.localhost',
];

$ws_worker->onWebSocketConnect = function ($connection, $header) use ($ORIGENS_OK) {
    $esperado = getenv('WROUDE_TOKEN');                 // sem variável = sem acesso
    $origem   = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
    $token    = $_GET['token'] ?? '';

    if (!$esperado
        || !in_array($origem, $ORIGENS_OK, true)
        || !is_string($token)
        || !hash_equals($esperado, $token)) {
        $connection->close();
        return;
    }

    iniciarSessao($connection);
};

$ws_worker->onMessage = function($connection, $data) {
    if (!isset($connection->pipes[0]) || !is_resource($connection->pipes[0])) return;

    $msg = json_decode($data, true);

    if (is_array($msg) && ($msg['type'] ?? '') === 'raw') {
        if (isset($msg['data']) && is_string($msg['data'])) {
            fwrite($connection->pipes[0], $msg['data']);
        }
    } elseif (is_array($msg) && ($msg['type'] ?? '') === 'resize') {
        $cols = max(20, min(400, (int)($msg['cols'] ?? 80)));
        $rows = max(5, min(200, (int)($msg['rows'] ?? 24)));
        if (!isset($connection->tty_path)) {
            $connection->pending_resize = [$cols, $rows];
            return;
        }
        aplicarRedimensionamento($connection->tty_path, $cols, $rows);
    } else {
        fwrite($connection->pipes[0], $data . "\n");
    }
};

$ws_worker->onClose = function($connection) {
    if (isset($connection->timer_id)) {
        Timer::del($connection->timer_id);
    }
    if (isset($connection->pipes)) {
        foreach ($connection->pipes as $pipe) {
            @fclose($pipe);
        }
    }
    if (isset($connection->process)) {
        @proc_close($connection->process);
    }
    echo "[TERMINAL]: Terminal session closed.\n";
};

Worker::runAll();