-- App Store bridge.
--  * NPWD core calls https://npwd_appstore/getState on load / each time the phone opens
--  * the store app calls getState / install / uninstall / open
--  * we push { app = 'npwd_appstore', method = 'state' } so the home screen updates instantly

local function push(state)
    if type(state) ~= 'table' or not state.ok then return end
    pcall(function() exports.npwd:sendNPWDMessage('npwd_appstore', 'state', state) end)
end

local function getState()
    return lib.callback.await('npwd_appstore:server:getState', false) or { ok = false }
end

RegisterNUICallback('getState', function(_, cb)
    cb(getState())
end)

RegisterNUICallback('install', function(data, cb)
    local state = lib.callback.await('npwd_appstore:server:install', false, data and data.id)
    push(state)
    cb(state or { ok = false, error = 'No response from server.' })
end)

RegisterNUICallback('uninstall', function(data, cb)
    local state = lib.callback.await('npwd_appstore:server:uninstall', false, data and data.id)
    push(state)
    cb(state or { ok = false, error = 'No response from server.' })
end)

-- refresh the home screen when a character loads or logs out
RegisterNetEvent('QBCore:Client:OnPlayerLoaded', function()
    SetTimeout(1500, function() push(getState()) end)
end)
RegisterNetEvent('qbx_core:client:playerLoggedOut', function()
    SetTimeout(500, function() push(getState()) end)
end)
AddEventHandler('onResourceStart', function(res)
    if res == 'npwd' or res == GetCurrentResourceName() then
        SetTimeout(3000, function()
            if LocalPlayer.state.isLoggedIn then push(getState()) end
        end)
    end
end)
