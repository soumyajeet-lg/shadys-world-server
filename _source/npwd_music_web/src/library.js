// Library data (city songs, radio, the player's liked songs / links / playlists).
// Module-level like the player, so it isn't refetched every time the app opens.
import { nui } from './nui.js';
import { toast } from './player.js';

let state = { loaded: false, loading: false, error: null, tracks: [], stations: [], gta: [], user: { liked: [], custom: [], playlists: [] } };
const listeners = new Set();
function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn(state));
}

export const library = {
  get: () => state,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

// character logout -> forget the previous character's library
window.addEventListener('message', (e) => {
  const d = e.data;
  if (d && d.app === 'npwd_music' && d.method === 'stop') {
    set({ loaded: false, tracks: [], stations: [], user: { liked: [], custom: [], playlists: [] } });
  }
});

export async function loadLibrary(force = false) {
  if (state.loading || (state.loaded && !force)) return;
  set({ loading: true, error: null });
  const [res, gtaRes] = await Promise.all([nui('getLibrary'), nui('gtaRadioList')]);
  // in-game GTA radio stations (played by the game itself, not the browser)
  const gta = (gtaRes && gtaRes.ok && gtaRes.stations ? gtaRes.stations : []).map((s) => ({
    id: 'gta:' + s.station, title: s.label, artist: 'In-game radio', kind: 'radio', gta: true, station: s.station,
  }));
  if (res && res.ok) {
    set({ loading: false, loaded: true, tracks: res.tracks || [], stations: res.stations || [], gta, user: res.user || state.user });
  } else {
    set({ loading: false, error: (res && res.error) || 'Could not load your music.' });
  }
}

// runs a server action; on success replaces the user data, on failure shows the reason
export async function act(name, payload, successMessage) {
  const res = await nui(name, payload);
  if (res && res.ok) {
    if (res.user) set({ user: res.user });
    if (successMessage) toast(successMessage);
    return true;
  }
  toast((res && res.error) || 'Something went wrong.');
  return false;
}

export function trackMap(s = state) {
  const map = {};
  s.tracks.forEach((t) => { map[t.id] = t; });
  s.user.custom.forEach((t) => { map[t.id] = { ...t, kind: 'custom' }; });
  return map;
}

export function resolveIds(ids, s = state) {
  const map = trackMap(s);
  return (ids || []).map((id) => map[id]).filter(Boolean);
}
