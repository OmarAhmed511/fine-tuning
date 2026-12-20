<?php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/db.php';
try {
    $rows = db()->query(
        'SELECT TOP 20 MissionNo, LossPercent, Accuracy, CreatedAt
         FROM dbo.MissionResults ORDER BY Id DESC')->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['ok' => true, 'results' => $rows]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false]);
}
