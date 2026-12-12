-- Bridges the Photogram app (web/dist, running inside NPWD) to the server.
-- The app calls fetch('https://npwd_photogram/<name>') -> these NUI callbacks.

local actions = {
    'getMe', 'saveProfile', 'getProfile', 'toggleFollow', 'searchUsers',
    'getFeed', 'getExplore', 'getPost', 'createPost', 'deletePost', 'setLike',
    'addComment', 'deleteComment', 'getGallery',
}

for _, name in ipairs(actions) do
    RegisterNUICallback(name, function(data, cb)
        local result = lib.callback.await('npwd_photogram:server:' .. name, false, data)
        cb(result or { ok = false, error = 'No response from server.' })
    end)
end

local function hasPhone()
    local ok, result = pcall(function() return exports.qbx_npwd:HasPhone() end)
    return not ok or result
end

-- likes / comments / follows on your content
RegisterNetEvent('npwd_photogram:client:notify', function(data)
    if type(data) ~= 'table' or not hasPhone() then return end
    pcall(function()
        exports.npwd:createNotification({
            notisId = ('npwd_photogram:%s:%d'):format(tostring(data.kind), GetGameTimer()),
            appId = 'npwd_photogram',
            content = data.content,
            secondaryTitle = 'Photogram',
            keepOpen = false,
            duration = 5000,
            path = '/npwd_photogram',
        })
    end)
end)
