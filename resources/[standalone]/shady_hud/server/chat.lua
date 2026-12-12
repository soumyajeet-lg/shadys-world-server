-- Tagged RP chat.
--   (typed text) -> RP     local, within Config.chat.rpRange
--   /me          -> ME     (qbx_core command; patched to also post here)
--   /do          -> DO     local
--   /ooc         -> OOC    (qbx_core command; patched to use these tags)
--   /r           -> RADIO  everyone on your current radio channel
--   /dept        -> DEPT   on-duty police + EMS
-- Messages use the `shady` template from the chat theme: args = { TAG, author, text }.

local function charName(src)
    local player = exports.qbx_core:GetPlayer(src)
    local ci = player and player.PlayerData.charinfo
    if ci and ci.firstname then return ('%s %s'):format(ci.firstname, ci.lastname or '') end
    return GetPlayerName(src) or ('ID %s'):format(src)
end

local function playersInRange(src, range)
    local ped = GetPlayerPed(src)
    if ped == 0 then return { src } end
    local coords = GetEntityCoords(ped)
    local bucket = GetPlayerRoutingBucket(src)
    local list = {}
    for _, id in ipairs(GetPlayers()) do
        id = tonumber(id)
        local p = GetPlayerPed(id)
        if p ~= 0 and GetPlayerRoutingBucket(id) == bucket and #(GetEntityCoords(p) - coords) <= range then
            list[#list + 1] = id
        end
    end
    return list
end

local function send(targets, tag, author, text)
    local msg = { templateId = 'shady', args = { tag, author, text } }
    if type(targets) == 'table' then
        for _, id in ipairs(targets) do TriggerClientEvent('chat:addMessage', id, msg) end
    else
        TriggerClientEvent('chat:addMessage', targets, msg)
    end
end

local function clean(text)
    text = tostring(text or ''):gsub('[%z\1-\31]', ' '):gsub('^%s+', ''):gsub('%s+$', '')
    if #text > 300 then text = text:sub(1, 300) end
    return text
end

exports('sendTagged', send)
exports('playersInRange', playersInRange)
exports('charName', charName)

-- plain typed chat -> local RP chat
exports.chat:registerMessageHook(function(source, outMessage, hookRef)
    source = tonumber(source)
    if not source or source <= 0 then return end
    local text = clean(outMessage.args and outMessage.args[2])
    if text == '' then return hookRef.cancel() end
    hookRef.updateMessage({ templateId = 'shady', args = { 'RP', charName(source), text } })
    hookRef.setRouting(playersInRange(source, Config.chat.rpRange))
end)

lib.addCommand('do', {
    help = 'Describe something around you (local)',
    params = { { name = 'text', type = 'longString', help = 'What others see' } },
}, function(source, args)
    local text = clean(args.text)
    if text == '' then return end
    send(playersInRange(source, Config.chat.meRange), 'DO', charName(source), text)
end)

lib.addCommand('r', {
    help = 'Talk on your current radio channel (text)',
    params = { { name = 'text', type = 'longString', help = 'Message' } },
}, function(source, args)
    local text = clean(args.text)
    local channel = Player(source).state.radioChannel or 0
    if text == '' then return end
    if channel == 0 then
        return exports.qbx_core:Notify(source, 'You are not on a radio channel.', 'error')
    end
    local list = {}
    for _, id in ipairs(GetPlayers()) do
        id = tonumber(id)
        if (Player(id).state.radioChannel or 0) == channel then list[#list + 1] = id end
    end
    send(list, 'RADIO', ('%s · CH %s'):format(charName(source), channel), text)
end)

lib.addCommand('dept', {
    help = 'Department chat for on-duty police and EMS',
    params = { { name = 'text', type = 'longString', help = 'Message' } },
}, function(source, args)
    local text = clean(args.text)
    local player = exports.qbx_core:GetPlayer(source)
    local job = player and player.PlayerData.job
    if text == '' then return end
    if not job or not Config.chat.deptJobs[job.type] or not job.onduty then
        return exports.qbx_core:Notify(source, 'Only on-duty emergency services can use /dept.', 'error')
    end
    local list = {}
    for _, id in ipairs(GetPlayers()) do
        id = tonumber(id)
        local p = exports.qbx_core:GetPlayer(id)
        local j = p and p.PlayerData.job
        if j and Config.chat.deptJobs[j.type] and j.onduty then list[#list + 1] = id end
    end
    send(list, 'DEPT', ('%s · %s'):format((job.label or job.name):upper(), charName(source)), text)
end)
