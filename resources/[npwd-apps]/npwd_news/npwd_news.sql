-- npwd_news: city news stories for the phone News app.
-- The resource also creates this table automatically on start; running this file manually is optional.
CREATE TABLE IF NOT EXISTS `phone_news` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(100) NOT NULL,
  `body` TEXT NOT NULL,
  `category` VARCHAR(20) NOT NULL DEFAULT 'city',
  `image` VARCHAR(255) NULL DEFAULT NULL,
  `breaking` TINYINT(1) NOT NULL DEFAULT 0,
  `author_cid` VARCHAR(50) NOT NULL,
  `author_name` VARCHAR(100) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `deleted_by` VARCHAR(50) NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_feed` (`deleted`, `id`),
  KEY `idx_category` (`deleted`, `category`, `id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
