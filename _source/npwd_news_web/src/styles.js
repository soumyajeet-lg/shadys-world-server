// Scoped (nw-*) styles injected once into NPWD's page.
export const CSS = `
.nw-app{--bg:#0b0d12;--surface:#151922;--surface2:#1c212c;--line:rgba(255,255,255,.07);--text:#eef1f6;--muted:#8b93a3;--accent:#ff4d50;--blue:#4da3ff;
  position:relative;height:100%;width:100%;overflow:hidden;background:var(--bg);color:var(--text);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;user-select:none}
:where(.nw-app *){box-sizing:border-box}
:where(.nw-app button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left}
.nw-screen{position:absolute;inset:0;display:flex;flex-direction:column}
.nw-slide{animation:nwIn .22s cubic-bezier(.2,.8,.2,1)}
@keyframes nwIn{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}

.nw-head{padding:18px 18px 10px;background:linear-gradient(var(--bg) 85%,rgba(11,13,18,0))}
.nw-date{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.nw-title-row{display:flex;align-items:center;justify-content:space-between;margin-top:2px}
.nw-title-row h1{margin:0;font-size:32px;font-weight:800;letter-spacing:-.02em}
.nw-icon-btn{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--surface);color:var(--muted)}
.nw-icon-btn:active{transform:scale(.94)}
.nw-spin{animation:nwSpin .8s linear infinite}
@keyframes nwSpin{to{transform:rotate(360deg)}}

.nw-chips{display:flex;gap:6px;overflow-x:auto;margin:12px -18px 0;padding:0 18px 2px;scrollbar-width:none}
.nw-chips::-webkit-scrollbar{display:none}
.nw-chips.wrap{flex-wrap:wrap;margin:0;padding:0;overflow:visible}
.nw-chip{flex:none;padding:6px 13px;border-radius:999px;background:var(--surface);color:var(--muted);font-size:13px;font-weight:600;transition:background .15s,color .15s}
.nw-chip.active{background:var(--text);color:#0b0d12}

.nw-scroll{flex:1;overflow-y:auto;padding:4px 16px 0;scrollbar-width:none}
.nw-scroll::-webkit-scrollbar{display:none}

.nw-tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--blue)}
.nw-tag-breaking{color:#fff;background:var(--accent);padding:2px 7px;border-radius:5px}
.nw-meta{margin-top:6px;font-size:12px;color:var(--muted)}

.nw-hero{display:block;width:100%;border-radius:18px;overflow:hidden;background:var(--surface);margin-bottom:14px;transition:transform .12s}
.nw-hero:active,.nw-row:active{transform:scale(.985)}
.nw-hero.breaking{box-shadow:inset 0 0 0 1.5px rgba(255,77,80,.55)}
.nw-hero-img{height:150px;background:#222 center/cover no-repeat}
.nw-hero-body{padding:14px 15px 15px}
.nw-hero h2{margin:7px 0 6px;font-size:20px;line-height:1.22;font-weight:750;letter-spacing:-.01em}
.nw-hero p{margin:0;font-size:14px;line-height:1.45;color:#b9c0cc;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}

.nw-list{border-radius:16px;background:var(--surface);overflow:hidden}
.nw-row{display:flex;gap:12px;align-items:center;width:100%;padding:13px 14px;border-bottom:1px solid var(--line);transition:transform .12s}
.nw-row:last-child{border-bottom:0}
.nw-row-text{flex:1;min-width:0}
.nw-row h3{margin:4px 0 0;font-size:15px;line-height:1.3;font-weight:650;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.nw-thumb{flex:none;width:64px;height:64px;border-radius:10px;background:#222 center/cover no-repeat}

.nw-skel{height:74px;margin:10px 14px;border-radius:10px;background:linear-gradient(90deg,var(--surface2),#252b37,var(--surface2));background-size:200% 100%;animation:nwShimmer 1.2s infinite}
.nw-skel.tall{height:160px;margin:0 0 14px}
@keyframes nwShimmer{to{background-position:-200% 0}}

.nw-empty{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:70px 26px;color:var(--muted);font-size:14px;line-height:1.4}
.nw-empty b{color:var(--text);font-size:17px}
.nw-empty button{margin-top:10px}

.nw-btn-ghost{padding:9px 16px;border-radius:12px;background:var(--surface);font-size:14px;font-weight:600;color:var(--blue)}
.nw-btn-ghost.danger{color:var(--accent);width:100%;text-align:center}
.nw-btn-ghost:disabled{opacity:.5}
.nw-more{display:block;margin:14px auto 0}
.nw-btn{padding:9px 16px;border-radius:12px;font-weight:700;font-size:14px}
.nw-btn.danger{background:var(--accent);color:#fff}

.nw-fab{position:absolute;right:16px;bottom:18px;display:flex;align-items:center;gap:6px;padding:12px 18px 12px 14px;border-radius:999px;background:var(--text);color:#0b0d12;font-weight:700;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.45);transition:transform .12s}
.nw-fab:active{transform:scale(.95)}

.nw-nav{display:flex;align-items:center;height:52px;padding:0 12px;border-bottom:1px solid var(--line);flex:none}
.nw-nav.split{justify-content:space-between}
.nw-nav b{font-size:16px}
.nw-back{display:flex;align-items:center;gap:6px;color:var(--blue);font-size:16px;font-weight:500;padding:6px 4px}
.nw-publish{color:var(--blue);font-size:16px;font-weight:700;padding:6px 4px}
.nw-publish.off{color:var(--muted)}

.nw-article{padding:16px 4px 30px}
.nw-article h1{margin:10px 0 14px;font-size:25px;line-height:1.2;font-weight:800;letter-spacing:-.015em}
.nw-article p{font-size:15.5px;line-height:1.6;color:#d3d8e1;margin:0 0 14px;user-select:text;white-space:pre-wrap;word-wrap:break-word}
.nw-byline{display:flex;align-items:center;gap:10px;padding-bottom:16px;margin-bottom:16px;border-bottom:1px solid var(--line)}
.nw-byline b{display:block;font-size:14px}
.nw-byline span{font-size:12px;color:var(--muted)}
.nw-avatar{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--surface2);font-weight:700;color:var(--blue)}
.nw-article-img{display:block;width:100%;border-radius:14px;margin:0 0 16px;background:#222}
.nw-danger-zone{margin-top:26px;padding-top:16px;border-top:1px solid var(--line)}
.nw-confirm{display:flex;flex-direction:column;gap:10px;font-size:14px;color:var(--muted);text-align:center}
.nw-confirm div{display:flex;gap:8px;justify-content:center}

.nw-form{padding-top:8px;padding-bottom:30px}
.nw-form label{display:block;margin:16px 2px 7px;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
.nw-form label i{font-style:normal;font-weight:500;text-transform:none;letter-spacing:0;opacity:.7}
.nw-form input,.nw-form textarea{width:100%;padding:12px 13px;border-radius:12px;border:1px solid transparent;background:var(--surface);color:var(--text);font:inherit;font-size:15px;outline:none;resize:none;user-select:text}
.nw-form input:focus,.nw-form textarea:focus{border-color:rgba(77,163,255,.5)}
.nw-form textarea{line-height:1.5}
.nw-count,.nw-hint{margin:5px 2px 0;font-size:11.5px;color:var(--muted);text-align:right}
.nw-hint{text-align:left}
.nw-toggle{display:flex;align-items:center;gap:12px;width:100%;margin-top:18px;padding:13px 14px;border-radius:14px;background:var(--surface)}
.nw-toggle div{flex:1}
.nw-toggle b{display:block;font-size:15px}
.nw-toggle span{font-size:12px;color:var(--muted)}
.nw-toggle i{flex:none;position:relative;width:46px;height:28px;border-radius:999px;background:#3a404c;transition:background .2s}
.nw-toggle i::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}
.nw-toggle.on i{background:var(--accent)}
.nw-toggle.on i::after{transform:translateX(18px)}
.nw-error{margin-top:14px;padding:11px 13px;border-radius:12px;background:rgba(255,77,80,.12);color:#ff8a8c;font-size:13.5px}
`;
