fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'shady_hud'
description "SHADY'S WORLD - minimal HUD, look-at interaction (G), free cursor, chat theme, stress"
version '1.0.0'

dependencies {
    'ox_lib',
    'qbx_core',
    'ox_target',
}

shared_scripts {
    '@ox_lib/init.lua',
    'config.lua',
}

client_scripts {
    '@qbx_core/modules/playerdata.lua',
    'client/nui.lua',
    'client/hud.lua',
    'client/minimap.lua',
    'client/visibility.lua',
    'client/cursor.lua',
    'client/actions.lua',
    'client/interact.lua',
    'client/stress.lua',
}

server_scripts {
    'server/main.lua',
    'server/chat.lua',
}

ui_page 'web/index.html'

files {
    'web/index.html',
    'web/style.css',
    'web/app.js',
    'theme/chat.css',
}

-- Chat look (applies to the system `chat` resource; replaces qbx_chat_theme)
chat_theme 'shady' {
    styleSheet = 'theme/chat.css',
    msgTemplates = {
        -- {0} = tag, {1} = author, {2} = message (all escaped by chat)
        shady = '<div class="sh-msg"><span class="sh-tag sh-tag-{0}">{0}</span><span class="sh-author">{1}</span><span class="sh-text">{2}</span></div>',
        shadySystem = '<div class="sh-msg sh-system"><span class="sh-tag sh-tag-{0}">{0}</span><span class="sh-text">{1}</span></div>',
        default = '<div class="sh-msg"><span class="sh-author">{0}</span><span class="sh-text">{1}</span></div>',
        defaultAlt = '<div class="sh-msg sh-system"><span class="sh-text">{0}</span></div>',
        print = '<div class="sh-msg sh-system"><span class="sh-tag sh-tag-SYS">SYS</span><span class="sh-text">{0}</span></div>',
    },
}
