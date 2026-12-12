// Scoped (bk-*) styles injected once into NPWD's page. Same visual language as the News app.
export const CSS = `
.bk-app{--bg:#0b0d12;--surface:#151922;--surface2:#1c212c;--line:rgba(255,255,255,.07);--text:#eef1f6;--muted:#8b93a3;--accent:#2fd08a;--blue:#4da3ff;--red:#ff5a5f;
  position:relative;height:100%;width:100%;overflow:hidden;background:var(--bg);color:var(--text);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;user-select:none}
:where(.bk-app *){box-sizing:border-box}
:where(.bk-app button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left}
.bk-app svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.bk-screen{position:absolute;inset:0;display:flex;flex-direction:column}
.bk-slide{animation:bkIn .22s cubic-bezier(.2,.8,.2,1)}
@keyframes bkIn{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}
@keyframes bkSpin{to{transform:rotate(360deg)}}
@keyframes bkUp{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}
@keyframes bkShimmer{to{background-position:-200% 0}}

.bk-head{padding:18px 18px 6px}
.bk-eyebrow{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.bk-title-row{display:flex;align-items:center;justify-content:space-between;margin-top:2px}
.bk-title-row h1{margin:0;font-size:32px;font-weight:800;letter-spacing:-.02em}
.bk-icon-btn{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--surface);color:var(--muted)}
.bk-icon-btn svg{width:18px;height:18px}
.bk-icon-btn span{display:grid;place-items:center}
.bk-spin{animation:bkSpin .8s linear infinite}

.bk-scroll{flex:1;overflow-y:auto;padding:6px 16px 0;scrollbar-width:none}
.bk-scroll::-webkit-scrollbar{display:none}

.bk-hero{padding:18px 18px 16px;border-radius:20px;background:linear-gradient(140deg,#1d6b4c 0%,#16402f 55%,#122a22 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.bk-hero>span{font-size:13px;color:rgba(255,255,255,.7)}
.bk-hero-amt{margin-top:4px;font-size:36px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.bk-hero-sub{display:flex;gap:22px;margin-top:10px;font-size:14px;font-weight:650;font-variant-numeric:tabular-nums}
.bk-hero-sub i{display:block;font-style:normal;font-size:11.5px;font-weight:500;color:rgba(255,255,255,.6);margin-bottom:1px}

.bk-quick{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.bk-quick button{display:flex;align-items:center;gap:10px;padding:12px;border-radius:16px;background:var(--surface);font-weight:650;font-size:14.5px;transition:transform .1s}
.bk-quick button:active,.bk-acc:active,.bk-pick:active{transform:scale(.98)}
.bk-q-ico{position:relative;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:rgba(47,208,138,.13);color:var(--accent)}
.bk-q-ico em{position:absolute;top:-6px;right:-7px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--red);color:#fff;font-style:normal;font-size:11px;font-weight:700;display:grid;place-items:center;box-shadow:0 0 0 2px var(--surface)}

.bk-section{margin:20px 4px 8px;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
.bk-card{border-radius:16px;background:var(--surface);overflow:hidden}

.bk-acc{display:flex;align-items:center;gap:11px;width:100%;padding:12px 12px 12px 13px;border-bottom:1px solid var(--line);transition:transform .1s}
.bk-acc:last-child{border-bottom:0}
.bk-acc-badge{flex:none;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:var(--surface2);color:var(--blue);font-weight:750}
.bk-acc-badge.personal{background:rgba(47,208,138,.14);color:var(--accent)}
.bk-acc-main{flex:1;min-width:0}
.bk-acc-main b{display:block;font-size:14.5px;font-weight:620;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bk-acc-main span{font-size:12px;color:var(--muted)}
.bk-acc-main span.frozen{color:var(--red)}
.bk-acc-amt{font-weight:650;font-size:14.5px;font-variant-numeric:tabular-nums}
.bk-chev{color:#4a5160;display:grid}
.bk-chev svg{width:16px;height:16px}

.bk-day{padding:12px 14px 4px;font-size:11.5px;font-weight:650;color:var(--muted)}
.bk-tx{display:flex;align-items:center;gap:11px;padding:10px 13px;border-bottom:1px solid var(--line)}
.bk-tx:last-child{border-bottom:0}
.bk-tx-ico{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center}
.bk-tx-ico svg{width:15px;height:15px}
.bk-tx-ico.in{background:rgba(47,208,138,.13);color:var(--accent)}
.bk-tx-ico.out{background:rgba(255,90,95,.12);color:var(--red)}
.bk-tx-main{flex:1;min-width:0}
.bk-tx-main b{display:block;font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bk-tx-main span{display:block;margin-top:1px;font-size:11.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bk-tx-amt{text-align:right;font-weight:650;font-size:13.5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.bk-tx-amt.in{color:var(--accent)}
.bk-tx-amt span{display:block;font-size:11px;font-weight:450;color:var(--muted);margin-top:1px}
.bk-empty-small{padding:22px;border-radius:16px;background:var(--surface);text-align:center;color:var(--muted);font-size:13px}

.bk-note{display:flex;gap:8px;align-items:flex-start;margin:16px 4px 22px;font-size:12px;line-height:1.4;color:var(--muted)}
.bk-note svg{flex:none;width:15px;height:15px;margin-top:1px}

.bk-empty{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:70px 26px;color:var(--muted);font-size:14px}
.bk-empty b{color:var(--text);font-size:17px}
.bk-empty button{margin-top:10px}
.bk-skel{height:64px;margin:0 0 12px;border-radius:16px;background:linear-gradient(90deg,var(--surface2),#252b37,var(--surface2));background-size:200% 100%;animation:bkShimmer 1.2s infinite}
.bk-skel.tall{height:140px}

/* nav */
.bk-nav{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:52px;padding:0 12px;border-bottom:1px solid var(--line);flex:none}
.bk-nav b{font-size:16px}
.bk-nav-right{justify-self:end}
.bk-back{display:flex;align-items:center;gap:6px;color:var(--blue);font-size:16px;font-weight:500;padding:6px 4px;justify-self:start}

/* account detail */
.bk-acc-head{padding:18px 4px 4px;text-align:center}
.bk-acc-head>span{font-size:12px;font-weight:650;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
.bk-acc-head h2{margin:4px 0 0;font-size:19px;font-weight:700}
.bk-acc-big{margin-top:8px;font-size:38px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.bk-acc-id{margin-top:2px;font-size:12px;color:var(--muted);user-select:text}
.bk-pill{display:inline-flex;align-items:center;gap:7px;margin-top:14px;padding:9px 16px;border-radius:999px;background:var(--surface);color:var(--accent);font-weight:650;font-size:14px}
.bk-pill svg{width:16px;height:16px}

/* forms */
.bk-form{padding-bottom:26px}
.bk-form>label{display:block;margin:16px 4px 7px;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
.bk-form>label i{font-style:normal;font-weight:500;text-transform:none;letter-spacing:0;opacity:.7}
.bk-form input{width:100%;padding:12px 13px;border-radius:12px;border:1px solid transparent;background:var(--surface);color:var(--text);font:inherit;font-size:15px;outline:none;user-select:text}
.bk-form input:focus{border-color:rgba(47,208,138,.5)}
.bk-hint{margin:5px 4px 0;font-size:11.5px;color:var(--muted)}
.bk-pick{display:flex;align-items:center;gap:11px;width:100%;padding:11px 13px;border-bottom:1px solid var(--line);transition:transform .1s}
.bk-pick:last-child{border-bottom:0}
.bk-pick i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px #3a404c;transition:box-shadow .15s}
.bk-pick.on i{box-shadow:inset 0 0 0 6px var(--accent)}
.bk-pick div{flex:1;min-width:0}
.bk-pick b{display:block;font-size:14px;font-weight:600}
.bk-pick span{font-size:11.5px;color:var(--muted)}
.bk-pick em{font-style:normal;font-weight:650;font-size:14px;font-variant-numeric:tabular-nums}
.bk-amount{position:relative}
.bk-amount span{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:22px;font-weight:650;color:var(--muted)}
.bk-form .bk-amount input{padding:13px 14px 13px 32px;font-size:26px;font-weight:750;font-variant-numeric:tabular-nums}
.bk-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.bk-chips button{padding:6px 11px;border-radius:9px;background:var(--surface);font-size:12.5px;font-weight:550;color:var(--muted)}
.bk-error{margin-top:14px;padding:11px 13px;border-radius:12px;background:rgba(255,90,95,.12);color:#ff8d90;font-size:13.5px}

.bk-primary{display:block;width:100%;margin-top:18px;padding:14px;border-radius:14px;background:var(--accent);color:#04140d;font-weight:750;font-size:15px;text-align:center;transition:filter .15s,opacity .15s}
.bk-primary:disabled{opacity:.45;cursor:default}
.bk-primary.small{margin-top:12px;padding:10px;font-size:14px;border-radius:12px}
.bk-ghost{padding:9px 16px;border-radius:12px;background:var(--surface);font-size:14px;font-weight:600;color:var(--blue)}
.bk-ghost.wide{display:block;width:100%;margin-top:8px;text-align:center;background:none;color:var(--muted)}

/* sheet */
.bk-sheet-wrap{position:absolute;inset:0;display:flex;align-items:flex-end;background:rgba(0,0,0,.5);animation:bkFade .15s ease}
@keyframes bkFade{from{opacity:0}}
.bk-sheet{width:100%;padding:22px 18px 20px;border-radius:24px 24px 0 0;background:#11151d;box-shadow:0 -10px 40px rgba(0,0,0,.5);animation:bkUp .22s cubic-bezier(.2,.8,.2,1)}
.bk-sheet-title{text-align:center;font-size:14px;font-weight:600;color:var(--muted)}
.bk-sheet-amt{margin:4px 0 14px;text-align:center;font-size:36px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.bk-rows{border-radius:14px;background:var(--surface);padding:4px 13px}
.bk-rows div{display:flex;justify-content:space-between;gap:14px;padding:10px 0;border-bottom:1px solid var(--line);font-size:13.5px}
.bk-rows div:last-child{border-bottom:0}
.bk-rows span{color:var(--muted)}
.bk-rows b{font-weight:600;text-align:right;word-break:break-word}

/* success */
.bk-done{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:30px 26px;text-align:center}
.bk-done-ico{width:72px;height:72px;border-radius:50%;display:grid;place-items:center;background:rgba(47,208,138,.14);color:var(--accent);animation:bkUp .3s ease}
.bk-done-ico svg{width:34px;height:34px;stroke-width:2.4}
.bk-done h2{margin:18px 0 4px;font-size:26px;font-weight:800}
.bk-done p{margin:0;color:var(--muted);font-size:14px}
.bk-done span{margin-top:8px;font-size:12px;color:#5d6575;user-select:text}
.bk-done .bk-primary{margin-top:30px}

/* fines */
.bk-owed{padding:16px 18px;border-radius:20px;background:var(--surface)}
.bk-owed.due{background:linear-gradient(140deg,#4a1d22,#2a151a)}
.bk-owed span{font-size:13px;color:rgba(255,255,255,.65)}
.bk-owed div{margin-top:2px;font-size:32px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.bk-owed p{margin:4px 0 0;font-size:12.5px;color:rgba(255,255,255,.6)}
.bk-fine{margin-top:12px;padding:14px;border-radius:16px;background:var(--surface)}
.bk-fine-top{display:flex;justify-content:space-between;gap:12px}
.bk-fine-top b{display:block;font-size:15px;font-weight:650;line-height:1.3}
.bk-fine-top span{display:block;margin-top:3px;font-size:12px;color:var(--muted)}
.bk-fine-amt{font-size:17px;font-weight:750;color:var(--red);font-variant-numeric:tabular-nums;white-space:nowrap}
.bk-fine p{margin:9px 0 0;padding:9px 11px;border-radius:10px;background:var(--surface2);font-size:12.5px;color:#b9c0cc;line-height:1.4}
.bk-hist{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 13px;border-bottom:1px solid var(--line)}
.bk-hist:last-child{border-bottom:0}
.bk-hist b{display:block;font-size:13.5px;font-weight:600}
.bk-hist span{font-size:11.5px;color:var(--muted)}
.bk-hist em{font-style:normal;font-weight:650;font-size:13.5px;font-variant-numeric:tabular-nums}
.bk-hist em.paid{color:var(--muted)}
.bk-hist em.cancelled{color:#5d6575;text-decoration:line-through}
`;
