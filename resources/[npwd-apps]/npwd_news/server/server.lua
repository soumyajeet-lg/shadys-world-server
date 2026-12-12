local lastPost = {}        -- [citizenid] = os.time() of last story
local lastBreaking = 0     -- os.time() of last breaking story (server-wide)

---------------------------------------------------------------------
-- Database (table is created automatically; see npwd_news.sql)
---------------------------------------------------------------------
CreateThread(function()
    MySQL.query.await([[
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ]])
end)

---------------------------------------------------------------------
-- Helpers
---------------------------------------------------------------------
local function getPlayer(src)
    return exports.qbx_core:GetPlayer(src)
end

local function permissions(src)
    local player = getPlayer(src)
    if not player then return { canPost = false, canModerate = false, canBreaking = false } end

    local job = player.PlayerData.job or {}
    local cfg = Config.jobs[job.name]
    local grade = job.grade and job.grade.level or 0
    local onDuty = not Config.requireOnDuty or job.onduty

    local canPost = cfg ~= nil and grade >= cfg.minGrade and onDuty and true or false
    local canBreaking = canPost and grade >= (cfg.breakingMinGrade or 0) or false
    local canModerate = IsPlayerAceAllowed(src, Config.adminAce) or (cfg ~= nil and job.isboss == true)

    return { canPost = canPost, canModerate = canModerate and true or false, canBreaking = canBreaking }
end

local function cleanText(str, keepNewlines)
    if type(str) ~= 'string' then return '' end
    str = str:gsub('\r', '')
    if keepNewlines then
        str = str:gsub('[%z\1-\9\11-\31\127]', '')   -- control chars except \n
        str = str:gsub('\n\n\n+', '\n\n')           -- max one blank line
    else
        str = str:gsub('[%z\1-\31\127]', ' ')
        str = str:gsub('%s%s+', ' ')
    end
    return (str:gsub('^%s+', ''):gsub('%s+$', ''))
end

-- https only, host on the allow-list, and no characters that could break out of a CSS url("")
local function validImage(url)
    if url == '' then return true, nil end
    if #url > 250 then return false end
    local host = url:match('^https://([%w%.%-]+)/')
    if not host or not Config.imageHosts[host:lower()] then return false end
    if url:find('[^%w%-%._~/%?=&%%#:+]') then return false end
    return true, url
end

local function formatRow(row, cid)
    local excerpt = (row.excerpt or ''):gsub('%s+', ' ')
    if row.body_len and row.body_len > 180 then excerpt = excerpt .. '…' end
    return {
        id = row.id,
        title = row.title,
        excerpt = excerpt,
        category = row.category,
        image = row.image,
        breaking = row.breaking == 1 or row.breaking == true,
        author = row.author_name,
        created = math.floor(tonumber(row.created) or 0),
        mine = cid ~= nil and row.author_cid == cid,
    }
end

---------------------------------------------------------------------
-- Callbacks (used by client.lua -> the phone app)
---------------------------------------------------------------------
lib.callback.register('npwd_news:server:permissions', function(src)
    return permissions(src)
end)

