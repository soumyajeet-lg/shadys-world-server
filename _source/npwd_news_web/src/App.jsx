import React from 'react';
import { nui } from './nui.js';
import { CSS } from './styles.js';

const { useState, useEffect, useCallback, useRef } = React;

export const CATEGORIES = [
  { id: 'all', label: 'Top' },
  { id: 'breaking', label: 'Breaking' },
  { id: 'city', label: 'City' },
  { id: 'crime', label: 'Crime' },
  { id: 'traffic', label: 'Traffic' },
  { id: 'business', label: 'Business' },
  { id: 'events', label: 'Events' },
  { id: 'sports', label: 'Sports' },
  { id: 'weather', label: 'Weather' },
];
const POST_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all' && c.id !== 'breaking');
const labelOf = (id) => (CATEGORIES.find((c) => c.id === id) || { label: id }).label;

const LIMITS = { titleMin: 8, titleMax: 90, bodyMin: 30, bodyMax: 3000 };

function timeAgo(unix) {
  const s = Math.max(0, Math.floor(Date.now() / 1000) - unix);
  if (s < 60) return 'Just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return new Date(unix * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function useStyles() {
  useEffect(() => {
    if (document.getElementById('npwd-news-css')) return;
    const el = document.createElement('style');
    el.id = 'npwd-news-css';
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

// ---------------------------------------------------------------------------------------------
const Chevron = () => (
  <svg width="11" height="18" viewBox="0 0 11 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 2 2 9l7 7" /></svg>
);
const Plus = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
);
const Refresh = ({ spin }) => (
  <svg className={spin ? 'nw-spin' : ''} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
);

function Tag({ category, breaking }) {
  return (
    <span className={'nw-tag' + (breaking ? ' nw-tag-breaking' : '')}>
      {breaking ? 'Breaking' : labelOf(category)}
    </span>
  );
}

// ---------------------------------------------------------------------------------------------
function Feed({ state, setState, openArticle, openCompose, reload }) {
  const { items, loading, error, category, canPost, hasMore, loadingMore } = state;
  const hero = items[0];
  const rest = items.slice(1);

  return (
    <div className="nw-screen">
      <div className="nw-head">
        <div className="nw-date">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        <div className="nw-title-row">
          <h1>News</h1>
          <button className="nw-icon-btn" onClick={() => reload(category)} aria-label="Refresh"><Refresh spin={loading} /></button>
        </div>
        <div className="nw-chips">
          {CATEGORIES.map((c) => (
            <button key={c.id} className={'nw-chip' + (c.id === category ? ' active' : '')}
              onClick={() => { if (c.id !== category) { setState((s) => ({ ...s, category: c.id })); reload(c.id); } }}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="nw-scroll">
        {loading && items.length === 0 && (
          <div className="nw-list">{[0, 1, 2, 3].map((i) => <div key={i} className="nw-skel" />)}</div>
        )}

        {!loading && error && (
          <div className="nw-empty"><b>Couldn't load news</b><span>{error}</span><button className="nw-btn-ghost" onClick={() => reload(category)}>Try again</button></div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="nw-empty">
            <b>No stories yet</b>
            <span>{category === 'all' ? 'When reporters publish, stories appear here.' : `Nothing in ${labelOf(category)} yet.`}</span>
          </div>
        )}

        {hero && (
          <button className={'nw-hero' + (hero.breaking ? ' breaking' : '')} onClick={() => openArticle(hero.id)}>
            {hero.image && <div className="nw-hero-img" style={{ backgroundImage: `url("${hero.image}")` }} />}
            <div className="nw-hero-body">
              <Tag category={hero.category} breaking={hero.breaking} />
              <h2>{hero.title}</h2>
              <p>{hero.excerpt}</p>
              <div className="nw-meta">{hero.author} · {timeAgo(hero.created)}</div>
            </div>
          </button>
        )}

        {rest.length > 0 && (
          <div className="nw-list">
            {rest.map((it) => (
              <button key={it.id} className="nw-row" onClick={() => openArticle(it.id)}>
                <div className="nw-row-text">
                  <Tag category={it.category} breaking={it.breaking} />
                  <h3>{it.title}</h3>
                  <div className="nw-meta">{it.author} · {timeAgo(it.created)}</div>
                </div>
                {it.image && <div className="nw-thumb" style={{ backgroundImage: `url("${it.image}")` }} />}
              </button>
            ))}
          </div>
        )}

        {hasMore && !loading && (
          <button className="nw-btn-ghost nw-more" disabled={loadingMore}
            onClick={() => reload(category, items[items.length - 1].id)}>
            {loadingMore ? 'Loading…' : 'Load older stories'}
          </button>
        )}
        <div style={{ height: canPost ? 84 : 24 }} />
      </div>

      {canPost && (
        <button className="nw-fab" onClick={openCompose}><Plus /><span>New story</span></button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
function Article({ id, back, onDeleted, canModerate }) {
  const [article, setArticle] = useState(null);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    nui('getArticle', { id }).then((res) => {
      if (!alive) return;
      if (res && res.ok) setArticle(res.article);
      else setError((res && res.error) || 'This story is no longer available.');
    });
    return () => { alive = false; };
  }, [id]);

  const remove = async () => {
    setBusy(true);
    const res = await nui('deleteArticle', { id });
    setBusy(false);
    if (res && res.ok) onDeleted(id);
    else setError((res && res.error) || 'Could not delete the story.');
  };

  return (
    <div className="nw-screen nw-slide">
      <div className="nw-nav">
        <button className="nw-back" onClick={back}><Chevron /> News</button>
      </div>
      <div className="nw-scroll">
        {!article && !error && <div className="nw-article"><div className="nw-skel tall" /><div className="nw-skel" /></div>}
        {error && <div className="nw-empty"><b>Unavailable</b><span>{error}</span></div>}
        {article && (
          <article className="nw-article">
            <Tag category={article.category} breaking={article.breaking} />
            <h1>{article.title}</h1>
            <div className="nw-byline">
              <div className="nw-avatar">{(article.author || '?').charAt(0)}</div>
              <div><b>{article.author}</b><span>{timeAgo(article.created)} · {labelOf(article.category)}</span></div>
            </div>
            {article.image && <img className="nw-article-img" src={article.image} alt="" />}
            {article.body.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}

            {(article.mine || canModerate) && (
              <div className="nw-danger-zone">
                {!confirm
                  ? <button className="nw-btn-ghost danger" onClick={() => setConfirm(true)}>Delete story</button>
                  : (
                    <div className="nw-confirm">
                      <span>Delete this story for everyone?</span>
                      <div>
                        <button className="nw-btn-ghost" onClick={() => setConfirm(false)} disabled={busy}>Cancel</button>
                        <button className="nw-btn danger" onClick={remove} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button>
                      </div>
                    </div>
                  )}
              </div>
            )}
          </article>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
function Compose({ back, onPublished, canBreaking }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('city');
  const [image, setImage] = useState('');
  const [breaking, setBreaking] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const t = title.trim(), b = body.trim();
  const valid = t.length >= LIMITS.titleMin && t.length <= LIMITS.titleMax && b.length >= LIMITS.bodyMin && b.length <= LIMITS.bodyMax;

  const publish = async () => {
    if (!valid || busy) return;
    setBusy(true); setError(null);
    const res = await nui('publish', { title: t, body: b, category, image: image.trim(), breaking });
    setBusy(false);
    if (res && res.ok) onPublished(res.id);
    else setError((res && res.error) || 'Could not publish the story.');
  };

  return (
    <div className="nw-screen nw-slide">
      <div className="nw-nav split">
        <button className="nw-back" onClick={back}>Cancel</button>
        <b>New story</b>
        <button className={'nw-publish' + (valid ? '' : ' off')} onClick={publish} disabled={!valid || busy}>{busy ? 'Posting…' : 'Publish'}</button>
      </div>
      <div className="nw-scroll nw-form">
        <label>Headline</label>
        <input value={title} maxLength={LIMITS.titleMax} placeholder="What happened?" onChange={(e) => setTitle(e.target.value)} />
        <div className="nw-count">{t.length}/{LIMITS.titleMax}</div>

        <label>Section</label>
        <div className="nw-chips wrap">
          {POST_CATEGORIES.map((c) => (
            <button key={c.id} className={'nw-chip' + (c.id === category ? ' active' : '')} onClick={() => setCategory(c.id)}>{c.label}</button>
          ))}
        </div>

        <label>Story</label>
        <textarea value={body} maxLength={LIMITS.bodyMax} rows={9} placeholder="Write the full story. Keep it factual and in character." onChange={(e) => setBody(e.target.value)} />
        <div className="nw-count">{b.length < LIMITS.bodyMin ? `${LIMITS.bodyMin - b.length} more characters needed` : `${b.length}/${LIMITS.bodyMax}`}</div>

        <label>Photo link <i>optional</i></label>
        <input value={image} placeholder="https://i.imgur.com/…" onChange={(e) => setImage(e.target.value)} />
        <div className="nw-hint">Use a direct image link from Imgur, Discord or Fivemanage.</div>

        {canBreaking && (
          <button className={'nw-toggle' + (breaking ? ' on' : '')} onClick={() => setBreaking(!breaking)}>
            <div><b>Breaking news</b><span>Pins the story and alerts every phone in the city.</span></div>
            <i />
          </button>
        )}

        {error && <div className="nw-error">{error}</div>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
export default function App() {
  useStyles();
  const [view, setView] = useState({ name: 'feed' });
  const [state, setState] = useState({
    items: [], loading: true, loadingMore: false, error: null, category: 'all',
    canPost: false, canModerate: false, canBreaking: false, hasMore: false,
  });
  const categoryRef = useRef('all');

  const reload = useCallback(async (category = 'all', before) => {
    categoryRef.current = category;
    setState((s) => ({ ...s, error: null, ...(before ? { loadingMore: true } : { loading: true, items: [] }) }));
    const res = await nui('getFeed', { category, before });
    if (categoryRef.current !== category) return; // user switched section meanwhile
    if (!res || !res.ok) {
      setState((s) => ({ ...s, loading: false, loadingMore: false, error: (res && res.error) || 'Unknown error' }));
      return;
    }
    setState((s) => ({
      ...s,
      loading: false, loadingMore: false,
      items: before ? [...s.items, ...res.items] : res.items,
      hasMore: res.hasMore, canPost: res.canPost, canModerate: res.canModerate, canBreaking: res.canBreaking,
    }));
  }, []);

  useEffect(() => { reload('all'); }, [reload]);

  // live updates pushed by client.lua through exports.npwd:sendNPWDMessage
  useEffect(() => {
    const onMessage = (e) => {
      const d = e.data;
      if (!d || d.app !== 'npwd_news') return;
      if (d.method === 'published' && d.data) {
        const c = categoryRef.current;
        const fits = c === 'all' || (c === 'breaking' ? d.data.breaking : d.data.category === c);
        if (fits) setState((s) => (s.items.some((i) => i.id === d.data.id) ? s : { ...s, items: [d.data, ...s.items] }));
      } else if (d.method === 'deleted' && d.data) {
        setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== d.data.id) }));
      } else if (d.method === 'permissions' && d.data) {
        setState((s) => ({ ...s, canPost: d.data.canPost, canModerate: d.data.canModerate, canBreaking: d.data.canBreaking }));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <div className="nw-app">
      {view.name === 'feed' && (
        <Feed state={state} setState={setState} reload={reload}
          openArticle={(id) => setView({ name: 'article', id })}
          openCompose={() => setView({ name: 'compose' })} />
      )}
      {view.name === 'article' && (
        <Article id={view.id} canModerate={state.canModerate}
          back={() => setView({ name: 'feed' })}
          onDeleted={(id) => { setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) })); setView({ name: 'feed' }); }} />
      )}
      {view.name === 'compose' && (
        <Compose back={() => setView({ name: 'feed' })} canBreaking={state.canBreaking}
          onPublished={(id) => { reload(categoryRef.current); setView({ name: 'article', id }); }} />
      )}
    </div>
  );
}
