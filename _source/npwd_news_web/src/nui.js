// Talks to the npwd_news resource (client.lua RegisterNUICallback handlers).
// The app runs inside NPWD's page, so the resource name must be explicit.
const RESOURCE = 'npwd_news';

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

// ---------- browser preview data (never used in game) ----------
const now = Math.floor(Date.now() / 1000);
const mockItems = [
  { id: 4, title: 'Major pile-up closes Del Perro Freeway westbound', excerpt: 'Emergency services are on scene after a multi-vehicle collision near the Vespucci exit. Drivers are advised to use Route 1.', category: 'traffic', breaking: true, image: null, author: 'Mia Torres', created: now - 240, mine: true },
  { id: 3, title: 'Pacific Standard announces new business accounts', excerpt: 'Small businesses can now open shared accounts at any branch, with member controls and full transaction history.', category: 'business', breaking: false, image: null, author: 'Leo Grant', created: now - 3600 * 3, mine: false },
  { id: 2, title: 'Vinewood Bowl to host charity concert this weekend', excerpt: 'Proceeds go to Pillbox Hill Medical Center. Doors open at 8 PM.', category: 'events', breaking: false, image: null, author: 'Mia Torres', created: now - 86400, mine: true },
  { id: 1, title: 'LSPD increases patrols in Davis after string of robberies', excerpt: 'Residents are asked to report suspicious activity through 911.', category: 'crime', breaking: false, image: null, author: 'Sam Cole', created: now - 86400 * 2, mine: false },
];
function mock(event, data) {
  if (event === 'getFeed') {
    const items = data.category && data.category !== 'all'
      ? mockItems.filter((i) => (data.category === 'breaking' ? i.breaking : i.category === data.category))
      : mockItems;
    return Promise.resolve({ ok: true, items, hasMore: false, canPost: true, canModerate: false, canBreaking: true });
  }
  if (event === 'getArticle') {
    const it = mockItems.find((i) => i.id === data.id);
    return Promise.resolve({ ok: true, article: { ...it, body: it.excerpt + '\n\nMore details will follow as the story develops. Officers have set up a perimeter and witnesses are asked to come forward.' } });
  }
  return Promise.resolve({ ok: true });
}
