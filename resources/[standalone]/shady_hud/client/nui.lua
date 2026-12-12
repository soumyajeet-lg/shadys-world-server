-- Batched, change-only NUI updates.
-- UI.set('cash', 120) only sends when the value changed, and all changes made in the same tick
-- go to the page in ONE message.
UI = {}

local current = {}
local pending = {}
local scheduled = false

local function flush()
    scheduled = false
    if next(pending) == nil then return end
    SendNUIMessage({ action = 'set', data = pending })
    pending = {}
end

function UI.set(key, value)
    if current[key] == value then return end
    current[key] = value
    pending[key] = value
    if not scheduled then
        scheduled = true
        SetTimeout(0, flush)
    end
end

-- tables are compared by a cheap signature
function UI.setTable(key, value, signature)
    local sigKey = key .. '__sig'
    if current[sigKey] == signature then return end
    current[sigKey] = signature
    pending[key] = value
    if not scheduled then
        scheduled = true
        SetTimeout(0, flush)
    end
end

function UI.get(key)
    return current[key]
end

function UI.send(action, data)
    SendNUIMessage({ action = action, data = data })
end

function UI.toast(text)
    SendNUIMessage({ action = 'toast', data = text })
end
