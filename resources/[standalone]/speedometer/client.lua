local speedFactor = Config.unit == 'mph' and 2.236936 or 3.6
local visible = false
local lastSent = {}
local tripDistance = 0.0      -- metres, resets per vehicle
local tripVehicle = 0
local outOfFuelNotified = false
local lowFuelNotified = false
local lastToggle = 0
local manualToggleAt = 0
local hudHidden = false -- shady_hud F9 "hidden" mode

AddEventHandler('shady_hud:mode', function(mode)
    hudHidden = mode == 3
end)

local function notify(desc, type)
    lib.notify({ title = 'Vehicle', description = desc, type = type or 'inform', position = 'top' })
end

local function getFuel(vehicle)
    local state = Entity(vehicle).state.fuel
    return tonumber(state) or GetVehicleFuelLevel(vehicle)
end

local function usesFuel(vehicle)
    return DoesVehicleUseFuel(vehicle)
end

local function isOutOfFuel(vehicle)
    return usesFuel(vehicle) and getFuel(vehicle) <= Config.fuel.empty
end

-- Round the dial's top value up so every car gets a realistic scale
local function dialMax(vehicle)
    local top = GetVehicleEstimatedMaxSpeed(vehicle) * speedFactor * 1.15
    local step = Config.unit == 'mph' and 20 or 40
    local max = math.ceil(top / step) * step
    if Config.unit == 'mph' then
        return math.max(100, math.min(260, max))
    end
    return math.max(160, math.min(400, max))
end

local function send(data)
    SendNUIMessage(data)
end

local function setVisible(state, vehicle)
    if visible == state then return end
    visible = state
    if state then
        lastSent = {}
        send({
            action = 'show',
            unit = Config.unit == 'mph' and 'MPH' or 'KM/H',
            max = dialMax(vehicle),
            accent = Config.accentColor,
            usesFuel = usesFuel(vehicle),
        })
    else
        send({ action = 'hide' })
    end
end

---------------------------------------------------------------------
-- Engine toggle (Ctrl)
---------------------------------------------------------------------
local function toggleEngine(vehicle)
    local now = GetGameTimer()
    if now - lastToggle < Config.engineToggle.cooldown then return end
    lastToggle = now

    local running = GetIsVehicleEngineRunning(vehicle)

    if not running and isOutOfFuel(vehicle) then
        notify('Out of fuel - the engine won\'t start. Refuel at a gas station or use a jerry can.', 'error')
        return
    end

    if not running and GetVehicleEngineHealth(vehicle) <= 0 then
        notify('The engine is destroyed. Call a mechanic.', 'error')
        return
    end

    local hasKeys = true
    pcall(function() hasKeys = exports.qbx_vehiclekeys:IsVehicleAccessible(vehicle) end)
    if not hasKeys and not running then
        notify('You don\'t have the keys to this vehicle.', 'error')
        return
    end

    manualToggleAt = now
    if Config.sounds.enabled then
        local file
        if running then file = Config.sounds.stopFile else file = Config.sounds.startFile end
        send({ action = 'sound', sound = running and 'stop' or 'start', volume = Config.sounds.volume, file = file })
    end

    -- Use qbx_vehiclekeys so key ownership + the ignition animation are respected
    local ok = pcall(function() exports.qbx_vehiclekeys:ToggleEngine() end)
    if not ok then
        SetVehicleEngineOn(vehicle, not running, false, true)
    end

    SetTimeout(1000, function()
        if cache.vehicle ~= vehicle then return end
        local nowRunning = GetIsVehicleEngineRunning(vehicle)
        if nowRunning ~= running then
            -- remember on the vehicle that a player left the engine on/off
            pcall(function() Entity(vehicle).state:set('engineOn', nowRunning, true) end)
            notify(nowRunning and 'Engine started' or 'Engine stopped', nowRunning and 'success' or 'inform')
        elseif not running then
            notify('The engine didn\'t start - you may not have the keys.', 'error')
        end
    end)
end

-- Ctrl (rebindable in Settings > Key Bindings > FiveM)
lib.addKeybind({
    name = 'speedometer_engine',
    description = 'Turn vehicle engine on / off',
    defaultKey = Config.engineToggle.key,
    onPressed = function()
        if not Config.engineToggle.enabled then return end
        if cache.vehicle and cache.seat == -1 then
            toggleEngine(cache.vehicle)
        end
    end,
})

---------------------------------------------------------------------
-- Engine is OFF when you get in (unless a player left it running)
---------------------------------------------------------------------
local function engineOffOnEnter(vehicle)
    if not Config.engineOffOnEnter then return end
    if Entity(vehicle).state.engineOn then return end -- left running by a player -> keep it running
    local enteredAt = GetGameTimer()

    -- give qbx_vehiclekeys a moment to hand out keys for a car that was already running
    local deadline = enteredAt + 1200
    while cache.vehicle == vehicle and GetGameTimer() < deadline do
        local ok, has = pcall(function() return exports.qbx_vehiclekeys:IsVehicleAccessible(vehicle) end)
        if not ok or has then break end
        Wait(100)
    end

    -- keep the engine off (also blocks GTA auto-start when pressing W) until the player starts it
    local stopAt = GetGameTimer() + 2500
    while cache.vehicle == vehicle and cache.seat == -1 and GetGameTimer() < stopAt do
        if manualToggleAt > enteredAt then return end
        if GetIsVehicleEngineRunning(vehicle) then
            SetVehicleEngineOn(vehicle, false, true, true)
        end
        Wait(0)
    end
end