lib.callback.register('npwd_news:server:getFeed', function(src, data)
    local player = getPlayer(src)
    local cid = player and player.PlayerData.citizenid
    data = type(data) == 'table' and data or {}

    local where, params = { '`deleted` = 0' }, {}
    local category = data.category
    if category == 'breaking' then
        where[#where + 1] = '`breaking` = 1'
    elseif category and category ~= 'all' then
        if not Config.categories[category] then return { ok = false, error = 'Unknown section.' } end
        where[#where + 1] = '`category` = ?'
        params[#params + 1] = category
    end
    local before = tonumber(data.before)
    if before then
        where[#where + 1] = '`id` < ?'
        params[#params + 1] = math.floor(before)
    end
    params[#params + 1] = Config.pageSize + 1

    local rows = MySQL.query.await(([[
        SELECT `id`, `title`, LEFT(`body`, 180) AS `excerpt`, CHAR_LENGTH(`body`) AS `body_len`, `category`, `image`,
               `breaking`, `author_cid`, `author_name`, UNIX_TIMESTAMP(`created_at`) AS `created`
        FROM `phone_news` WHERE %s ORDER BY `id` DESC LIMIT ?
    ]]):format(table.concat(where, ' AND ')), params) or {}

    local hasMore = #rows > Config.pageSize
    if hasMore then rows[#rows] = nil end

    local items = {}
    for i = 1, #rows do items[i] = formatRow(rows[i], cid) end

    -- first page of "Top": pin fresh breaking stories above everything else
    if not before and (not category or category == 'all') then
        local pinUntil = os.time() - Config.breakingPinMinutes * 60
        local pinned, rest = {}, {}
        for _, it in ipairs(items) do
            if it.breaking and it.created >= pinUntil then pinned[#pinned + 1] = it else rest[#rest + 1] = it end
        end
        items = pinned
        for _, it in ipairs(rest) do items[#items + 1] = it end
    end

    local perms = permissions(src)
    return {
        ok = true, items = items, hasMore = hasMore,
        canPost = perms.canPost, canModerate = perms.canModerate, canBreaking = perms.canBreaking,
    }
end)

lib.callback.register('npwd_news:server:getArticle', function(src, data)
    local id = tonumber(type(data) == 'table' and data.id)
    if not id then return { ok = false, error = 'Story not found.' } end
    local player = getPlayer(src)
    local cid = player and player.PlayerData.citizenid

    local row = MySQL.single.await([[
        SELECT `id`, `title`, `body`, `category`, `image`, `breaking`, `author_cid`, `author_name`,
               UNIX_TIMESTAMP(`created_at`) AS `created`
        FROM `phone_news` WHERE `id` = ? AND `deleted` = 0
    ]], { math.floor(id) })
    if not row then return { ok = false, error = 'This story was removed.' } end

    local article = formatRow(row, cid)
    article.body = row.body
    article.excerpt = nil
    return { ok = true, article = article }
end)

lib.callback.register('npwd_news:server:publish', function(src, data)
    local player = getPlayer(src)
    if not player or type(data) ~= 'table' then return { ok = false, error = 'Something went wrong.' } end

    local perms = permissions(src)
    if not perms.canPost then
        return { ok = false, error = Config.requireOnDuty and 'Only on-duty reporters can publish.' or 'Only reporters can publish.' }
    end

    local cid = player.PlayerData.citizenid
    local now = os.time()
    local wait = (lastPost[cid] or 0) + Config.postCooldown - now
    if wait > 0 then
        return { ok = false, error = ('Please wait %ds before publishing again.'):format(wait) }
    end

    local L = Config.limits
    local title = cleanText(data.title, false)
    local body = cleanText(data.body, true)
    local titleLen, bodyLen = utf8.len(title) or #title, utf8.len(body) or #body
    if titleLen < L.titleMin or titleLen > L.titleMax then
        return { ok = false, error = ('Headline must be %d-%d characters.'):format(L.titleMin, L.titleMax) }
    end
    if bodyLen < L.bodyMin or bodyLen > L.bodyMax then
        return { ok = false, error = ('Story must be %d-%d characters.'):format(L.bodyMin, L.bodyMax) }
    end

    local category = data.category
    if not Config.categories[category] then return { ok = false, error = 'Pick a section.' } end

    local okImage, image = validImage(type(data.image) == 'string' and data.image:gsub('^%s+', ''):gsub('%s+$', '') or '')
    if not okImage then
        return { ok = false, error = 'Photo link must be a direct https link from Imgur, Discord or Fivemanage.' }
    end

    local breaking = data.breaking == true
    if breaking then
        if not perms.canBreaking then return { ok = false, error = 'Your rank cannot post breaking news.' } end
        local bwait = lastBreaking + Config.breakingCooldown - now
        if bwait > 0 then
            return { ok = false, error = ('Breaking news was just posted. Try again in %dm %ds.'):format(bwait // 60, bwait % 60) }
        end
    end

    local charinfo = player.PlayerData.charinfo or {}
    local author = cleanText(('%s %s'):format(charinfo.firstname or '', charinfo.lastname or ''), false)
    if author == '' then author = 'Staff reporter' end

    local id = MySQL.insert.await(
        'INSERT INTO `phone_news` (`title`, `body`, `category`, `image`, `breaking`, `author_cid`, `author_name`) VALUES (?, ?, ?, ?, ?, ?, ?)',
        { title, body, category, image, breaking and 1 or 0, cid, author })
    if not id then return { ok = false, error = 'Could not save the story. Try again.' } end

    lastPost[cid] = now
    if breaking then lastBreaking = now end

    local excerpt = body:sub(1, 180):gsub('%s+', ' ')
    if #body > 180 then excerpt = excerpt .. '…' end
    TriggerClientEvent('npwd_news:client:published', -1, {
        id = id, title = title, excerpt = excerpt, category = category, image = image,
        breaking = breaking, author = author, created = now, mine = false,
    })

    print(('[npwd_news] %s (%s) published #%d%s: %s'):format(author, cid, id, breaking and ' [BREAKING]' or '', title))
    return { ok = true, id = id }
end)

lib.callback.register('npwd_news:server:delete', function(src, data)
    local id = tonumber(type(data) == 'table' and data.id)
    local player = getPlayer(src)
    if not id or not player then return { ok = false, error = 'Story not found.' } end
    id = math.floor(id)

    local row = MySQL.single.await('SELECT `author_cid` FROM `phone_news` WHERE `id` = ? AND `deleted` = 0', { id })
    if not row then return { ok = false, error = 'This story was already removed.' } end

    local cid = player.PlayerData.citizenid
    if row.author_cid ~= cid and not permissions(src).canModerate then
        return { ok = false, error = 'You can only delete your own stories.' }
    end

    MySQL.update.await('UPDATE `phone_news` SET `deleted` = 1, `deleted_by` = ? WHERE `id` = ?', { cid, id })
    TriggerClientEvent('npwd_news:client:deleted', -1, id)
    print(('[npwd_news] story #%d deleted by %s'):format(id, cid))
    return { ok = true }
end)
