Config = {}

-- Staff with this ace can delete any post or comment
Config.adminAce = 'admin'

-- Anti-spam (seconds)
Config.postCooldown = 30
Config.commentCooldown = 3
Config.profileCooldown = 10
Config.notifyCooldown = 60      -- same actor -> same person -> same kind of alert

-- Limits
Config.limits = {
    usernameMin = 3, usernameMax = 20,   -- a-z 0-9 _ .
    nameMax = 40,
    bioMax = 150,
    captionMax = 300,
    commentMax = 200,
}

-- Paging
Config.feedPageSize = 10
Config.profileGridSize = 60
Config.explorePageSize = 30
Config.exploreDays = 7          -- "popular" window for Explore

-- Images are only accepted from these hosts (https only). NPWD camera uploads go to Fivemanage.
Config.imageHosts = {
    ['i.imgur.com'] = true,
    ['cdn.discordapp.com'] = true,
    ['media.discordapp.net'] = true,
    ['r2.fivemanage.com'] = true,
    ['api.fivemanage.com'] = true,
    ['i.fivemanage.com'] = true,
    ['upcdn.io'] = true,
}

-- Usernames nobody can take
Config.reservedUsernames = {
    admin = true, staff = true, support = true, police = true, lspd = true, ems = true,
    photogram = true, official = true, moderator = true, system = true,
}
