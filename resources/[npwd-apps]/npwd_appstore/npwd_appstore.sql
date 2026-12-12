-- npwd_appstore: which optional phone apps each character has installed.
-- The resource creates this table automatically on start; running this file manually is optional.
CREATE TABLE IF NOT EXISTS `phone_installed_apps` (
  `citizenid` VARCHAR(50) NOT NULL,
  `apps` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`citizenid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
