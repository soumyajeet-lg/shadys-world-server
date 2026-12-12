// Talks to the npwd_photogram resource (client.lua RegisterNUICallback handlers).
// The app runs inside NPWD's page, so the resource name must be explicit.
const RESOURCE = 'npwd_photogram';

export const isGame = typeof window !== 'undefined' && typeof window.invokeNative === 'function';

export async function nui(event, data = {}) {
  if (!isGame) return mock(event, data);
  try {
    const res = await fetch(`https://${RESOURCE}/${event}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (e) {
    return { ok: false, error: 'Connection problem. Try again.' };
  }
}

// ---------------------------------------------------------------------------------------------
// Browser preview only (never used in game). Images are inline SVG so previews work offline.
const svgImg = (a, b, label) =>
  'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="420" cy="170" r="70" fill="rgba(255,255,255,.25)"/><path d="M0 470 L170 320 L300 430 L420 340 L600 480 L600 600 L0 600Z" fill="rgba(0,0,0,.25)"/><text x="40" y="560" font-family="Arial" font-size="34" fill="rgba(255,255,255,.8)">${label}</text></svg>`);

const now = () => Math.floor(Date.now() / 1000);
const db = {
  me: null,
  users: {
    mia: { username: 'mia.torres', name: 'Mia Torres', bio: 'Reporter @ LS News · coffee first', avatar: null, followers: 214, following: 88, isFollowing: true },
    leo: { username: 'leo_grant', name: 'Leo Grant', bio: 'Cars & sunsets', avatar: null, followers: 52, following: 40, isFollowing: false },
  },
  posts: [],
  comments: {},
  nextId: 10,
};
const t0 = now();
db.posts = [
  { id: 9, image: svgImg('#ff8a5b', '#7a3cff', 'Vespucci sunset'), caption: 'Golden hour at Vespucci never misses 🌅', created: t0 - 1800, likes: 128, comments: 2, liked: false, author: db.users.mia },
  { id: 8, image: svgImg('#2bd2ff', '#2b6cff', 'Del Perro pier'), caption: 'New ride, who dis', created: t0 - 7200, likes: 41, comments: 0, liked: true, author: db.users.leo },
  { id: 7, image: svgImg('#38ef7d', '#11998e', 'Mount Chiliad'), caption: 'Made it to the top of Chiliad. Worth it.', created: t0 - 86400, likes: 77, comments: 1, liked: false, author: db.users.mia },
  { id: 6, image: svgImg('#f7971e', '#ffd200', 'Vinewood'), caption: '', created: t0 - 86400 * 2, likes: 12, comments: 0, liked: false, author: db.users.leo },
  { id: 5, image: svgImg('#8e2de2', '#4a00e0', 'Night drive'), caption: 'Late night cruise through downtown', created: t0 - 86400 * 3, likes: 230, comments: 0, liked: false, author: db.users.mia },
  { id: 4, image: svgImg('#ee0979', '#ff6a00', 'Diner'), caption: 'Best burger in Sandy Shores', created: t0 - 86400 * 4, likes: 9, comments: 0, liked: false, author: db.users.leo },
];
db.comments[9] = [
  { id: 1, text: 'Unreal colours!', created: t0 - 900, username: 'leo_grant', avatar: null, canDelete: false },
  { id: 2, text: 'Need to go there this weekend', created: t0 - 600, username: 'mia.torres', avatar: null, canDelete: false },
];
const ok = (x) => Promise.resolve({ ok: true, ...x });
const findUser = (u) => Object.values(db.users).find((x) => x.username === u) || (db.me && db.me.username === u ? db.me : null);

function mock(event, data) {
  switch (event) {
    case 'getMe': return ok({ profile: db.me, isAdmin: false });
    case 'saveProfile':
      if (!/^[a-z0-9_.]{3,20}$/.test(data.username || '')) return Promise.resolve({ ok: false, error: 'Username must be 3-20 characters: letters, numbers, _ and .' });
      db.me = { ...(db.me || { followers: 0, following: 2 }), username: data.username, name: data.name || 'Alex Carter', bio: data.bio || '', avatar: data.avatar || null };
      return ok({ profile: db.me });
    case 'getFeed': {
      const items = data.before ? [] : db.posts;
      return ok({ items, hasMore: !data.before, mode: 'following' });
    }
    case 'getExplore': return ok({ items: [...db.posts, ...db.posts, ...db.posts].map((p, i) => ({ id: p.id, image: p.image, k: i })) });
    case 'getPost': {
      const p = db.posts.find((x) => x.id === data.id);
      return p ? ok({ post: { ...p, canDelete: p.mine }, comments: db.comments[p.id] || [] }) : Promise.resolve({ ok: false, error: 'This post was removed.' });
    }
    case 'setLike': {
      const p = db.posts.find((x) => x.id === data.id);
      if (p.liked !== !!data.like) { p.likes += data.like ? 1 : -1; p.liked = !!data.like; }
      return ok({ liked: p.liked, likes: p.likes });
    }
    case 'addComment': {
      const c = { id: Math.random(), text: data.text, created: now(), username: db.me.username, avatar: db.me.avatar, canDelete: true };
      (db.comments[data.id] = db.comments[data.id] || []).push(c);
      const p = db.posts.find((x) => x.id === data.id); if (p) p.comments += 1;
      return ok({ comment: c });
    }
    case 'deleteComment': return ok({});
    case 'createPost': {
      const p = { id: db.nextId++, image: data.image, caption: data.caption, created: now(), likes: 0, comments: 0, liked: false, mine: true, author: db.me };
      db.posts.unshift(p); return ok({ id: p.id });
    }
    case 'deletePost': db.posts = db.posts.filter((p) => p.id !== data.id); return ok({});
    case 'searchUsers': return ok({ users: Object.values(db.users).filter((u) => u.username.includes((data.q || '').toLowerCase())) });
    case 'getProfile': {
      const u = findUser(data.username);
      if (!u) return Promise.resolve({ ok: false, error: 'This account does not exist.' });
      const isMe = db.me && u.username === db.me.username;
      const posts = db.posts.filter((p) => p.author.username === u.username || (isMe && p.mine)).map((p) => ({ id: p.id, image: p.image }));
      return ok({ profile: { ...u, posts: posts.length, isMe }, posts });
    }
    case 'toggleFollow': { const u = findUser(data.username); u.isFollowing = !!data.follow; u.followers += data.follow ? 1 : -1; return ok({ isFollowing: u.isFollowing, followers: u.followers }); }
    case 'getGallery': return ok({ photos: [1, 2, 3, 4, 5, 6].map((i) => ({ id: i, image: svgImg(['#00c6ff', '#f953c6', '#43e97b', '#fa709a', '#30cfd0', '#a18cd1'][i - 1], '#222', 'Photo ' + i) })) });
    default: return ok({});
  }
}
