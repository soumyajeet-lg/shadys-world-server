[CUSTOM/DISABLED] Resources in this folder are NOT started (server.cfg never ensures [disabled]).

- qbx_hud         replaced by [standalone]/shady_hud (HUD + stress events hud:server:GainStress /
                  hud:server:RelieveStress / hud:client:UpdateStress are provided by shady_hud)
- qbx_chat_theme  replaced by the chat theme inside shady_hud (theme/chat.css)

To restore one, move it back into [qbx] and remove shady_hud from server.cfg.
