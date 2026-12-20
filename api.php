<?php
// ملف واحد بسيط: يبني القاعدة والأسئلة تلقائياً أول مرة، ثم يجيب منها
$server = 'localhost\\SQLEXPRESS';   // اسم خادم SQL Server عندك
header('Content-Type: application/json; charset=utf-8');
$seed = [
 ['ضمان','ضمان السماعة سنتان من تاريخ الشراء، ويشمل الاستبدال الفوري خلال أول أسبوع.'],
 ['سماعة','أحضر السماعة مع الفاتورة إلى أقرب فرع، وسيتم فحصها واستبدالها فوراً إن كانت ضمن الضمان.'],
 ['شحن','الشحن داخل المدينة يوم واحد، وللمحافظات من يومين إلى ثلاثة أيام.'],
 ['إرجاع','يمكن الإرجاع خلال 14 يوماً بشرط أن يكون المنتج بحالته الأصلية مع الفاتورة.'],
 ['دفع','نقبل الدفع نقداً عند الاستلام، وبالبطاقة البنكية، وبالتقسيط على ثلاث دفعات.'],
 ['سعر','سعر السماعة 450 ألف ليرة، وعليها خصم 10% هذا الأسبوع.'],
 ['دوام','المتجر يعمل من الساعة 9 صباحاً حتى 9 مساءً، عدا يوم الجمعة.'],
 ['عنوان','عنواننا: دمشق، شارع الحمراء، بناء رقم 12، الطابق الأرضي.'],
];
try {
    $db = new PDO("sqlsrv:Server=$server;Database=master", null, null,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $db->exec("IF DB_ID(N'FineTuningLab') IS NULL CREATE DATABASE FineTuningLab");
    $db->exec("USE FineTuningLab");
    $db->exec("IF OBJECT_ID(N'dbo.Questions',N'U') IS NULL
        CREATE TABLE dbo.Questions (Id INT IDENTITY(1,1) PRIMARY KEY,
            Keyword NVARCHAR(50) NOT NULL, Answer NVARCHAR(500) NOT NULL)");
    $db->exec("IF OBJECT_ID(N'dbo.MissionResults',N'U') IS NULL
        CREATE TABLE dbo.MissionResults (Id INT IDENTITY(1,1) PRIMARY KEY,
            MissionNo TINYINT NOT NULL, LossPercent INT NOT NULL, Accuracy INT NOT NULL,
            CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME())");
    if ((int)$db->query('SELECT COUNT(*) FROM dbo.Questions')->fetchColumn() === 0) {
        $ins = $db->prepare('INSERT INTO dbo.Questions (Keyword, Answer) VALUES (?, ?)');
        foreach ($seed as $row) $ins->execute($row);
    }
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $d = json_decode(file_get_contents('php://input'), true);
        $db->prepare('INSERT INTO dbo.MissionResults (MissionNo, LossPercent, Accuracy) VALUES (?, ?, ?)')
           ->execute([(int)$d['mission'], (int)$d['loss'], (int)$d['accuracy']]);
        echo json_encode(['ok' => true]);
    } else {
        $q = trim($_GET['q'] ?? '');
        $stmt = $db->prepare("SELECT TOP 1 Answer FROM dbo.Questions WHERE ? LIKE N'%' + Keyword + N'%'");
        $stmt->execute([$q]);
        $answer = $stmt->fetchColumn();
        echo json_encode(['ok' => true,
            'answer' => $answer ?: 'لم أجد جواباً في قاعدة البيانات. جرّب كلمات مثل: ضمان، شحن، إرجاع، سعر.'],
            JSON_UNESCAPED_UNICODE);
    }
} catch (Throwable $e) {
    // إن تعذّر الاتصال بالقاعدة يجيب الموقع من نفس البيانات حتى لا يتعطل العرض
    $q = trim($_GET['q'] ?? '');
    foreach ($seed as [$k, $a]) if ($q !== '' && mb_strpos($q, $k) !== false) {
        echo json_encode(['ok' => true, 'answer' => $a], JSON_UNESCAPED_UNICODE); exit;
    }
    echo json_encode(['ok' => true,
        'answer' => 'لم أجد جواباً. جرّب كلمات مثل: ضمان، شحن، إرجاع، سعر.'], JSON_UNESCAPED_UNICODE);
}
