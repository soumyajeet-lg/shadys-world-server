import React from 'react';
import { CSS } from './styles.js';
import { resolveUrl } from './nui.js';
import {
  player, playQueue, playTrack, toggle, next, prev, seek, setVolume, toggleShuffle, setShuffle, cycleRepeat,
} from './player.js';
import { library, loadLibrary, act, resolveIds, trackMap } from './library.js';

const { useState, useEffect } = React;

// ------------------------------------------------------------------ hooks / utils
function useStore(store) {
  const [s, setS] = useState(store.get());
  useEffect(() => store.subscribe(setS), [store]);
  return s;
}
function useStyles() {
  useEffect(() => {
    if (document.getElementById('npwd-music-css')) return;
    const el = document.createElement('style');
    el.id = 'npwd-music-css';
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}
const fmtTime = (s) => {
  if (!Number.isFinite(s) || s <= 0) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};
function hue(str) {
  let h = 0;
  for (let i = 0; i < (str || '').length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
  return h;
}
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

// ------------------------------------------------------------------ icons
const I = {
  play: <svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" stroke="none" /></svg>,
  pause: <svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" /><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" /></svg>,
  next: <svg viewBox="0 0 24 24"><path d="M5 6.2v11.6a.8.8 0 0 0 1.25.66L14.5 12.7a.8.8 0 0 0 0-1.33L6.25 5.54A.8.8 0 0 0 5 6.2z" fill="currentColor" stroke="none" /><rect x="16.5" y="5.5" width="2.5" height="13" rx="1" fill="currentColor" stroke="none" /></svg>,
  prev: <svg viewBox="0 0 24 24"><path d="M19 6.2v11.6a.8.8 0 0 1-1.25.66L9.5 12.7a.8.8 0 0 1 0-1.33l8.25-5.83A.8.8 0 0 1 19 6.2z" fill="currentColor" stroke="none" /><rect x="5" y="5.5" width="2.5" height="13" rx="1" fill="currentColor" stroke="none" /></svg>,
  shuffle: <svg viewBox="0 0 24 24"><path d="M16 4h4v4M4 20 20 4M20 16v4h-4M15 15l5 5M4 4l5 5" /></svg>,
  repeat: <svg viewBox="0 0 24 24"><path d="M17 2l3 3-3 3M3 11V9a4 4 0 0 1 4-4h13M7 22l-3-3 3-3M21 13v2a4 4 0 0 1-4 4H4" /></svg>,
  heart: <svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.7C1.3 8.2 3.1 4.5 6.6 4.5c2 0 3.4 1.1 4.4 2.6 1-1.5 2.4-2.6 4.4-2.6 3.5 0 5.3 3.7 3.8 6.8C19 15.6 12 20 12 20z" /></svg>,
  more: <svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none" /></svg>,
  down: <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>,
  back: <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg>,
  home: <svg viewBox="0 0 24 24"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" /></svg>,
  search: <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></svg>,
  lib: <svg viewBox="0 0 24 24"><path d="M5 4v16M10 4v16M15 4.5l4.5 15" /></svg>,
  plus: <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>,
  link: <svg viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>,
  radio: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" /><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8" /></svg>,
  note: <svg viewBox="0 0 24 24"><path d="M9 18V6l11-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></svg>,
  vol: <svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M16 9a4 4 0 0 1 0 6" /></svg>,
};

// ------------------------------------------------------------------ shared pieces
function Art({ item, size = 48, round = false, icon }) {
  const [broken, setBroken] = useState(false);
  const h = hue((item && (item.title || item.name)) || '');
  const style = { width: size, height: size, borderRadius: round ? '50%' : Math.max(6, size * 0.14) };
  if (item && item.cover && !broken) {
    return <img className="mu-art" style={style} src={resolveUrl(item.cover)} alt="" onError={() => setBroken(true)} />;
  }
  return (
    <div className="mu-art gen" style={{ ...style, background: `linear-gradient(140deg, hsl(${h} 70% 55%), hsl(${(h + 60) % 360} 65% 32%))` }}>
      {icon || I.note}
    </div>
  );
}

function TrackRow({ track, list, context, onMenu, index }) {
  const p = useStore(player);
  const active = p.track && p.track.id === track.id;
  return (
    <div className={'mu-row' + (active ? ' active' : '')}>
      <button className="mu-row-main" onClick={() => playTrack(track, list, context)}>
        {index !== undefined && <span className="mu-idx">{active && p.playing ? <i className="mu-eq"><b /><b /><b /></i> : index + 1}</span>}
        <Art item={track} size={44} icon={track.kind === 'radio' ? I.radio : undefined} />
        <div className="mu-row-text">
          <b>{track.title}</b>
          <span>{track.kind === 'custom' ? 'Your link · ' : track.kind === 'radio' ? 'Live · ' : ''}{track.artist}</span>
        </div>
      </button>
      {onMenu && <button className="mu-icon" onClick={() => onMenu(track)} aria-label="More">{I.more}</button>}
    </div>
  );
}

function Empty({ title, text, children }) {
  return <div className="mu-empty"><b>{title}</b><span>{text}</span>{children}</div>;
}

// ------------------------------------------------------------------ sheets & dialogs
function Sheet({ title, children, onClose }) {
  return (
    <div className="mu-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="mu-sheet">
        <div className="mu-grabber" />
        {title && <div className="mu-sheet-title">{title}</div>}
        {children}
        <button className="mu-sheet-btn cancel" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

function Prompt({ title, fields, confirm, onSubmit, onClose }) {
  const [values, setValues] = useState(() => fields.map((f) => f.value || ''));
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const ok = await onSubmit(values.map((v) => v.trim()));
    setBusy(false);
    if (ok) onClose();
  };
  return (
    <div className="mu-overlay center" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="mu-dialog" onSubmit={submit}>
        <b>{title}</b>
        {fields.map((f, i) => (
          <input key={i} autoFocus={i === 0} placeholder={f.placeholder} maxLength={f.max || 40} value={values[i]}
            onChange={(e) => { const v = [...values]; v[i] = e.target.value; setValues(v); }} />
        ))}
        {fields.some((f) => f.hint) && <div className="mu-hint">{fields.find((f) => f.hint).hint}</div>}
        <div className="mu-dialog-btns">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="strong" disabled={busy || !values[0].trim()}>{busy ? '…' : confirm}</button>
        </div>
      </form>
    </div>
  );
}

// ------------------------------------------------------------------ tabs
function Home({ open, onMenu }) {
  const lib = useStore(library);
  const p = useStore(player);
  const liked = resolveIds(lib.user.liked, lib);
  const recent = p.recent.filter((t) => t.kind === 'radio' || trackMap(lib)[t.id]);

  if (lib.loaded && !lib.tracks.length && !lib.stations.length && !lib.gta.length && !lib.user.custom.length) {
    return (
      <div className="mu-page">
        <h1 className="mu-h1">{greeting()}</h1>
        <Empty title="No music yet" text="The city library is empty. Server owners add songs and radio stations in npwd_music/config.lua. You can also save your own audio links from Library.">
          <button className="mu-pill" onClick={() => open({ name: 'addLink' })}>{I.link} Add a link</button>
        </Empty>
      </div>
    );
  }

  const tiles = [
    { key: 'liked', label: 'Liked songs', count: liked.length, view: { name: 'list', kind: 'liked' }, heart: true },
    ...lib.user.playlists.slice(0, 5).map((pl) => ({ key: pl.id, label: pl.name, count: pl.tracks.length, view: { name: 'list', kind: 'playlist', id: pl.id } })),
  ];

  return (
    <div className="mu-page">
      <h1 className="mu-h1">{greeting()}</h1>

      <div className="mu-tiles">
        {tiles.map((t) => (
          <button key={t.key} className="mu-tile" onClick={() => open(t.view)}>
            {t.heart ? <div className="mu-art liked" style={{ width: 46, height: 46 }}>{I.heart}</div> : <Art item={{ title: t.label }} size={46} />}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {recent.length > 0 && (
        <>
          <h2 className="mu-h2">Recently played</h2>
          <div className="mu-carousel">
            {recent.map((t) => (
              <button key={t.id} className="mu-card" onClick={() => playTrack(t, [t], 'Recently played')}>
                <Art item={t} size={118} round={t.kind === 'radio'} icon={t.kind === 'radio' ? I.radio : undefined} />
                <b>{t.title}</b><span>{t.artist}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {lib.gta.length > 0 && (
        <>
          <h2 className="mu-h2">GTA Radio</h2>
          <div className="mu-carousel">
            {lib.gta.map((s) => (
              <button key={s.id} className="mu-card" onClick={() => playTrack(s, lib.gta, 'GTA Radio')}>
                <Art item={s} size={118} round icon={I.radio} />
                <b>{s.title}</b><span>{s.artist}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {lib.stations.length > 0 && (
        <>
          <h2 className="mu-h2">Live radio</h2>
          <div className="mu-carousel">
            {lib.stations.map((s) => (
              <button key={s.id} className="mu-card" onClick={() => playTrack(s, lib.stations, 'Live radio')}>
                <Art item={s} size={118} round icon={I.radio} />
                <b>{s.title}</b><span>{s.artist}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {lib.tracks.length > 0 && (
        <>
          <div className="mu-h2-row">
            <h2 className="mu-h2">City library</h2>
            <button className="mu-link" onClick={() => playQueue(lib.tracks, 0, 'City library')}>Play all</button>
          </div>
          <div className="mu-list">
            {lib.tracks.slice(0, 8).map((t) => <TrackRow key={t.id} track={t} list={lib.tracks} context="City library" onMenu={onMenu} />)}
          </div>
        </>
      )}
    </div>
  );
}

function Search({ onMenu }) {
  const lib = useStore(library);
  const [q, setQ] = useState('');
  const all = [...lib.tracks, ...lib.user.custom.map((t) => ({ ...t, kind: 'custom' })), ...lib.stations, ...lib.gta];
  const query = q.trim().toLowerCase();
  const results = query ? all.filter((t) => [t.title, t.artist, t.album].some((v) => v && v.toLowerCase().includes(query))) : all;
  return (
    <div className="mu-page">
      <h1 className="mu-h1">Search</h1>
      <div className="mu-search">{I.search}<input value={q} placeholder="Songs, artists, stations" onChange={(e) => setQ(e.target.value)} /></div>
      {results.length === 0
        ? <Empty title={query ? 'No results' : 'Nothing to search yet'} text={query ? `Nothing matches "${q}".` : 'Songs added to the city library will show up here.'} />
        : <div className="mu-list">{results.map((t) => <TrackRow key={t.id} track={t} list={results} context="Search" onMenu={t.kind === 'radio' ? undefined : onMenu} />)}</div>}
    </div>
  );
}

function Library({ open }) {
  const lib = useStore(library);
  return (
    <div className="mu-page">
      <div className="mu-h1-row">
        <h1 className="mu-h1">Library</h1>
        <button className="mu-round" onClick={() => open({ name: 'newPlaylist' })} aria-label="New playlist">{I.plus}</button>
      </div>
      <div className="mu-list">
        <button className="mu-row-main pad" onClick={() => open({ name: 'list', kind: 'liked' })}>
          <div className="mu-art liked" style={{ width: 52, height: 52 }}>{I.heart}</div>
          <div className="mu-row-text"><b>Liked songs</b><span>{lib.user.liked.length} {lib.user.liked.length === 1 ? 'song' : 'songs'}</span></div>
        </button>
        <button className="mu-row-main pad" onClick={() => open({ name: 'list', kind: 'custom' })}>
          <div className="mu-art links" style={{ width: 52, height: 52 }}>{I.link}</div>
          <div className="mu-row-text"><b>Your links</b><span>{lib.user.custom.length} saved</span></div>
        </button>
        {lib.user.playlists.map((pl) => (
          <button key={pl.id} className="mu-row-main pad" onClick={() => open({ name: 'list', kind: 'playlist', id: pl.id })}>
            <Art item={{ title: pl.name }} size={52} />
            <div className="mu-row-text"><b>{pl.name}</b><span>Playlist · {pl.tracks.length} {pl.tracks.length === 1 ? 'song' : 'songs'}</span></div>
          </button>
        ))}
      </div>
      <div className="mu-actions">
        <button className="mu-pill" onClick={() => open({ name: 'newPlaylist' })}>{I.plus} New playlist</button>
        <button className="mu-pill" onClick={() => open({ name: 'addLink' })}>{I.link} Add a link</button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ list detail (playlist / liked / links)
function ListView({ view, back, open, onMenu }) {
  const lib = useStore(library);
  let title, ids, art, sub, playlist;
  if (view.kind === 'liked') {
    title = 'Liked songs'; ids = lib.user.liked; art = <div className="mu-art liked big">{I.heart}</div>;
  } else if (view.kind === 'custom') {
    title = 'Your links'; ids = lib.user.custom.map((t) => t.id); art = <div className="mu-art links big">{I.link}</div>;
  } else {
    playlist = lib.user.playlists.find((p) => p.id === view.id);
    if (!playlist) return <div className="mu-page"><button className="mu-back" onClick={back}>{I.back} Library</button><Empty title="Playlist removed" text="" /></div>;
    title = playlist.name; ids = playlist.tracks; art = <Art item={{ title }} size={150} />;
  }
  const tracks = resolveIds(ids, lib);
  sub = `${tracks.length} ${tracks.length === 1 ? 'song' : 'songs'}`;

  return (
    <div className="mu-page mu-slide">
      <div className="mu-topbar">
        <button className="mu-back" onClick={back}>{I.back}</button>
        {playlist && <button className="mu-icon" onClick={() => open({ name: 'playlistMenu', id: playlist.id })}>{I.more}</button>}
        {view.kind === 'custom' && <button className="mu-icon" onClick={() => open({ name: 'addLink' })}>{I.plus}</button>}
      </div>
      <div className="mu-hero">
        {art}
        <h1>{title}</h1>
        <span>{sub}</span>
        <div className="mu-hero-btns">
          <button className="mu-icon big" disabled={!tracks.length}
            onClick={() => { setShuffle(true); playQueue(tracks, Math.floor(Math.random() * tracks.length), title); }}>{I.shuffle}</button>
          <button className="mu-play" disabled={!tracks.length} onClick={() => { setShuffle(false); playQueue(tracks, 0, title); }}>{I.play}</button>
        </div>
      </div>
      {tracks.length === 0
        ? <Empty title="No songs here yet" text={view.kind === 'custom' ? 'Save a direct https link to an audio file or stream.' : 'Tap ··· on any song and choose "Add to playlist" or "Like".'} />
        : <div className="mu-list">{tracks.map((t, i) => <TrackRow key={t.id} index={i} track={t} list={tracks} context={title} onMenu={(tr) => onMenu(tr, playlist)} />)}</div>}
    </div>
  );
}

// ------------------------------------------------------------------ now playing
function NowPlaying({ close, onMenu }) {
  const p = useStore(player);
  const lib = useStore(library);
  const t = p.track;
  const [drag, setDrag] = useState(null);
  if (!t) return null;
  const radio = t.kind === 'radio';
  const liked = lib.user.liked.includes(t.id);
  const time = drag !== null ? drag : p.time;
  const pct = p.duration ? (time / p.duration) * 100 : 0;
  const h = hue(t.title);

  return (
    <div className="mu-np" style={{ background: `linear-gradient(180deg, hsl(${h} 45% 24%) 0%, #0b0d12 70%)` }}>
      <div className="mu-np-top">
        <button className="mu-icon" onClick={close}>{I.down}</button>
        <div><span>Playing from</span><b>{p.context || (radio ? 'Live radio' : 'Music')}</b></div>
        <button className="mu-icon" onClick={() => !radio && onMenu(t)} style={{ visibility: radio ? 'hidden' : 'visible' }}>{I.more}</button>
      </div>

      <div className="mu-np-art"><Art item={t} size={270} icon={radio ? I.radio : undefined} /></div>

      <div className="mu-np-info">
        <div><b>{t.title}</b><span>{t.artist}</span></div>
        {!radio && <button className={'mu-icon like' + (liked ? ' on' : '')} onClick={() => act('toggleLike', { id: t.id })}>{I.heart}</button>}
      </div>

      {radio ? (
        <div className="mu-live"><i />LIVE</div>
      ) : (
        <div className="mu-seek">
          <input type="range" min="0" max={p.duration || 1} step="0.5" value={Math.min(time, p.duration || 1)}
            style={{ '--pct': `${pct}%` }}
            onChange={(e) => setDrag(Number(e.target.value))}
            onMouseUp={(e) => { seek(Number(e.target.value)); setDrag(null); }} />
          <div className="mu-times"><span>{fmtTime(time)}</span><span>{p.loading && !p.duration ? 'Loading…' : fmtTime(p.duration)}</span></div>
        </div>
      )}

      <div className="mu-controls">
        <button className={'mu-icon' + (p.shuffle ? ' on' : '')} onClick={toggleShuffle} disabled={radio}>{I.shuffle}</button>
        <button className="mu-icon xl" onClick={prev}>{I.prev}</button>
        <button className="mu-big-play" onClick={toggle}>{p.loading && p.playing ? <i className="mu-spinner" /> : p.playing ? I.pause : I.play}</button>
        <button className="mu-icon xl" onClick={() => next(false)}>{I.next}</button>
        <button className={'mu-icon' + (p.repeat !== 'off' ? ' on' : '')} onClick={cycleRepeat} disabled={radio}>
          {I.repeat}{p.repeat === 'one' && <sup>1</sup>}
        </button>
      </div>

      {t.gta ? (
        <div className="mu-volume" style={{ justifyContent: 'center', fontSize: 12, opacity: 0.7 }}>
          {I.vol}<span>Volume follows your game Radio Volume setting</span>
        </div>
      ) : (
        <div className="mu-volume">
          {I.vol}
          <input type="range" min="0" max="1" step="0.01" value={p.volume} style={{ '--pct': `${p.volume * 100}%` }}
            onChange={(e) => setVolume(Number(e.target.value))} />
        </div>
      )}
    </div>
  );
}

function MiniPlayer({ expand }) {
  const p = useStore(player);
  if (!p.track) return null;
  const pct = p.duration ? (p.time / p.duration) * 100 : 0;
  return (
    <div className="mu-mini" onClick={expand}>
      <Art item={p.track} size={40} icon={p.track.kind === 'radio' ? I.radio : undefined} />
      <div className="mu-mini-text"><b>{p.track.title}</b><span>{p.track.artist}</span></div>
      <button className="mu-icon" onClick={(e) => { e.stopPropagation(); toggle(); }}>{p.playing ? I.pause : I.play}</button>
      <button className="mu-icon" onClick={(e) => { e.stopPropagation(); next(false); }}>{I.next}</button>
      <div className="mu-mini-bar" style={{ width: `${pct}%` }} />
    </div>
  );
}

// ------------------------------------------------------------------ app
export default function App() {
  useStyles();
  const p = useStore(player);
  const lib = useStore(library);
  const [tab, setTab] = useState('home');
  const [stack, setStack] = useState([]);       // pushed list views
  const [modal, setModal] = useState(null);     // sheets / dialogs
  const [nowPlaying, setNowPlaying] = useState(false);

  useEffect(() => { loadLibrary(); }, []);

  const open = (v) => (v.name === 'list' ? setStack((s) => [...s, v]) : setModal(v));
  const back = () => setStack((s) => s.slice(0, -1));
  const trackMenu = (track, playlist) => setModal({ name: 'trackMenu', track, playlist });
  const view = stack[stack.length - 1];

  const closeModal = () => setModal(null);

  return (
    <div className="mu-app">
      <div className="mu-body">
        {lib.error && !lib.loaded ? (
          <Empty title="Couldn't load music" text={lib.error}><button className="mu-pill" onClick={() => loadLibrary(true)}>Try again</button></Empty>
        ) : !lib.loaded ? (
          <div className="mu-loading"><i className="mu-spinner" /></div>
        ) : view ? (
          <ListView view={view} back={back} open={open} onMenu={trackMenu} />
        ) : tab === 'home' ? <Home open={open} onMenu={trackMenu} />
          : tab === 'search' ? <Search onMenu={trackMenu} />
            : <Library open={open} />}
      </div>

      <MiniPlayer expand={() => setNowPlaying(true)} />

      <nav className="mu-tabs">
        {[['home', 'Home', I.home], ['search', 'Search', I.search], ['library', 'Library', I.lib]].map(([id, label, icon]) => (
          <button key={id} className={tab === id && !view ? 'active' : ''} onClick={() => { setTab(id); setStack([]); }}>{icon}<span>{label}</span></button>
        ))}
      </nav>

      {nowPlaying && <NowPlaying close={() => setNowPlaying(false)} onMenu={(t) => trackMenu(t)} />}

      {/* ---------- modals ---------- */}
      {modal && modal.name === 'trackMenu' && (() => {
        const t = modal.track;
        const liked = lib.user.liked.includes(t.id);
        return (
          <Sheet title={t.title} onClose={closeModal}>
            <button className="mu-sheet-btn" onClick={() => { act('toggleLike', { id: t.id }, liked ? 'Removed from Liked songs' : 'Added to Liked songs'); closeModal(); }}>
              {I.heart}{liked ? 'Remove from Liked songs' : 'Like'}
            </button>
            <button className="mu-sheet-btn" onClick={() => setModal({ name: 'addTo', track: t })}>{I.plus}Add to playlist</button>
            {modal.playlist && (
              <button className="mu-sheet-btn" onClick={() => { act('playlistRemove', { id: modal.playlist.id, trackId: t.id }, 'Removed from playlist'); closeModal(); }}>
                {I.lib}Remove from this playlist
              </button>
            )}
            {t.kind === 'custom' && (
              <button className="mu-sheet-btn danger" onClick={() => { act('removeCustom', { id: t.id }, 'Link deleted'); closeModal(); }}>
                {I.link}Delete this link
              </button>
            )}
          </Sheet>
        );
      })()}

      {modal && modal.name === 'addTo' && (
        <Sheet title="Add to playlist" onClose={closeModal}>
          <button className="mu-sheet-btn" onClick={() => setModal({ name: 'newPlaylist', trackId: modal.track.id })}>{I.plus}New playlist</button>
          {lib.user.playlists.map((pl) => (
            <button key={pl.id} className="mu-sheet-btn" onClick={() => { act('playlistAdd', { id: pl.id, trackId: modal.track.id }, `Added to ${pl.name}`); closeModal(); }}>
              <Art item={{ title: pl.name }} size={26} />{pl.name}
            </button>
          ))}
        </Sheet>
      )}

      {modal && modal.name === 'playlistMenu' && (() => {
        const pl = lib.user.playlists.find((x) => x.id === modal.id);
        if (!pl) return null;
        return (
          <Sheet title={pl.name} onClose={closeModal}>
            <button className="mu-sheet-btn" onClick={() => setModal({ name: 'rename', id: pl.id, value: pl.name })}>{I.note}Rename</button>
            <button className="mu-sheet-btn danger" onClick={() => setModal({ name: 'confirmDelete', id: pl.id, label: pl.name })}>{I.lib}Delete playlist</button>
          </Sheet>
        );
      })()}

      {modal && modal.name === 'confirmDelete' && (
        <Sheet title={`Delete "${modal.label}"?`} onClose={closeModal}>
          <button className="mu-sheet-btn danger center" onClick={async () => { if (await act('deletePlaylist', { id: modal.id }, 'Playlist deleted')) { back(); } closeModal(); }}>Delete playlist</button>
        </Sheet>
      )}

      {modal && modal.name === 'newPlaylist' && (
        <Prompt title="New playlist" confirm="Create" onClose={closeModal}
          fields={[{ placeholder: 'Playlist name' }]}
          onSubmit={([name]) => act('createPlaylist', { name, trackId: modal.trackId }, modal.trackId ? 'Playlist created with the song' : 'Playlist created')} />
      )}

      {modal && modal.name === 'rename' && (
        <Prompt title="Rename playlist" confirm="Save" onClose={closeModal}
          fields={[{ placeholder: 'Playlist name', value: modal.value }]}
          onSubmit={([name]) => act('renamePlaylist', { id: modal.id, name }, 'Playlist renamed')} />
      )}

      {modal && modal.name === 'addLink' && (
        <Prompt title="Add a link" confirm="Save" onClose={closeModal}
          fields={[
            { placeholder: 'Title' },
            { placeholder: 'Artist (optional)' },
            { placeholder: 'https://…/song.mp3', max: 300, hint: 'Direct https link to an .mp3 / .ogg file or a radio stream.' },
          ]}
          onSubmit={([title, artist, url]) => {
            if (!url) { act('addCustom', { title, artist, url }); return false; }
            return act('addCustom', { title, artist, url }, 'Saved to Your links');
          }} />
      )}

      {p.toast && <div className="mu-toast">{p.toast}</div>}
    </div>
  );
}
