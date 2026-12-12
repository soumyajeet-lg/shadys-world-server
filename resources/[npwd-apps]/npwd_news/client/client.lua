-- Bridges the NPWD News app (web/dist) to the server.
-- The app calls fetch('https://npwd_news/<name>') -> these NUI callbacks.

local function hasPhone()
    local ok, result = pcall(function() return exports.qbx_npwd:HasPhone() end)
    return not ok or result -- if the check is unavailable, don't block notifications
end

local function toApp(method, data)
    pcall(function() exports.npwd:sendNPWDMessage('npwd_news', method, data) end)
end

RegisterNUICallback('getFeed', function(data, cb)
    cb(lib.callback.await('npwd_news:server:getFeed', false, data) or { ok = false, error = 'No response from server.' })
end)

RegisterNUICallback('getArticle', function(data, cb)
    cb(lib.callback.await('npwd_news:server:getArticle', false, data) or { ok = false, error = 'No response from server.' })
end)

RegisterNUICallback('publish', function(data, cb)
    cb(lib.callback.await('npwd_news:server:publish', false, data) or { ok = false, error = 'No response from server.' })
end)

RegisterNUICallback('deleteArticle', function(data, cb)
    cb(lib.callback.await('npwd_news:server:delete', false, data) or { ok = false, error = 'No response from server.' })
end)

-- New story: live-insert into an open feed; breaking stories also pop a phone notification
RegisterNetEvent('npwd_news:client:published', function(item)
    toApp('published', item)
    if item.breaking and hasPhone() then
        pcall(function()
            exports.npwd:createNotification({
                notisId = ('npwd_news:%d'):format(item.id),
                appId = 'npwd_news',
                content = item.title,
                secondaryTitle = 'Breaking news',
                keepOpen = false,
                duration = 8000,
                path = '/npwd_news',
            })
        end)
    end
end)

RegisterNetEvent('npwd_news:client:deleted', function(id)
    toApp('deleted', { id = id })
end)

-- Keep the "New story" button in sync when the player changes job or clocks in/out
local function refreshPermissions()
    SetTimeout(500, function()
        local perms = lib.callback.await('npwd_news:server:permissions', false)
        if perms then toApp('permissions', perms) end
    end)
end
RegisterNetEvent('QBCore:Client:OnJobUpdate', refreshPermissions)
RegisterNetEvent('QBCore:Client:SetDuty', refreshPermissions)
