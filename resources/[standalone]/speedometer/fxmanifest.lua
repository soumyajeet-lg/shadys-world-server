fx_version 'cerulean'
game 'gta5'
lua54 'yes'

description 'Realistic vehicle speedometer + Ctrl engine toggle + out-of-fuel handling'
version '1.0.0'

dependency 'ox_lib'

shared_script '@ox_lib/init.lua'

client_scripts {
    'config.lua',
    'client.lua',
}

server_script 'server.lua'

ui_page 'html/index.html'

files {
    'html/index.html',
    'html/style.css',
    'html/app.js',
    'html/sounds/*',
}
