-- Stress (ported from qbx_hud, which is disabled). Same events, so qbx_medical, robberies,
-- vehicle keys, consumables etc. keep working:
--   server: hud:server:GainStress / hud:server:RelieveStress   client: hud:client:UpdateStress
-- No per-frame loops: speeding is checked every 10 s while driving, shots every 250 ms while armed.
if not Config.stress.enabled then return end

local stress = 0
local effectsRunning = false

local whitelisted = {}
for _, w in ipairs(Config.stress.whitelistedWeapons) do whitelisted[w] = true end

local function startEffects()
    if effectsRunning then return end
    effectsRunning = true
    CreateThread(function()
        while stress >= Config.stress.minForShaking do
            local intensity = 1500 + math.floor((stress - Config.stress.minForShaking) * 30)
            TriggerScreenblurFadeIn(1000.0)
            Wait(intensity)
            TriggerScreenblurFadeOut(1000.0)
            if stress >= 100 and IsPedOnFoot(cache.ped) and not IsPedRagdoll(cache.ped) and not IsPedSwimming(cache.ped) then
                local f = GetEntityForwardVector(cache.ped)
                SetPedToRagdollWithFall(cache.ped, 1500, 2000, 1, f.x, f.y, f.z, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0)
            end
            -- higher stress = more frequent effects (60 s at 50 -> 15 s at 100)
            Wait(math.max(15000, 60000 - (stress - Config.stress.minForShaking) * 900))
        end
        effectsRunning = false
    end)
end

local function setStress(value)
    stress = tonumber(value) or 0
    if stress >= Config.stress.minForShaking then startEffects() end
end

RegisterNetEvent('hud:client:UpdateStress', setStress)
RegisterNetEvent('QBCore:Player:SetPlayerData', function(pd)
    if pd and pd.metadata then setStress(pd.metadata.stress or 0) end
end)
RegisterNetEvent('QBCore:Client:OnPlayerLoaded', function()
    setStress(QBX.PlayerData.metadata and QBX.PlayerData.metadata.stress or 0)
end)
if QBX.PlayerData.metadata then setStress(QBX.PlayerData.metadata.stress or 0) end

-- speeding (only while driving)
lib.onCache('vehicle', function(vehicle)
    if not vehicle then return end
    CreateThread(function()
        while cache.vehicle == vehicle do
            Wait(10000)
            if cache.vehicle ~= vehicle or cache.seat ~= -1 then break end
            local class = GetVehicleClass(vehicle)
            if class ~= 13 and class ~= 14 and class ~= 15 and class ~= 16 and class ~= 21 then
                local kmh = GetEntitySpeed(vehicle) * 3.6
                local belted = LocalPlayer.state.seatbelt or LocalPlayer.state.harness
                local limit = (class == 8 or belted) and Config.stress.speedKmh or Config.stress.speedKmhUnbuckled
                if kmh >= limit then
                    TriggerServerEvent('hud:server:GainStress', math.random(1, 3))
                end
            end
        end
    end)
end)

-- shooting (only while a weapon is drawn)
local armedToken = 0
AddEventHandler('ox_inventory:currentWeapon', function(weapon)
    armedToken += 1
    local token = armedToken
    if not weapon or whitelisted[weapon.hash] then return end
    -- shots fired = drop in total ammo (catches every shot without a per-frame IsPedShooting loop)
    CreateThread(function()
        local last = GetAmmoInPedWeapon(cache.ped, weapon.hash)
        while token == armedToken do
            Wait(250)
            local ammo = GetAmmoInPedWeapon(cache.ped, weapon.hash)
            local shots = last - ammo
            last = ammo
            if shots > 0 then
                for _ = 1, math.min(shots, 10) do
                    if math.random() <= Config.stress.shootingChance then
                        TriggerServerEvent('hud:server:GainStress', math.random(1, 5))
                        break
                    end
                end
            end
        end
    end)
end)
