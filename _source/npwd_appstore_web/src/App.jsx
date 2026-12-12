import React from 'react';
import { nui, tellPhone } from './nui.js';
import { CSS } from './styles.js';

const { useState, useEffect, useMemo, useRef } = React;

// ---------------------------------------------------------------- glyphs
const G = {
  news: 'M4 5.5A1.5 1.5 0 0 1 5.5 4h11A1.5 1.5 0 0 1 18 5.5V18a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM18 8h1.5A1.5 1.5 0 0 1 21 9.5V18a2 2 0 0 1-2 2M7.5 8h7M7.5 11.5h7M7.5 15h4',
  // same viewfinder + sparkle mark as Photogram's own icon (original design)
  photo: 'M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M12 8.5l1.1 2.4 2.4 1.1-2.4 1.1L12 15.5l-1.1-2.4L8.5 12l2.4-1.1z',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  bird: 'M16 7h.01M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20M20 7l2 .5-2 .5M10 18v3M14 17.75V21M7 18a6 6 0 0 0 3.84-10.61',
  cart: 'M4 4h2l2.4 11.2a2 2 0 0 0 2 1.8h7.2a2 2 0 0 0 2-1.6L21 8H7M10 21h.01M18 21h.01',
  calc: 'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
  note: 'M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5zM15 3v6h6M8 13h8M8 17h5',
  car: 'M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M7.5 13h.01M16.5 13h.01M4 11h16',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
};
const Glyph = ({ name, size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={G[name] || G.note} />
  </svg>
);
const AppTile = ({ app, size = 58 }) => (
  <div className="as-tile" style={{ width: size, height: size, borderRadius: size * 0.235, background: app.color }}>
    <Glyph name={app.icon} size={size * 0.48} />
  </div>
);
const Stars = ({ value }) => (
  <span className="as-stars">
    {[1, 2, 3, 4, 5].map((i) => (
      <svg key={i} width="11" height="11" viewBox="0 0 24 24" fill={value >= i - 0.25 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
        <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8z" />
      </svg>
    ))}
  </span>
);

// install duration grows a little with the listed size
const installMs = (app) => Math.min(3200, 1100 + (parseInt(app.size, 10) || 10) * 35);

// ---------------------------------------------------------------- action button
function GetButton({ app, busy, progress, onGet, onOpen, large }) {
  if (busy) {
    const r = 11, c = 2 * Math.PI * r;
    return (
      <div className={'as-ring' + (large ? ' large' : '')} onClick={(e) => e.stopPropagation()}>
        <svg width="28" height="28" viewBox="0 0 28 28">
          <circle cx="14" cy="14" r={r} fill="none" stroke="rgba(77,163,255,.25)" strokeWidth="2.5" />
          <circle cx="14" cy="14" r={r} fill="none" stroke="#4da3ff" strokeWidth="2.5" strokeLinecap="round"
            strokeDasharray={c} strokeDashoffset={c * (1 - progress)} transform="rotate(-90 14 14)" />
          <rect x="11" y="11" width="6" height="6" rx="1" fill="#4da3ff" />
        </svg>
      </div>
    );
  }
  return (
    <button className={'as-get' + (large ? ' large' : '')}
      onClick={(e) => { e.stopPropagation(); app.installed ? onOpen(app) : onGet(app); }}>
      {app.installed ? 'OPEN' : 'GET'}
    </button>
  );
}

function Row({ app, ctl, onSelect }) {
  return (
    <div className="as-row" onClick={() => onSelect(app.id)}>
      <AppTile app={app} size={54} />
      <div className="as-row-text">
        <b>{app.name}</b>
        <span>{app.tagline}</span>
      </div>
      <GetButton app={app} {...ctl(app)} />
    </div>
  );
}

// ---------------------------------------------------------------- screens
function Today({ apps, ctl, onSelect }) {
  const featured = apps.filter((a) => a.featured);
  const essentials = apps.filter((a) => !a.featured);
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <>
      <div className="as-eyebrow">{date}</div>
      <h1 className="as-h1">Today</h1>
      {featured.map((app) => (
        <div key={app.id} className="as-card" style={{ '--c': app.color }} onClick={() => onSelect(app.id)}>
          <div className="as-card-art"><Glyph name={app.icon} size={78} /></div>
          <div className="as-card-body">
            <span className="as-card-kicker">{app.category}</span>
            <h2>{app.tagline}</h2>
            <div className="as-card-foot">
              <AppTile app={app} size={40} />
              <div><b>{app.name}</b><span>{app.developer}</span></div>
              <GetButton app={app} {...ctl(app)} />
            </div>
          </div>
        </div>
      ))}
      {essentials.length > 0 && (
        <>
          <h3 className="as-h3">Essentials</h3>
          <div className="as-list">{essentials.map((a) => <Row key={a.id} app={a} ctl={ctl} onSelect={onSelect} />)}</div>
        </>
      )}
    </>
  );
}

function AppsTab({ apps, ctl, onSelect }) {
  const groups = useMemo(() => {
    const m = {};
    apps.forEach((a) => { (m[a.category] = m[a.category] || []).push(a); });
    return Object.entries(m).sort(([a], [b]) => a.localeCompare(b));
  }, [apps]);
  const installed = apps.filter((a) => a.installed).length;
  return (
    <>
      <h1 className="as-h1">Apps</h1>
      <div className="as-summary">{installed} of {apps.length} installed</div>
      {groups.map(([cat, list]) => (
        <div key={cat}>
          <h3 className="as-h3">{cat}</h3>
          <div className="as-list">{list.map((a) => <Row key={a.id} app={a} ctl={ctl} onSelect={onSelect} />)}</div>
        </div>
      ))}
    </>
  );
}

function SearchTab({ apps, ctl, onSelect }) {
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const results = term
    ? apps.filter((a) => [a.name, a.category, a.developer, a.tagline].some((v) => String(v).toLowerCase().includes(term)))
    : [];
  return (
    <>
      <h1 className="as-h1">Search</h1>
      <div className="as-search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input value={q} autoFocus placeholder="Apps, categories and more" onChange={(e) => setQ(e.target.value)} />
      </div>
      {!term && (
        <div className="as-chips">
          {[...new Set(apps.map((a) => a.category))].map((c) => <button key={c} onClick={() => setQ(c)}>{c}</button>)}
        </div>
      )}
      {term && results.length === 0 && <div className="as-empty">No results for “{q}”</div>}
      {results.length > 0 && <div className="as-list">{results.map((a) => <Row key={a.id} app={a} ctl={ctl} onSelect={onSelect} />)}</div>}
    </>
  );
}

function Detail({ app, ctl, back, onRemove }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="as-detail as-slide">
      <button className="as-back" onClick={back}>
        <svg width="11" height="18" viewBox="0 0 11 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 2 2 9l7 7" /></svg>
        Back
      </button>
      <div className="as-detail-head">
        <AppTile app={app} size={96} />
        <div>
          <h1>{app.name}</h1>
          <span>{app.developer}</span>
          <div style={{ marginTop: 12 }}><GetButton app={app} {...ctl(app)} large /></div>
        </div>
      </div>
      <div className="as-info">
        <div><span>Rating</span><b>{app.rating?.toFixed(1)}</b><Stars value={app.rating} /></div>
        <div><span>Category</span><b>{app.category}</b></div>
        <div><span>Size</span><b>{app.size}</b></div>
        <div><span>Age</span><b>12+</b></div>
      </div>
      <p className="as-desc">{app.description}</p>
      {app.installed && app.removable && (
        <div className="as-remove">
          {!confirm
            ? <button onClick={() => setConfirm(true)}>Remove App</button>
            : (
              <div className="as-confirm">
                <span>Remove {app.name}? Your data stays saved if you install it again.</span>
                <div>
                  <button className="ghost" onClick={() => setConfirm(false)}>Cancel</button>
                  <button className="danger" onClick={() => { setConfirm(false); onRemove(app); }}>Remove</button>
                </div>
              </div>
            )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- root
const TABS = [
  { id: 'today', label: 'Today', d: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM4 9h16' },
  { id: 'apps', label: 'Apps', d: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' },
  { id: 'search', label: 'Search', d: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5' },
];

function useStyles() {
  useEffect(() => {
    if (document.getElementById('npwd-appstore-css')) return;
    const el = document.createElement('style');
    el.id = 'npwd-appstore-css';
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

export default function App() {
  useStyles();
  const [state, setState] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('today');
  const [selected, setSelected] = useState(null);
  const [jobs, setJobs] = useState({}); // [id] = progress 0..1
  const [toast, setToast] = useState(null);
  const timers = useRef({});

  const apply = (res) => {
    if (res && res.ok) {
      setState(res);
      tellPhone('state', { optional: res.optional, installed: res.installed }); // update home screen now
    } else if (res && res.error) {
      setToast(res.error);
    }
  };

  useEffect(() => {
    nui('getState').then((res) => (res && res.ok ? setState(res) : setError((res && res.error) || 'The App Store is unavailable.')));
    const t = timers.current;
    return () => Object.values(t).forEach(clearInterval);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const install = (app) => {
    if (jobs[app.id] !== undefined) return;
    const total = installMs(app);
    const start = Date.now();
    setJobs((j) => ({ ...j, [app.id]: 0 }));
    timers.current[app.id] = setInterval(async () => {
      const p = Math.min(1, (Date.now() - start) / total);
      setJobs((j) => ({ ...j, [app.id]: p }));
      if (p >= 1) {
        clearInterval(timers.current[app.id]);
        const res = await nui('install', { id: app.id });
        setJobs((j) => { const n = { ...j }; delete n[app.id]; return n; });
        apply(res);
        if (res && res.ok) setToast(`${app.name} is ready on your home screen`);
      }
    }, 60);
  };
  const open = (app) => tellPhone('navigate', { path: app.path });
  const remove = async (app) => {
    const res = await nui('uninstall', { id: app.id });
    apply(res);
    if (res && res.ok) setToast(`${app.name} removed`);
  };
  const ctl = (app) => ({ busy: jobs[app.id] !== undefined, progress: jobs[app.id] || 0, onGet: install, onOpen: open });

  const apps = state ? state.catalog : [];
  const current = selected && apps.find((a) => a.id === selected);

  return (
    <div className="as-app">
      {!state && !error && <div className="as-loading"><div className="as-spinner" /></div>}
      {error && <div className="as-empty big"><b>App Store unavailable</b><span>{error}</span></div>}

      {state && current && (
        <Detail app={current} ctl={ctl} back={() => setSelected(null)} onRemove={remove} />
      )}

      {state && !current && (
        <>
          <div className="as-scroll">
            {tab === 'today' && <Today apps={apps} ctl={ctl} onSelect={setSelected} />}
            {tab === 'apps' && <AppsTab apps={apps} ctl={ctl} onSelect={setSelected} />}
            {tab === 'search' && <SearchTab apps={apps} ctl={ctl} onSelect={setSelected} />}
            <div style={{ height: 20 }} />
          </div>
          <nav className="as-tabs">
            {TABS.map((t) => (
              <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={t.d} /></svg>
                <span>{t.label}</span>
              </button>
            ))}
          </nav>
        </>
      )}

      {toast && <div className="as-toast">{toast}</div>}
    </div>
  );
}
