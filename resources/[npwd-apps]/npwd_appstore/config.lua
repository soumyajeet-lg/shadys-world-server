Config = {}

--[[
  App Store catalog.
  Apps listed here are OPTIONAL: they only appear on a character's home screen once installed.
  Apps NOT listed here (Phone, Messages, Contacts, Camera, Settings, Bank, App Store) are always installed.

  id          NPWD app id. Built-in apps use their UPPERCASE id, external apps use their resource name.
  path        route the "Open" button navigates to
  preinstalled  installed automatically for new characters
  removable   false = cannot be uninstalled
  icon        glyph shown in the store: news, photo, music, bird, cart, calc, note, car, mail
  An external app is only offered while its resource is started.
]]
Config.catalog = {
    {
        id = 'npwd_news', name = 'News', developer = 'City Media Group', category = 'News',
        path = '/npwd_news', color = '#e5383b', icon = 'news', size = '12 MB', rating = 4.6,
        tagline = 'Breaking stories from around the city',
        description = 'Read the latest stories from local reporters: breaking news, traffic, crime, business and events. Breaking stories alert you instantly.',
        preinstalled = true, removable = true, featured = true,
    },
    {
        id = 'npwd_photogram', name = 'Photogram', developer = 'Photogram Inc.', category = 'Social',
        path = '/npwd_photogram', color = '#6c4dff', icon = 'photo', size = '48 MB', rating = 4.7,
        tagline = 'Share moments with the city',
        description = 'Post photos, follow friends, like and comment. Build your profile and discover what is trending in Explore.',
        preinstalled = false, removable = true, featured = true,
    },
    {
        id = 'npwd_music', name = 'Music', developer = 'Soundwave Audio', category = 'Entertainment',
        path = '/npwd_music', color = '#16a34a', icon = 'music', size = '36 MB', rating = 4.8,
        tagline = 'Your soundtrack, anywhere',
        description = 'Stream the city library and live radio, build playlists and keep listening while you walk, drive or work.',
        preinstalled = false, removable = true, featured = true,
    },
    {
        id = 'TWITTER', name = 'Life Invader', developer = 'Life Invader', category = 'Social',
        path = '/twitter', color = '#0ea5e9', icon = 'bird', size = '29 MB', rating = 4.2,
        tagline = 'Say what is happening',
        description = 'Short public posts, replies and retweets. Follow the conversation across the city.',
        preinstalled = false, removable = true,
    },
    {
        id = 'MARKETPLACE', name = 'Marketplace', developer = 'Local Listings', category = 'Shopping',
        path = '/marketplace', color = '#f44336', icon = 'cart', size = '18 MB', rating = 4.3,
        tagline = 'Buy and sell locally',
        description = 'List items, cars and services for sale and contact sellers directly.',
        preinstalled = false, removable = true,
    },
    {
        id = 'npwd_qbx_garages', name = 'Garage', developer = 'Qbox', category = 'Utilities',
        path = '/npwd_qbx_garages', color = '#3a3a3c', icon = 'car', size = '6 MB', rating = 4.4,
        tagline = 'Find your vehicles',
        description = 'See every vehicle you own, where it is stored and mark it on your GPS.',
        preinstalled = true, removable = true,
    },
    {
        id = 'npwd_qbx_mail', name = 'Mail', developer = 'Qbox', category = 'Productivity',
        path = '/npwd_qbx_mail', color = '#3a3a3c', icon = 'mail', size = '5 MB', rating = 4.1,
        tagline = 'Your inbox',
        description = 'Receive mail from businesses, jobs and the city.',
        preinstalled = true, removable = true,
    },
    {
        id = 'NOTES', name = 'Notes', developer = 'Phone', category = 'Productivity',
        path = '/notes', color = '#f9a825', icon = 'note', size = '2 MB', rating = 4.5,
        tagline = 'Jot it down',
        description = 'Quick notes that stay on your phone.',
        preinstalled = true, removable = true,
    },
    {
        id = 'CALCULATOR', name = 'Calculator', developer = 'Phone', category = 'Utilities',
        path = '/calculator', color = '#9c27b0', icon = 'calc', size = '1 MB', rating = 4.5,
        tagline = 'Quick maths',
        description = 'A simple calculator.',
        preinstalled = true, removable = true,
    },
}
