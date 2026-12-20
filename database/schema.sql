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
