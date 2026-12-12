Config = {}

-- 'kmh' or 'mph'
Config.unit = 'kmh'

-- Main accent colour of the gauge (any CSS colour)
Config.accentColor = '#3ec5ff'

-- Hide the speedometer for these vehicle classes (13 = bicycles)
Config.hiddenClasses = { [13] = true }

-- How often the gauge updates (ms). 50 = 20 updates per second (smooth needle)
Config.updateInterval = 50

-- Engine on/off key (driver seat). Players can rebind it in
-- Settings > Key Bindings > FiveM > "Turn vehicle engine on / off"
Config.engineToggle = {
    enabled = true,
    key = 'LCONTROL',   -- Left Ctrl
    cooldown = 1200,    -- ms between toggles
}

-- When you get in a car its engine is OFF and you must start it yourself.
-- (A car a player left running keeps running.)
Config.engineOffOnEnter = true

-- Ignition sounds (played for the driver)
-- Leave startFile / stopFile as nil to use the built-in key + starter sounds,
-- or drop your own .ogg/.mp3 into html/sounds/ and set e.g. startFile = 'sounds/start.ogg'
Config.sounds = {
    enabled = true,
    volume = 0.6,       -- 0.0 - 1.0
    startFile = nil,
    stopFile = nil,
}

-- Fuel
Config.fuel = {
    lowWarning = 15,    -- % - low fuel lamp + one notification
    empty = 0.5,        -- % - at/below this the engine dies and cannot be restarted until refuelled
}

-- Check-engine lamp thresholds (engine health 0-1000)
Config.engineWarning = 400
Config.engineCritical = 150
