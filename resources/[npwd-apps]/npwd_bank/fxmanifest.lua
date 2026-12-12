fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'npwd_bank'
description 'Bank app for NPWD - accounts, transactions, transfers and fines (uses Renewed-Banking)'
version '1.0.0'

dependencies {
    'ox_lib',
    'oxmysql',
    'qbx_core',
    'Renewed-Banking',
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

-- NPWD loads web/dist/remoteEntry.js from this resource (UI source: _source/npwd_bank_web)
ui_page 'web/dist/index.html'

files {
    'web/dist/index.html',
    'web/dist/*.js',
}
