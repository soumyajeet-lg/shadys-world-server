fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'npwd_appstore'
description 'App Store for NPWD - install / remove optional phone apps per character'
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

-- NPWD loads web/dist/remoteEntry.js from this resource (UI source: _source/npwd_appstore_web)
ui_page 'web/dist/index.html'

files {
    'web/dist/index.html',
    'web/dist/*.js',
}
