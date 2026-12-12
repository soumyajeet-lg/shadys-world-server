-- Bridges the NPWD Music app (web/dist) to the server.
-- The app calls fetch('https://npwd_music/<name>') -> these NUI callbacks.
-- Audio plays inside NPWD's page, so it keeps playing with the phone closed, on foot or in a car.

local function relay(name)
    RegisterNUICallback(name, function(data, cb)
        cb(lib.callback.await('npwd_music:server:' .. name, false, data) or { ok = false, error = 'No response from server.' })
    end)
end

for _, name in ipairs({
    'getLibrary', 'toggleLike', 'addCustom', 'removeCustom',
    'createPlaylist', 'renamePlaylist', 'deletePlaylist', 'playlistAdd', 'playlistRemove',
}) do
    relay(name)
end

local function toApp(method, data)
    pcall(function() exports.npwd:sendNPWDMessage('npwd_music', method, data or {}) end)
end

--- Other resources can stop or pause the music:
---   exports.npwd_music:Stop()   /   exports.npwd_music:Pause()
---   TriggerEvent('npwd_music:client:stop')  /  TriggerEvent('npwd_music:client:pause')
local function stop() toApp('stop') end
local function pause() toApp('pause') end
exports('Stop', stop)
exports('Pause', pause)
AddEventHandler('npwd_music:client:stop', stop)
AddEventHandler('npwd_music:client:pause', pause)

if Config.pauseOnDeath then
    AddEventHandler('qbx_medical:client:onPlayerLaststand', pause)
    AddEventHandler('qbx_medical:client:onPlayerDied', pause)
end

-- logging out / switching character: stop the previous character's music
RegisterNetEvent('qbx_core:client:playerLoggedOut', stop)

---------------------------------------------------------------------
-- [CUSTOM]: in-game GTA radio through the phone (mobile radio), works on foot.
-- When you get into a vehicle the car radio takes over on the same station; when you get
-- out, the phone continues it.
---------------------------------------------------------------------
local gtaStation = nil -- internal station name while phone radio is on

local hiddenStations = {}
for _, name in ipairs(Config.gtaRadio and Config.gtaRadio.hidden or {}) do hiddenStations[name] = true end

local function mobileRadio(on)
    SetAudioFlag('MobileRadioInGame', on)
    SetAudioFlag('AllowRadioDuringSwitch', on)
    SetMobileRadioEnabledDuringGameplay(on)
    SetMobilePhoneRadioState(on)
end

local function startGta(station)
    gtaStation = station
    if cache.vehicle then
        SetVehRadioStation(cache.vehicle, station)
        return
    end
    mobileRadio(true)
    SetRadioToStationName(station)
end

local function stopGta()
    if not gtaStation then return end
    gtaStation = nil
    mobileRadio(false)
end

RegisterNUICallback('gtaRadioList', function(_, cb)
    if not (Config.gtaRadio and Config.gtaRadio.enabled) then return cb({ ok = true, stations = {} }) end
    local list, seen = {}, {}
    local count = MaxRadioStationIndex and MaxRadioStationIndex() or 40
    for i = 0, count - 1 do
        local name = GetRadioStationName(i)
        if name and name ~= '' and not hiddenStations[name] and not seen[name] then
            local label = GetLabelText(name)
            if label and label ~= 'NULL' and label ~= '' then
                seen[name] = true
                list[#list + 1] = { station = name, label = label }
            end
        end
    end
    cb({ ok = true, stations = list })
end)

RegisterNUICallback('gtaRadioPlay', function(data, cb)
    local station = data and data.station
    if type(station) ~= 'string' or not station:match('^RADIO_[%w_]+$') then return cb({ ok = false }) end
    startGta(station)
    cb({ ok = true })
end)

RegisterNUICallback('gtaRadioStop', function(_, cb)
    stopGta()
    cb({ ok = true })
end)

-- hand over between phone and car radio
lib.onCache('vehicle', function(vehicle)
    if not gtaStation then return end
    local station = gtaStation
    SetTimeout(500, function()
        if gtaStation ~= station then return end
        if vehicle then
            mobileRadio(false)
            SetVehRadioStation(vehicle, station)
        else
            mobileRadio(true)
            SetRadioToStationName(station)
        end
    end)
end)

-- stop / pause from other resources, death and logout also stop the game radio
AddEventHandler('npwd_music:client:stop', stopGta)
AddEventHandler('npwd_music:client:pause', stopGta)
RegisterNetEvent('qbx_core:client:playerLoggedOut', stopGta)
if Config.pauseOnDeath then
    AddEventHandler('qbx_medical:client:onPlayerLaststand', stopGta)
    AddEventHandler('qbx_medical:client:onPlayerDied', stopGta)
end
AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() then stopGta() end
end)
