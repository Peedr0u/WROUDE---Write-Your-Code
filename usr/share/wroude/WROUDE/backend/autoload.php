<?php
// autoload.php - Autoloader para Workerman v4

$base = __DIR__ . '/Workerman/';

// Inclui o autoloader nativo do Workerman
require_once $base . 'Autoloader.php';

// Conexões base
require_once $base . 'Connection/ConnectionInterface.php';
require_once $base . 'Connection/TcpConnection.php';
require_once $base . 'Connection/AsyncTcpConnection.php';
require_once $base . 'Connection/UdpConnection.php';

// Eventos e Loop
require_once $base . 'Events/EventInterface.php';
require_once $base . 'Events/Select.php';
require_once $base . 'Events/Event.php';

// Núcleo do Worker
require_once $base . 'Worker.php';
require_once $base . 'Timer.php';

// Protocolo WebSocket
require_once $base . 'Protocols/Websocket.php';