export const CSS = `
.as-app{--bg:#0b0d12;--surface:#151922;--surface2:#1c212c;--line:rgba(255,255,255,.07);--text:#eef1f6;--muted:#8b93a3;--blue:#4da3ff;
  position:relative;height:100%;width:100%;overflow:hidden;display:flex;flex-direction:column;background:var(--bg);color:var(--text);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;user-select:none}
:where(.as-app *){box-sizing:border-box}
:where(.as-app button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left}
.as-scroll{flex:1;overflow-y:auto;padding:16px 18px 0;scrollbar-width:none}
.as-scroll::-webkit-scrollbar{display:none}
.as-eyebrow{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.as-h1{margin:2px 0 14px;font-size:32px;font-weight:800;letter-spacing:-.02em}
.as-h3{margin:22px 2px 8px;font-size:19px;font-weight:700}
.as-summary{margin:-8px 2px 4px;font-size:13px;color:var(--muted)}

.as-tile{flex:none;display:grid;place-items:center;position:relative;overflow:hidden;box-shadow:0 3px 10px rgba(0,0,0,.3)}
.as-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,0) 55%)}

.as-card{position:relative;border-radius:22px;overflow:hidden;margin-bottom:16px;cursor:pointer;background:var(--c);transition:transform .15s}
.as-card:active{transform:scale(.98)}
.as-card-art{height:150px;display:grid;place-items:center;background:radial-gradient(circle at 30% 20%,rgba(255,255,255,.28),rgba(255,255,255,0) 60%),linear-gradient(160deg,rgba(0,0,0,0),rgba(0,0,0,.35));opacity:.95}
.as-card-body{padding:14px 16px 16px;background:rgba(10,12,18,.55);backdrop-filter:blur(10px)}
.as-card-kicker{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.75}
.as-card h2{margin:4px 0 12px;font-size:21px;line-height:1.2;font-weight:800;letter-spacing:-.01em}
.as-card-foot{display:flex;align-items:center;gap:10px}
.as-card-foot > div:not(.as-tile){flex:1;min-width:0}
.as-card-foot b{display:block;font-size:14px}
.as-card-foot span{display:block;font-size:12px;opacity:.7}

.as-list{border-radius:16px;background:var(--surface);overflow:hidden}
.as-row{display:flex;align-items:center;gap:12px;padding:11px 12px;border-bottom:1px solid var(--line);cursor:pointer;transition:background .15s}
.as-row:last-child{border-bottom:0}
.as-row:hover{background:rgba(255,255,255,.02)}
.as-row-text{flex:1;min-width:0}
.as-row-text b{display:block;font-size:15px;font-weight:650}
.as-row-text span{display:block;margin-top:2px;font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.as-get{flex:none;min-width:68px;padding:6px 0;border-radius:999px;background:rgba(77,163,255,.14);color:var(--blue);font-size:14px;font-weight:800;text-align:center;letter-spacing:.02em;transition:background .15s}
.as-card .as-get{background:rgba(255,255,255,.22);color:#fff}
.as-get:hover{background:rgba(77,163,255,.24)}
.as-get.large{min-width:84px;padding:7px 0;background:var(--blue);color:#fff}
.as-ring{flex:none;width:68px;display:grid;place-items:center}
.as-ring.large{width:84px;justify-items:start}

.as-search{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;background:var(--surface);color:var(--muted)}
.as-search input{flex:1;border:0;outline:0;background:none;color:var(--text);font:inherit;font-size:15px;user-select:text}
.as-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.as-chips button{padding:8px 14px;border-radius:999px;background:var(--surface);font-size:13.5px;font-weight:600;color:var(--blue)}
.as-empty{padding:40px 10px;text-align:center;color:var(--muted);font-size:14px}
.as-empty.big{display:flex;flex-direction:column;gap:6px;margin:auto}
.as-empty.big b{color:var(--text);font-size:17px}

.as-tabs{flex:none;display:grid;grid-template-columns:repeat(3,1fr);padding:6px 10px 4px;border-top:1px solid var(--line);background:rgba(11,13,18,.92);backdrop-filter:blur(14px)}
.as-tabs button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 0;color:var(--muted);font-size:10.5px;font-weight:600}
.as-tabs button.on{color:var(--blue)}

.as-slide{animation:asIn .22s cubic-bezier(.2,.8,.2,1)}
@keyframes asIn{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}
.as-detail{flex:1;overflow-y:auto;padding:8px 18px 24px;scrollbar-width:none}
.as-back{display:flex;align-items:center;gap:6px;padding:8px 2px;color:var(--blue);font-size:16px}
.as-detail-head{display:flex;gap:16px;align-items:center;margin-top:8px}
.as-detail-head h1{margin:0;font-size:24px;font-weight:800}
.as-detail-head span{font-size:13px;color:var(--muted)}
.as-info{display:grid;grid-template-columns:repeat(4,1fr);margin:20px 0 14px;padding:12px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.as-info div{display:flex;flex-direction:column;align-items:center;gap:3px;border-right:1px solid var(--line);text-align:center}
.as-info div:last-child{border-right:0}
.as-info span{font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.as-info b{font-size:16px;font-weight:700}
.as-stars{display:flex;gap:1px;color:var(--muted)}
.as-desc{margin:0;font-size:14.5px;line-height:1.55;color:#cfd5df}
.as-remove{margin-top:26px}
.as-remove > button{width:100%;padding:12px;border-radius:14px;background:var(--surface);color:#ff5a5f;font-weight:600;text-align:center}
.as-confirm{display:flex;flex-direction:column;gap:12px;padding:14px;border-radius:14px;background:var(--surface);font-size:13.5px;color:var(--muted);text-align:center}
.as-confirm div{display:flex;gap:8px;justify-content:center}
.as-confirm button{padding:9px 18px;border-radius:11px;font-weight:700}
.as-confirm .ghost{background:var(--surface2);color:var(--text)}
.as-confirm .danger{background:#ff5a5f;color:#fff}

.as-loading{flex:1;display:grid;place-items:center}
.as-spinner{width:26px;height:26px;border-radius:50%;border:2.5px solid var(--line);border-top-color:var(--blue);animation:asSpin .8s linear infinite}
@keyframes asSpin{to{transform:rotate(360deg)}}
.as-toast{position:absolute;left:50%;bottom:74px;transform:translateX(-50%);max-width:88%;padding:10px 16px;border-radius:14px;background:rgba(30,34,44,.96);font-size:13px;font-weight:500;box-shadow:0 10px 30px rgba(0,0,0,.45);animation:asToast .2s ease;white-space:nowrap}
@keyframes asToast{from{opacity:0;transform:translate(-50%,8px)}}
`;
