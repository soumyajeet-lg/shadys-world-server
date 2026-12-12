-- npwd_music: per-character music data (liked songs, saved links, playlists) stored as JSON.
-- The resource creates this table automatically on start; running this file manually is optional.
CREATE TABLE IF NOT EXISTS `phone_music_library` (
  `citizenid` VARCHAR(50) NOT NULL,
  `data` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`citizenid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
