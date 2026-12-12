-- Core HUD data. Event-driven wherever the game/framework offers an event;
-- the few values without events (health, armour, stamina, talking, clock, street) use slow timers
-- and UI.set() only forwards real changes.

local playerId = PlayerId()
local serverId = GetPlayerServerId(playerId)
local loggedIn = LocalPlayer.state.isLoggedIn == true

---------------------------------------------------------------------
-- Static / header
---------------------------------------------------------------------
UI.set('serverName', Config.serverName)
UI.set('accent', Config.accent)
UI.set('serverId', serverId)
UI.set('online', GlobalState['shady:online'] or 1)

AddStateBagChangeHandler('shady:online', 'global', function(_, _, value)
    UI.set('online', value or 0)
end)

---------------------------------------------------------------------
-- Player data (money, needs, job) - QBCore:Player:SetPlayerData fires on every change
---------------------------------------------------------------------
local function applyPlayerData(pd)
    if not pd or not pd.money then return end
    UI.set('cash', math.floor(pd.money.cash or 0))
    UI.set('bank', math.floor(pd.money.bank or 0))
    local meta = pd.metadata or {}
    UI.set('hunger', math.floor(meta.hunger or 100))
    UI.set('thirst', math.floor(meta.thirst or 100))
    UI.set('stress', math.floor(meta.stress or 0))
end

RegisterNetEvent('QBCore:Player:SetPlayerData', function(pd)
    applyPlayerData(pd)
end)

RegisterNetEvent('hud:client:UpdateStress', function(value)
    UI.set('stress', math.floor(value or 0))
end)

RegisterNetEvent('QBCore:Client:OnPlayerLoaded', function()
    loggedIn = true
    applyPlayerData(QBX.PlayerData)
    UI.set('loggedIn', true)
end)

RegisterNetEvent('QBCore:Client:OnPlayerUnload', function()
    loggedIn = false
    UI.set('loggedIn', false)
end)

if loggedIn then applyPlayerData(QBX.PlayerData) end
UI.set('loggedIn', loggedIn)

---------------------------------------------------------------------
-- Voice (pma-voice state bags + events)
---------------------------------------------------------------------
local function applyProximity(p)
    if type(p) ~= 'table' then return end
    UI.set('voiceMode', p.mode or 'Normal')
    UI.set('voiceIndex', p.index or 2)
end
applyProximity(LocalPlayer.state.proximity)
AddStateBagChangeHandler('proximity', ('player:%s'):format(serverId), function(_, _, value)
    applyProximity(value)
end)

UI.set('radio', LocalPlayer.state.radioChannel or 0)
AddStateBagChangeHandler('radioChannel', ('player:%s'):format(serverId), function(_, _, value)
    UI.set('radio', value or 0)
end)

AddEventHandler('pma-voice:radioActive', function(active)
    UI.set('radioTalking', active == true)
end)

-- talking has no event in pma-voice: cheap check 5x per second
CreateThread(function()
    while true do
        local t = NetworkIsPlayerTalking(playerId)
        UI.set('talking', t == true or t == 1)
        Wait(200)
    end
end)

---------------------------------------------------------------------
-- Vitals: health / armour / stamina / oxygen (no events exist) - 2x per second
---------------------------------------------------------------------
CreateThread(function()
    while true do
        local ped = cache.ped
        local maxHealth = GetEntityMaxHealth(ped) - 100
        local health = maxHealth > 0 and math.floor((GetEntityHealth(ped) - 100) / maxHealth * 100) or 0
        UI.set('health', math.max(0, math.min(100, health)))
        UI.set('armor', GetPedArmour(ped))
        if Config.status.showStamina then
            UI.set('stamina', math.floor(100 - GetPlayerSprintStaminaRemaining(playerId)))
        end
        if IsPedSwimmingUnderWater(ped) then
            UI.set('oxygen', math.floor(GetPlayerUnderwaterTimeRemaining(playerId) * 10))
        else
            UI.set('oxygen', false)
        end
        Wait(500)
    end
end)

---------------------------------------------------------------------
-- Clock & date (in-game clock) - minute resolution
---------------------------------------------------------------------
CreateThread(function()
    while true do
        UI.set('time', ('%02d:%02d'):format(GetClockHours(), GetClockMinutes()))
        UI.set('date', ('%02d.%02d.%04d'):format(GetClockDayOfMonth(), GetClockMonth() + 1, GetClockYear()))
        Wait(1000)
    end
end)

---------------------------------------------------------------------
-- Location (street / zone) - once per second, only when moved
---------------------------------------------------------------------
-- GTA's own area / street / vehicle-name popups are hidden permanently by qbx_hudcomponents
-- (SetHudComponentSize 0 for components 6-9), so no per-frame hiding is needed here.

local DIRECTIONS = { 'N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW' }
CreateThread(function()
    local lastPos
    while true do
        local ped = cache.ped
        local pos = GetEntityCoords(ped)
        if not lastPos or #(pos - lastPos) > 6.0 then
            lastPos = pos
            local s1, s2 = GetStreetNameAtCoord(pos.x, pos.y, pos.z)
            local street = GetStreetNameFromHashKey(s1)
            local cross = s2 ~= 0 and GetStreetNameFromHashKey(s2) or nil
            local zoneCode = GetNameOfZone(pos.x, pos.y, pos.z)
            local zone = GetLabelText(zoneCode)
            if zone == 'NULL' then zone = zoneCode end
            UI.set('street', cross and cross ~= '' and (street .. ' / ' .. cross) or street)
            UI.set('zone', zone)
        end
        local heading = (360.0 - GetGameplayCamRot(0).z) % 360.0
        UI.set('heading', DIRECTIONS[math.floor((heading + 22.5) / 45.0) % 8 + 1])
        Wait(1000)
    end
end)

---------------------------------------------------------------------
-- Context hints (above minimap) - recomputed on vehicle enter/exit only
---------------------------------------------------------------------
local function keyLabel(command, fallback)
    local ok, label = pcall(GetControlInstructionalButton, 0, joaat(command) | 0x80000000, true)
    if ok and type(label) == 'string' and label:sub(1, 2) == 't_' then
        return label:sub(3):upper()
    end
    return fallback
end

function RefreshHints()
    local list = cache.vehicle and Config.hints.inVehicle or Config.hints.onFoot
    local out, sig = {}, {}
    for i = 1, #list do
        local h = list[i]
        local key = keyLabel(h.command, h.key)
        out[i] = { key = key, label = h.label }
        sig[i] = key .. h.label
    end
    UI.setTable('hints', out, table.concat(sig, '|'))
    UI.set('radioKey', keyLabel('+radiotalk', 'U'))
    local ok, ptt = pcall(GetControlInstructionalButton, 0, 249, true) -- INPUT_PUSH_TO_TALK
    UI.set('micKey', ok and type(ptt) == 'string' and ptt:sub(1, 2) == 't_' and ptt:sub(3):upper() or 'N')
end

lib.onCache('vehicle', function(vehicle)
    SetTimeout(0, function()
        UI.set('inVehicle', vehicle ~= false and vehicle ~= nil)
        RefreshHints()
    end)
end)

UI.set('inVehicle', cache.vehicle ~= false and cache.vehicle ~= nil)
CreateThread(function()
    Wait(2000) -- other resources register their key mappings first
    RefreshHints()
end)
