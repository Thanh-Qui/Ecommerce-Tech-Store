-- =============================================================================
-- Upgrade an EXISTING database to the current schema.sql, keeping all data.
--
-- Run:  npm run db:upgrade
-- Safe to run more than once: every step first checks whether it is already done.
-- (A fresh database does not need it: schema.sql already contains everything.)
-- Later, TypeORM migrations (issue #42) will replace this kind of script.
-- =============================================================================
SET NOCOUNT ON;
GO

-- Issue #67: profile pictures
IF COL_LENGTH('Users', 'avatarUrl') IS NULL
BEGIN
  ALTER TABLE Users ADD avatarUrl NVARCHAR(500) NULL;
  PRINT 'Added Users.avatarUrl';
END
GO

-- Issue #67: home page banners
IF OBJECT_ID('Banners', 'U') IS NULL
BEGIN
  PRINT 'Creating table Banners';
  EXEC('
CREATE TABLE Banners (
  id           INT IDENTITY(1,1) NOT NULL,
  title        NVARCHAR(150)     NOT NULL,
  titleEn      NVARCHAR(150)     NULL,
  subtitle     NVARCHAR(300)     NULL,
  subtitleEn   NVARCHAR(300)     NULL,
  buttonText   NVARCHAR(50)      NULL,
  buttonTextEn NVARCHAR(50)      NULL,
  imageUrl     NVARCHAR(500)     NOT NULL,
  linkUrl      NVARCHAR(500)     NULL,
  showText     BIT               NOT NULL CONSTRAINT DF_Banners_showText DEFAULT 1, -- 0: the text is already in the image
  sortOrder    INT               NOT NULL CONSTRAINT DF_Banners_sortOrder DEFAULT 0,
  isActive     BIT               NOT NULL CONSTRAINT DF_Banners_isActive DEFAULT 1,
  startsAt     DATETIME2         NULL,
  endsAt       DATETIME2         NULL,
  createdAt    DATETIME2         NOT NULL CONSTRAINT DF_Banners_createdAt DEFAULT SYSUTCDATETIME(),
  updatedAt    DATETIME2         NOT NULL CONSTRAINT DF_Banners_updatedAt DEFAULT SYSUTCDATETIME(),
  CONSTRAINT PK_Banners PRIMARY KEY (id),
  CONSTRAINT CK_Banners_dates CHECK (startsAt IS NULL OR endsAt IS NULL OR endsAt > startsAt)
);
  ');
END
GO

-- Smarter chatbot: shop settings (Messenger / Zalo / Facebook links)
IF OBJECT_ID('Settings', 'U') IS NULL
BEGIN
  PRINT 'Creating table Settings';
  CREATE TABLE Settings (
    name      VARCHAR(50)   NOT NULL,
    value     NVARCHAR(500) NOT NULL CONSTRAINT DF_Settings_value DEFAULT N'',
    updatedAt DATETIME2     NOT NULL CONSTRAINT DF_Settings_updatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_Settings PRIMARY KEY (name)
  );
END
GO

PRINT 'Database is up to date.';
GO
