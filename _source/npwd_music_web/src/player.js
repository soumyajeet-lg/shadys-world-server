// ONE audio player for the whole session.
// It lives at module scope (outside React), so music keeps playing when the
// player leaves the app or closes the phone - NPWD keeps this module loaded.
import { resolveUrl, nui } from './nui.js';

const VOLUME_KEY = 'npwd_music:volume';
const RECENT_KEY = 'npwd_music:recent';

function readJSON(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; }
}
function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
}

const audio = new Audio();
audio.preload = 'none';

const savedVolume = Number(readJSON(VOLUME_KEY, 0.6));
audio.volume = Number.isFinite(savedVolume) ? Math.min(1, Math.max(0, savedVolume)) : 0.6;

let state = {
  queue: [],          // tracks
  index: -1,
  track: null,
  context: '',        // e.g. "Late night cruise"
  playing: false,
  loading: false,
  time: 0,
  duration: 0,
  shuffle: false,
  repeat: 'off',      // off | all | one
  volume: audio.volume,
  recent: readJSON(RECENT_KEY, []),
  toast: null,
};

const listeners = new Set();
function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn(state));
}
export const player = {
  get: () => state,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

let toastTimer = null;
export function toast(message) {
  clearTimeout(toastTimer);
  set({ toast: message });
  toastTimer = setTimeout(() => set({ toast: null }), 2800);
}

const isRadio = (t) => t && t.kind === 'radio';
// in-game GTA radio: played by the game (client.lua), not by this <audio> element
const isGta = (t) => t && t.gta;
let gtaActive = false;
function stopGta() {
  if (!gtaActive) return;
  gtaActive = false;
  nui('gtaRadioStop');
}
function startGta(track) {
  gtaActive = true;
  nui('gtaRadioPlay', { station: track.station });
}
let errorsInRow = 0;
let history = []; // indexes played (for "previous" in shuffle mode)

function remember(track) {
  const recent = [track, ...state.recent.filter((t) => t.id !== track.id)].slice(0, 12);
  writeJSON(RECENT_KEY, recent);
  return recent;
}

function load(index, autoplay = true) {
  const track = state.queue[index];
  if (!track) return;
  if (isGta(track)) {
    if (!audio.paused) audio.pause();
    audio.removeAttribute('src');
    set({ index, track, time: 0, duration: 0, loading: false, playing: true, recent: remember(track) });
    if (autoplay) startGta(track);
    return;
  }
  stopGta();
  audio.src = resolveUrl(track.url);
  audio.currentTime = 0;
  set({ index, track, time: 0, duration: 0, loading: true, recent: remember(track) });
  if (autoplay) {
    const p = audio.play();
    if (p && p.catch) p.catch(() => { /* handled by the 'error' event */ });
  }
}

export function playQueue(queue, index = 0, context = '') {
  const list = (queue || []).filter(Boolean);
  if (!list.length) return;
  errorsInRow = 0;
  history = [];
  set({ queue: list, context });
  load(Math.max(0, Math.min(index, list.length - 1)));
}

export function playTrack(track, queue, context) {
  const list = queue && queue.length ? queue : [track];
  const i = list.findIndex((t) => t.id === track.id);
  if (state.track && state.track.id === track.id) return toggle(); // tapping the current song = play/pause
  playQueue(list, i < 0 ? 0 : i, context);
}

export function toggle() {
  if (!state.track) return;
  if (isGta(state.track)) {
    if (state.playing) { stopGta(); set({ playing: false }); } else { startGta(state.track); set({ playing: true }); }
    return;
  }
  if (audio.paused) {
    if (isRadio(state.track)) audio.src = resolveUrl(state.track.url); // radio: rejoin the live stream
    const p = audio.play();
    if (p && p.catch) p.catch(() => {});
  } else {
    audio.pause();
  }
}

export function pause() {
  if (isGta(state.track)) { stopGta(); set({ playing: false }); return; }
  if (!audio.paused) audio.pause();
}

export function stop() {
  stopGta();
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  set({ playing: false, loading: false, track: null, queue: [], index: -1, time: 0, duration: 0 });
}

function nextIndex() {
  const n = state.queue.length;
  if (n <= 1) return state.repeat === 'off' ? -1 : 0;
  if (state.shuffle) {
    let i = state.index;
    while (i === state.index) i = Math.floor(Math.random() * n);
    return i;
  }
  if (state.index + 1 < n) return state.index + 1;
  return state.repeat === 'all' ? 0 : -1;
}

export function next(auto = false) {
  if (!state.track) return;
  if (auto && state.repeat === 'one' && !isRadio(state.track)) {
    audio.currentTime = 0;
    audio.play().catch(() => {});
    return;
  }
  let i = nextIndex();
  if (i < 0) {
    if (auto) { audio.pause(); audio.currentTime = 0; set({ playing: false, time: 0 }); return; }
    i = 0; // manual "next" on the last song wraps around
  }
  history.push(state.index);
  load(i);
}

export function prev() {
  if (!state.track) return;
  if (!isRadio(state.track) && audio.currentTime > 3) { audio.currentTime = 0; return; }
  const i = state.shuffle && history.length ? history.pop() : (state.index - 1 + state.queue.length) % state.queue.length;
  load(i);
}

export function seek(seconds) {
  if (!state.track || isRadio(state.track) || !Number.isFinite(audio.duration)) return;
  audio.currentTime = Math.max(0, Math.min(audio.duration, seconds));
  set({ time: audio.currentTime });
}

export function setVolume(v) {
  const vol = Math.min(1, Math.max(0, v));
  audio.volume = vol;
  writeJSON(VOLUME_KEY, vol);
  set({ volume: vol });
}

export function toggleShuffle() { set({ shuffle: !state.shuffle }); }
export function setShuffle(on) { set({ shuffle: !!on }); }
export function cycleRepeat() {
  set({ repeat: state.repeat === 'off' ? 'all' : state.repeat === 'all' ? 'one' : 'off' });
}

// ---------------------------------------------------------------- audio events
audio.addEventListener('playing', () => { errorsInRow = 0; stopGta(); set({ playing: true, loading: false }); });
audio.addEventListener('pause', () => { if (!isGta(state.track)) set({ playing: false }); });
audio.addEventListener('waiting', () => set({ loading: true }));
audio.addEventListener('canplay', () => set({ loading: false }));
audio.addEventListener('loadedmetadata', () => set({ duration: Number.isFinite(audio.duration) ? audio.duration : 0 }));
audio.addEventListener('timeupdate', () => {
  const t = Math.floor(audio.currentTime);
  if (t !== Math.floor(state.time)) set({ time: audio.currentTime });
});
audio.addEventListener('ended', () => next(true));
audio.addEventListener('error', () => {
  if (!state.track || !audio.getAttribute('src')) return;
  errorsInRow += 1;
  const failed = state.track.title;
  if (isRadio(state.track) || errorsInRow >= state.queue.length) {
    toast(`Couldn't play "${failed}". Check the link or try again later.`);
    audio.pause();
    set({ playing: false, loading: false });
    return;
  }
  toast(`Couldn't play "${failed}" - skipped.`);
  next(false);
});

// ---------------------------------------------------------------- messages from client.lua
window.addEventListener('message', (e) => {
  const d = e.data;
  if (!d || d.app !== 'npwd_music') return;
  if (d.method === 'pause') pause();
  if (d.method === 'stop') stop();
});
