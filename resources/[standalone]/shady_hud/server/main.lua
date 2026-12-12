---------------------------------------------------------------------
-- Online player count: pushed to everyone through a global state bag on join / leave only
---------------------------------------------------------------------
local function updateOnline()
    GlobalState['shady:online'] = #GetPlayers()
end
AddEventHandler('playerJoining', function() SetTimeout(1000, updateOnline) end)
AddEventHandler('playerDropped', function() SetTimeout(500, updateOnline) end)
CreateThread(updateOnline)

---------------------------------------------------------------------
-- Give cash (G menu) - everything validated server-side
---------------------------------------------------------------------
local lastGive = {}

RegisterNetEvent('shady_hud:server:giveCash', function(targetId, amount)
    local src = source
    local now = GetGameTimer()
    if (lastGive[src] or 0) + 1500 > now then return end
    lastGive[src] = now

    targetId = tonumber(targetId)
    amount = tonumber(amount)
    if not targetId or not amount or amount ~= amount or amount < 1 or amount > Config.giveCash.max
        or math.floor(amount) ~= amount or targetId == src then
        return exports.qbx_core:Notify(src, 'Invalid amount.', 'error')
    end

    local player = exports.qbx_core:GetPlayer(src)
    local target = exports.qbx_core:GetPlayer(targetId)
    if not player or not target then return exports.qbx_core:Notify(src, 'That person is not available.', 'error') end

    local srcPed, targetPed = GetPlayerPed(src), GetPlayerPed(targetId)
    if srcPed == 0 or targetPed == 0
        or GetPlayerRoutingBucket(src) ~= GetPlayerRoutingBucket(targetId)
        or #(GetEntityCoords(srcPed) - GetEntityCoords(targetPed)) > Config.giveCash.range + 1.0 then
        return exports.qbx_core:Notify(src, 'You are too far away.', 'error')
    end

    if (player.PlayerData.money.cash or 0) < amount then
        return exports.qbx_core:Notify(src, "You don't have that much cash.", 'error')
    end
    if not player.Functions.RemoveMoney('cash', amount, 'gave-cash') then
        return exports.qbx_core:Notify(src, "You don't have that much cash.", 'error')
    end
    target.Functions.AddMoney('cash', amount, 'received-cash')

    exports.qbx_core:Notify(src, ('You gave $%s'):format(amount), 'success')
    exports.qbx_core:Notify(targetId, ('You received $%s'):format(amount), 'success')
end)

AddEventHandler('playerDropped', function()
    lastGive[source] = nil
end)

---------------------------------------------------------------------
-- Stress (same events qbx_hud provided)
---------------------------------------------------------------------
local function validStress(amount)
    return type(amount) == 'number' and amount == amount and amount > 0 and amount <= 100
end

local function changeStress(src, delta)
    local player = exports.qbx_core:GetPlayer(src)
    if not player then return end
    local value = math.max(0, math.min(100, (player.PlayerData.metadata.stress or 0) + delta))
    player.Functions.SetMetaData('stress', value)
    TriggerClientEvent('hud:client:UpdateStress', src, value)
end

RegisterNetEvent('hud:server:GainStress', function(amount)
    if not Config.stress.enabled or not validStress(amount) then return end
    local src = source
    local player = exports.qbx_core:GetPlayer(src)
    if not player then return end
    if Config.stress.disableForLEO and player.PlayerData.job.type == 'leo' then return end
    changeStress(src, amount)
end)

RegisterNetEvent('hud:server:RelieveStress', function(amount)
    if not Config.stress.enabled or not validStress(amount) then return end
    changeStress(source, -amount)
end)
