-- npwd_music server: shared library from config.lua + per-player data (liked, own links, playlists)

local L = Config.limits
local cache = {}          -- [citizenid] = { liked = {}, custom = {}, playlists = {}, nextId = n }
local library = {}        -- [trackId] = track (config tracks)
local libraryList = {}
local stationList = {}

---------------------------------------------------------------------
-- Database
---------------------------------------------------------------------
CreateThread(function()
    MySQL.query.await([[
        CREATE TABLE IF NOT EXISTS `phone_music_library` (
          `citizenid` VARCHAR(50) NOT NULL,
          `data` LONGTEXT NOT NULL,
          `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (`citizenid`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ]])
end)

---------------------------------------------------------------------
-- Helpers
---------------------------------------------------------------------
local function cleanText(str, max)
    if type(str) ~= 'string' then return '' end
    str = str:gsub('[%z\1-\31\127]', ' '):gsub('%s%s+', ' '):gsub('^%s+', ''):gsub('%s+$', '')
    if utf8.len(str) and utf8.len(str) > max then
        str = str:sub(1, utf8.offset(str, max + 1) - 1)
    end
    return str
end

-- https only (or a local 'music/' file from config), no quotes/spaces/brackets
local function validUrl(url, allowLocal)
    if type(url) ~= 'string' or #url < 8 or #url > L.urlLength then return false end
    if url:find('[%s"\'<>`\\%(%)]') then return false end
    if allowLocal and url:match('^music/[%w%-%._/]+$') and not url:find('%.%.') then return true end
    return url:match('^https://[%w%.%-]+[:/]') ~= nil
end

local function idFor(prefix, url)
    return ('%s:%08x'):format(prefix, GetHashKey(url) & 0xffffffff)
end

local function buildLibrary()
    library, libraryList, stationList = {}, {}, {}
    for _, t in ipairs(Config.tracks or {}) do
        if validUrl(t.url, true) and t.title then
            local track = {
                id = idFor('lib', t.url),
                title = cleanText(t.title, 80),
                artist = cleanText(t.artist or 'Unknown artist', 60),
                album = t.album and cleanText(t.album, 60) or nil,
                cover = (t.cover and validUrl(t.cover, true)) and t.cover or nil,
                url = t.url,
                kind = 'library',
            }
            if not library[track.id] then
                library[track.id] = track
                libraryList[#libraryList + 1] = track
            end
        else
            print(('[npwd_music] skipped invalid track in config: %s'):format(tostring(t.title or t.url)))
        end
    end
    for _, s in ipairs(Config.stations or {}) do
        if validUrl(s.url, false) and s.name then
            stationList[#stationList + 1] = {
                id = idFor('radio', s.url),
                title = cleanText(s.name, 60),
                artist = cleanText(s.genre or 'Live radio', 60),
                cover = (s.cover and validUrl(s.cover, true)) and s.cover or nil,
                url = s.url,
                kind = 'radio',
            }
        else
            print(('[npwd_music] skipped invalid station in config: %s'):format(tostring(s.name or s.url)))
        end
    end
end
buildLibrary()

local function getCid(src)
    local player = exports.qbx_core:GetPlayer(src)
    return player and player.PlayerData.citizenid
end

local function load(cid)
    if cache[cid] then return cache[cid] end
    local row = MySQL.scalar.await('SELECT `data` FROM `phone_music_library` WHERE `citizenid` = ?', { cid })
    local data = row and json.decode(row) or nil
    if type(data) ~= 'table' then data = {} end
    data.liked = type(data.liked) == 'table' and data.liked or {}
    data.custom = type(data.custom) == 'table' and data.custom or {}
    data.playlists = type(data.playlists) == 'table' and data.playlists or {}
    data.nextId = tonumber(data.nextId) or 1
    cache[cid] = data
    return data
end

local function save(cid)
    local data = cache[cid]
    if not data then return end
    MySQL.prepare('INSERT INTO `phone_music_library` (`citizenid`, `data`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `data` = VALUES(`data`)',
        { cid, json.encode(data) })
end

local function ownTrack(data, id)
    for i, t in ipairs(data.custom) do
        if t.id == id then return t, i end
    end
end

local function trackExists(data, id)
    return library[id] ~= nil or ownTrack(data, id) ~= nil
end

local function findPlaylist(data, id)
    for i, p in ipairs(data.playlists) do
        if p.id == id then return p, i end
    end
end

local function indexOf(list, value)
    for i, v in ipairs(list) do
        if v == value then return i end
    end
end

-- drop references to tracks that no longer exist (removed from config / deleted links)
local function prune(data)
    for i = #data.liked, 1, -1 do
        if not trackExists(data, data.liked[i]) then table.remove(data.liked, i) end
    end
    for _, p in ipairs(data.playlists) do
        for i = #p.tracks, 1, -1 do
            if not trackExists(data, p.tracks[i]) then table.remove(p.tracks, i) end
        end
    end
end

local function userView(data)
    return { liked = data.liked, custom = data.custom, playlists = data.playlists }
end

local function fail(msg) return { ok = false, error = msg } end

-- wraps an action: loads the player's data, runs fn, saves on success and returns the fresh user view
local function action(name, fn)
    lib.callback.register('npwd_music:server:' .. name, function(src, payload)
        local cid = getCid(src)
        if not cid then return fail('Character not loaded.') end
        local data = load(cid)
        local err = fn(data, type(payload) == 'table' and payload or {})
        if err then return fail(err) end
        save(cid)
        return { ok = true, user = userView(data) }
    end)
end

---------------------------------------------------------------------
-- Callbacks
---------------------------------------------------------------------
lib.callback.register('npwd_music:server:getLibrary', function(src)
    local cid = getCid(src)
    if not cid then return fail('Character not loaded.') end
    local data = load(cid)
    prune(data)
    return { ok = true, tracks = libraryList, stations = stationList, user = userView(data) }
end)

action('toggleLike', function(data, p)
    if type(p.id) ~= 'string' or not trackExists(data, p.id) then return 'Song not found.' end
    local i = indexOf(data.liked, p.id)
    if i then
        table.remove(data.liked, i)
    else
        if #data.liked >= L.liked then return ('You can like up to %d songs.'):format(L.liked) end
        table.insert(data.liked, 1, p.id)
    end
end)

action('addCustom', function(data, p)
    if #data.custom >= L.customTracks then return ('You can save up to %d links.'):format(L.customTracks) end
    local url = type(p.url) == 'string' and p.url:gsub('^%s+', ''):gsub('%s+$', '') or ''
    if not validUrl(url, false) then return 'Use a direct https link to an audio file or stream.' end
    for _, t in ipairs(data.custom) do
        if t.url == url then return 'You already saved this link.' end
    end
    local title = cleanText(p.title, L.nameLength)
    if title == '' then return 'Give the track a title.' end
    local artist = cleanText(p.artist, L.nameLength)
    local track = {
        id = ('own:%d'):format(data.nextId),
        title = title,
        artist = artist ~= '' and artist or 'My link',
        url = url,
        kind = 'custom',
    }
    data.nextId = data.nextId + 1
    table.insert(data.custom, 1, track)
end)

action('removeCustom', function(data, p)
    local _, i = ownTrack(data, p.id)
    if not i then return 'Track not found.' end
    table.remove(data.custom, i)
    prune(data)
end)

action('createPlaylist', function(data, p)
    if #data.playlists >= L.playlists then return ('You can have up to %d playlists.'):format(L.playlists) end
    local name = cleanText(p.name, L.nameLength)
    if name == '' then return 'Give the playlist a name.' end
    local pl = { id = ('pl:%d'):format(data.nextId), name = name, tracks = {} }
    data.nextId = data.nextId + 1
    if type(p.trackId) == 'string' and trackExists(data, p.trackId) then pl.tracks[1] = p.trackId end
    data.playlists[#data.playlists + 1] = pl
end)

action('renamePlaylist', function(data, p)
    local pl = findPlaylist(data, p.id)
    if not pl then return 'Playlist not found.' end
    local name = cleanText(p.name, L.nameLength)
    if name == '' then return 'Give the playlist a name.' end
    pl.name = name
end)

action('deletePlaylist', function(data, p)
    local _, i = findPlaylist(data, p.id)
    if not i then return 'Playlist not found.' end
    table.remove(data.playlists, i)
end)

action('playlistAdd', function(data, p)
    local pl = findPlaylist(data, p.id)
    if not pl then return 'Playlist not found.' end
    if type(p.trackId) ~= 'string' or not trackExists(data, p.trackId) then return 'Song not found.' end
    if indexOf(pl.tracks, p.trackId) then return 'Already in this playlist.' end
    if #pl.tracks >= L.playlistTracks then return ('A playlist can hold %d songs.'):format(L.playlistTracks) end
    pl.tracks[#pl.tracks + 1] = p.trackId
end)

action('playlistRemove', function(data, p)
    local pl = findPlaylist(data, p.id)
    if not pl then return 'Playlist not found.' end
    local i = indexOf(pl.tracks, p.trackId)
    if not i then return 'Song is not in this playlist.' end
    table.remove(pl.tracks, i)
end)

-- free the cache when a character unloads (logout or disconnect); data is already saved on every change
AddEventHandler('QBCore:Server:OnPlayerUnload', function(src)
    local cid = getCid(src)
    if cid then cache[cid] = nil end
end)
