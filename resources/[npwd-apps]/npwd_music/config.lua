Config = {}

--[[
    HOW TO ADD MUSIC
    ----------------
    Only use music you have the rights to (your own, royalty-free or licensed).

    1) Local files (recommended - fast, no external hosting):
       - Put .mp3 or .ogg files in   resources/[npwd-apps]/npwd_music/music/
       - Optional cover art (.jpg / .png / .webp) can go in the same folder.
       - Reference them below with a path that starts with 'music/', e.g.
             { title = 'Night Drive', artist = 'City FM Originals', url = 'music/night_drive.mp3', cover = 'music/night_drive.jpg' },
       - Restart the resource. Players download each song only when they play it.

    2) Direct https links to audio files (.mp3 / .ogg) you are allowed to stream:
             { title = 'Song', artist = 'Artist', url = 'https://example.com/audio/song.mp3' },

    Radio stations are https stream URLs (MP3/AAC/OGG Icecast/Shoutcast streams):
             { name = 'Lo-Fi Radio', genre = 'Lo-fi', url = 'https://stream.example.com/lofi.mp3' },

    Players can also add their own direct https audio links inside the app ("Add a link").
]]

-- City library (everyone can play these)
Config.tracks = {
    -- { title = 'Night Drive', artist = 'City FM Originals', album = 'Late Hours', url = 'music/night_drive.mp3', cover = 'music/night_drive.jpg' },
}

-- Live radio stations
Config.stations = {
    -- { name = 'City Lo-Fi', genre = 'Lo-fi / Chill', url = 'https://stream.example.com/lofi.mp3' },
}

-- Per-player limits
Config.limits = {
    customTracks = 50,      -- own links a player can save
    playlists = 20,         -- playlists per player
    playlistTracks = 200,   -- tracks per playlist
    liked = 500,            -- liked songs
    nameLength = 40,        -- playlist / track title length
    urlLength = 300,
}

-- Pause music automatically when the player goes down (last stand / death)
Config.pauseOnDeath = true

-- In-game GTA V radio stations (Non-Stop-Pop, Los Santos Rock Radio, ...).
-- They ship with the game, so there is nothing to download and no copyright issue.
-- Played through the game's own "mobile radio", so they also work on foot.
-- Volume follows the player's in-game Radio Volume (Settings > Audio).
Config.gtaRadio = {
    enabled = true,
    -- internal names to hide (Self Radio needs the player's own files, so it is hidden by default)
    hidden = { 'RADIO_19_USER' },
}
