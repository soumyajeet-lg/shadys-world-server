-- Look-at interaction.
--  * every Config.interact.tickMs (200 ms) we ask ox_target what is under the crosshair
--    (exports.ox_target:getOptionsAt - same rules as the old Alt eye) and show "[G] label"
--  * G opens a menu: built-in player / vehicle actions + every ox_target option at that spot

local current = nil      -- last look-at result { kind, entity, serverId, options, label }
local menuItems = {}     -- id -> function

local function vehicleLabel(vehicle)
    local model = GetEntityModel(vehicle)
    local label = GetLabelText(GetDisplayNameFromVehicleModel(model))
    if label == 'NULL' then label = GetDisplayNameFromVehicleModel(model) end
    return label
end

local function canInteract()
    return not cache.vehicle
        and not MenuOpen
        and not IsPauseMenuActive()
        and not IsEntityDead(cache.ped)
        and not LocalPlayer.state.isDead
        and not LocalPlayer.state.invBusy
        and not lib.progressActive()
end

local function lookAt()
    if not canInteract() then return nil end
    local ok, res = pcall(function() return exports.ox_target:getOptionsAt() end)
    if not ok or not res then return nil end

    local entity, etype, distance = res.entity, res.entityType, res.distance
    local hasTargetOptions = res.options and #res.options > 0

    -- other players
    if entity > 0 and etype == 1 and IsPedAPlayer(entity) and distance <= Config.interact.maxDistance then
        local idx = NetworkGetPlayerIndexFromPed(entity)
        if idx ~= -1 and idx ~= cache.playerId then
            return { kind = 'player', entity = entity, serverId = GetPlayerServerId(idx), options = res.options, label = 'Interact' }
        end
    end

    -- vehicles
    if entity > 0 and etype == 2 and distance <= Config.interact.maxDistance then
        return { kind = 'vehicle', entity = entity, options = res.options, label = vehicleLabel(entity) }
    end

    -- NPCs / objects / zones that have ox_target options
    if hasTargetOptions and distance <= math.max(Config.interact.objectDistance, 7.0) then
        local first = res.options[1]
        local label = #res.options == 1 and first.label or ('%s  +%d'):format(first.label, #res.options - 1)
        return { kind = 'world', entity = entity, options = res.options, label = label }
    end
    return nil
end

local function signature(t)
    if not t then return 'none' end
    return ('%s:%s:%s:%d'):format(t.kind, t.entity, t.label, t.options and #t.options or 0)
end

CreateThread(function()
    local lastSig
    while true do
        local wait = Config.interact.tickMs
        if cache.vehicle or not LocalPlayer.state.isLoggedIn then
            current = nil
            wait = 750 -- nothing to look at from inside a vehicle
        else
            current = lookAt()
        end
        local sig = signature(current)
        if sig ~= lastSig then
            lastSig = sig
            UI.setTable('prompt', current and { label = current.label, kind = current.kind } or false, sig)
        end
        Wait(wait)
    end
end)

---------------------------------------------------------------------
-- Menu
---------------------------------------------------------------------
local function closeMenu()
    if not MenuOpen then return end
    MenuOpen = false
    UI.send('menu', false)
    FocusState()
end

local function openMenu()
    if MenuOpen or not current then return end
    local target = current
    local entries = {}
    menuItems = {}

    local builtins = {}
    if target.kind == 'player' then
        builtins = Actions.player(target.entity, target.serverId)
    elseif target.kind == 'vehicle' then
        builtins = Actions.vehicle(target.entity)
    end

    local seen = {}
    for _, a in ipairs(builtins) do
        local id = 'b:' .. a.id
        menuItems[id] = a.run
        entries[#entries + 1] = { id = id, label = a.label, icon = a.icon, job = a.job or false }
        seen[a.label:lower()] = true
    end
    -- every ox_target option at this spot (shops, ATMs, job peds, duty points, ...)
    for i, o in ipairs(target.options or {}) do
        local label = o.label or 'Interact'
        if not seen[label:lower()] then
            seen[label:lower()] = true
            local id = 't:' .. i
            menuItems[id] = function() exports.ox_target:selectOption({ key = o.key, zone = o.zone, index = o.index }) end
            entries[#entries + 1] = { id = id, label = label, icon = 'dot', target = true }
        end
    end
    if #entries == 0 then return end

    local title = target.kind == 'player' and ('Player  ·  ID %d'):format(target.serverId)
        or target.kind == 'vehicle' and target.label
        or 'Interact'

    MenuOpen = true
    FocusState()
    UI.send('menu', { title = title, kind = target.kind, items = entries })

    -- close automatically if the target walks/drives away
    CreateThread(function()
        while MenuOpen do
            if not DoesEntityExist(target.entity) and target.entity ~= 0
                or (target.entity ~= 0 and #(GetEntityCoords(cache.ped) - GetEntityCoords(target.entity)) > 6.0) then
                closeMenu()
                break
            end
            Wait(300)
        end
    end)
end

lib.addKeybind({
    name = 'shady_hud_interact',
    description = 'Interact with what you are looking at',
    defaultKey = Config.keys.interact,
    onPressed = function()
        if MenuOpen then return closeMenu() end
        if not canInteract() then return end
        current = lookAt() or current
        openMenu()
    end,
})

RegisterNUICallback('menuSelect', function(data, cb)
    cb(1)
    local run = data and menuItems[data.id]
    closeMenu()
    if run then
        SetTimeout(0, function()
            local ok, err = pcall(run)
            if not ok then print(('[shady_hud] action %s failed: %s'):format(tostring(data.id), err)) end
        end)
    end
end)

RegisterNUICallback('menuClose', function(_, cb)
    closeMenu()
    cb(1)
end)
