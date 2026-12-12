import React from 'react';
import { nui } from './nui.js';
import { CSS } from './styles.js';

const { useState, useEffect, useCallback, useRef } = React;

const LIMITS = { usernameMin: 3, usernameMax: 20, nameMax: 40, bioMax: 150, captionMax: 300, commentMax: 200 };
const USERNAME_RE = /^[a-z0-9_.]{3,20}$/;

function timeAgo(unix) {
  const s = Math.max(0, Math.floor(Date.now() / 1000) - unix);
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d`;
  return new Date(unix * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
const compact = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? Math.floor(n / 1e3) + 'K' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(n));

function useStyles() {
  useEffect(() => {
    if (document.getElementById('npwd-photogram-css')) return;
    const el = document.createElement('style');
    el.id = 'npwd-photogram-css';
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

// ------------------------------------------------------------------ icons
const I = {
  heart: (on) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><path d="M12 20.5s-7.5-4.4-9.2-9.3C1.7 7.9 3.9 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.4 0 5.6 3.4 4.5 6.7-1.7 4.9-9.2 9.3-9.2 9.3z" /></svg>
  ),
  comment: () => (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.5-4.4A8.4 8.4 0 1 1 20.5 11.6z" /></svg>),
  home: (on) => (<svg width="25" height="25" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round"><path d="M3.5 10.5 12 3.5l8.5 7V20a.5.5 0 0 1-.5.5h-5v-6h-6v6H4a.5.5 0 0 1-.5-.5z" /></svg>),
  search: () => (<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></svg>),
  plus: () => (<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><path d="M12 8v8M8 12h8" /></svg>),
  back: () => (<svg width="11" height="18" viewBox="0 0 11 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 2 2 9l7 7" /></svg>),
  more: () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>),
  refresh: (spin) => (<svg className={spin ? 'pg-spin' : ''} width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>),
};

function Avatar({ src, name, size = 32, ring }) {
  const letter = (name || '?').replace(/^@/, '').charAt(0).toUpperCase();
  return (
    <div className={'pg-avatar' + (ring ? ' ring' : '')} style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {src ? <img src={src} alt="" /> : <span>{letter}</span>}
    </div>
  );
}

function Img({ src, className }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={'pg-img ' + (className || '')}>
      {!failed && <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />}
      {failed && <span className="pg-img-err">Image unavailable</span>}
    </div>
  );
}

function Empty({ title, text, children }) {
  return <div className="pg-empty"><b>{title}</b>{text && <span>{text}</span>}{children}</div>;
}

// ------------------------------------------------------------------ post card
function PostCard({ post, onUpdate, openPost, openProfile, detail }) {
  const [burst, setBurst] = useState(false);
  const busy = useRef(false);

  const setLike = async (like) => {
    if (busy.current || post.liked === like) return;
    busy.current = true;
    onUpdate({ ...post, liked: like, likes: post.likes + (like ? 1 : -1) }); // optimistic
    const res = await nui('setLike', { id: post.id, like });
    busy.current = false;
    if (res && res.ok) onUpdate({ ...post, liked: res.liked, likes: res.likes });
    else onUpdate(post);
  };

  const doubleTap = () => {
    setBurst(true);
    setTimeout(() => setBurst(false), 650);
    setLike(true);
  };

  return (
    <article className="pg-post">
      <header className="pg-post-head">
        <button className="pg-user" onClick={() => openProfile(post.author.username)}>
          <Avatar src={post.author.avatar} name={post.author.username} size={32} />
          <div><b>{post.author.username}</b><span>{timeAgo(post.created)}</span></div>
        </button>
      </header>
      <div className="pg-media" onDoubleClick={doubleTap}>
        <Img src={post.image} />
        {burst && <div className="pg-burst">{I.heart(true)}</div>}
      </div>
      <div className="pg-actions">
        <button className={'pg-act' + (post.liked ? ' liked' : '')} onClick={() => setLike(!post.liked)}>{I.heart(post.liked)}</button>
        <button className="pg-act" onClick={() => !detail && openPost(post.id)}>{I.comment()}</button>
      </div>
      <div className="pg-post-body">
        <b className="pg-likes">{post.likes === 1 ? '1 like' : `${compact(post.likes)} likes`}</b>
        {post.caption && (
          <p className="pg-caption"><button onClick={() => openProfile(post.author.username)}>{post.author.username}</button> {post.caption}</p>
        )}
        {!detail && post.comments > 0 && (
          <button className="pg-muted-link" onClick={() => openPost(post.id)}>
            {post.comments === 1 ? 'View 1 comment' : `View all ${post.comments} comments`}
          </button>
        )}
      </div>
    </article>
  );
}

// ------------------------------------------------------------------ feed
function Feed({ nav }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [mode, setMode] = useState('following');
  const [error, setError] = useState(null);

  const load = useCallback(async (before) => {
    if (before) setMore(true); else { setLoading(true); setError(null); }
    const res = await nui('getFeed', { before });
    setLoading(false); setMore(false);
    if (!res || !res.ok) { setError((res && res.error) || 'Could not load your feed.'); return; }
    setItems((cur) => (before ? [...cur, ...res.items] : res.items));
    setHasMore(res.hasMore);
    setMode(res.mode);
  }, []);

  useEffect(() => { load(); }, [load]);
  const update = (p) => setItems((cur) => cur.map((x) => (x.id === p.id ? p : x)));

  return (
    <div className="pg-screen">
      <div className="pg-top">
        <div className="pg-wordmark">Photogram</div>
        <button className="pg-icon" onClick={() => load()}>{I.refresh(loading)}</button>
      </div>
      <div className="pg-scroll">
        {mode === 'discover' && items.length > 0 && (
          <div className="pg-banner">You're seeing the latest posts. Follow people to build your own feed.</div>
        )}
        {loading && items.length === 0 && [0, 1].map((i) => <div key={i} className="pg-skel-post"><div className="pg-skel s1" /><div className="pg-skel s2" /></div>)}
        {!loading && error && <Empty title="Couldn't load" text={error}><button className="pg-btn ghost" onClick={() => load()}>Try again</button></Empty>}
        {!loading && !error && items.length === 0 && (
          <Empty title="Nothing here yet" text="Be the first to share a photo with the city.">
            <button className="pg-btn" onClick={() => nav.tab('create')}>Share a photo</button>
          </Empty>
        )}
        {items.map((p) => (
          <PostCard key={p.id} post={p} onUpdate={update} openPost={(id) => nav.push({ type: 'post', id })} openProfile={(u) => nav.push({ type: 'profile', username: u })} />
        ))}
        {hasMore && !loading && (
          <button className="pg-btn ghost pg-more" disabled={more} onClick={() => load(items[items.length - 1].id)}>{more ? 'Loading…' : 'Load more'}</button>
        )}
        <div style={{ height: 16 }} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ post detail
function PostDetail({ id, nav, me, onDeleted }) {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [menu, setMenu] = useState(false);
  const listEnd = useRef(null);

  useEffect(() => {
    let alive = true;
    nui('getPost', { id }).then((res) => {
      if (!alive) return;
      if (res && res.ok) { setPost(res.post); setComments(res.comments); } else setError((res && res.error) || 'Post not found.');
    });
    return () => { alive = false; };
  }, [id]);

  const send = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setSending(true);
    const res = await nui('addComment', { id, text: t });
    setSending(false);
    if (res && res.ok) {
      setComments((c) => [...c, res.comment]);
      setPost((p) => ({ ...p, comments: p.comments + 1 }));
      setText('');
      setTimeout(() => listEnd.current && listEnd.current.scrollIntoView({ behavior: 'smooth' }), 30);
    } else nav.toast((res && res.error) || 'Could not post comment.');
  };

  const removeComment = async (cid) => {
    const res = await nui('deleteComment', { id: cid });
    if (res && res.ok) { setComments((c) => c.filter((x) => x.id !== cid)); setPost((p) => ({ ...p, comments: Math.max(0, p.comments - 1) })); }
    else nav.toast((res && res.error) || 'Could not delete comment.');
  };

  const removePost = async () => {
    setMenu(false);
    const res = await nui('deletePost', { id });
    if (res && res.ok) { onDeleted(id); nav.toast('Post deleted'); nav.pop(); }
    else nav.toast((res && res.error) || 'Could not delete post.');
  };

  return (
    <div className="pg-screen pg-slide">
      <div className="pg-nav">
        <button className="pg-back" onClick={nav.pop}>{I.back()}</button>
        <b>Post</b>
        {post && post.canDelete ? <button className="pg-icon flat" onClick={() => setMenu(true)}>{I.more()}</button> : <span style={{ width: 34 }} />}
      </div>
      <div className="pg-scroll">
        {error && <Empty title="Unavailable" text={error} />}
        {!post && !error && <div className="pg-skel-post"><div className="pg-skel s1" /><div className="pg-skel s2" /></div>}
        {post && (
          <>
            <PostCard post={post} detail onUpdate={setPost} openPost={() => {}} openProfile={(u) => nav.push({ type: 'profile', username: u })} />
            <div className="pg-comments">
              {comments.length === 0 && <div className="pg-muted center">No comments yet. Start the conversation.</div>}
              {comments.map((c) => (
                <div key={c.id} className="pg-comment">
                  <button onClick={() => nav.push({ type: 'profile', username: c.username })}><Avatar src={c.avatar} name={c.username} size={30} /></button>
                  <div className="pg-comment-body">
                    <p><button onClick={() => nav.push({ type: 'profile', username: c.username })}>{c.username}</button> {c.text}</p>
                    <span>{timeAgo(c.created)}{c.canDelete && <button className="pg-del" onClick={() => removeComment(c.id)}>Delete</button>}</span>
                  </div>
                </div>
              ))}
              <div ref={listEnd} />
            </div>
          </>
        )}
      </div>
      {post && (
        <div className="pg-compose-bar">
          <Avatar src={me && me.avatar} name={me && me.username} size={30} />
          <input value={text} maxLength={LIMITS.commentMax} placeholder="Add a comment…" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} />
          <button className={'pg-send' + (text.trim() ? '' : ' off')} disabled={!text.trim() || sending} onClick={send}>{sending ? '…' : 'Post'}</button>
        </div>
      )}
      {menu && (
        <div className="pg-sheet-wrap" onClick={() => setMenu(false)}>
          <div className="pg-sheet" onClick={(e) => e.stopPropagation()}>
            <button className="danger" onClick={removePost}>Delete post</button>
            <button onClick={() => setMenu(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ explore
function Explore({ nav }) {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState('');
  const [users, setUsers] = useState([]);
  const timer = useRef(null);

  useEffect(() => { nui('getExplore').then((res) => setItems(res && res.ok ? res.items : [])); }, []);
  useEffect(() => {
    clearTimeout(timer.current);
    const query = q.trim();
    if (!query) { setUsers([]); return; }
    timer.current = setTimeout(async () => {
      const res = await nui('searchUsers', { q: query });
      setUsers(res && res.ok ? res.users : []);
    }, 250);
    return () => clearTimeout(timer.current);
  }, [q]);

  return (
    <div className="pg-screen">
      <div className="pg-search">
        {I.search()}
        <input value={q} placeholder="Search people" onChange={(e) => setQ(e.target.value)} />
        {q && <button onClick={() => setQ('')}>Cancel</button>}
      </div>
      <div className="pg-scroll flush">
        {q.trim() ? (
          <div className="pg-users">
            {users.length === 0 && <div className="pg-muted center">No accounts found.</div>}
            {users.map((u) => (
              <button key={u.username} className="pg-user-row" onClick={() => nav.push({ type: 'profile', username: u.username })}>
                <Avatar src={u.avatar} name={u.username} size={44} />
                <div><b>{u.username}</b><span>{u.name}</span></div>
              </button>
            ))}
          </div>
        ) : (
          <>
            {items === null && <div className="pg-grid">{Array.from({ length: 12 }).map((_, i) => <div key={i} className="pg-skel tile" />)}</div>}
            {items && items.length === 0 && <Empty title="Nothing to explore yet" text="Popular posts from around the city will appear here." />}
            {items && items.length > 0 && (
              <div className="pg-grid dense">
                {items.map((p, i) => (
                  <button key={p.id + ':' + i} className={'pg-tile' + (i % 10 === 2 ? ' big' : '')} onClick={() => nav.push({ type: 'post', id: p.id })}><Img src={p.image} /></button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ profile
function Profile({ username, nav, isTab }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await nui('getProfile', { username });
    if (res && res.ok) setData(res); else setError((res && res.error) || 'Account not found.');
  }, [username]);
  useEffect(() => { setData(null); setError(null); load(); }, [load, nav.version]);

  const follow = async () => {
    if (busy) return;
    setBusy(true);
    const want = !data.profile.isFollowing;
    const res = await nui('toggleFollow', { username, follow: want });
    setBusy(false);
    if (res && res.ok) setData((d) => ({ ...d, profile: { ...d.profile, isFollowing: res.isFollowing, followers: res.followers } }));
    else nav.toast((res && res.error) || 'Could not update follow.');
  };

  const p = data && data.profile;
  return (
    <div className={'pg-screen' + (isTab ? '' : ' pg-slide')}>
      <div className="pg-nav">
        {isTab ? <span style={{ width: 34 }} /> : <button className="pg-back" onClick={nav.pop}>{I.back()}</button>}
        <b>{p ? p.username : username}</b>
        <span style={{ width: 34 }} />
      </div>
      <div className="pg-scroll flush">
        {error && <Empty title="Not found" text={error} />}
        {!p && !error && <div className="pg-profile"><div className="pg-skel s2" /></div>}
        {p && (
          <>
            <div className="pg-profile">
              <div className="pg-profile-row">
                <Avatar src={p.avatar} name={p.username} size={78} ring />
                <div className="pg-stats">
                  <div><b>{compact(p.posts)}</b><span>Posts</span></div>
                  <div><b>{compact(p.followers)}</b><span>Followers</span></div>
                  <div><b>{compact(p.following)}</b><span>Following</span></div>
                </div>
              </div>
              <div className="pg-name">{p.name}</div>
              {p.bio && <div className="pg-bio">{p.bio}</div>}
              {p.isMe
                ? <button className="pg-btn ghost wide" onClick={() => nav.push({ type: 'edit' })}>Edit profile</button>
                : <button className={'pg-btn wide' + (p.isFollowing ? ' ghost' : '')} disabled={busy} onClick={follow}>{p.isFollowing ? 'Following' : 'Follow'}</button>}
            </div>
            {data.posts.length === 0
              ? <Empty title={p.isMe ? 'Share your first photo' : 'No posts yet'} text={p.isMe ? 'Photos you share will appear on your profile.' : null} />
              : (
                <div className="pg-grid">
                  {data.posts.map((x) => (
                    <button key={x.id} className="pg-tile" onClick={() => nav.push({ type: 'post', id: x.id })}><Img src={x.image} /></button>
                  ))}
                </div>
              )}
          </>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ setup / edit profile
function ProfileForm({ me, onSaved, onCancel }) {
  const [username, setUsername] = useState(me ? me.username : '');
  const [name, setName] = useState(me ? me.name : '');
  const [bio, setBio] = useState(me ? me.bio : '');
  const [avatar, setAvatar] = useState(me && me.avatar ? me.avatar : '');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const u = username.trim().toLowerCase().replace(/^@/, '');
  const validU = USERNAME_RE.test(u);

  const save = async () => {
    if (!validU || busy) return;
    setBusy(true); setError(null);
    const res = await nui('saveProfile', { username: u, name: name.trim(), bio: bio.trim(), avatar: avatar.trim() });
    setBusy(false);
    if (res && res.ok) onSaved(res.profile); else setError((res && res.error) || 'Could not save your profile.');
  };

  return (
    <div className={'pg-screen' + (me ? ' pg-slide' : '')}>
      {me ? (
        <div className="pg-nav">
          <button className="pg-text-btn" onClick={onCancel}>Cancel</button>
          <b>Edit profile</b>
          <button className={'pg-text-btn strong' + (validU ? '' : ' off')} disabled={!validU || busy} onClick={save}>{busy ? 'Saving…' : 'Done'}</button>
        </div>
      ) : (
        <div className="pg-welcome">
          <div className="pg-logo-tile"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" /><path d="M12 8.5l1.1 2.4 2.4 1.1-2.4 1.1L12 15.5l-1.1-2.4L8.5 12l2.4-1.1z" fill="#fff" /></svg></div>
          <h1>Welcome to Photogram</h1>
          <p>Pick a username to start sharing photos with the city.</p>
        </div>
      )}
      <div className="pg-scroll pg-form">
        <div className="pg-form-avatar"><Avatar src={avatar.trim() || null} name={u || name} size={72} ring /></div>
        <label>Username</label>
        <div className="pg-at"><span>@</span><input value={username} maxLength={LIMITS.usernameMax + 1} placeholder="yourname" onChange={(e) => setUsername(e.target.value.toLowerCase())} /></div>
        <div className={'pg-hint' + (u && !validU ? ' bad' : '')}>{u && !validU ? '3-20 characters: letters, numbers, _ and .' : 'Others will find you by this name.'}</div>
        <label>Name</label>
        <input value={name} maxLength={LIMITS.nameMax} placeholder="Your character's name" onChange={(e) => setName(e.target.value)} />
        <label>Bio</label>
        <textarea value={bio} maxLength={LIMITS.bioMax} rows={3} placeholder="A line about you" onChange={(e) => setBio(e.target.value)} />
        <div className="pg-hint right">{bio.length}/{LIMITS.bioMax}</div>
        <label>Profile photo link <i>optional</i></label>
        <input value={avatar} placeholder="https://i.imgur.com/…" onChange={(e) => setAvatar(e.target.value)} />
        <div className="pg-hint">Direct image link from Imgur, Discord or Fivemanage.</div>
        {error && <div className="pg-error">{error}</div>}
        {!me && <button className="pg-btn wide big" disabled={!validU || busy} onClick={save}>{busy ? 'Creating…' : 'Create profile'}</button>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ create post
function Create({ onDone, onCancel, toast }) {
  const [image, setImage] = useState('');
  const [caption, setCaption] = useState('');
  const [gallery, setGallery] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { nui('getGallery').then((res) => setGallery(res && res.ok ? res.photos : [])); }, []);
  useEffect(() => {
    const t = setTimeout(() => setPreview(image.trim()), 350);
    return () => clearTimeout(t);
  }, [image]);

  const valid = /^https:\/\/\S+$/.test(image.trim()) || /^data:image\//.test(image.trim());
  const share = async () => {
    if (!valid || busy) return;
    setBusy(true); setError(null);
    const res = await nui('createPost', { image: image.trim(), caption: caption.trim() });
    setBusy(false);
    if (res && res.ok) { toast('Shared'); onDone(res.id); } else setError((res && res.error) || 'Could not share your post.');
  };

  return (
    <div className="pg-screen pg-rise">
      <div className="pg-nav">
        <button className="pg-text-btn" onClick={onCancel}>Cancel</button>
        <b>New post</b>
        <button className={'pg-text-btn strong' + (valid ? '' : ' off')} disabled={!valid || busy} onClick={share}>{busy ? 'Sharing…' : 'Share'}</button>
      </div>
      <div className="pg-scroll pg-form">
        <div className="pg-preview">
          {preview ? <Img src={preview} /> : <div className="pg-preview-empty">Pick a photo from your gallery or paste a link</div>}
        </div>
        {gallery && gallery.length > 0 && (
          <>
            <label>Your gallery</label>
            <div className="pg-gallery">
              {gallery.map((g) => (
                <button key={g.id} className={'pg-gallery-item' + (image === g.image ? ' on' : '')} onClick={() => setImage(g.image)}><Img src={g.image} /></button>
              ))}
            </div>
          </>
        )}
        <label>Photo link</label>
        <input value={image} placeholder="https://i.imgur.com/…" onChange={(e) => setImage(e.target.value)} />
        <div className="pg-hint">Take photos with the Camera app, or use a direct Imgur / Discord / Fivemanage link.</div>
        <label>Caption</label>
        <textarea value={caption} rows={4} maxLength={LIMITS.captionMax} placeholder="Write a caption…" onChange={(e) => setCaption(e.target.value)} />
        <div className="pg-hint right">{caption.length}/{LIMITS.captionMax}</div>
        {error && <div className="pg-error">{error}</div>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ app shell
export default function App() {
  useStyles();
  const [me, setMe] = useState(undefined); // undefined = loading, null = no profile
  const [tab, setTab] = useState('home');
  const [stack, setStack] = useState([]);
  const [toastMsg, setToastMsg] = useState(null);
  const [version, setVersion] = useState(0); // bump to reload tab screens
  const toastTimer = useRef(null);

  useEffect(() => {
    nui('getMe').then((res) => setMe(res && res.ok ? res.profile || null : null));
  }, []);

  const toast = (m) => {
    setToastMsg(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
  };

  const nav = {
    version,
    push: (v) => setStack((s) => [...s, v]),
    pop: () => setStack((s) => s.slice(0, -1)),
    tab: (t) => { setStack([]); setTab(t); },
    toast,
  };

  if (me === undefined) return <div className="pg-app"><div className="pg-center"><div className="pg-spinner" /></div></div>;
  if (me === null) {
    return <div className="pg-app"><ProfileForm me={null} onSaved={(p) => { setMe(p); toast('Welcome to Photogram'); }} /></div>;
  }

  const top = stack[stack.length - 1];
  let screen;
  if (top && top.type === 'post') {
    screen = <PostDetail key={'post' + top.id} id={top.id} nav={nav} me={me} onDeleted={() => setVersion((v) => v + 1)} />;
  } else if (top && top.type === 'profile') {
    screen = <Profile key={'pr' + top.username} username={top.username} nav={nav} />;
  } else if (top && top.type === 'edit') {
    screen = <ProfileForm me={me} onCancel={nav.pop} onSaved={(p) => { setMe(p); nav.pop(); setVersion((v) => v + 1); toast('Profile updated'); }} />;
  } else if (tab === 'create') {
    screen = <Create toast={toast} onCancel={() => setTab('home')} onDone={(id) => { setVersion((v) => v + 1); setTab('home'); nav.push({ type: 'post', id }); }} />;
  } else if (tab === 'explore') {
    screen = <Explore key={'ex' + version} nav={nav} />;
  } else if (tab === 'me') {
    screen = <Profile key={'me' + me.username} username={me.username} nav={nav} isTab />;
  } else {
    screen = <Feed key={'feed' + version} nav={nav} />;
  }

  const hideTabs = tab === 'create' && !top || (top && top.type === 'edit');
  return (
    <div className="pg-app">
      <div className="pg-body">{screen}</div>
      {!hideTabs && (
        <nav className="pg-tabs">
          <button className={tab === 'home' && !top ? 'on' : ''} onClick={() => nav.tab('home')}>{I.home(tab === 'home' && !top)}</button>
          <button className={tab === 'explore' && !top ? 'on' : ''} onClick={() => nav.tab('explore')}>{I.search()}</button>
          <button onClick={() => nav.tab('create')}>{I.plus()}</button>
          <button className={tab === 'me' && !top ? 'on' : ''} onClick={() => nav.tab('me')}><Avatar src={me.avatar} name={me.username} size={26} ring={tab === 'me' && !top} /></button>
        </nav>
      )}
      {toastMsg && <div className="pg-toast">{toastMsg}</div>}
    </div>
  );
}
