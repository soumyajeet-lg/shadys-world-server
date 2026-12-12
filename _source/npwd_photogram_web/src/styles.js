// Scoped (pg-*) styles injected once into NPWD's page.
export const CSS = `
.pg-app{--bg:#0a0b0f;--surface:#15171e;--surface2:#1d2029;--line:rgba(255,255,255,.07);--text:#f1f3f7;--muted:#8d93a1;--accent:#7b61ff;--like:#ff4d67;
  position:relative;height:100%;width:100%;overflow:hidden;background:var(--bg);color:var(--text);display:flex;flex-direction:column;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,sans-serif;font-size:14px;-webkit-font-smoothing:antialiased;user-select:none}
:where(.pg-app *){box-sizing:border-box}
:where(.pg-app button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left}
:where(.pg-app input,.pg-app textarea){font:inherit;color:inherit}
.pg-body{position:relative;flex:1;min-height:0}
.pg-screen{position:absolute;inset:0;display:flex;flex-direction:column;background:var(--bg)}
.pg-slide{animation:pgIn .22s cubic-bezier(.2,.8,.2,1)}
.pg-rise{animation:pgUp .24s cubic-bezier(.2,.8,.2,1)}
@keyframes pgIn{from{transform:translateX(26px);opacity:0}to{transform:none;opacity:1}}
@keyframes pgUp{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}
.pg-scroll{flex:1;overflow-y:auto;scrollbar-width:none}
.pg-scroll::-webkit-scrollbar{display:none}
.pg-center{flex:1;display:grid;place-items:center}
.pg-spinner{width:26px;height:26px;border-radius:50%;border:2.5px solid var(--line);border-top-color:var(--accent);animation:pgSpin .8s linear infinite}
.pg-spin{animation:pgSpin .8s linear infinite}
@keyframes pgSpin{to{transform:rotate(360deg)}}

/* headers */
.pg-top{display:flex;align-items:center;justify-content:space-between;padding:14px 16px 10px;flex:none}
.pg-wordmark{font-size:25px;font-weight:800;letter-spacing:-.03em}
.pg-icon{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--surface);color:var(--muted)}
.pg-icon.flat{background:none;color:var(--text)}
.pg-nav{display:flex;align-items:center;justify-content:space-between;height:50px;padding:0 10px;border-bottom:1px solid var(--line);flex:none}
.pg-nav b{font-size:16px;font-weight:700;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pg-back{width:34px;height:34px;display:grid;place-items:center;color:var(--text)}
.pg-text-btn{padding:6px 6px;font-size:15px;color:var(--text)}
.pg-text-btn.strong{color:var(--accent);font-weight:700}
.pg-text-btn.off{color:var(--muted)}

/* avatar + images */
.pg-avatar{flex:none;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:linear-gradient(135deg,#3a3f52,#262a36);font-weight:700;color:#cfd3dd}
.pg-avatar.ring{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--accent)}
.pg-avatar img{width:100%;height:100%;object-fit:cover;display:block}
.pg-img{position:relative;width:100%;height:100%;background:var(--surface2);overflow:hidden}
.pg-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.pg-img-err{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;color:var(--muted)}

/* post */
.pg-post{margin-bottom:10px}
.pg-post-head{display:flex;align-items:center;padding:8px 14px}
.pg-user{display:flex;align-items:center;gap:10px}
.pg-user b{display:block;font-size:13.5px;font-weight:650}
.pg-user span{display:block;font-size:11.5px;color:var(--muted)}
.pg-media{position:relative;aspect-ratio:1/1;width:100%}
.pg-burst{position:absolute;inset:0;display:grid;place-items:center;color:#fff;pointer-events:none;animation:pgBurst .65s ease forwards}
.pg-burst svg{width:96px;height:96px;filter:drop-shadow(0 6px 20px rgba(0,0,0,.35))}
@keyframes pgBurst{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.1);opacity:1}60%{transform:scale(.95);opacity:1}100%{transform:scale(1);opacity:0}}
.pg-actions{display:flex;gap:14px;padding:9px 13px 4px}
.pg-act{color:var(--text);transition:transform .12s}
.pg-act:active{transform:scale(.85)}
.pg-act.liked{color:var(--like);animation:pgPop .3s ease}
@keyframes pgPop{50%{transform:scale(1.25)}}
.pg-post-body{padding:0 14px 6px}
.pg-likes{display:block;font-size:13.5px;font-weight:700}
.pg-caption{margin:4px 0 0;font-size:13.5px;line-height:1.42;white-space:pre-wrap;word-wrap:break-word;user-select:text}
.pg-caption button{font-weight:700}
.pg-muted-link{margin-top:4px;font-size:13px;color:var(--muted)}
.pg-banner{margin:0 14px 12px;padding:10px 12px;border-radius:12px;background:var(--surface);color:var(--muted);font-size:12.5px;line-height:1.4}
.pg-more{display:block;margin:6px auto 0}

/* skeletons */
.pg-skel{border-radius:10px;background:linear-gradient(90deg,var(--surface),#232734,var(--surface));background-size:200% 100%;animation:pgShimmer 1.2s infinite}
.pg-skel-post{padding:10px 14px}
.pg-skel.s1{height:30px;width:45%;margin-bottom:10px}
.pg-skel.s2{height:260px}
.pg-skel.tile{border-radius:0;aspect-ratio:1/1}
@keyframes pgShimmer{to{background-position:-200% 0}}

/* empty / buttons */
.pg-empty{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:60px 28px;color:var(--muted);font-size:13.5px;line-height:1.4}
.pg-empty b{color:var(--text);font-size:17px}
.pg-empty .pg-btn{margin-top:12px}
.pg-btn{padding:9px 18px;border-radius:10px;background:var(--accent);color:#fff;font-weight:650;font-size:14px;text-align:center;transition:filter .15s,transform .1s}
.pg-btn:active{transform:scale(.97)}
.pg-btn.ghost{background:var(--surface2);color:var(--text)}
.pg-btn.wide{display:block;width:100%;margin-top:14px}
.pg-btn.big{padding:13px;font-size:15px;margin-top:22px}
.pg-btn:disabled{opacity:.5}
.pg-muted{color:var(--muted);font-size:13px}
.pg-muted.center{text-align:center;padding:24px 0}

/* comments */
.pg-comments{padding:4px 14px 14px;border-top:1px solid var(--line)}
.pg-comment{display:flex;gap:10px;padding:10px 0}
.pg-comment-body{flex:1;min-width:0}
.pg-comment-body p{margin:0;font-size:13.5px;line-height:1.4;word-wrap:break-word;user-select:text}
.pg-comment-body p button{font-weight:700}
.pg-comment-body span{display:flex;gap:12px;margin-top:3px;font-size:11.5px;color:var(--muted)}
.pg-del{font-size:11.5px;color:var(--muted);font-weight:600}
.pg-compose-bar{flex:none;display:flex;align-items:center;gap:10px;padding:9px 12px;border-top:1px solid var(--line);background:var(--bg)}
.pg-compose-bar input{flex:1;padding:9px 13px;border-radius:999px;border:1px solid var(--line);background:var(--surface);outline:none;font-size:13.5px;user-select:text}
.pg-send{color:var(--accent);font-weight:700;font-size:14px}
.pg-send.off{color:var(--muted)}

/* action sheet */
.pg-sheet-wrap{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;animation:pgFade .15s ease;z-index:5}
@keyframes pgFade{from{opacity:0}}
.pg-sheet{width:100%;padding:8px 10px 14px;animation:pgUp .2s ease}
.pg-sheet button{display:block;width:100%;padding:15px;margin-top:8px;border-radius:14px;background:var(--surface2);text-align:center;font-size:15px;font-weight:600}
.pg-sheet button.danger{color:var(--like)}

/* explore */
.pg-search{flex:none;display:flex;align-items:center;gap:8px;margin:12px 14px 10px;padding:0 12px;border-radius:12px;background:var(--surface);color:var(--muted)}
.pg-search svg{width:18px;height:18px;flex:none}
.pg-search input{flex:1;padding:10px 0;border:0;background:none;outline:none;font-size:14px;color:var(--text);user-select:text}
.pg-search button{font-size:13px;color:var(--text)}
.pg-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
.pg-grid.dense{grid-auto-flow:dense}
.pg-tile{aspect-ratio:1/1;display:block;width:100%;overflow:hidden}
.pg-tile.big{grid-column:span 2;grid-row:span 2}
.pg-tile:active{opacity:.8}
.pg-users{padding:0 8px}
.pg-user-row{display:flex;align-items:center;gap:12px;width:100%;padding:8px 6px;border-radius:12px}
.pg-user-row:active{background:var(--surface)}
.pg-user-row b{display:block;font-size:14px}
.pg-user-row span{display:block;font-size:12.5px;color:var(--muted)}

/* profile */
.pg-profile{padding:16px 16px 14px}
.pg-profile-row{display:flex;align-items:center;gap:18px}
.pg-stats{flex:1;display:flex;justify-content:space-around;text-align:center}
.pg-stats b{display:block;font-size:17px;font-weight:700}
.pg-stats span{font-size:12px;color:var(--muted)}
.pg-name{margin-top:12px;font-size:14px;font-weight:700}
.pg-bio{margin-top:3px;font-size:13.5px;line-height:1.4;color:#c9ced8;white-space:pre-wrap;word-wrap:break-word}

/* forms */
.pg-form{padding:4px 16px 26px}
.pg-form label{display:block;margin:16px 2px 7px;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
.pg-form label i{font-style:normal;font-weight:500;text-transform:none;letter-spacing:0;opacity:.7}
.pg-form input,.pg-form textarea{display:block;width:100%;padding:11px 13px;border-radius:12px;border:1px solid transparent;background:var(--surface);outline:none;resize:none;font-size:14.5px;user-select:text}
.pg-form input:focus,.pg-form textarea:focus{border-color:rgba(123,97,255,.55)}
.pg-at{display:flex;align-items:center;border-radius:12px;background:var(--surface)}
.pg-at span{padding-left:13px;color:var(--muted);font-weight:600}
.pg-at input{padding-left:4px;background:none}
.pg-hint{margin:5px 2px 0;font-size:11.5px;color:var(--muted)}
.pg-hint.right{text-align:right}
.pg-hint.bad{color:#ff8a98}
.pg-error{margin-top:14px;padding:10px 12px;border-radius:12px;background:rgba(255,77,103,.12);color:#ff8a98;font-size:13px}
.pg-form-avatar{display:flex;justify-content:center;padding:14px 0 2px}
.pg-welcome{flex:none;text-align:center;padding:30px 26px 4px}
.pg-welcome h1{margin:14px 0 6px;font-size:23px;font-weight:800;letter-spacing:-.02em}
.pg-welcome p{margin:0;color:var(--muted);font-size:14px;line-height:1.4}
.pg-logo-tile{width:64px;height:64px;margin:0 auto;border-radius:18px;display:grid;place-items:center;background:var(--accent)}
.pg-preview{aspect-ratio:1/1;margin-top:12px;border-radius:16px;overflow:hidden;background:var(--surface)}
.pg-preview-empty{height:100%;display:grid;place-items:center;padding:30px;text-align:center;color:var(--muted);font-size:13px}
.pg-gallery{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.pg-gallery-item{aspect-ratio:1/1;border-radius:8px;overflow:hidden;outline:2px solid transparent;outline-offset:-2px}
.pg-gallery-item.on{outline-color:var(--accent)}

/* tab bar + toast */
.pg-tabs{flex:none;display:flex;justify-content:space-around;align-items:center;height:54px;border-top:1px solid var(--line);background:rgba(10,11,15,.96)}
.pg-tabs button{width:52px;height:44px;display:grid;place-items:center;color:var(--muted);transition:color .15s}
.pg-tabs button.on{color:var(--text)}
.pg-toast{position:absolute;left:50%;bottom:70px;transform:translateX(-50%);padding:9px 16px;border-radius:999px;background:rgba(40,43,54,.96);font-size:13px;font-weight:600;white-space:nowrap;animation:pgUp .2s ease;z-index:10}
`;
