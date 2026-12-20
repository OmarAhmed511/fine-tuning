<?php
function db(): PDO {
    $c = require __DIR__ . '/config.php';
    $dsn = "sqlsrv:Server={$c['server']};Database={$c['database']}";
    return new PDO($dsn, $c['username'] ?: null, $c['password'] ?: null,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
}
