-- /refuelall - admin only. Fills every vehicle on the server to 100%.
lib.addCommand('refuelall', {
    help = 'Refuel every vehicle on the server to 100% (admin)',
    restricted = 'group.admin',
}, function(source)
    local count = 0
    for _, vehicle in ipairs(GetAllVehicles()) do
        if DoesEntityExist(vehicle) then
            Entity(vehicle).state:set('fuel', 100.0, true)
            count += 1
        end
    end

    -- update the game fuel level for everyone currently sitting in a vehicle
    TriggerClientEvent('speedometer:setFuelNative', -1, 100.0)

    TriggerClientEvent('ox_lib:notify', source, {
        type = 'success',
        description = ('Refuelled %d vehicles to 100%%'):format(count),
    })
end)

-- /setfuel [amount]  - admin only. Sets the fuel (0-100%) of the vehicle you are sitting in.
lib.addCommand('setfuel', {
    help = 'Set the fuel of your current vehicle (admin)',
    params = {
        { name = 'amount', type = 'number', help = 'Fuel percent 0-100 (default 100)', optional = true },
    },
    restricted = 'group.admin',
}, function(source, args)
    local amount = math.max(0.0, math.min(100.0, (args.amount or 100) + 0.0))
    local vehicle = GetVehiclePedIsIn(GetPlayerPed(source), false)

    if vehicle == 0 then
        return TriggerClientEvent('ox_lib:notify', source, { type = 'error', description = 'Sit in a vehicle first.' })
    end

    Entity(vehicle).state:set('fuel', amount, true)                -- ox_fuel synced state
    TriggerClientEvent('speedometer:setFuelNative', source, amount)  -- game fuel level on the driver's client

    TriggerClientEvent('ox_lib:notify', source, {
        type = 'success',
        description = ('Fuel set to %d%%'):format(math.floor(amount)),
    })
end)
