local cache = {} -- [citizenid] = { [appId] = true }

CreateThread(function()
    MySQL.query.await([[
        CREATE TABLE IF NOT EXISTS `phone_installed_apps` (
          `citizenid` VARCHAR(50) NOT NULL,
          `apps` LONGTEXT NOT NULL,
          `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (`citizenid`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ]])
end)

local byId = {}
for _, app in ipairs(Config.catalog) do byId[app.id] = app end

-- external apps (resource names) are only offered while their resource is running
local function isAvailable(app)
    if app.id:upper() == app.id then return true end -- built-in NPWD app
    return GetResourceState(app.id) == 'started'
end

local function citizenId(src)
    local player = exports.qbx_core:GetPlayer(src)
    return player and player.PlayerData.citizenid
end

local function defaults()
    local set = {}
    for _, app in ipairs(Config.catalog) do
        if app.preinstalled then set[app.id] = true end
    end
    return set
end

local function load(cid)
    if cache[cid] then return cache[cid] end
    local row = MySQL.single.await('SELECT `apps` FROM `phone_installed_apps` WHERE `citizenid` = ?', { cid })
    local set
    if row then
        set = {}
        local ok, list = pcall(json.decode, row.apps)
        for _, id in ipairs(ok and type(list) == 'table' and list or {}) do
            if byId[id] then set[id] = true end
        end
    else
        set = defaults()
    end
    cache[cid] = set
    return set
end

local function save(cid, set)
    local list = {}
    for id in pairs(set) do list[#list + 1] = id end
    table.sort(list)
    MySQL.prepare.await(
        'INSERT INTO `phone_installed_apps` (`citizenid`, `apps`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `apps` = VALUES(`apps`)',
        { cid, json.encode(list) })
end

-- what the phone needs: catalog + which optional apps are hidden/shown
local function buildState(src)
    local cid = citizenId(src)
    local set = cid and load(cid) or defaults()
    local catalog, optional, installed = {}, {}, {}
    for _, app in ipairs(Config.catalog) do
        optional[#optional + 1] = app.id -- unavailable apps stay hidden too
        if isAvailable(app) then
            catalog[#catalog + 1] = {
                id = app.id, name = app.name, developer = app.developer, category = app.category,
                path = app.path, color = app.color, icon = app.icon, size = app.size, rating = app.rating,
                tagline = app.tagline, description = app.description, featured = app.featured or false,
                removable = app.removable ~= false, installed = set[app.id] == true,
            }
            if set[app.id] then installed[#installed + 1] = app.id end
        end
    end
    return { ok = true, catalog = catalog, optional = optional, installed = installed, ready = cid ~= nil }
end

lib.callback.register('npwd_appstore:server:getState', function(src)
    return buildState(src)
end)

lib.callback.register('npwd_appstore:server:install', function(src, id)
    local cid = citizenId(src)
    local app = type(id) == 'string' and byId[id]
    if not cid or not app or not isAvailable(app) then return { ok = false, error = 'This app is not available.' } end
    local set = load(cid)
    if not set[id] then
        set[id] = true
        save(cid, set)
    end
    return buildState(src)
end)

lib.callback.register('npwd_appstore:server:uninstall', function(src, id)
    local cid = citizenId(src)
    local app = type(id) == 'string' and byId[id]
    if not cid or not app then return { ok = false, error = 'Unknown app.' } end
    if app.removable == false then return { ok = false, error = ('%s cannot be removed.'):format(app.name) } end
    local set = load(cid)
    if set[id] then
        set[id] = nil
        save(cid, set)
    end
    return buildState(src)
end)

-- free memory when a character logs out
AddEventHandler('qbx_core:server:playerLoggedOut', function(src)
    local cid = citizenId(src)
    if cid then cache[cid] = nil end
end)
