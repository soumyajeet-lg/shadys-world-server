// Talks to the npwd_music resource (client.lua NUI callbacks).
// The app runs inside NPWD's page, so the resource name must be explicit.
const RESOURCE = 'npwd_music';

export const isGame = typeof window !== 'undefined' && typeof window.invokeNative === 'function';

// 'music/song.mp3' (file shipped in the resource) -> served by FiveM's NUI file server
export function resolveUrl(url) {
  if (!url) return url;
  if (/^https:\/\//i.test(url)) return url;
  return `https://cfx-nui-${RESOURCE}/${url.replace(/^\/+/, '')}`;
}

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

// ---------- browser preview data (never used in game) ----------
const mockDb = {
  tracks: [
    { id: 'lib:1', title: 'Night Drive', artist: 'Harbor Lights', album: 'Late Hours', url: 'music/a.mp3', kind: 'library' },
    { id: 'lib:2', title: 'Vinewood Sunset', artist: 'The Palms', album: 'Coastline', url: 'music/b.mp3', kind: 'library' },
    { id: 'lib:3', title: 'Rain on Alta Street', artist: 'Mira Cole', url: 'music/c.mp3', kind: 'library' },
    { id: 'lib:4', title: 'Paleto Mornings', artist: 'Slow Tide', album: 'North', url: 'music/d.mp3', kind: 'library' },
    { id: 'lib:5', title: 'Neon Freeway', artist: 'Harbor Lights', album: 'Late Hours', url: 'music/e.mp3', kind: 'library' },
    { id: 'lib:6', title: 'Last Call', artist: 'Del Perro Social', url: 'music/f.mp3', kind: 'library' },
  ],
  stations: [
    { id: 'radio:1', title: 'City Lo-Fi', artist: 'Lo-fi / Chill', url: 'https://example.com/lofi', kind: 'radio' },
    { id: 'radio:2', title: 'Pulse 24/7', artist: 'Dance', url: 'https://example.com/pulse', kind: 'radio' },
  ],
  user: {
    liked: ['lib:1', 'lib:5'],
    custom: [{ id: 'own:1', title: 'Our song', artist: 'My link', url: 'https://example.com/x.mp3', kind: 'custom' }],
    playlists: [
      { id: 'pl:1', name: 'Late night cruise', tracks: ['lib:1', 'lib:5', 'lib:2'] },
      { id: 'pl:2', name: 'Gym', tracks: ['lib:6'] },
    ],
  },
};
function mock(event, data) {
  const u = mockDb.user;
  const ok = () => Promise.resolve({ ok: true, user: JSON.parse(JSON.stringify(u)) });
  switch (event) {
    case 'getLibrary':
      return Promise.resolve({ ok: true, tracks: mockDb.tracks, stations: mockDb.stations, user: JSON.parse(JSON.stringify(u)) });
    case 'gtaRadioList':
      return Promise.resolve({ ok: true, stations: [
        { station: 'RADIO_02_POP', label: 'Non-Stop-Pop FM' }, { station: 'RADIO_01_CLASS_ROCK', label: 'Los Santos Rock Radio' },
        { station: 'RADIO_09_HIPHOP_OLD', label: 'West Coast Classics' }, { station: 'RADIO_03_HIPHOP_NEW', label: 'Radio Los Santos' },
        { station: 'RADIO_07_DANCE_01', label: 'Soulwax FM' }, { station: 'RADIO_12_REGGAE', label: 'Blue Ark' },
      ] });
    case 'gtaRadioPlay':
    case 'gtaRadioStop':
      return Promise.resolve({ ok: true });
    case 'toggleLike': {
      const i = u.liked.indexOf(data.id);
      if (i >= 0) u.liked.splice(i, 1); else u.liked.unshift(data.id);
      return ok();
    }
    case 'createPlaylist':
      u.playlists.push({ id: 'pl:' + Date.now(), name: data.name, tracks: data.trackId ? [data.trackId] : [] });
      return ok();
    case 'playlistAdd': {
      const p = u.playlists.find((x) => x.id === data.id);
      if (p.tracks.includes(data.trackId)) return Promise.resolve({ ok: false, error: 'Already in this playlist.' });
      p.tracks.push(data.trackId);
      return ok();
    }
    default:
      return ok();
  }
}
