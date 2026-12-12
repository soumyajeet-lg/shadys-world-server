-- ` (key under Esc): free cursor. You keep walking (input is kept); the mouse moves the cursor,
-- hold RIGHT mouse to look around. Press ` again or Esc to release.
CursorActive = false
MenuOpen = false -- set by interact.lua

local function focusState()
    local focus = CursorActive or MenuOpen
    SetNuiFocus(focus, focus)
    -- keep game input for the free cursor (walk while clicking); the G menu takes full focus
    SetNuiFocusKeepInput(CursorActive and not MenuOpen)
end
FocusState = focusState

function SetCursor(state)
    if CursorActive == state then return end
    CursorActive = state
    UI.set('cursor', state)
    focusState()
    if not state then return end

    CreateThread(function()
        while CursorActive do
            -- never shoot / punch / open the pause menu while using the cursor
            DisablePlayerFiring(cache.playerId, true)
            DisableControlAction(0, 24, true)   -- attack
            DisableControlAction(0, 257, true)  -- attack 2
            DisableControlAction(0, 140, true)  -- melee
            DisableControlAction(0, 141, true)
            DisableControlAction(0, 142, true)
            DisableControlAction(0, 199, true)  -- pause
            DisableControlAction(0, 200, true)  -- pause alternate (Esc)
            if not IsDisabledControlPressed(0, 25) then   -- right mouse not held -> freeze camera
                DisableControlAction(0, 1, true)
                DisableControlAction(0, 2, true)
                DisableControlAction(0, 25, true)
            end
            if IsDisabledControlJustPressed(0, 200) then
                SetCursor(false)
            end
            Wait(0)
        end
    end)
end

lib.addKeybind({
    name = 'shady_hud_cursor',
    description = 'HUD: free cursor',
    defaultKey = Config.keys.cursor,
    onPressed = function()
        if MenuOpen or IsPauseMenuActive() then return end
        SetCursor(not CursorActive)
    end,
})

RegisterNUICallback('cursorOff', function(_, cb)
    SetCursor(false)
    cb(1)
end)
