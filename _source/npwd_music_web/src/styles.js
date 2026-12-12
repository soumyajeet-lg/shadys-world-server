// Scoped (mu-*) styles injected once into NPWD's page.
export const CSS = `
.mu-app{--bg:#0b0d12;--surface:#151922;--surface2:#1c212c;--line:rgba(255,255,255,.07);--text:#eef1f6;--muted:#8b93a3;--accent:#22c55e;--red:#ff5a5f;
  position:relative;height:100%;width:100%;overflow:hidden;display:flex;flex-direction:column;background:var(--bg);color:var(--text);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;user-select:none}
:where(.mu-app *){box-sizing:border-box}
:where(.mu-app button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left}
:where(.mu-app button:disabled){opacity:.35;cursor:default}
.mu-app svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none}

.mu-body{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none}
.mu-body::-webkit-scrollbar{display:none}
.mu-page{padding:16px 16px 18px}
.mu-slide{animation:muIn .22s cubic-bezier(.2,.8,.2,1)}
@keyframes muIn{from{transform:translateX(22px);opacity:0}to{transform:none;opacity:1}}
.mu-loading{height:100%;display:grid;place-items:center}

.mu-h1{margin:4px 0 14px;font-size:28px;font-weight:800;letter-spacing:-.02em}
.mu-h1-row{display:flex;align-items:center;justify-content:space-between}
.mu-h2{margin:22px 0 10px;font-size:18px;font-weight:750;letter-spacing:-.01em}
.mu-h2-row{display:flex;align-items:baseline;justify-content:space-between}
.mu-link{color:var(--accent);font-size:14px;font-weight:600}

.mu-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mu-tile{display:flex;align-items:center;gap:10px;height:54px;padding-right:8px;border-radius:10px;background:var(--surface);overflow:hidden;transition:background .15s}
.mu-tile:hover{background:var(--surface2)}
.mu-tile .mu-art{border-radius:0 !important;height:54px !important;width:54px !important}
.mu-tile span{font-size:13px;font-weight:650;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}

.mu-carousel{display:flex;gap:12px;overflow-x:auto;margin:0 -16px;padding:0 16px 4px;scrollbar-width:none}
.mu-carousel::-webkit-scrollbar{display:none}
.mu-card{flex:none;width:118px}
.mu-card b{display:block;margin-top:8px;font-size:13px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-card span{display:block;margin-top:2px;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.mu-art{display:grid;place-items:center;object-fit:cover;flex:none;color:rgba(255,255,255,.85);background:#222}
.mu-art.gen svg{width:42%;height:42%;stroke-width:1.6}
.mu-art.liked{border-radius:8px;background:linear-gradient(140deg,#5b5cf0,#a7f3d0);color:#fff}
.mu-art.links{border-radius:8px;background:linear-gradient(140deg,#0ea5e9,#1e293b);color:#fff}
.mu-art.big{width:150px;height:150px;border-radius:14px}
.mu-art.big svg{width:56px;height:56px}
.mu-art.liked svg{fill:currentColor}

.mu-list{display:flex;flex-direction:column}
.mu-row{display:flex;align-items:center;gap:4px;border-radius:10px}
.mu-row-main{flex:1;min-width:0;display:flex;align-items:center;gap:12px;padding:7px 4px;border-radius:10px;transition:background .15s}
.mu-row-main.pad{padding:8px 4px}
.mu-row-main:hover{background:rgba(255,255,255,.03)}
.mu-row-text{flex:1;min-width:0}
.mu-row-text b{display:block;font-size:14.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-row-text span{display:block;margin-top:2px;font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-row.active .mu-row-text b{color:var(--accent)}
.mu-idx{width:18px;text-align:center;font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.mu-eq{display:inline-flex;gap:2px;align-items:flex-end;height:12px}
.mu-eq b{width:3px;background:var(--accent);border-radius:1px;animation:muEq .9s ease-in-out infinite}
.mu-eq b:nth-child(2){animation-delay:-.3s}.mu-eq b:nth-child(3){animation-delay:-.6s}
@keyframes muEq{0%,100%{height:3px}50%{height:12px}}

.mu-icon{width:36px;height:36px;display:grid;place-items:center;border-radius:50%;color:var(--muted);position:relative;transition:color .15s,background .15s}
.mu-icon:hover{color:var(--text)}
.mu-icon.on{color:var(--accent)}
.mu-icon sup{position:absolute;top:3px;right:4px;font-size:9px;font-weight:800;color:var(--accent)}
.mu-icon.big{width:44px;height:44px}
.mu-icon.xl svg{width:30px;height:30px}
.mu-icon.like.on{color:var(--accent)}
.mu-icon.like.on svg{fill:currentColor}
.mu-round{width:36px;height:36px;display:grid;place-items:center;border-radius:50%;background:var(--surface)}

.mu-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.mu-pill{display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;background:var(--surface);font-size:13.5px;font-weight:600}
.mu-pill svg{width:18px;height:18px}

.mu-search{display:flex;align-items:center;gap:8px;padding:0 12px;margin-bottom:12px;border-radius:12px;background:var(--surface);color:var(--muted)}
.mu-search svg{width:18px;height:18px}
.mu-search input{flex:1;height:42px;border:0;outline:none;background:none;color:var(--text);font:inherit;font-size:15px;user-select:text}

.mu-topbar{display:flex;justify-content:space-between;align-items:center;margin:-6px -6px 0}
.mu-back{display:flex;align-items:center;gap:4px;color:var(--text);font-size:15px;font-weight:600;padding:6px}
.mu-hero{display:flex;flex-direction:column;align-items:center;text-align:center;padding:6px 0 14px}
.mu-hero h1{margin:14px 0 2px;font-size:22px;font-weight:800;letter-spacing:-.01em}
.mu-hero span{font-size:13px;color:var(--muted)}
.mu-hero-btns{display:flex;align-items:center;gap:14px;margin-top:12px}
.mu-play{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:#04130a;transition:transform .12s}
.mu-play:active{transform:scale(.94)}
.mu-play svg{width:24px;height:24px;margin-left:2px}

.mu-empty{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:50px 22px;color:var(--muted);font-size:13.5px;line-height:1.45}
.mu-empty b{color:var(--text);font-size:17px}
.mu-empty .mu-pill{margin-top:12px}

/* mini player + tabs */
.mu-mini{position:relative;display:flex;align-items:center;gap:10px;margin:0 8px 6px;padding:7px 6px 7px 7px;border-radius:12px;background:var(--surface2);cursor:pointer;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.mu-mini-text{flex:1;min-width:0}
.mu-mini-text b{display:block;font-size:13.5px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-mini-text span{display:block;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-mini .mu-icon{color:var(--text)}
.mu-mini-bar{position:absolute;left:0;bottom:0;height:2px;background:var(--text);transition:width .4s linear}
.mu-tabs{display:flex;justify-content:space-around;padding:6px 0 10px;border-top:1px solid var(--line);background:rgba(11,13,18,.96)}
.mu-tabs button{display:flex;flex-direction:column;align-items:center;gap:2px;width:80px;font-size:11px;font-weight:600;color:var(--muted)}
.mu-tabs button.active{color:var(--text)}

/* now playing */
.mu-np{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;padding:12px 22px 22px;animation:muUp .25s cubic-bezier(.2,.8,.2,1)}
@keyframes muUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
.mu-np-top{display:flex;align-items:center;justify-content:space-between;text-align:center}
.mu-np-top span{display:block;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.mu-np-top b{font-size:13px}
.mu-np-top .mu-icon{color:var(--text)}
.mu-np-art{flex:1;display:grid;place-items:center;min-height:0}
.mu-np-art .mu-art{box-shadow:0 20px 50px rgba(0,0,0,.5);max-width:100%;max-height:100%}
.mu-np-info{display:flex;align-items:center;gap:10px}
.mu-np-info div{flex:1;min-width:0}
.mu-np-info b{display:block;font-size:21px;font-weight:800;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-np-info span{display:block;margin-top:2px;font-size:14.5px;color:#b8bfcc}
.mu-seek{margin-top:14px}
.mu-times{display:flex;justify-content:space-between;margin-top:4px;font-size:11.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.mu-live{display:flex;align-items:center;gap:7px;margin-top:18px;font-size:12px;font-weight:700;letter-spacing:.1em;color:var(--red)}
.mu-live i{width:8px;height:8px;border-radius:50%;background:var(--red);animation:muPulse 1.2s ease-in-out infinite}
@keyframes muPulse{50%{opacity:.3}}
.mu-controls{display:flex;align-items:center;justify-content:space-between;margin-top:12px}
.mu-controls .mu-icon{color:var(--text)}
.mu-controls .mu-icon.on{color:var(--accent)}
.mu-big-play{width:66px;height:66px;border-radius:50%;display:grid;place-items:center;background:var(--text);color:#0b0d12;transition:transform .12s}
.mu-big-play:active{transform:scale(.94)}
.mu-big-play svg{width:30px;height:30px}
.mu-volume{display:flex;align-items:center;gap:10px;margin-top:18px;color:var(--muted)}
.mu-volume svg{width:18px;height:18px}

.mu-app input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:4px;border-radius:2px;outline:none;cursor:pointer;
  background:linear-gradient(90deg,var(--text) var(--pct,0%),rgba(255,255,255,.18) var(--pct,0%))}
.mu-app input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.4)}

.mu-spinner{display:inline-block;width:26px;height:26px;border-radius:50%;border:2.5px solid rgba(127,127,127,.3);border-top-color:currentColor;animation:muSpin .8s linear infinite}
@keyframes muSpin{to{transform:rotate(360deg)}}

/* sheets & dialogs */
.mu-overlay{position:absolute;inset:0;z-index:10;display:flex;align-items:flex-end;background:rgba(0,0,0,.45);animation:muFade .15s ease}
.mu-overlay.center{align-items:center;justify-content:center;padding:20px}
@keyframes muFade{from{opacity:0}}
.mu-sheet{width:100%;max-height:80%;overflow-y:auto;padding:8px 12px 14px;border-radius:18px 18px 0 0;background:#151a23;animation:muUp .2s cubic-bezier(.2,.8,.2,1)}
.mu-grabber{width:38px;height:5px;margin:2px auto 10px;border-radius:3px;background:rgba(255,255,255,.2)}
.mu-sheet-title{padding:0 6px 8px;font-size:14px;font-weight:700;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-sheet-btn{display:flex;align-items:center;gap:12px;width:100%;padding:12px 8px;border-radius:10px;font-size:15px;font-weight:550}
.mu-sheet-btn:hover{background:rgba(255,255,255,.04)}
.mu-sheet-btn svg{width:20px;height:20px;color:var(--muted)}
.mu-sheet-btn.danger,.mu-sheet-btn.danger svg{color:var(--red)}
.mu-sheet-btn.center{justify-content:center}
.mu-sheet-btn.cancel{justify-content:center;margin-top:6px;background:var(--surface);font-weight:650}
.mu-dialog{width:100%;display:flex;flex-direction:column;gap:10px;padding:18px;border-radius:16px;background:#151a23;box-shadow:0 20px 50px rgba(0,0,0,.5);animation:muUp .18s ease}
.mu-dialog b{font-size:17px;text-align:center;margin-bottom:4px}
.mu-dialog input{width:100%;padding:11px 12px;border-radius:10px;border:1px solid transparent;background:var(--surface);color:var(--text);font:inherit;font-size:15px;outline:none;user-select:text}
.mu-dialog input:focus{border-color:rgba(34,197,94,.5)}
.mu-hint{font-size:11.5px;color:var(--muted)}
.mu-dialog-btns{display:flex;gap:8px;margin-top:4px}
.mu-dialog-btns button{flex:1;padding:11px;border-radius:10px;background:var(--surface);text-align:center;font-weight:600}
.mu-dialog-btns button.strong{background:var(--accent);color:#04130a}

.mu-toast{position:absolute;left:50%;bottom:132px;z-index:20;transform:translateX(-50%);max-width:88%;padding:9px 14px;border-radius:12px;background:rgba(238,241,246,.96);color:#0b0d12;font-size:13px;font-weight:600;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.4);animation:muFade .15s ease}
`;