---------------------------------------------------------------------
-- Fuel: engine dies at empty and stays off until refuelled
---------------------------------------------------------------------
local function fuelThread()
    while cache.vehicle and cache.seat == -1 do
        local vehicle = cache.vehicle
        if usesFuel(vehicle) then
            local fuel = getFuel(vehicle)
            if fuel <= Config.fuel.empty then
                if GetIsVehicleEngineRunning(vehicle) then
                    SetVehicleEngineOn(vehicle, false, true, true)
                end
                if not outOfFuelNotified then
                    outOfFuelNotified = true
                    pcall(function() Entity(vehicle).state:set('engineOn', false, true) end)
                    notify('You ran out of fuel! Refuel at a gas station or use a jerry can.', 'error')
                end
            else
                outOfFuelNotified = false
                if fuel <= Config.fuel.lowWarning then
                    if not lowFuelNotified then
                        lowFuelNotified = true
                        notify(('Low fuel (%d%%) - find a gas station soon.'):format(math.floor(fuel)), 'warning')
                    end
                elseif fuel > Config.fuel.lowWarning + 5 then
                    lowFuelNotified = false
                end
            end
        end
        Wait(250)
    end
end

---------------------------------------------------------------------
-- Gauge update loop
---------------------------------------------------------------------
local function gear(vehicle, running, speed)
    if not running then return 'P' end
    local g = GetVehicleCurrentGear(vehicle)
    if g == 0 then return 'R' end
    if speed < 1 and GetEntitySpeedVector(vehicle, true).y > -0.1 and not IsControlPressed(0, 71) then
        return 'N'
    end
    return tostring(g)
end

local function hudThread()
    local lastPos
    while cache.vehicle do
        local vehicle = cache.vehicle
        local hide = Config.hiddenClasses[GetVehicleClass(vehicle)] or IsPauseMenuActive() or hudHidden

        if hide then
            setVisible(false)
        else
            setVisible(true, vehicle)

            if tripVehicle ~= vehicle then
                tripVehicle = vehicle
                tripDistance = 0.0
                lastPos = nil
            end
            local pos = GetEntityCoords(vehicle)
            if lastPos then
                local d = #(pos - lastPos)
                if d < 50.0 then tripDistance += d end
            end
            lastPos = pos

            local running = GetIsVehicleEngineRunning(vehicle)
            local speed = GetEntitySpeed(vehicle) * speedFactor
            local rpm = 0.0
            if running then
                rpm = 0.8 + math.max(0.0, (GetVehicleCurrentRpm(vehicle) - 0.2) / 0.8) * 7.0
            end
            local _, lightsOn, highBeams = GetVehicleLightsState(vehicle)
            local indicators = GetVehicleIndicatorLights(vehicle)
            local engineHealth = GetVehicleEngineHealth(vehicle)
            local fuelUse = usesFuel(vehicle)
            local fuel = fuelUse and getFuel(vehicle) or 100.0
            local state = LocalPlayer.state

            local data = {
                speed = math.floor(speed + 0.5),
                rpm = math.floor(rpm * 100) / 100,
                gear = gear(vehicle, running, speed),
                fuel = math.floor(fuel * 10) / 10,
                engine = running,
                lights = (lightsOn == 1 or lightsOn == true) and ((highBeams == 1 or highBeams == true) and 2 or 1) or 0,
                left = indicators == 1 or indicators == 3,
                right = indicators == 2 or indicators == 3,
                belt = state.seatbelt or state.harness or false,
                check = engineHealth < Config.engineCritical and 2 or (engineHealth < Config.engineWarning and 1 or 0),
                handbrake = GetVehicleHandbrake(vehicle),
                lowFuel = fuelUse and fuel <= Config.fuel.lowWarning,
                empty = fuelUse and fuel <= Config.fuel.empty,
                trip = math.floor(tripDistance / (Config.unit == 'mph' and 1609.34 or 1000.0) * 10) / 10,
                driver = cache.seat == -1,
            }

            local changed = false
            for k, v in pairs(data) do
                if lastSent[k] ~= v then changed = true break end
            end
            if changed then
                lastSent = data
                data.action = 'update'
                send(data)
            end
        end
        Wait(Config.updateInterval)
    end
    setVisible(false)
end

---------------------------------------------------------------------
-- Start / stop threads when entering, leaving or changing seats
---------------------------------------------------------------------
local hudRunning, driverRunning = false, false

local function onVehicleChange(resourceStart)
    if cache.vehicle and not hudRunning then
        hudRunning = true
        CreateThread(function()
            hudThread()
            hudRunning = false
        end)
    end
    if cache.vehicle and cache.seat == -1 and not driverRunning then
        driverRunning = true
        outOfFuelNotified, lowFuelNotified = false, false
        local vehicle = cache.vehicle
        if resourceStart ~= true then
            CreateThread(function() engineOffOnEnter(vehicle) end)
        end
        CreateThread(function()
            fuelThread()
            driverRunning = false
        end)
    end
end

lib.onCache('vehicle', function(value)
    cache.vehicle = value
    SetTimeout(0, onVehicleChange)
end)

lib.onCache('seat', function(value)
    cache.seat = value
    SetTimeout(0, onVehicleChange)
end)

CreateThread(function() onVehicleChange(true) end)

-- used by the /setfuel admin command
RegisterNetEvent('speedometer:setFuelNative', function(amount)
    if cache.vehicle then
        SetVehicleFuelLevel(cache.vehicle, amount + 0.0)
        lowFuelNotified, outOfFuelNotified = false, false
    end
end)

AddEventHandler('onResourceStop', function(res)
    if res == GetCurrentResourceName() then send({ action = 'hide' }) end
end)
