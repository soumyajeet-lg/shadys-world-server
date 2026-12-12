-- Photogram server. Identity is ALWAYS derived from the calling player's citizenid (never from client data).

local L = Config.limits
local cooldowns = { post = {}, comment = {}, profile = {}, notify = {} }

---------------------------------------------------------------------
-- Database: create tables from npwd_photogram.sql on start
---------------------------------------------------------------------
CreateThread(function()
    local sql = LoadResourceFile(GetCurrentResourceName(), 'npwd_photogram.sql') or ''
    sql = sql:gsub('%-%-[^\n]*', '')
    for statement in sql:gmatch('[^;]+') do
        if statement:find('%S') then MySQL.query.await(statement) end
    end
end)

---------------------------------------------------------------------
-- Helpers
---------------------------------------------------------------------
local function citizenId(src)
    local player = exports.qbx_core:GetPlayer(src)
    return player and player.PlayerData.citizenid, player
end

local function isAdmin(src)
    return IsPlayerAceAllowed(src, Config.adminAce)
end

local function onCooldown(kind, key, seconds)
    local now = os.time()
    local last = cooldowns[kind][key]
    if last and now - last < seconds then return seconds - (now - last) end
    cooldowns[kind][key] = now
    return false
end

local function cleanText(str, maxLen, keepNewlines)
    if type(str) ~= 'string' then return '' end
    str = str:gsub('\r', '')
    if keepNewlines then
        str = str:gsub('[%z\1-\9\11-\31\127]', ''):gsub('\n\n\n+', '\n\n')
    else
        str = str:gsub('[%z\1-\31\127]', ' '):gsub('%s%s+', ' ')
    end
    str = str:gsub('^%s+', ''):gsub('%s+$', '')
    if maxLen and (utf8.len(str) or #str) > maxLen then
        local cut = utf8.offset(str, maxLen + 1)
        str = cut and str:sub(1, cut - 1) or str:sub(1, maxLen)
    end
    return str
end

-- https only, host allow-list, and no characters that could escape a CSS url("")
local function validImage(url)
    if type(url) ~= 'string' then return false end
    url = url:gsub('^%s+', ''):gsub('%s+$', '')
    if url == '' or #url > 250 then return false end
    local host = url:match('^https://([%w%.%-]+)/')
    if not host or not Config.imageHosts[host:lower()] then return false end
    if url:find('[^%w%-%._~/%?=&%%#:+]') then return false end
    return true, url
end

local function getProfileByCid(cid)
    return MySQL.single.await('SELECT `cid`, `username`, `name`, `bio`, `avatar` FROM `pg_profiles` WHERE `cid` = ?', { cid })
end

local function publicProfile(row)
    if not row then return nil end
    return { username = row.username, name = row.name, bio = row.bio or '', avatar = row.avatar }
end

local function notifyCitizen(targetCid, actorCid, kind, content)
    if not targetCid or targetCid == actorCid then return end
    if onCooldown('notify', ('%s:%s:%s'):format(actorCid, targetCid, kind), Config.notifyCooldown) then return end
    local target = exports.qbx_core:GetPlayerByCitizenId(targetCid)
    if target and target.PlayerData.source then
        TriggerClientEvent('npwd_photogram:client:notify', target.PlayerData.source, { kind = kind, content = content })
    end
end

-- shared SELECT for post cards; first ? = viewer cid (liked flag)
local POST_SELECT = [[
    SELECT p.`id`, p.`image`, p.`caption`, UNIX_TIMESTAMP(p.`created_at`) AS `created`, p.`cid`,
           pr.`username`, pr.`name`, pr.`avatar`,
           (SELECT COUNT(*) FROM `pg_likes` l WHERE l.`post_id` = p.`id`) AS `likes`,
           (SELECT COUNT(*) FROM `pg_comments` c WHERE c.`post_id` = p.`id` AND c.`deleted` = 0) AS `comments`,
           EXISTS(SELECT 1 FROM `pg_likes` l2 WHERE l2.`post_id` = p.`id` AND l2.`cid` = ?) AS `liked`
    FROM `pg_posts` p
    JOIN `pg_profiles` pr ON pr.`cid` = p.`cid`
]]

local function formatPost(row, viewerCid)
    return {
        id = row.id,
        image = row.image,
        caption = row.caption or '',
        created = math.floor(tonumber(row.created) or 0),
        likes = tonumber(row.likes) or 0,
        comments = tonumber(row.comments) or 0,
        liked = row.liked == 1 or row.liked == true,
        mine = row.cid == viewerCid,
        author = { username = row.username, name = row.name, avatar = row.avatar },
    }
end

local function requireProfile(src)
    local cid = citizenId(src)
    if not cid then return nil, nil, { ok = false, error = 'Player not loaded.' } end
    local profile = getProfileByCid(cid)
    if not profile then return cid, nil, { ok = false, error = 'Create your profile first.', needsProfile = true } end
    return cid, profile
end

local function register(name, fn)
    lib.callback.register('npwd_photogram:server:' .. name, function(src, data)
        local ok, result = pcall(fn, src, type(data) == 'table' and data or {})
        if not ok then
            print(('[npwd_photogram] %s failed: %s'):format(name, result))
            return { ok = false, error = 'Something went wrong. Try again.' }
        end
        return result
    end)
end

---------------------------------------------------------------------
-- Profile
---------------------------------------------------------------------
register('getMe', function(src)
    local cid = citizenId(src)
    if not cid then return { ok = false, error = 'Player not loaded.' } end
    return { ok = true, profile = publicProfile(getProfileByCid(cid)), isAdmin = isAdmin(src) }
end)

register('saveProfile', function(src, data)
    local cid, player = citizenId(src)
    if not cid then return { ok = false, error = 'Player not loaded.' } end
    if onCooldown('profile', cid, Config.profileCooldown) then
        return { ok = false, error = 'Please wait a few seconds before saving again.' }
    end

    local username = type(data.username) == 'string' and data.username:lower():gsub('^@', '') or ''
    if #username < L.usernameMin or #username > L.usernameMax or username:find('[^a-z0-9_%.]') then
        cooldowns.profile[cid] = nil
        return { ok = false, error = ('Username must be %d-%d characters: letters, numbers, _ and .'):format(L.usernameMin, L.usernameMax) }
    end
    if Config.reservedUsernames[username] then
        cooldowns.profile[cid] = nil
        return { ok = false, error = 'That username is reserved.' }
    end

    local charinfo = player.PlayerData.charinfo or {}
    local name = cleanText(data.name, L.nameMax)
    if name == '' then name = cleanText(('%s %s'):format(charinfo.firstname or '', charinfo.lastname or ''), L.nameMax) end
    local bio = cleanText(data.bio, L.bioMax, true)

    local avatar = nil
    if type(data.avatar) == 'string' and data.avatar:find('%S') then
        local okImg, url = validImage(data.avatar)
        if not okImg then
            cooldowns.profile[cid] = nil
            return { ok = false, error = 'Profile photo must be a direct https link from Imgur, Discord or Fivemanage.' }
        end
        avatar = url
    end

    local taken = MySQL.scalar.await('SELECT `cid` FROM `pg_profiles` WHERE `username` = ? AND `cid` <> ?', { username, cid })
    if taken then
        cooldowns.profile[cid] = nil
        return { ok = false, error = ('@%s is already taken.'):format(username) }
    end

    local ok = pcall(MySQL.query.await, [[
        INSERT INTO `pg_profiles` (`cid`, `username`, `name`, `bio`, `avatar`) VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE `username` = VALUES(`username`), `name` = VALUES(`name`), `bio` = VALUES(`bio`), `avatar` = VALUES(`avatar`)
    ]], { cid, username, name, bio, avatar })
    if not ok then return { ok = false, error = ('@%s is already taken.'):format(username) } end

    return { ok = true, profile = publicProfile(getProfileByCid(cid)) }
end)

register('getProfile', function(src, data)
    local viewer = citizenId(src)
    local username = type(data.username) == 'string' and data.username:lower() or ''
    local row = MySQL.single.await('SELECT `cid`, `username`, `name`, `bio`, `avatar` FROM `pg_profiles` WHERE `username` = ?', { username })
    if not row then return { ok = false, error = 'This account does not exist.' } end

    local counts = MySQL.single.await([[
        SELECT (SELECT COUNT(*) FROM `pg_posts` WHERE `cid` = ? AND `deleted` = 0) AS `posts`,
               (SELECT COUNT(*) FROM `pg_follows` WHERE `followed` = ?) AS `followers`,
               (SELECT COUNT(*) FROM `pg_follows` WHERE `follower` = ?) AS `following`,
               EXISTS(SELECT 1 FROM `pg_follows` WHERE `follower` = ? AND `followed` = ?) AS `isFollowing`
    ]], { row.cid, row.cid, row.cid, viewer, row.cid }) or {}

    local grid = MySQL.query.await(
        'SELECT `id`, `image` FROM `pg_posts` WHERE `cid` = ? AND `deleted` = 0 ORDER BY `id` DESC LIMIT ?',
        { row.cid, Config.profileGridSize }) or {}

    local profile = publicProfile(row)
    profile.posts = tonumber(counts.posts) or 0
    profile.followers = tonumber(counts.followers) or 0
    profile.following = tonumber(counts.following) or 0
    profile.isFollowing = counts.isFollowing == 1 or counts.isFollowing == true
    profile.isMe = row.cid == viewer
    return { ok = true, profile = profile, posts = grid }
end)

register('toggleFollow', function(src, data)
    local cid, me, err = requireProfile(src)
    if err then return err end
    local target = MySQL.single.await('SELECT `cid` FROM `pg_profiles` WHERE `username` = ?', { tostring(data.username or ''):lower() })
    if not target then return { ok = false, error = 'This account does not exist.' } end
    if target.cid == cid then return { ok = false, error = "You can't follow yourself." } end

    if data.follow then
        local inserted = MySQL.update.await('INSERT IGNORE INTO `pg_follows` (`follower`, `followed`) VALUES (?, ?)', { cid, target.cid })
        if inserted and inserted > 0 then notifyCitizen(target.cid, cid, 'follow', ('@%s started following you'):format(me.username)) end
    else
        MySQL.update.await('DELETE FROM `pg_follows` WHERE `follower` = ? AND `followed` = ?', { cid, target.cid })
    end
    local followers = MySQL.scalar.await('SELECT COUNT(*) FROM `pg_follows` WHERE `followed` = ?', { target.cid })
    return { ok = true, isFollowing = data.follow and true or false, followers = tonumber(followers) or 0 }
end)

register('searchUsers', function(src, data)
    local q = type(data.q) == 'string' and data.q:lower():gsub('^@', ''):gsub('[^a-z0-9_%.]', '') or ''
    if #q < 1 then return { ok = true, users = {} } end
    local rows = MySQL.query.await([[
        SELECT `username`, `name`, `avatar` FROM `pg_profiles`
        WHERE `username` LIKE ? ORDER BY (`username` = ?) DESC, CHAR_LENGTH(`username`) ASC LIMIT 20
    ]], { q:gsub('[%%_]', '\\%0') .. '%', q }) or {}
    return { ok = true, users = rows }
end)

---------------------------------------------------------------------
-- Posts
---------------------------------------------------------------------
register('getFeed', function(src, data)
    local cid = citizenId(src)
    if not cid then return { ok = false, error = 'Player not loaded.' } end
    local before = tonumber(data.before)
    local following = tonumber(MySQL.scalar.await('SELECT COUNT(*) FROM `pg_follows` WHERE `follower` = ?', { cid })) or 0
    local mode = following > 0 and 'following' or 'discover'

    local where, params = { 'p.`deleted` = 0' }, { cid }
    if mode == 'following' then
        where[#where + 1] = '(p.`cid` = ? OR p.`cid` IN (SELECT `followed` FROM `pg_follows` WHERE `follower` = ?))'
        params[#params + 1] = cid
        params[#params + 1] = cid
    end
    if before then
        where[#where + 1] = 'p.`id` < ?'
        params[#params + 1] = math.floor(before)
    end
    params[#params + 1] = Config.feedPageSize + 1

    local rows = MySQL.query.await(POST_SELECT .. (' WHERE %s ORDER BY p.`id` DESC LIMIT ?'):format(table.concat(where, ' AND ')), params) or {}
    local hasMore = #rows > Config.feedPageSize
    if hasMore then rows[#rows] = nil end
    local items = {}
    for i = 1, #rows do items[i] = formatPost(rows[i], cid) end
    return { ok = true, items = items, hasMore = hasMore, mode = mode }
end)

register('getExplore', function(src)
    local cid = citizenId(src)
    local rows = MySQL.query.await([[
        SELECT p.`id`, p.`image`,
               (SELECT COUNT(*) FROM `pg_likes` l WHERE l.`post_id` = p.`id`) AS `likes`
        FROM `pg_posts` p
        WHERE p.`deleted` = 0 AND p.`created_at` >= (NOW() - INTERVAL ? DAY)
        ORDER BY `likes` DESC, p.`id` DESC LIMIT ?
    ]], { Config.exploreDays, Config.explorePageSize }) or {}
    if #rows < Config.explorePageSize then
        -- top up with the newest posts so Explore is never empty on a quiet server
        local seen, extra = {}, MySQL.query.await(
            'SELECT `id`, `image` FROM `pg_posts` WHERE `deleted` = 0 ORDER BY `id` DESC LIMIT ?', { Config.explorePageSize }) or {}
        for _, r in ipairs(rows) do seen[r.id] = true end
        for _, r in ipairs(extra) do
            if #rows >= Config.explorePageSize then break end
            if not seen[r.id] then rows[#rows + 1] = r end
        end
    end
    local items = {}
    for i = 1, #rows do items[i] = { id = rows[i].id, image = rows[i].image } end
    return { ok = true, items = items, me = cid ~= nil }
end)

register('getPost', function(src, data)
    local cid = citizenId(src)
    local id = tonumber(data.id)
    if not id then return { ok = false, error = 'Post not found.' } end
    local row = MySQL.single.await(POST_SELECT .. ' WHERE p.`id` = ? AND p.`deleted` = 0', { cid, math.floor(id) })
    if not row then return { ok = false, error = 'This post was removed.' } end

    local comments = MySQL.query.await([[
        SELECT c.`id`, c.`text`, UNIX_TIMESTAMP(c.`created_at`) AS `created`, c.`cid`, pr.`username`, pr.`avatar`
        FROM `pg_comments` c JOIN `pg_profiles` pr ON pr.`cid` = c.`cid`
        WHERE c.`post_id` = ? AND c.`deleted` = 0 ORDER BY c.`id` ASC LIMIT 200
    ]], { row.id }) or {}

    local admin = isAdmin(src)
    local list = {}
    for i = 1, #comments do
        local c = comments[i]
        list[i] = {
            id = c.id, text = c.text, created = math.floor(tonumber(c.created) or 0),
            username = c.username, avatar = c.avatar,
            canDelete = c.cid == cid or row.cid == cid or admin,
        }
    end
    local post = formatPost(row, cid)
    post.canDelete = post.mine or admin
    return { ok = true, post = post, comments = list }
end)

register('createPost', function(src, data)
    local cid, me, err = requireProfile(src)
    if err then return err end
    local okImg, image = validImage(data.image)
    if not okImg then return { ok = false, error = 'Use a direct https photo link from Imgur, Discord or Fivemanage.' } end
    local caption = cleanText(data.caption, L.captionMax, true)

    local wait = onCooldown('post', cid, Config.postCooldown)
    if wait then return { ok = false, error = ('Please wait %ds before posting again.'):format(wait) } end

    local id = MySQL.insert.await('INSERT INTO `pg_posts` (`cid`, `image`, `caption`) VALUES (?, ?, ?)', { cid, image, caption })
    if not id then
        cooldowns.post[cid] = nil
        return { ok = false, error = 'Could not share your post. Try again.' }
    end
    return { ok = true, id = id }
end)

register('deletePost', function(src, data)
    local cid = citizenId(src)
    local id = tonumber(data.id)
    if not cid or not id then return { ok = false, error = 'Post not found.' } end
    local owner = MySQL.scalar.await('SELECT `cid` FROM `pg_posts` WHERE `id` = ? AND `deleted` = 0', { math.floor(id) })
    if not owner then return { ok = false, error = 'This post was already removed.' } end
    if owner ~= cid and not isAdmin(src) then return { ok = false, error = 'You can only delete your own posts.' } end
    MySQL.update.await('UPDATE `pg_posts` SET `deleted` = 1 WHERE `id` = ?', { math.floor(id) })
    return { ok = true }
end)

register('setLike', function(src, data)
    local cid, me, err = requireProfile(src)
    if err then return err end
    local id = tonumber(data.id)
    if not id then return { ok = false, error = 'Post not found.' } end
    id = math.floor(id)
    local owner = MySQL.scalar.await('SELECT `cid` FROM `pg_posts` WHERE `id` = ? AND `deleted` = 0', { id })
    if not owner then return { ok = false, error = 'This post was removed.' } end

    -- idempotent: liking twice or unliking twice changes nothing
    if data.like then
        local inserted = MySQL.update.await('INSERT IGNORE INTO `pg_likes` (`post_id`, `cid`) VALUES (?, ?)', { id, cid })
        if inserted and inserted > 0 then notifyCitizen(owner, cid, 'like:' .. id, ('@%s liked your post'):format(me.username)) end
    else
        MySQL.update.await('DELETE FROM `pg_likes` WHERE `post_id` = ? AND `cid` = ?', { id, cid })
    end
    local likes = MySQL.scalar.await('SELECT COUNT(*) FROM `pg_likes` WHERE `post_id` = ?', { id })
    return { ok = true, liked = data.like and true or false, likes = tonumber(likes) or 0 }
end)

---------------------------------------------------------------------
-- Comments
---------------------------------------------------------------------
register('addComment', function(src, data)
    local cid, me, err = requireProfile(src)
    if err then return err end
    local id = tonumber(data.id)
    local text = cleanText(data.text, L.commentMax, false)
    if not id then return { ok = false, error = 'Post not found.' } end
    if text == '' then return { ok = false, error = 'Write a comment first.' } end
    id = math.floor(id)

    local owner = MySQL.scalar.await('SELECT `cid` FROM `pg_posts` WHERE `id` = ? AND `deleted` = 0', { id })
    if not owner then return { ok = false, error = 'This post was removed.' } end
    if onCooldown('comment', cid, Config.commentCooldown) then return { ok = false, error = 'Slow down a little.' } end

    local commentId = MySQL.insert.await('INSERT INTO `pg_comments` (`post_id`, `cid`, `text`) VALUES (?, ?, ?)', { id, cid, text })
    if not commentId then return { ok = false, error = 'Could not post your comment.' } end
    notifyCitizen(owner, cid, 'comment:' .. id, ('@%s commented: %s'):format(me.username, text:sub(1, 60)))
    return {
        ok = true,
        comment = { id = commentId, text = text, created = os.time(), username = me.username, avatar = me.avatar, canDelete = true },
    }
end)

register('deleteComment', function(src, data)
    local cid = citizenId(src)
    local id = tonumber(data.id)
    if not cid or not id then return { ok = false, error = 'Comment not found.' } end
    local row = MySQL.single.await([[
        SELECT c.`cid` AS `author`, p.`cid` AS `postOwner` FROM `pg_comments` c
        JOIN `pg_posts` p ON p.`id` = c.`post_id` WHERE c.`id` = ? AND c.`deleted` = 0
    ]], { math.floor(id) })
    if not row then return { ok = false, error = 'Comment not found.' } end
    if row.author ~= cid and row.postOwner ~= cid and not isAdmin(src) then
        return { ok = false, error = 'You cannot delete this comment.' }
    end
    MySQL.update.await('UPDATE `pg_comments` SET `deleted` = 1 WHERE `id` = ?', { math.floor(id) })
    return { ok = true }
end)

---------------------------------------------------------------------
-- NPWD gallery picker (identifier column = citizenid in this server's NPWD config)
---------------------------------------------------------------------
register('getGallery', function(src)
    local cid = citizenId(src)
    if not cid then return { ok = false, error = 'Player not loaded.' } end
    local ok, rows = pcall(MySQL.query.await,
        'SELECT `id`, `image` FROM `npwd_phone_gallery` WHERE `identifier` = ? ORDER BY `id` DESC LIMIT 60', { cid })
    if not ok then return { ok = true, photos = {} } end
    local photos = {}
    for _, r in ipairs(rows or {}) do
        if validImage(r.image) then photos[#photos + 1] = { id = r.id, image = r.image } end
    end
    return { ok = true, photos = photos }
end)
