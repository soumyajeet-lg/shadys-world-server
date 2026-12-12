fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'npwd_music'
description 'Music app for NPWD - library, playlists, radio and personal tracks'
version '1.0.0'

dependencies {
    'ox_lib',
    'oxmysql',
    'qbx_core',
}

shared_scripts {
    '@ox_lib/init.lua',
    'config.lua',
}

client_script 'client/client.lua'

server_scripts {
    '@oxmysql/lib/MySQL.lua',
    'server/server.lua',
}

-- NPWD loads web/dist/remoteEntry.js from this resource (UI source: _source/npwd_music_web)
ui_page 'web/dist/index.html'

files {
    'web/dist/index.html',
    'web/dist/*.js',
    -- local audio files referenced in config.lua as 'music/<file>'
    'music/*.mp3',
    'music/*.ogg',
    'music/*.jpg',
    'music/*.png',
    'music/*.webp',
}
