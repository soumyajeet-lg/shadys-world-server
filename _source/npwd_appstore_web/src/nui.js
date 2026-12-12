const RESOURCE = 'npwd_appstore';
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

// The store runs inside NPWD's page, so these reach the phone core directly.
export function tellPhone(method, data) {
  window.postMessage({ app: 'npwd_appstore', method, data }, '*');
}

// ---------------- browser preview data ----------------
const catalog = [
  { id: 'npwd_news', name: 'News', developer: 'City Media Group', category: 'News', path: '/npwd_news', color: '#e5383b', icon: 'news', size: '12 MB', rating: 4.6, tagline: 'Breaking stories from around the city', description: 'Read the latest stories from local reporters: breaking news, traffic, crime, business and events. Breaking stories alert you instantly.', featured: true, removable: true, installed: true },
  { id: 'npwd_photogram', name: 'Photogram', developer: 'Photogram Inc.', category: 'Social', path: '/npwd_photogram', color: '#6c4dff', icon: 'photo', size: '48 MB', rating: 4.7, tagline: 'Share moments with the city', description: 'Post photos, follow friends, like and comment.', featured: true, removable: true, installed: false },
  { id: 'npwd_music', name: 'Music', developer: 'Soundwave Audio', category: 'Entertainment', path: '/npwd_music', color: '#16a34a', icon: 'music', size: '36 MB', rating: 4.8, tagline: 'Your soundtrack, anywhere', description: 'Stream the city library and live radio.', featured: true, removable: true, installed: false },
  { id: 'TWITTER', name: 'Life Invader', developer: 'Life Invader', category: 'Social', path: '/twitter', color: '#0ea5e9', icon: 'bird', size: '29 MB', rating: 4.2, tagline: 'Say what is happening', description: 'Short public posts.', removable: true, installed: false },
  { id: 'MARKETPLACE', name: 'Marketplace', developer: 'Local Listings', category: 'Shopping', path: '/marketplace', color: '#f44336', icon: 'cart', size: '18 MB', rating: 4.3, tagline: 'Buy and sell locally', description: 'List items for sale.', removable: true, installed: false },
  { id: 'npwd_qbx_garages', name: 'Garage', developer: 'Qbox', category: 'Utilities', path: '/npwd_qbx_garages', color: '#3a3a3c', icon: 'car', size: '6 MB', rating: 4.4, tagline: 'Find your vehicles', description: 'See every vehicle you own.', removable: true, installed: true },
  { id: 'NOTES', name: 'Notes', developer: 'Phone', category: 'Productivity', path: '/notes', color: '#f9a825', icon: 'note', size: '2 MB', rating: 4.5, tagline: 'Jot it down', description: 'Quick notes.', removable: true, installed: true },
];
function mockState() {
  return { ok: true, catalog: JSON.parse(JSON.stringify(catalog)), optional: catalog.map((a) => a.id), installed: catalog.filter((a) => a.installed).map((a) => a.id), ready: true };
}
function mock(event, data) {
  if (event === 'install' || event === 'uninstall') {
    const a = catalog.find((x) => x.id === data.id);
    if (a) a.installed = event === 'install';
  }
  return new Promise((r) => setTimeout(() => r(mockState()), 150));
}
