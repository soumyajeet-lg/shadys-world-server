-- F9: 1 = full HUD, 2 = essential (no top-right stats / hints), 3 = hidden (no HUD, radar or chat)
HudMode = GetResourceKvpInt('shady_hud:mode')
if HudMode < 1 or HudMode > 3 then HudMode = 1 end

local NAMES = { 'Full HUD', 'Essential HUD', 'Hidden HUD' }

local function applyChat()
    -- the system chat has a 'toggleChat' command with explicit states
    ExecuteCommand(HudMode == 3 and 'toggleChat hidden' or 'toggleChat whenactive')
end

function ApplyHudMode(showToast)
    UI.set('mode', HudMode)
    -- never show the radar on the character-selection screen
    DisplayRadar(HudMode ~= 3 and LocalPlayer.state.isLoggedIn == true)
    applyChat()
    TriggerEvent('shady_hud:mode', HudMode) -- speedometer listens to this
    if showToast then UI.toast(NAMES[HudMode]) end
end

lib.addKeybind({
    name = 'shady_hud_cycle',
    description = 'HUD: full / essential / hidden',
    defaultKey = Config.keys.hudCycle,
    onPressed = function()
        HudMode = HudMode % 3 + 1
        SetResourceKvpInt('shady_hud:mode', HudMode)
        ApplyHudMode(true)
    end,
})

-- The system chat binds its own 'toggleChat' to L by default, which collides with vehicle lock.
-- Re-apply our chat state right after L so locking a car never hides/pins the chat.
lib.addKeybind({
    name = 'shady_hud_chatguard',
    description = 'HUD: keep chat state when pressing L (leave on L)',
    defaultKey = 'L',
    onPressed = function()
        SetTimeout(50, applyChat)
    end,
})

CreateThread(function()
    Wait(1500)
    ApplyHudMode(false)
end)

RegisterNetEvent('QBCore:Client:OnPlayerLoaded', function()
    SetTimeout(1000, function() ApplyHudMode(false) end)
end)
RegisterNetEvent('QBCore:Client:OnPlayerUnload', function()
    DisplayRadar(false)
end)

-- hide the page while the pause menu is open
CreateThread(function()
    local paused = false
    while true do
        local p = IsPauseMenuActive()
        if p ~= paused then
            paused = p
            UI.set('paused', p)
        end
        Wait(p and 250 or 500)
    end
end)

exports('getMode', function() return HudMode end)
