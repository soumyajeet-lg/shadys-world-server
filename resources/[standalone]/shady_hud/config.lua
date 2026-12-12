Config = {}

-- Header pill
Config.serverName = "SHADY'S WORLD"

-- Accent colour used across the HUD (any CSS colour)
Config.accent = '#3ec5ff'

-- Keys (players can rebind them in Settings > Key Bindings > FiveM)
Config.keys = {
    hudCycle = 'F9',        -- full -> essential -> hidden
    cursor = 'GRAVE',       -- the key under Esc
    interact = 'G',         -- open the interaction menu on what you look at
}

-- Look-at interaction
Config.interact = {
    tickMs = 200,           -- how often the look-at check runs (never every frame)
    maxDistance = 3.0,      -- players / vehicles
    objectDistance = 2.5,   -- ox_target world options
}

-- Contextual keybind hints (above the minimap). `command` = key-mapping command used to read the
-- player's CURRENT key; `key` = fallback label. Set a list to {} to hide those hints.
Config.hints = {
    onFoot = {
        { command = '+inv', key = 'TAB', label = 'Inventory' },
        { command = 'phone', key = 'M', label = 'Phone' },
        { command = '+handsupKey', key = 'H', label = 'Hands up' },
        { command = 'em', key = 'F5', label = 'Emotes' },
    },
    inVehicle = {
        { command = '+speedometer_engine', key = 'LCTRL', label = 'Engine' },
        { command = '+toggleseatbelt', key = 'B', label = 'Seatbelt' },
        { command = '+togglelocks', key = 'L', label = 'Lock' },
        { command = '+toggle_cruise_control', key = 'Y', label = 'Cruise' },
    },
}

-- Status bars (bottom-left)
Config.status = {
    showStress = true,
    showStamina = true,
}

-- Stress (ported from qbx_hud so robberies / medical / keys keep working)
Config.stress = {
    enabled = true,
    disableForLEO = true,
    speedKmh = 180,            -- buckled speeding threshold (km/h)
    speedKmhUnbuckled = 120,   -- unbuckled speeding threshold (km/h)
    shootingChance = 0.1,      -- chance per shot to gain stress
    minForShaking = 50,
    whitelistedWeapons = { `weapon_petrolcan`, `weapon_hazardcan`, `weapon_fireextinguisher` },
}

-- Chat
Config.chat = {
    rpRange = 20.0,            -- normal typed chat = local RP chat within this range
    meRange = 20.0,            -- /me /do range
    deptJobs = {               -- /dept is shared between these job TYPES
        leo = true,
        ems = true,
    },
}

-- Give cash
Config.giveCash = {
    max = 100000,
    range = 3.0,
}
