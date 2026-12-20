<?php
// ملف واحد بسيط: يحفظ نتيجة المهمة في SQL Server ويعرض آخر النتائج
$server = 'localhost\\SQLEXPRESS';   // اسم خادم SQL Server عندك
$dbname = 'FineTuningLab';
header('Content-Type: application/json; charset=utf-8');
try {
    $db = new PDO("sqlsrv:Server=$server;Database=$dbname", null, null,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $d = json_decode(file_get_contents('php://input'), true);
        $stmt = $db->prepare('INSERT INTO MissionResults (MissionNo, LossPercent, Accuracy) VALUES (?, ?, ?)');
        $stmt->execute([(int)$d['mission'], (int)$d['loss'], (int)$d['accuracy']]);
        echo json_encode(['ok' => true]);
    } else {
        $rows = $db->query('SELECT TOP 20 * FROM MissionResults ORDER BY Id DESC')->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['ok' => true, 'results' => $rows]);
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false]);
}
