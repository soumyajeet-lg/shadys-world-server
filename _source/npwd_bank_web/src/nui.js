// Talks to the npwd_bank resource (client.lua RegisterNUICallback handlers).
// The app runs inside NPWD's page, so the resource name must be explicit.
const RESOURCE = 'npwd_bank';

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
const tx = (h, amount, type, message, issuer, receiver) => ({
  trans_id: Math.random().toString(16).slice(2, 10), title: 'Personal Account / HZT48201',
  amount, trans_type: type, message, issuer, receiver, time: now - Math.floor(h * 3600),
});
const db = {
  accounts: [
    { id: 'HZT48201', type: 'Personal', name: 'Alex Carter', frozen: 0, amount: 48250, cash: 3120, transactions: [
      tx(0.3, 2500, 'deposit', 'Paycheck', 'City of Los Santos', 'Alex Carter'),
      tx(2, 180, 'withdraw', 'Fuel at Xero Gas', 'Alex Carter', 'Xero Gas'),
      tx(5, 1200, 'withdraw', 'Rent - March', 'Alex Carter', 'Mia Torres'),
      tx(27, 5000, 'deposit', 'Car sale', 'Leo Grant', 'Alex Carter'),
      tx(50, 300, 'withdraw', 'Cash withdrawal', 'Alex Carter', 'Alex Carter'),
    ] },
    { id: 'reporter', type: 'Organization', name: 'Reporter', frozen: false, amount: 182400, transactions: [
      tx(1, 900, 'withdraw', 'Camera equipment', 'Reporter', 'Digital Den'),
    ] },
    { id: 'carterco', type: 'Organization', name: 'Carter & Co.', frozen: true, amount: 920, transactions: [] },
  ],
  fines: [
    { id: 12, amount: 750, reason: 'Speeding (82 in a 50 zone)', notes: 'Vinewood Blvd', officer: 'Ofc. J. Reed', society: 'police', status: 'unpaid', created: now - 1800, paid: null },
    { id: 9, amount: 250, reason: 'Illegal parking', notes: '', officer: 'Ofc. K. Lin', society: 'police', status: 'unpaid', created: now - 86400, paid: null },
    { id: 4, amount: 1500, reason: 'Reckless driving', notes: '', officer: 'Sgt. M. Diaz', society: 'police', status: 'paid', created: now - 86400 * 6, paid: now - 86400 * 5 },
  ],
};
const unpaid = () => db.fines.filter((f) => f.status === 'unpaid').length;
const clone = (o) => JSON.parse(JSON.stringify(o));

function mock(event, data) {
  const wait = (v) => new Promise((r) => setTimeout(() => r(v), 250));
  if (event === 'getOverview') return wait({ ok: true, accounts: clone(db.accounts), unpaidFines: unpaid(), cid: 'HZT48201' });
  if (event === 'getFines') return wait({ ok: true, fines: clone(db.fines) });
  if (event === 'transfer') {
    const from = db.accounts.find((a) => a.id === data.fromAccount);
    if (data.amount > from.amount) return wait({ ok: false, error: 'Not enough money in this account.' });
    from.amount -= data.amount;
    const t = tx(0, data.amount, 'withdraw', data.comment || 'Transfer', from.name, data.stateid);
    from.transactions.unshift(t);
    return wait({ ok: true, accounts: clone(db.accounts), reference: t.trans_id });
  }
  if (event === 'payFine') {
    const f = db.fines.find((x) => x.id === data.id);
    f.status = 'paid'; f.paid = Math.floor(Date.now() / 1000);
    db.accounts[0].amount -= f.amount;
    db.accounts[0].transactions.unshift(tx(0, f.amount, 'withdraw', `Fine #${f.id}: ${f.reason}`, 'Alex Carter', 'Los Santos Police'));
    return wait({ ok: true, accounts: clone(db.accounts), fines: clone(db.fines), unpaidFines: unpaid() });
  }
  return wait({ ok: true });
}
