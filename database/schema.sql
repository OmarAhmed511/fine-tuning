-- قاعدة بيانات مختبر الضبط الدقيق — SQL Server
-- نفّذ هذا الملف مرة واحدة في SQL Server Management Studio
IF DB_ID(N'FineTuningLab') IS NULL
    CREATE DATABASE FineTuningLab;
GO
USE FineTuningLab;
GO
IF OBJECT_ID(N'dbo.MissionResults', N'U') IS NULL
CREATE TABLE dbo.MissionResults (
    Id          INT IDENTITY(1,1) PRIMARY KEY,
    MissionNo   TINYINT      NOT NULL CHECK (MissionNo BETWEEN 1 AND 3),
    LossPercent INT          NOT NULL,
    Accuracy    INT          NOT NULL,
    CreatedAt   DATETIME2    NOT NULL DEFAULT SYSDATETIME()
);
GO

-- جدول الأسئلة والأجوبة: بيانات جاهزة يسأل عنها المستخدم فيجيبه الموقع منها
IF OBJECT_ID(N'dbo.Questions', N'U') IS NULL
CREATE TABLE dbo.Questions (
    Id       INT IDENTITY(1,1) PRIMARY KEY,
    Keyword  NVARCHAR(50)  NOT NULL,
    Question NVARCHAR(200) NOT NULL,
    Answer   NVARCHAR(500) NOT NULL
);
GO
INSERT INTO dbo.Questions (Keyword, Question, Answer) VALUES
(N'ضمان',  N'ما مدة ضمان السماعة؟',        N'ضمان السماعة سنتان من تاريخ الشراء، ويشمل الاستبدال الفوري خلال أول أسبوع.'),
(N'سماعة',  N'توقفت السماعة عن العمل، ما الحل؟', N'أحضر السماعة مع الفاتورة إلى أقرب فرع، وسيتم فحصها واستبدالها فوراً إن كانت ضمن الضمان.'),
(N'شحن',   N'كم تستغرق مدة الشحن؟',        N'الشحن داخل المدينة يوم واحد، وللمحافظات من يومين إلى ثلاثة أيام.'),
(N'إرجاع',  N'هل يمكن إرجاع المنتج؟',        N'يمكن الإرجاع خلال 14 يوماً بشرط أن يكون المنتج بحالته الأصلية مع الفاتورة.'),
(N'دفع',    N'ما طرق الدفع المتاحة؟',        N'نقبل الدفع نقداً عند الاستلام، وبالبطاقة البنكية، وبالتقسيط على ثلاث دفعات.'),
(N'سعر',    N'كم سعر السماعة؟',              N'سعر السماعة 450 ألف ليرة، وعليها خصم 10% هذا الأسبوع.'),
(N'دوام',   N'ما ساعات دوام المتجر؟',        N'المتجر يعمل من الساعة 9 صباحاً حتى 9 مساءً، عدا يوم الجمعة.'),
(N'عنوان',  N'أين عنوان المتجر؟',            N'عنواننا: دمشق، شارع الحمراء، بناء رقم 12، الطابق الأرضي.');
GO
