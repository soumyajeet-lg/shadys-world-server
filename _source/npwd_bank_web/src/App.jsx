import React from 'react';
import { nui } from './nui.js';
import { CSS } from './styles.js';

const { useState, useEffect, useCallback, useRef } = React;

const MAX_AMOUNT = 10000000;
const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const money = (n) => fmt.format(Math.max(0, Number(n) || 0));
const fixText = (s) => String(s == null ? '' : s).replace(/''/g, "'").replace(/\\\\/g, '\\');
const isFrozen = (a) => a && (a.frozen === true || a.frozen === 1);
const isPersonal = (a) => a && a.cash !== undefined;

function dayLabel(unix) {
  const d = new Date(unix * 1000);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = new Date(d); day.setHours(0, 0, 0, 0);
  const diff = Math.round((today - day) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}
const clock = (unix) => new Date(unix * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const shortDate = (unix) => new Date(unix * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

function useStyles() {
  useEffect(() => {
    if (document.getElementById('npwd-bank-css')) return;
    const el = document.createElement('style');
    el.id = 'npwd-bank-css';
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

// ------------------------------------------------------------------ icons
const I = {
  back: <svg width="11" height="18" viewBox="0 0 11 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 2 2 9l7 7" /></svg>,
  send: <svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" /></svg>,
  fine: <svg viewBox="0 0 24 24"><path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21z" /><path d="M10 8h4M10 12h4" /></svg>,
  refresh: <svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>,
  in: <svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6" /></svg>,
  out: <svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" /></svg>,
  chevron: <svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg>,
  check: <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  info: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>,
};

// ------------------------------------------------------------------ shared pieces
function NavBar({ title, onBack, backLabel = 'Bank', right }) {
  return (
    <div className="bk-nav">
      <button className="bk-back" onClick={onBack}>{I.back}<span>{backLabel}</span></button>
      <b>{title}</b>
      <div className="bk-nav-right">{right}</div>
    </div>
  );
}

function Sheet({ children, onClose }) {
  return (
    <div className="bk-sheet-wrap" onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className="bk-sheet">{children}</div>
    </div>
  );
}

function TxList({ txs, limit, empty = 'No activity yet' }) {
  const list = limit ? txs.slice(0, limit) : txs.slice(0, 120);
  if (list.length === 0) return <div className="bk-empty-small">{empty}</div>;
  let last = null;
  const rows = [];
  list.forEach((t) => {
    const day = dayLabel(t.time);
    if (!limit && day !== last) { rows.push(<div key={'d' + t.trans_id + t.time} className="bk-day">{day}</div>); last = day; }
    const incoming = t.trans_type === 'deposit';
    rows.push(
      <div key={t.trans_id + t.time + t.trans_type} className="bk-tx">
        <div className={'bk-tx-ico ' + (incoming ? 'in' : 'out')}>{incoming ? I.in : I.out}</div>
        <div className="bk-tx-main">
          <b>{fixText(t.message) || (incoming ? 'Incoming' : 'Payment')}</b>
          <span>{incoming ? `From ${fixText(t.issuer)}` : `To ${fixText(t.receiver)}`}</span>
        </div>
        <div className={'bk-tx-amt' + (incoming ? ' in' : '')}>
          {(incoming ? '+' : '−') + money(t.amount)}
          <span>{limit ? dayLabel(t.time) : clock(t.time)}</span>
        </div>
      </div>,
    );
  });
  return <div className="bk-card bk-txs">{rows}</div>;
}

// ------------------------------------------------------------------ Home
function Home({ data, loading, error, reload, open }) {
  const accounts = data ? data.accounts : [];
  const personal = accounts.find(isPersonal) || accounts[0];
  const total = accounts.reduce((s, a) => s + (Number(a.amount) || 0), 0);

  return (
    <div className="bk-screen">
      <div className="bk-head">
        <div className="bk-eyebrow">Pacific Standard</div>
        <div className="bk-title-row">
          <h1>Bank</h1>
          <button className="bk-icon-btn" onClick={reload} aria-label="Refresh"><span className={loading ? 'bk-spin' : ''}>{I.refresh}</span></button>
        </div>
      </div>

      <div className="bk-scroll">
        {error && !data && (
          <div className="bk-empty"><b>Can't reach the bank</b><span>{error}</span><button className="bk-ghost" onClick={reload}>Try again</button></div>
        )}
        {!data && !error && <><div className="bk-skel tall" /><div className="bk-skel" /><div className="bk-skel" /></>}

        {personal && (
          <>
            <div className="bk-hero">
              <span>Personal balance</span>
              <div className="bk-hero-amt">{money(personal.amount)}</div>
              <div className="bk-hero-sub">
                <div><i>Cash</i>{money(personal.cash)}</div>
                {accounts.length > 1 && <div><i>All accounts</i>{money(total)}</div>}
              </div>
            </div>

            <div className="bk-quick">
              <button onClick={() => open({ name: 'transfer' })}><div className="bk-q-ico">{I.send}</div>Transfer</button>
              <button onClick={() => open({ name: 'fines' })}>
                <div className="bk-q-ico">{I.fine}{data.unpaidFines > 0 && <em>{data.unpaidFines}</em>}</div>Fines
              </button>
            </div>

            <div className="bk-section">Accounts</div>
            <div className="bk-card">
              {accounts.map((a) => (
                <button key={a.id} className="bk-acc" onClick={() => open({ name: 'account', id: a.id })}>
                  <div className={'bk-acc-badge' + (isPersonal(a) ? ' personal' : '')}>{fixText(a.name).charAt(0)}</div>
                  <div className="bk-acc-main">
                    <b>{fixText(a.name)}</b>
                    <span className={isFrozen(a) ? 'frozen' : ''}>{isFrozen(a) ? 'Frozen' : a.type}</span>
                  </div>
                  <div className="bk-acc-amt">{money(a.amount)}</div>
                  <div className="bk-chev">{I.chevron}</div>
                </button>
              ))}
            </div>

            <div className="bk-section">Recent activity</div>
            <TxList txs={personal.transactions || []} limit={5} />

            <div className="bk-note">{I.info}<span>Deposits and cash withdrawals need an ATM or a bank branch.</span></div>
          </>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Account
function Account({ account, back, transfer }) {
  if (!account) return null;
  return (
    <div className="bk-screen bk-slide">
      <NavBar title="" onBack={back} />
      <div className="bk-scroll">
        <div className="bk-acc-head">
          <span>{account.type}{isFrozen(account) ? ' · Frozen' : ''}</span>
          <h2>{fixText(account.name)}</h2>
          <div className="bk-acc-big">{money(account.amount)}</div>
          <div className="bk-acc-id">Account {account.id}</div>
          {!isFrozen(account) && <button className="bk-pill" onClick={() => transfer(account.id)}>{I.send} Send money</button>}
        </div>
        <div className="bk-section">Transactions</div>
        <TxList txs={account.transactions || []} />
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ Transfer
function Transfer({ accounts, initialFrom, back, onDone }) {
  const usable = accounts.filter((a) => !isFrozen(a));
  const [from, setFrom] = useState(initialFrom && usable.some((a) => a.id === initialFrom) ? initialFrom : (usable[0] && usable[0].id));
  const [to, setTo] = useState('');
  const [amountText, setAmountText] = useState('');
  const [note, setNote] = useState('');
  const [step, setStep] = useState('form'); // form | review | done
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [reference, setReference] = useState(null);

  const source = accounts.find((a) => a.id === from);
  const amount = parseInt(amountText.replace(/[^\d]/g, ''), 10) || 0;
  const setAmount = (v) => setAmountText(v > 0 ? Math.floor(v).toLocaleString('en-US') : '');

  const check = () => {
    if (!source) return 'Pick an account to send from.';
    if (!to.trim()) return 'Enter a State ID or business account.';
    if (to.trim().toLowerCase() === source.id.toLowerCase()) return "You can't send money to the same account.";
    if (amount < 1) return 'Enter an amount.';
    if (amount > MAX_AMOUNT) return 'That is above the transfer limit.';
    if (amount > (Number(source.amount) || 0)) return 'Not enough money in this account.';
    return null;
  };

  const review = () => {
    const e = check();
    setError(e);
    if (!e) setStep('review');
  };

  const send = async () => {
    setBusy(true);
    const res = await nui('transfer', { fromAccount: from, stateid: to.trim(), amount, comment: note.trim() });
    setBusy(false);
    if (res && res.ok) {
      setReference(res.reference || null);
      onDone(res.accounts);
      setStep('done');
    } else {
      setStep('form');
      setError((res && res.error) || 'The transfer was declined.');
    }
  };

  if (step === 'done') {
    return (
      <div className="bk-screen bk-slide">
        <div className="bk-done">
          <div className="bk-done-ico">{I.check}</div>
          <h2>{money(amount)} sent</h2>
          <p>to {to.trim()}{note.trim() ? ` · ${note.trim()}` : ''}</p>
          {reference && <span>Reference {reference}</span>}
          <button className="bk-primary" onClick={back}>Done</button>
        </div>
      </div>
    );
  }

  return (
    <div className="bk-screen bk-slide">
      <NavBar title="Transfer" onBack={back} />
      <div className="bk-scroll bk-form">
        {usable.length === 0 && <div className="bk-error">All your accounts are frozen.</div>}

        <label>From</label>
        <div className="bk-card">
          {usable.map((a) => (
            <button key={a.id} className={'bk-pick' + (a.id === from ? ' on' : '')} onClick={() => setFrom(a.id)}>
              <i />
              <div><b>{fixText(a.name)}</b><span>{a.type}</span></div>
              <em>{money(a.amount)}</em>
            </button>
          ))}
        </div>

        <label>To</label>
        <input value={to} maxLength={50} placeholder="State ID or business account" onChange={(e) => setTo(e.target.value)} />
        <div className="bk-hint">People must be in the city to receive a personal transfer.</div>

        <label>Amount</label>
        <div className="bk-amount">
          <span>$</span>
          <input value={amountText} inputMode="numeric" maxLength={12} placeholder="0" onChange={(e) => setAmount(parseInt(e.target.value.replace(/[^\d]/g, ''), 10) || 0)} />
        </div>
        <div className="bk-chips">
          {[100, 500, 1000, 5000].map((v) => <button key={v} onClick={() => setAmount(v)}>{money(v)}</button>)}
          {source && <button onClick={() => setAmount(Math.min(source.amount, MAX_AMOUNT))}>All</button>}
        </div>

        <label>Note <i>optional</i></label>
        <input value={note} maxLength={60} placeholder="What's it for?" onChange={(e) => setNote(e.target.value)} />

        {error && <div className="bk-error">{error}</div>}
        <button className="bk-primary" disabled={!source} onClick={review}>Review</button>
      </div>

      {step === 'review' && source && (
        <Sheet onClose={() => !busy && setStep('form')}>
          <div className="bk-sheet-title">Confirm transfer</div>
          <div className="bk-sheet-amt">{money(amount)}</div>
          <div className="bk-rows">
            <div><span>From</span><b>{fixText(source.name)}</b></div>
            <div><span>To</span><b>{to.trim()}</b></div>
            {note.trim() && <div><span>Note</span><b>{note.trim()}</b></div>}
            <div><span>Balance after</span><b>{money(source.amount - amount)}</b></div>
          </div>
          <button className="bk-primary" disabled={busy} onClick={send}>{busy ? 'Sending…' : `Send ${money(amount)}`}</button>
          <button className="bk-ghost wide" disabled={busy} onClick={() => setStep('form')}>Cancel</button>
        </Sheet>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Fines
function Fines({ personal, back, onPaid }) {
  const [fines, setFines] = useState(null);
  const [error, setError] = useState(null);
  const [paying, setPaying] = useState(null);
  const [busy, setBusy] = useState(false);
  const [sheetError, setSheetError] = useState(null);

  const load = useCallback(async () => {
    const res = await nui('getFines');
    if (res && res.ok) { setFines(res.fines); setError(null); } else setError((res && res.error) || 'Could not load fines.');
  }, []);
  useEffect(() => { load(); }, [load]);

  const pay = async () => {
    setBusy(true); setSheetError(null);
    const res = await nui('payFine', { id: paying.id });
    setBusy(false);
    if (res && res.ok) {
      setFines(res.fines);
      onPaid(res.accounts, res.unpaidFines);
      setPaying(null);
    } else setSheetError((res && res.error) || 'Payment failed.');
  };

  const unpaid = (fines || []).filter((f) => f.status === 'unpaid');
  const history = (fines || []).filter((f) => f.status !== 'unpaid');
  const owed = unpaid.reduce((s, f) => s + f.amount, 0);

  return (
    <div className="bk-screen bk-slide">
      <NavBar title="Fines" onBack={back} />
      <div className="bk-scroll">
        {!fines && !error && <><div className="bk-skel tall" /><div className="bk-skel" /></>}
        {error && <div className="bk-empty"><b>Unavailable</b><span>{error}</span><button className="bk-ghost" onClick={load}>Try again</button></div>}

        {fines && (
          <>
            <div className={'bk-owed' + (owed > 0 ? ' due' : '')}>
              <span>{owed > 0 ? 'Outstanding' : 'All clear'}</span>
              <div>{money(owed)}</div>
              <p>{owed > 0 ? `${unpaid.length} unpaid fine${unpaid.length > 1 ? 's' : ''} · paid from your personal account` : 'You have no unpaid fines.'}</p>
            </div>

            {unpaid.map((f) => (
              <div key={f.id} className="bk-fine">
                <div className="bk-fine-top">
                  <div>
                    <b>{fixText(f.reason)}</b>
                    <span>{fixText(f.officer)} · {shortDate(f.created)}</span>
                  </div>
                  <div className="bk-fine-amt">{money(f.amount)}</div>
                </div>
                {f.notes && <p>{fixText(f.notes)}</p>}
                <button className="bk-primary small" onClick={() => { setSheetError(null); setPaying(f); }}>Pay fine</button>
              </div>
            ))}

            {history.length > 0 && <div className="bk-section">History</div>}
            {history.length > 0 && (
              <div className="bk-card">
                {history.map((f) => (
                  <div key={f.id} className="bk-hist">
                    <div><b>{fixText(f.reason)}</b><span>{f.status === 'paid' ? `Paid ${shortDate(f.paid || f.created)}` : 'Cancelled'}</span></div>
                    <em className={f.status}>{money(f.amount)}</em>
                  </div>
                ))}
              </div>
            )}
            <div style={{ height: 20 }} />
          </>
        )}
      </div>

      {paying && (
        <Sheet onClose={() => !busy && setPaying(null)}>
          <div className="bk-sheet-title">Pay fine #{paying.id}</div>
          <div className="bk-sheet-amt">{money(paying.amount)}</div>
          <div className="bk-rows">
            <div><span>Reason</span><b>{fixText(paying.reason)}</b></div>
            <div><span>Issued by</span><b>{fixText(paying.officer)}</b></div>
            <div><span>Pay from</span><b>Personal · {money(personal ? personal.amount : 0)}</b></div>
          </div>
          {sheetError && <div className="bk-error">{sheetError}</div>}
          <button className="bk-primary" disabled={busy || (personal && personal.amount < paying.amount)} onClick={pay}>
            {busy ? 'Paying…' : personal && personal.amount < paying.amount ? 'Not enough money' : `Pay ${money(paying.amount)}`}
          </button>
          <button className="bk-ghost wide" disabled={busy} onClick={() => setPaying(null)}>Cancel</button>
        </Sheet>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ root
export default function App() {
  useStyles();
  const [view, setView] = useState({ name: 'home' });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const alive = useRef(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const res = await nui('getOverview');
    if (!alive.current) return;
    setLoading(false);
    if (res && res.ok) { setData({ accounts: res.accounts || [], unpaidFines: res.unpaidFines || 0 }); setError(null); }
    else setError((res && res.error) || 'Unknown error');
  }, []);

  useEffect(() => { alive.current = true; reload(); return () => { alive.current = false; }; }, [reload]);

  // pushed by client.lua (new fine / balance change)
  useEffect(() => {
    const onMessage = (e) => {
      const d = e.data;
      if (!d || d.app !== 'npwd_bank') return;
      if (d.method === 'refresh') reload();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [reload]);

  const accounts = data ? data.accounts : [];
  const setAccounts = (list) => { if (Array.isArray(list) && list.length) setData((d) => ({ ...(d || {}), accounts: list })); };

  return (
    <div className="bk-app">
      {view.name === 'home' && <Home data={data} loading={loading} error={error} reload={reload} open={setView} />}
      {view.name === 'account' && (
        <Account account={accounts.find((a) => a.id === view.id)} back={() => setView({ name: 'home' })}
          transfer={(id) => setView({ name: 'transfer', from: id })} />
      )}
      {view.name === 'transfer' && data && (
        <Transfer accounts={accounts} initialFrom={view.from} back={() => setView({ name: 'home' })} onDone={setAccounts} />
      )}
      {view.name === 'fines' && (
        <Fines personal={accounts.find(isPersonal)} back={() => setView({ name: 'home' })}
          onPaid={(list, unpaidFines) => { setAccounts(list); setData((d) => ({ ...(d || {}), unpaidFines: unpaidFines || 0 })); }} />
      )}
    </div>
  );
}
