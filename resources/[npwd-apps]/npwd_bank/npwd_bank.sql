-- npwd_bank: police fines payable from the phone Bank app.
-- The resource also creates this table automatically on start; running this file manually is optional.
CREATE TABLE IF NOT EXISTS `phone_fines` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `citizenid` VARCHAR(50) NOT NULL,
  `amount` INT UNSIGNED NOT NULL,
  `reason` VARCHAR(150) NOT NULL,
  `notes` VARCHAR(255) NULL DEFAULT NULL,
  `officer_name` VARCHAR(100) NOT NULL,
  `officer_cid` VARCHAR(50) NOT NULL,
  `society` VARCHAR(50) NOT NULL DEFAULT 'police',
  `status` ENUM('unpaid','paid','cancelled') NOT NULL DEFAULT 'unpaid',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `paid_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_citizen` (`citizenid`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
