-- Built-in context actions for the G menu.
-- Each builder returns a list of { id, label, icon, run = function() end } for the current target.
-- Job actions reuse the existing qbx_police / qbx_ambulancejob events (they act on the nearest player,
-- which is the one you are looking at).

Actions = {}

local function notify(text, type)
    lib.notify({ description = text, type = type or 'inform' })
end

local function job()
    local j = QBX.PlayerData and QBX.PlayerData.job or {}
    return j.type, j.name, j.onduty
end

local function hasItem(name)
    local ok, count = pcall(function() return exports.ox_inventory:GetItemCount(name) end)
    return ok and (count or 0) > 0
end

local function useFirstSlot(name)
    local ok, slots = pcall(function() return exports.ox_inventory:Search('slots', name) end)
    if ok and slots and slots[1] then
        exports.ox_inventory:useSlot(slots[1].slot)
        return true
    end
    return false
end

---------------------------------------------------------------------
-- Player
---------------------------------------------------------------------
local function giveCash(serverId)
    local input = lib.inputDialog('Give cash', {
        { type = 'number', label = 'Amount', icon = 'dollar-sign', min = 1, max = Config.giveCash.max, required = true },
    })
    local amount = input and tonumber(input[1])
    if not amount then return end
    TriggerServerEvent('shady_hud:server:giveCash', serverId, math.floor(amount))
end

local function giveItem(serverId)
    local items = exports.ox_inventory:GetPlayerItems() or {}
    local opts = {}
    for _, item in pairs(items) do
        if item and item.name and item.name ~= 'money' and item.count and item.count > 0 then
            opts[#opts + 1] = {
                title = item.label or item.name,
                description = ('x%d'):format(item.count),
                onSelect = function()
                    local count = 1
                    if item.count > 1 then
                        local input = lib.inputDialog(('Give %s'):format(item.label or item.name), {
                            { type = 'number', label = 'Amount', min = 1, max = item.count, default = 1, required = true },
                        })
                        count = input and tonumber(input[1])
                        if not count then return end
                    end
                    exports.ox_inventory:giveItemToTarget(serverId, item.slot, math.floor(count))
                end,
            }
        end
    end
    if #opts == 0 then return notify('You have nothing to give.', 'error') end
    table.sort(opts, function(a, b) return a.title < b.title end)
    lib.registerContext({ id = 'shady_give_item', title = 'Give item', options = opts })
    lib.showContext('shady_give_item')
end

