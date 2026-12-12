-- Minimap: hide GTA's built-in health/armour strip, and tell the page where the minimap is on screen
-- so the frame, street label and status bars line up with it at any resolution / safe-zone.

local function hideNativeBars()
    local scaleform = RequestScaleformMovie('minimap')
    local timeout = GetGameTimer() + 3000
    while not HasScaleformMovieLoaded(scaleform) and GetGameTimer() < timeout do Wait(0) end
    if not HasScaleformMovieLoaded(scaleform) then return end
    SetBigmapActive(true, false)
    Wait(0)
    SetBigmapActive(false, false)
    BeginScaleformMovieMethod(scaleform, 'SETUP_HEALTH_ARMOUR')
    ScaleformMovieMethodAddParamInt(3) -- 3 = hidden
    EndScaleformMovieMethod()
end

local function getAnchor()
    local safezone = GetSafeZoneSize()
    local aspect = GetAspectRatio(false)
    local resX, resY = GetActiveScreenResolution()
    local xscale, yscale = 1.0 / resX, 1.0 / resY
    local safeOffset = math.abs(safezone - 1.0) * 10
    local a = {}
    a.width = xscale * (resX / (4 * aspect))
    a.height = yscale * (resY / 5.674)
    a.left = xscale * (resX * (0.05 * safeOffset))
    a.bottom = 1.0 - yscale * (resY * (0.05 * safeOffset))
    return a
end

local function sendAnchor()
    local a = getAnchor()
    UI.setTable('minimap', {
        left = a.left, bottom = a.bottom, width = a.width, height = a.height,
    }, ('%.4f|%.4f|%.4f|%.4f'):format(a.left, a.bottom, a.width, a.height))
end

CreateThread(function()
    hideNativeBars()
    sendAnchor()
    local lastRes
    while true do
        Wait(3000) -- resolution / safe-zone can change from the settings menu
        local x, y = GetActiveScreenResolution()
        local key = x .. 'x' .. y .. ':' .. GetSafeZoneSize()
        if key ~= lastRes then
            lastRes = key
            sendAnchor()
        end
    end
end)

AddEventHandler('playerSpawned', function()
    SetTimeout(1000, hideNativeBars)
end)
RegisterNetEvent('QBCore:Client:OnPlayerLoaded', function()
    SetTimeout(1500, hideNativeBars)
end)
