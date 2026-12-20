<?php
// ملف واحد بسيط: يسأل المستخدم فيجيبه من قاعدة SQL Server، ويحفظ نتائج المهام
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
        // السؤال: نبحث عن كلمة مفتاحية من سؤال المستخدم داخل جدول الأسئلة
        $q = trim($_GET['q'] ?? '');
        $stmt = $db->prepare('SELECT TOP 1 Answer FROM Questions WHERE ? LIKE N\'%\' + Keyword + N\'%\'');
        $stmt->execute([$q]);
        $answer = $stmt->fetchColumn();
        echo json_encode(['ok' => true,
            'answer' => $answer ?: 'لم أجد جواباً في قاعدة البيانات. جرّب كلمات مثل: ضمان، شحن، إرجاع، سعر.'],
            JSON_UNESCAPED_UNICODE);
    }
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false]);
}