function Actions.player(ped, serverId)
    local list = {
        { id = 'cash', label = 'Give cash', icon = 'cash', run = function() giveCash(serverId) end },
        { id = 'item', label = 'Give item', icon = 'box', run = function() giveItem(serverId) end },
        { id = 'id', label = 'Show ID card', icon = 'id', run = function()
            if not useFirstSlot('id_card') and not useFirstSlot('driver_license') then
                notify("You don't have an ID card. Get one at City Hall.", 'error')
            end
        end },
        { id = 'shake', label = 'Handshake', icon = 'hand', run = function()
            pcall(function() exports.scully_emotemenu:playEmoteByCommand('handshake') end)
        end },
    }

    local jobType, jobName, onDuty = job()
    if jobType == 'leo' and onDuty then
        list[#list + 1] = { id = 'cuff', label = 'Cuff / uncuff', icon = 'cuff', job = true, run = function() TriggerEvent('police:client:CuffPlayer') end }
        list[#list + 1] = { id = 'escort', label = 'Escort', icon = 'walk', job = true, run = function() TriggerEvent('police:client:EscortPlayer') end }
        list[#list + 1] = { id = 'search', label = 'Search', icon = 'search', job = true, run = function() TriggerEvent('police:client:SearchPlayer') end }
        list[#list + 1] = { id = 'putin', label = 'Put in vehicle', icon = 'car', job = true, run = function() TriggerEvent('police:client:PutPlayerInVehicle') end }
        list[#list + 1] = { id = 'status', label = 'Check status', icon = 'heart', job = true, run = function() TriggerEvent('police:client:CheckStatus') end }
        list[#list + 1] = { id = 'fine', label = 'Write fine', icon = 'note', job = true, run = function() ExecuteCommand('fine') end }
    elseif (jobType == 'ems' or jobName == 'ambulance') and onDuty then
        list[#list + 1] = { id = 'ems_status', label = 'Check health', icon = 'heart', job = true, run = function() TriggerEvent('hospital:client:CheckStatus') end }
        list[#list + 1] = { id = 'treat', label = 'Treat wounds', icon = 'plus', job = true, run = function() TriggerEvent('hospital:client:TreatWounds') end }
        list[#list + 1] = { id = 'revive', label = 'Revive', icon = 'pulse', job = true, run = function() TriggerEvent('hospital:client:RevivePlayer') end }
    end
    return list
end

---------------------------------------------------------------------
-- Vehicle
---------------------------------------------------------------------
local function doorToggle(vehicle, door)
    if GetVehicleDoorLockStatus(vehicle) >= 2 then
        return notify('The vehicle is locked.', 'error')
    end
    NetworkRequestControlOfEntity(vehicle)
    if GetVehicleDoorAngleRatio(vehicle, door) > 0.1 then
        SetVehicleDoorShut(vehicle, door, false)
    else
        SetVehicleDoorOpen(vehicle, door, false, false)
    end
end

local function enterSeat(vehicle, seat)
    if not IsVehicleSeatFree(vehicle, seat) then return notify('That seat is taken.', 'error') end
    TaskEnterVehicle(cache.ped, vehicle, 10000, seat, 1.0, 1, 0)
end

function Actions.vehicle(vehicle)
    local list = {
        { id = 'lock', label = GetVehicleDoorLockStatus(vehicle) >= 2 and 'Unlock' or 'Lock', icon = 'lock', run = function()
            -- same path as pressing L (qbx_vehiclekeys checks keys + plays the fob animation)
            ExecuteCommand('+togglelocks')
            SetTimeout(100, function() ExecuteCommand('-togglelocks') end)
        end },
        { id = 'driver', label = 'Enter as driver', icon = 'wheel', run = function() enterSeat(vehicle, -1) end },
    }
    if GetVehicleModelNumberOfSeats(GetEntityModel(vehicle)) > 1 then
        list[#list + 1] = { id = 'passenger', label = 'Enter as passenger', icon = 'seat', run = function()
            for seat = 0, GetVehicleMaxNumberOfPassengers(vehicle) - 1 do
                if IsVehicleSeatFree(vehicle, seat) then return enterSeat(vehicle, seat) end
            end
            notify('No free seats.', 'error')
        end }
    end
    if GetIsDoorValid(vehicle, 5) then
        list[#list + 1] = { id = 'trunk', label = 'Open / close trunk', icon = 'trunk', run = function() doorToggle(vehicle, 5) end }
    end
    if GetIsDoorValid(vehicle, 4) then
        list[#list + 1] = { id = 'hood', label = 'Open / close hood', icon = 'hood', run = function() doorToggle(vehicle, 4) end }
    end
    if GetSelectedPedWeapon(cache.ped) == `WEAPON_PETROLCAN` then
        list[#list + 1] = { id = 'refuel', label = 'Refuel with jerry can', icon = 'fuel', run = function() ExecuteCommand('startfueling') end }
    end
    if hasItem('repairkit') or hasItem('advancedrepairkit') then
        list[#list + 1] = { id = 'repair', label = 'Use repair kit', icon = 'wrench', run = function()
            if not useFirstSlot('advancedrepairkit') then useFirstSlot('repairkit') end
        end }
    end

    local jobType, _, onDuty = job()
    if jobType == 'leo' and onDuty then
        list[#list + 1] = { id = 'plate', label = 'Check plate', icon = 'search', job = true, run = function()
            notify(('Plate: %s'):format((GetVehicleNumberPlateText(vehicle):gsub('^%s+', ''):gsub('%s+$', ''))))
        end }
        list[#list + 1] = { id = 'impound', label = 'Impound', icon = 'tow', job = true, run = function()
            TriggerEvent('police:client:ImpoundVehicle', false, 0)
        end }
    end
    return list
end
