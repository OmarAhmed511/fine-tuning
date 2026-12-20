<?php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/db.php';
$data = json_decode(file_get_contents('php://input'), true);
$mission  = (int)($data['mission']  ?? 0);
$loss     = (int)($data['loss']     ?? 0);
$accuracy = (int)($data['accuracy'] ?? 0);
if ($mission < 1 || $mission > 3) { http_response_code(422); echo json_encode(['ok'=>false]); exit; }
try {
    $stmt = db()->prepare(
        'INSERT INTO dbo.MissionResults (MissionNo, LossPercent, Accuracy) VALUES (?, ?, ?)');
    $stmt->execute([$mission, $loss, $accuracy]);
    echo json_encode(['ok' => true]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false]);
}
