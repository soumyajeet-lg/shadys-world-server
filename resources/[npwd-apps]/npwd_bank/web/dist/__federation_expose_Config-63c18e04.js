import{importShared as q}from"./__federation_fn_import-6b8b25dd.js";const Z="npwd_bank",K=typeof window<"u"&&typeof window.invokeNative=="function";async function P(t,n={}){if(!K)return Q(t,n);try{return await(await fetch(`https://${Z}/${t}`,{method:"POST",headers:{"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify(n)})).json()}catch{return{ok:!1,error:"Connection problem. Try again."}}}const A=Math.floor(Date.now()/1e3),C=(t,n,o,r,s,p)=>({trans_id:Math.random().toString(16).slice(2,10),title:"Personal Account / HZT48201",amount:n,trans_type:o,message:r,issuer:s,receiver:p,time:A-Math.floor(t*3600)}),v={accounts:[{id:"HZT48201",type:"Personal",name:"Alex Carter",frozen:0,amount:48250,cash:3120,transactions:[C(.3,2500,"deposit","Paycheck","City of Los Santos","Alex Carter"),C(2,180,"withdraw","Fuel at Xero Gas","Alex Carter","Xero Gas"),C(5,1200,"withdraw","Rent - March","Alex Carter","Mia Torres"),C(27,5e3,"deposit","Car sale","Leo Grant","Alex Carter"),C(50,300,"withdraw","Cash withdrawal","Alex Carter","Alex Carter")]},{id:"reporter",type:"Organization",name:"Reporter",frozen:!1,amount:182400,transactions:[C(1,900,"withdraw","Camera equipment","Reporter","Digital Den")]},{id:"carterco",type:"Organization",name:"Carter & Co.",frozen:!0,amount:920,transactions:[]}],fines:[{id:12,amount:750,reason:"Speeding (82 in a 50 zone)",notes:"Vinewood Blvd",officer:"Ofc. J. Reed",society:"police",status:"unpaid",created:A-1800,paid:null},{id:9,amount:250,reason:"Illegal parking",notes:"",officer:"Ofc. K. Lin",society:"police",status:"unpaid",created:A-86400,paid:null},{id:4,amount:1500,reason:"Reckless driving",notes:"",officer:"Sgt. M. Diaz",society:"police",status:"paid",created:A-86400*6,paid:A-86400*5}]},j=()=>v.fines.filter(t=>t.status==="unpaid").length,T=t=>JSON.parse(JSON.stringify(t));function Q(t,n){const o=r=>new Promise(s=>setTimeout(()=>s(r),250));if(t==="getOverview")return o({ok:!0,accounts:T(v.accounts),unpaidFines:j(),cid:"HZT48201"});if(t==="getFines")return o({ok:!0,fines:T(v.fines)});if(t==="transfer"){const r=v.accounts.find(p=>p.id===n.fromAccount);if(n.amount>r.amount)return o({ok:!1,error:"Not enough money in this account."});r.amount-=n.amount;const s=C(0,n.amount,"withdraw",n.comment||"Transfer",r.name,n.stateid);return r.transactions.unshift(s),o({ok:!0,accounts:T(v.accounts),reference:s.trans_id})}if(t==="payFine"){const r=v.fines.find(s=>s.id===n.id);return r.status="paid",r.paid=Math.floor(Date.now()/1e3),v.accounts[0].amount-=r.amount,v.accounts[0].transactions.unshift(C(0,r.amount,"withdraw",`Fine #${r.id}: ${r.reason}`,"Alex Carter","Los Santos Police")),o({ok:!0,accounts:T(v.accounts),fines:T(v.fines),unpaidFines:j()})}return o({ok:!0})}const ee=`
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
`,e=await q("react"),{useState:b,useEffect:D,useCallback:H,useRef:te}=e,O=1e7,ne=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}),u=t=>ne.format(Math.max(0,Number(t)||0)),k=t=>String(t??"").replace(/''/g,"'").replace(/\\\\/g,"\\"),L=t=>t&&(t.frozen===!0||t.frozen===1),R=t=>t&&t.cash!==void 0;function U(t){const n=new Date(t*1e3),o=new Date;o.setHours(0,0,0,0);const r=new Date(n);r.setHours(0,0,0,0);const s=Math.round((o-r)/864e5);return s===0?"Today":s===1?"Yesterday":n.toLocaleDateString(void 0,{weekday:"short",day:"numeric",month:"short"})}const ae=t=>new Date(t*1e3).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),_=t=>new Date(t*1e3).toLocaleDateString(void 0,{day:"numeric",month:"short"});function re(){D(()=>{if(document.getElementById("npwd-bank-css"))return;const t=document.createElement("style");t.id="npwd-bank-css",t.textContent=ee,document.head.appendChild(t)},[])}const E={back:e.createElement("svg",{width:"11",height:"18",viewBox:"0 0 11 18",fill:"none",stroke:"currentColor",strokeWidth:"2.4",strokeLinecap:"round",strokeLinejoin:"round"},e.createElement("path",{d:"M9 2 2 9l7 7"})),send:e.createElement("svg",{viewBox:"0 0 24 24"},e.createElement("path",{d:"M4 12h15M13 6l6 6-6 6"})),fine:e.createElement("svg",{viewBox:"0 0 24 24"},e.createElement("path",{d:"M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21z"}),e.createElement("path",{d:"M10 8h4M10 12h4"})),refresh:e.createElement("svg",{viewBox:"0 0 24 24"},e.createElement("path",{d:"M20 11a8 8 0 1 0-2.3 5.7"}),e.createElement("path",{d:"M20 4v7h-7"})),in:e.createElement("svg",{viewBox:"0 0 24 24"},e.createElement("path",{d:"M12 5v14M6 13l6 6 6-6"})),out:e.createElement("svg",{viewBox:"0 0 24 24"},e.createElement("path",{d:"M12 19V5M6 11l6-6 6 6"})),chevron:e.createElement("svg",{viewBox:"0 0 24 24"},e.createElement("path",{d:"M9 6l6 6-6 6"})),check:e.createElement("svg",{viewBox:"0 0 24 24"},e.createElement("path",{d:"M5 12.5l4.5 4.5L19 7.5"})),info:e.createElement("svg",{viewBox:"0 0 24 24"},e.createElement("circle",{cx:"12",cy:"12",r:"9"}),e.createElement("path",{d:"M12 11v5M12 8h.01"}))};function $({title:t,onBack:n,backLabel:o="Bank",right:r}){return e.createElement("div",{className:"bk-nav"},e.createElement("button",{className:"bk-back",onClick:n},E.back,e.createElement("span",null,o)),e.createElement("b",null,t),e.createElement("div",{className:"bk-nav-right"},r))}function Y({children:t,onClose:n}){return e.createElement("div",{className:"bk-sheet-wrap",onMouseDown:o=>{o.target===o.currentTarget&&n&&n()}},e.createElement("div",{className:"bk-sheet"},t))}function G({txs:t,limit:n,empty:o="No activity yet"}){const r=n?t.slice(0,n):t.slice(0,120);if(r.length===0)return e.createElement("div",{className:"bk-empty-small"},o);let s=null;const p=[];return r.forEach(c=>{const m=U(c.time);!n&&m!==s&&(p.push(e.createElement("div",{key:"d"+c.trans_id+c.time,className:"bk-day"},m)),s=m);const l=c.trans_type==="deposit";p.push(e.createElement("div",{key:c.trans_id+c.time+c.trans_type,className:"bk-tx"},e.createElement("div",{className:"bk-tx-ico "+(l?"in":"out")},l?E.in:E.out),e.createElement("div",{className:"bk-tx-main"},e.createElement("b",null,k(c.message)||(l?"Incoming":"Payment")),e.createElement("span",null,l?`From ${k(c.issuer)}`:`To ${k(c.receiver)}`)),e.createElement("div",{className:"bk-tx-amt"+(l?" in":"")},(l?"+":"−")+u(c.amount),e.createElement("span",null,n?U(c.time):ae(c.time)))))}),e.createElement("div",{className:"bk-card bk-txs"},p)}function oe({data:t,loading:n,error:o,reload:r,open:s}){const p=t?t.accounts:[],c=p.find(R)||p[0],m=p.reduce((l,f)=>l+(Number(f.amount)||0),0);return e.createElement("div",{className:"bk-screen"},e.createElement("div",{className:"bk-head"},e.createElement("div",{className:"bk-eyebrow"},"Pacific Standard"),e.createElement("div",{className:"bk-title-row"},e.createElement("h1",null,"Bank"),e.createElement("button",{className:"bk-icon-btn",onClick:r,"aria-label":"Refresh"},e.createElement("span",{className:n?"bk-spin":""},E.refresh)))),e.createElement("div",{className:"bk-scroll"},o&&!t&&e.createElement("div",{className:"bk-empty"},e.createElement("b",null,"Can't reach the bank"),e.createElement("span",null,o),e.createElement("button",{className:"bk-ghost",onClick:r},"Try again")),!t&&!o&&e.createElement(e.Fragment,null,e.createElement("div",{className:"bk-skel tall"}),e.createElement("div",{className:"bk-skel"}),e.createElement("div",{className:"bk-skel"})),c&&e.createElement(e.Fragment,null,e.createElement("div",{className:"bk-hero"},e.createElement("span",null,"Personal balance"),e.createElement("div",{className:"bk-hero-amt"},u(c.amount)),e.createElement("div",{className:"bk-hero-sub"},e.createElement("div",null,e.createElement("i",null,"Cash"),u(c.cash)),p.length>1&&e.createElement("div",null,e.createElement("i",null,"All accounts"),u(m)))),e.createElement("div",{className:"bk-quick"},e.createElement("button",{onClick:()=>s({name:"transfer"})},e.createElement("div",{className:"bk-q-ico"},E.send),"Transfer"),e.createElement("button",{onClick:()=>s({name:"fines"})},e.createElement("div",{className:"bk-q-ico"},E.fine,t.unpaidFines>0&&e.createElement("em",null,t.unpaidFines)),"Fines")),e.createElement("div",{className:"bk-section"},"Accounts"),e.createElement("div",{className:"bk-card"},p.map(l=>e.createElement("button",{key:l.id,className:"bk-acc",onClick:()=>s({name:"account",id:l.id})},e.createElement("div",{className:"bk-acc-badge"+(R(l)?" personal":"")},k(l.name).charAt(0)),e.createElement("div",{className:"bk-acc-main"},e.createElement("b",null,k(l.name)),e.createElement("span",{className:L(l)?"frozen":""},L(l)?"Frozen":l.type)),e.createElement("div",{className:"bk-acc-amt"},u(l.amount)),e.createElement("div",{className:"bk-chev"},E.chevron)))),e.createElement("div",{className:"bk-section"},"Recent activity"),e.createElement(G,{txs:c.transactions||[],limit:5}),e.createElement("div",{className:"bk-note"},E.info,e.createElement("span",null,"Deposits and cash withdrawals need an ATM or a bank branch.")))))}function ie({account:t,back:n,transfer:o}){return t?e.createElement("div",{className:"bk-screen bk-slide"},e.createElement($,{title:"",onBack:n}),e.createElement("div",{className:"bk-scroll"},e.createElement("div",{className:"bk-acc-head"},e.createElement("span",null,t.type,L(t)?" · Frozen":""),e.createElement("h2",null,k(t.name)),e.createElement("div",{className:"bk-acc-big"},u(t.amount)),e.createElement("div",{className:"bk-acc-id"},"Account ",t.id),!L(t)&&e.createElement("button",{className:"bk-pill",onClick:()=>o(t.id)},E.send," Send money")),e.createElement("div",{className:"bk-section"},"Transactions"),e.createElement(G,{txs:t.transactions||[]}),e.createElement("div",{style:{height:20}}))):null}function se({accounts:t,initialFrom:n,back:o,onDone:r}){const s=t.filter(i=>!L(i)),[p,c]=b(n&&s.some(i=>i.id===n)?n:s[0]&&s[0].id),[m,l]=b(""),[f,N]=b(""),[g,d]=b(""),[h,x]=b("form"),[w,M]=b(!1),[S,a]=b(null),[B,J]=b(null),y=t.find(i=>i.id===p),z=parseInt(f.replace(/[^\d]/g,""),10)||0,I=i=>N(i>0?Math.floor(i).toLocaleString("en-US"):""),W=()=>y?m.trim()?m.trim().toLowerCase()===y.id.toLowerCase()?"You can't send money to the same account.":z<1?"Enter an amount.":z>O?"That is above the transfer limit.":z>(Number(y.amount)||0)?"Not enough money in this account.":null:"Enter a State ID or business account.":"Pick an account to send from.",X=()=>{const i=W();a(i),i||x("review")},V=async()=>{M(!0);const i=await P("transfer",{fromAccount:p,stateid:m.trim(),amount:z,comment:g.trim()});M(!1),i&&i.ok?(J(i.reference||null),r(i.accounts),x("done")):(x("form"),a(i&&i.error||"The transfer was declined."))};return h==="done"?e.createElement("div",{className:"bk-screen bk-slide"},e.createElement("div",{className:"bk-done"},e.createElement("div",{className:"bk-done-ico"},E.check),e.createElement("h2",null,u(z)," sent"),e.createElement("p",null,"to ",m.trim(),g.trim()?` · ${g.trim()}`:""),B&&e.createElement("span",null,"Reference ",B),e.createElement("button",{className:"bk-primary",onClick:o},"Done"))):e.createElement("div",{className:"bk-screen bk-slide"},e.createElement($,{title:"Transfer",onBack:o}),e.createElement("div",{className:"bk-scroll bk-form"},s.length===0&&e.createElement("div",{className:"bk-error"},"All your accounts are frozen."),e.createElement("label",null,"From"),e.createElement("div",{className:"bk-card"},s.map(i=>e.createElement("button",{key:i.id,className:"bk-pick"+(i.id===p?" on":""),onClick:()=>c(i.id)},e.createElement("i",null),e.createElement("div",null,e.createElement("b",null,k(i.name)),e.createElement("span",null,i.type)),e.createElement("em",null,u(i.amount))))),e.createElement("label",null,"To"),e.createElement("input",{value:m,maxLength:50,placeholder:"State ID or business account",onChange:i=>l(i.target.value)}),e.createElement("div",{className:"bk-hint"},"People must be in the city to receive a personal transfer."),e.createElement("label",null,"Amount"),e.createElement("div",{className:"bk-amount"},e.createElement("span",null,"$"),e.createElement("input",{value:f,inputMode:"numeric",maxLength:12,placeholder:"0",onChange:i=>I(parseInt(i.target.value.replace(/[^\d]/g,""),10)||0)})),e.createElement("div",{className:"bk-chips"},[100,500,1e3,5e3].map(i=>e.createElement("button",{key:i,onClick:()=>I(i)},u(i))),y&&e.createElement("button",{onClick:()=>I(Math.min(y.amount,O))},"All")),e.createElement("label",null,"Note ",e.createElement("i",null,"optional")),e.createElement("input",{value:g,maxLength:60,placeholder:"What's it for?",onChange:i=>d(i.target.value)}),S&&e.createElement("div",{className:"bk-error"},S),e.createElement("button",{className:"bk-primary",disabled:!y,onClick:X},"Review")),h==="review"&&y&&e.createElement(Y,{onClose:()=>!w&&x("form")},e.createElement("div",{className:"bk-sheet-title"},"Confirm transfer"),e.createElement("div",{className:"bk-sheet-amt"},u(z)),e.createElement("div",{className:"bk-rows"},e.createElement("div",null,e.createElement("span",null,"From"),e.createElement("b",null,k(y.name))),e.createElement("div",null,e.createElement("span",null,"To"),e.createElement("b",null,m.trim())),g.trim()&&e.createElement("div",null,e.createElement("span",null,"Note"),e.createElement("b",null,g.trim())),e.createElement("div",null,e.createElement("span",null,"Balance after"),e.createElement("b",null,u(y.amount-z)))),e.createElement("button",{className:"bk-primary",disabled:w,onClick:V},w?"Sending…":`Send ${u(z)}`),e.createElement("button",{className:"bk-ghost wide",disabled:w,onClick:()=>x("form")},"Cancel")))}function le({personal:t,back:n,onPaid:o}){const[r,s]=b(null),[p,c]=b(null),[m,l]=b(null),[f,N]=b(!1),[g,d]=b(null),h=H(async()=>{const a=await P("getFines");a&&a.ok?(s(a.fines),c(null)):c(a&&a.error||"Could not load fines.")},[]);D(()=>{h()},[h]);const x=async()=>{N(!0),d(null);const a=await P("payFine",{id:m.id});N(!1),a&&a.ok?(s(a.fines),o(a.accounts,a.unpaidFines),l(null)):d(a&&a.error||"Payment failed.")},w=(r||[]).filter(a=>a.status==="unpaid"),M=(r||[]).filter(a=>a.status!=="unpaid"),S=w.reduce((a,B)=>a+B.amount,0);return e.createElement("div",{className:"bk-screen bk-slide"},e.createElement($,{title:"Fines",onBack:n}),e.createElement("div",{className:"bk-scroll"},!r&&!p&&e.createElement(e.Fragment,null,e.createElement("div",{className:"bk-skel tall"}),e.createElement("div",{className:"bk-skel"})),p&&e.createElement("div",{className:"bk-empty"},e.createElement("b",null,"Unavailable"),e.createElement("span",null,p),e.createElement("button",{className:"bk-ghost",onClick:h},"Try again")),r&&e.createElement(e.Fragment,null,e.createElement("div",{className:"bk-owed"+(S>0?" due":"")},e.createElement("span",null,S>0?"Outstanding":"All clear"),e.createElement("div",null,u(S)),e.createElement("p",null,S>0?`${w.length} unpaid fine${w.length>1?"s":""} · paid from your personal account`:"You have no unpaid fines.")),w.map(a=>e.createElement("div",{key:a.id,className:"bk-fine"},e.createElement("div",{className:"bk-fine-top"},e.createElement("div",null,e.createElement("b",null,k(a.reason)),e.createElement("span",null,k(a.officer)," · ",_(a.created))),e.createElement("div",{className:"bk-fine-amt"},u(a.amount))),a.notes&&e.createElement("p",null,k(a.notes)),e.createElement("button",{className:"bk-primary small",onClick:()=>{d(null),l(a)}},"Pay fine"))),M.length>0&&e.createElement("div",{className:"bk-section"},"History"),M.length>0&&e.createElement("div",{className:"bk-card"},M.map(a=>e.createElement("div",{key:a.id,className:"bk-hist"},e.createElement("div",null,e.createElement("b",null,k(a.reason)),e.createElement("span",null,a.status==="paid"?`Paid ${_(a.paid||a.created)}`:"Cancelled")),e.createElement("em",{className:a.status},u(a.amount))))),e.createElement("div",{style:{height:20}}))),m&&e.createElement(Y,{onClose:()=>!f&&l(null)},e.createElement("div",{className:"bk-sheet-title"},"Pay fine #",m.id),e.createElement("div",{className:"bk-sheet-amt"},u(m.amount)),e.createElement("div",{className:"bk-rows"},e.createElement("div",null,e.createElement("span",null,"Reason"),e.createElement("b",null,k(m.reason))),e.createElement("div",null,e.createElement("span",null,"Issued by"),e.createElement("b",null,k(m.officer))),e.createElement("div",null,e.createElement("span",null,"Pay from"),e.createElement("b",null,"Personal · ",u(t?t.amount:0)))),g&&e.createElement("div",{className:"bk-error"},g),e.createElement("button",{className:"bk-primary",disabled:f||t&&t.amount<m.amount,onClick:x},f?"Paying…":t&&t.amount<m.amount?"Not enough money":`Pay ${u(m.amount)}`),e.createElement("button",{className:"bk-ghost wide",disabled:f,onClick:()=>l(null)},"Cancel")))}function ce(){re();const[t,n]=b({name:"home"}),[o,r]=b(null),[s,p]=b(!0),[c,m]=b(null),l=te(!0),f=H(async()=>{p(!0);const d=await P("getOverview");l.current&&(p(!1),d&&d.ok?(r({accounts:d.accounts||[],unpaidFines:d.unpaidFines||0}),m(null)):m(d&&d.error||"Unknown error"))},[]);D(()=>(l.current=!0,f(),()=>{l.current=!1}),[f]),D(()=>{const d=h=>{const x=h.data;!x||x.app!=="npwd_bank"||x.method==="refresh"&&f()};return window.addEventListener("message",d),()=>window.removeEventListener("message",d)},[f]);const N=o?o.accounts:[],g=d=>{Array.isArray(d)&&d.length&&r(h=>({...h||{},accounts:d}))};return e.createElement("div",{className:"bk-app"},t.name==="home"&&e.createElement(oe,{data:o,loading:s,error:c,reload:f,open:n}),t.name==="account"&&e.createElement(ie,{account:N.find(d=>d.id===t.id),back:()=>n({name:"home"}),transfer:d=>n({name:"transfer",from:d})}),t.name==="transfer"&&o&&e.createElement(se,{accounts:N,initialFrom:t.from,back:()=>n({name:"home"}),onDone:g}),t.name==="fines"&&e.createElement(le,{personal:N.find(R),back:()=>n({name:"home"}),onPaid:(d,h)=>{g(d),r(x=>({...x||{},unpaidFines:h||0}))}}))}const F=await q("react"),me=()=>F.createElement("svg",{width:"36",height:"36",viewBox:"0 0 24 24",fill:"none",stroke:"#fff",strokeWidth:"1.7",strokeLinecap:"round",strokeLinejoin:"round"},F.createElement("rect",{x:"2.5",y:"5",width:"19",height:"14",rx:"2.5"}),F.createElement("path",{d:"M2.5 9.5h19M6.5 15h4"})),de=()=>F.createElement("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round"},F.createElement("rect",{x:"2.5",y:"5",width:"19",height:"14",rx:"2.5"}),F.createElement("path",{d:"M2.5 9.5h19"})),pe="/npwd_bank",be=()=>({id:"npwd_bank",nameLocale:"Bank",color:"#ffffff",backgroundColor:"#1f8f5f",path:pe,icon:me,notificationIcon:de,app:ce});export{be as default,pe as path};
