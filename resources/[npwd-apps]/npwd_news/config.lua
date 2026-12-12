Config = {}

-- Jobs that can publish. minGrade = lowest grade allowed to post,
-- breakingMinGrade = lowest grade allowed to post BREAKING news (alerts every phone).
-- Bosses (isboss grades) of these jobs can also delete anyone's story.
Config.jobs = {
    reporter = { minGrade = 0, breakingMinGrade = 1 },
}

-- Reporters must be clocked in (on duty) to publish
Config.requireOnDuty = true

-- Staff with this ace can delete any story (group.admin has it via permissions.cfg)
Config.adminAce = 'admin'

-- Anti-spam
Config.postCooldown = 60          -- seconds between stories per reporter
Config.breakingCooldown = 300     -- seconds between BREAKING stories server-wide

-- Breaking stories stay pinned at the top of "Top" for this many minutes
Config.breakingPinMinutes = 60

-- Text limits (keep in sync with the app UI)
Config.limits = { titleMin = 8, titleMax = 90, bodyMin = 30, bodyMax = 3000 }

-- Sections a story can be filed under
Config.categories = {
    city = true, crime = true, traffic = true, business = true,
    events = true, sports = true, weather = true,
}

-- Photo links are only accepted from these hosts (https only)
Config.imageHosts = {
    ['i.imgur.com'] = true,
    ['cdn.discordapp.com'] = true,
    ['media.discordapp.net'] = true,
    ['r2.fivemanage.com'] = true,
    ['api.fivemanage.com'] = true,
    ['i.fivemanage.com'] = true,
    ['upcdn.io'] = true,
}

-- Stories per page in the feed
Config.pageSize = 20
