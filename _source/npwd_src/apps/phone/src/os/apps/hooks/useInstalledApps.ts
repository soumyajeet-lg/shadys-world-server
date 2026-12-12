// [CUSTOM]: App Store integration.
// The npwd_appstore resource decides which optional apps a character has installed.
//  - initial state: POST https://npwd_appstore/getState  -> { optional: string[], installed: string[] }
//  - live updates : SendNUIMessage({ app: 'npwd_appstore', method: 'state', data: { optional, installed } })
// Apps listed in `optional` are hidden from the home screen until installed.
// If npwd_appstore is not running, nothing is hidden.
import { useEffect, useState } from 'react';

interface StoreState {
  optional: string[];
  installed: string[];
}

let store: StoreState = { optional: [], installed: [] };
const listeners = new Set<(s: StoreState) => void>();
let started = false;

const setStore = (next: StoreState) => {
  if (!next || !Array.isArray(next.optional) || !Array.isArray(next.installed)) return;
  store = { optional: next.optional, installed: next.installed };
  listeners.forEach((l) => l(store));
};

const requestState = async () => {
  try {
    const res = await fetch('https://npwd_appstore/getState', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: '{}',
    });
    setStore(await res.json());
  } catch (e) {
    // store not running (or dev browser) -> show everything
  }
};

const start = () => {
  if (started) return;
  started = true;
  window.addEventListener('message', (event: MessageEvent) => {
    const d = event.data;
    if (d && d.app === 'npwd_appstore' && d.method === 'state') setStore(d.data);
  });
  requestState();
};

export const isAppVisible = (s: StoreState, id: string) =>
  !s.optional.includes(id) || s.installed.includes(id);

export const useInstalledApps = () => {
  const [state, setState] = useState<StoreState>(store);
  useEffect(() => {
    start();
    listeners.add(setState);
    setState(store);
    return () => {
      listeners.delete(setState);
    };
  }, []);
  return state;
};

// re-ask when the phone is opened (character may have changed since the UI loaded)
export const refreshInstalledApps = requestState;

// [CUSTOM]: lets the App Store "Open" button navigate to any app path (incl. external apps,
// which exports.npwd:openApp cannot open).
//   SendNUIMessage({ app: 'npwd_appstore', method: 'navigate', data: { path: '/npwd_news' } })
import { useHistory } from 'react-router-dom';

export const useStoreNavigation = () => {
  const history = useHistory();
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const d = event.data;
      if (!d || d.app !== 'npwd_appstore' || d.method !== 'navigate') return;
      const path = d.data && d.data.path;
      if (typeof path === 'string' && /^\/[A-Za-z0-9_\-/]*$/.test(path)) history.push(path);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [history]);
};
