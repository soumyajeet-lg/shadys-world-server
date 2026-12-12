-- Bridges the NPWD Bank app (web/dist) to the server.
-- The app calls fetch('https://npwd_bank/<name>') -> these NUI callbacks.

local function hasPhone()
    local ok, result = pcall(function() return exports.qbx_npwd:HasPhone() end)
    return not ok or result -- if the check is unavailable, don't block notifications
end

local function toApp(method, data)
    pcall(function() exports.npwd:sendNPWDMessage('npwd_bank', method, data or {}) end)
end

local function forward(name, event)
    RegisterNUICallback(name, function(data, cb)
        cb(lib.callback.await(event, false, data) or { ok = false, error = 'No response from the bank.' })
    end)
end

forward('getOverview', 'npwd_bank:server:getOverview')
forward('getFines', 'npwd_bank:server:getFines')
forward('transfer', 'npwd_bank:server:transfer')
forward('payFine', 'npwd_bank:server:payFine')

local function money(n)
    local s = tostring(math.floor(n or 0))
    return '$' .. s:reverse():gsub('(%d%d%d)', '%1,'):reverse():gsub('^,', '')
end

-- New fine: phone notification + refresh an open Bank app
RegisterNetEvent('npwd_bank:client:newFine', function(fine)
    toApp('refresh')
    if hasPhone() then
        pcall(function()
            exports.npwd:createNotification({
                notisId = ('npwd_bank:fine:%d'):format(fine.id),
                appId = 'npwd_bank',
                content = ('New fine %s - %s'):format(money(fine.amount), fine.reason),
                secondaryTitle = 'Police fine',
                keepOpen = false,
                duration = 8000,
                path = '/npwd_bank',
            })
        end)
    end
end)

-- Money received from another player's phone transfer
RegisterNetEvent('npwd_bank:client:refresh', function()
    toApp('refresh')
end)
