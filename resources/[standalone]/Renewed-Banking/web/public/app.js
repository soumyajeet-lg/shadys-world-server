/* Renewed-Banking - custom UI (vanilla JS, no build step).
 * NUI contract (unchanged from the original UI):
 *   in : setLoading {status} | setVisible {status, accounts, atm, currency} | notify {status}
 *   out: deposit / withdraw / transfer {fromAccount, amount, comment, stateid} -> accounts[] | false
 *        closeInterface
 * All player-provided text is rendered with textContent (never innerHTML).
 */
(() => {
    const IS_GAME = typeof GetParentResourceName === 'function';
    const RESOURCE = IS_GAME ? GetParentResourceName() : 'Renewed-Banking';

    const state = {
        accounts: [],
        selected: null,
        atm: false,
        filter: 'all',
        search: '',
        currency: 'USD',
        action: null,
        busy: false,
        expanded: null,
    };

    const $ = (id) => document.getElementById(id);
    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    };
    const svg = (paths) => {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.innerHTML = paths; // static, developer-defined icon markup only
        return s;
    };
    const ICON_IN = '<path d="M12 5v14M6 13l6 6 6-6"/>';
    const ICON_OUT = '<path d="M12 19V5M6 11l6-6 6 6"/>';

    let fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
    const money = (n) => fmt.format(Math.max(0, Number(n) || 0));
    const fixText = (s) => String(s ?? '').replace(/''/g, "'").replace(/\\\\/g, '\\'); // old server escaping

    // ------------------------------------------------------------------ NUI
    async function post(event, data = {}) {
        if (!IS_GAME) return mockPost(event, data);
        try {
            const res = await fetch(`https://${RESOURCE}/${event}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json; charset=UTF-8' },
                body: JSON.stringify(data),
            });
            return await res.json();
        } catch (e) {
            return false;
        }
    }

    function toast(message, type = 'ok') {
        const t = el('div', `toast ${type}`, message);
        $('toasts').appendChild(t);
        setTimeout(() => t.remove(), 3200);
    }

    // ------------------------------------------------------------------ helpers
    const current = () => state.accounts.find((a) => a.id === state.selected) || state.accounts[0];
    const personal = () => state.accounts.find((a) => a.cash !== undefined) || state.accounts[0];
    const isFrozen = (a) => a && (a.frozen === true || a.frozen === 1);

    function timeLabel(unix) {
        const d = new Date(unix * 1000);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    function dayLabel(unix) {
        const d = new Date(unix * 1000);
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const day = new Date(d); day.setHours(0, 0, 0, 0);
        const diff = Math.round((today - day) / 86400000);
        if (diff === 0) return 'Today';
        if (diff === 1) return 'Yesterday';
        return d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
    }

    // ------------------------------------------------------------------ render
    function renderAccounts() {
        const list = $('accounts');
        list.replaceChildren();
        state.accounts.forEach((a) => {
            const b = el('button', 'acc' + (a.id === current().id ? ' active' : ''));
            const row = el('div', 'row');
            row.append(el('b', '', fixText(a.name)), el('div', 'amt', money(a.amount)));
            const sub = el('span', isFrozen(a) ? 'frz' : '', isFrozen(a) ? `${a.type} · Frozen` : `${a.type} · ${a.id}`);
            b.append(row, sub);
            b.onclick = () => { state.selected = a.id; state.expanded = null; render(); };
            list.appendChild(b);
        });
        $('cash').textContent = money(personal()?.cash);
    }

    function renderHeader() {
        const a = current();
        $('acc-type').textContent = a.type;
        $('acc-name').textContent = fixText(a.name);
        $('acc-id').textContent = `Account ${a.id}`;
        $('frozen').classList.toggle('hidden', !isFrozen(a));
        $('balance').textContent = money(a.amount);

        const since = Date.now() / 1000 - 30 * 86400;
        let inSum = 0, outSum = 0;
        (a.transactions || []).forEach((t) => {
            if (t.time < since) return;
            if (t.trans_type === 'deposit') inSum += t.amount; else outSum += t.amount;
        });
        $('stat-in').textContent = money(inSum);
        $('stat-out').textContent = money(outSum);

        document.querySelectorAll('.action').forEach((b) => { b.disabled = isFrozen(a); });
        $('btn-transfer').classList.toggle('hidden', state.atm);
        $('mode-label').textContent = state.atm ? 'ATM' : 'Online banking';
        $('panel').classList.toggle('atm', state.atm);
    }

    function renderHistory() {
        const list = $('tx-list');
        list.replaceChildren();
        const q = state.search.trim().toLowerCase();
        const txs = (current().transactions || []).filter((t) => {
            if (state.filter !== 'all' && t.trans_type !== state.filter) return false;
            if (!q) return true;
            return [t.message, t.issuer, t.receiver, t.title, t.trans_id, String(t.amount)]
                .some((v) => fixText(v).toLowerCase().includes(q));
        });

        if (txs.length === 0) {
            const e = el('div', 'empty');
            e.append(el('b', '', q ? 'No matches' : 'No activity yet'),
                el('span', '', q ? 'Try a different search.' : 'Deposits, withdrawals and transfers will show up here.'));
            list.appendChild(e);
            return;
        }

        let lastDay = null;
        txs.slice(0, 150).forEach((t) => {
            const day = dayLabel(t.time);
            if (day !== lastDay) { list.appendChild(el('div', 'day', day)); lastDay = day; }

            const incoming = t.trans_type === 'deposit';
            const row = el('button', 'tx');
            const ico = el('div', 'tx-ico ' + (incoming ? 'in' : 'out'));
            ico.appendChild(svg(incoming ? ICON_IN : ICON_OUT));

            const main = el('div', 'tx-main');
            main.append(
                el('b', '', fixText(t.message) || (incoming ? 'Deposit' : 'Withdrawal')),
                el('span', '', incoming ? `From ${fixText(t.issuer)}` : `To ${fixText(t.receiver)}`),
            );
            const amt = el('div', 'tx-amt' + (incoming ? ' in' : ''), (incoming ? '+' : '−') + money(t.amount));
            amt.appendChild(el('span', '', timeLabel(t.time)));
            row.append(ico, main, amt);
            row.onclick = () => { state.expanded = state.expanded === t.trans_id ? null : t.trans_id; renderHistory(); };
            list.appendChild(row);

            if (state.expanded === t.trans_id) {
                const d = el('div', 'tx-detail');
                [['Reference', t.trans_id], ['Account', fixText(t.title)], ['From', fixText(t.issuer)],
                 ['To', fixText(t.receiver)], ['Date', new Date(t.time * 1000).toLocaleString()]]
                    .forEach(([k, v]) => d.append(el('span', '', k), el('b', '', v)));
                list.appendChild(d);
            }
        });
    }

    function render() {
        if (!state.accounts.length) return;
        renderAccounts();
        renderHeader();
        renderHistory();
    }

    // ------------------------------------------------------------------ action sheet
    const TITLES = {
        deposit: ['Deposit', 'Move cash from your pocket into this account.'],
        withdraw: ['Withdraw', 'Take cash out of this account.'],
        transfer: ['Transfer', "Send money to another person's State ID or a business account."],
    };

    function maxFor(action) {
        return action === 'deposit' ? (personal()?.cash || 0) : (current().amount || 0);
    }

    function openSheet(action) {
        const a = current();
        if (isFrozen(a)) return toast('This account is frozen.', 'err');
        state.action = action;
        $('sheet-title').textContent = TITLES[action][0];
        $('sheet-sub').textContent = `${TITLES[action][1]} Available: ${money(maxFor(action))}`;
        $('recipient-field').classList.toggle('hidden', action !== 'transfer');
        $('f-amount').value = '';
        $('f-recipient').value = '';
        $('f-comment').value = '';
        $('sheet-error').classList.add('hidden');
        $('sheet-submit').textContent = TITLES[action][0];
        $('sheet-submit').disabled = false;

        const quick = $('quick');
        quick.replaceChildren();
        [100, 500, 1000, 5000].forEach((v) => {
            const b = el('button', '', money(v));
            b.type = 'button';
            b.onclick = () => setAmount(v);
            quick.appendChild(b);
        });
        const all = el('button', '', action === 'deposit' ? 'All cash' : 'Everything');
        all.type = 'button';
        all.onclick = () => setAmount(maxFor(action));
        quick.appendChild(all);

        $('sheet-wrap').classList.remove('hidden');
        setTimeout(() => $('f-amount').focus(), 30);
    }

    function closeSheet() {
        if (state.busy) return;
        state.action = null;
        $('sheet-wrap').classList.add('hidden');
    }

    const parseAmount = () => parseInt(($('f-amount').value || '').replace(/[^\d]/g, ''), 10) || 0;
    function setAmount(v) {
        $('f-amount').value = v > 0 ? Math.floor(v).toLocaleString('en-US') : '';
    }
    $('f-amount').addEventListener('input', () => {
        const v = parseAmount();
        setAmount(v);
    });

    function sheetError(msg) {
        const e = $('sheet-error');
        e.textContent = msg;
        e.classList.remove('hidden');
    }

    $('sheet').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (state.busy || !state.action) return;
        const action = state.action;
        const amount = parseAmount();
        const recipient = $('f-recipient').value.trim();
        const comment = $('f-comment').value.trim();

        if (amount < 1) return sheetError('Enter an amount.');
        if (amount > maxFor(action)) {
            return sheetError(action === 'deposit' ? "You don't have that much cash." : 'Not enough money in this account.');
        }
        if (action === 'transfer') {
            if (!recipient) return sheetError('Enter who you are sending money to.');
            if (recipient === current().id) return sheetError("You can't transfer to the same account.");
        }

        state.busy = true;
        $('sheet-submit').disabled = true;
        $('sheet-submit').textContent = 'Processing…';

        const res = await post(action, { fromAccount: current().id, amount, comment, stateid: recipient });

        state.busy = false;
        $('sheet-submit').disabled = false;
        $('sheet-submit').textContent = TITLES[action][0];

        if (Array.isArray(res) && res.length) {
            state.accounts = res;
            closeSheet();
            render();
            const verb = { deposit: 'Deposited', withdraw: 'Withdrew', transfer: 'Sent' }[action];
            toast(`${verb} ${money(amount)}${action === 'transfer' ? ` to ${recipient}` : ''}`);
        } else {
            sheetError('The transaction was declined. Check the details and try again.');
        }
    });

    // ------------------------------------------------------------------ open / close
    function show(part) {
        $('app').classList.remove('hidden');
        $('loading').classList.toggle('hidden', part !== 'loading');
        $('panel').classList.toggle('hidden', part !== 'panel');
    }
    function hideAll() {
        $('app').classList.add('hidden');
        $('sheet-wrap').classList.add('hidden');
        state.action = null;
        state.busy = false;
    }
    function closeUI() {
        hideAll();
        post('closeInterface');
    }

    $('close').onclick = closeUI;
    $('sheet-close').onclick = closeSheet;
    $('sheet-wrap').addEventListener('mousedown', (e) => { if (e.target === $('sheet-wrap')) closeSheet(); });
    document.querySelectorAll('.action').forEach((b) => { b.onclick = () => openSheet(b.dataset.action); });
    document.querySelectorAll('.chip').forEach((c) => {
        c.onclick = () => {
            state.filter = c.dataset.filter;
            document.querySelectorAll('.chip').forEach((x) => x.classList.toggle('active', x === c));
            renderHistory();
        };
    });
    $('search').addEventListener('input', (e) => { state.search = e.target.value; renderHistory(); });
    $('copy-id').onclick = () => {
        const ta = el('textarea'); ta.value = current().id; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); toast('Account number copied'); } catch (e) { /* ignore */ }
        ta.remove();
    };
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || $('app').classList.contains('hidden')) return;
        if (state.action) closeSheet(); else closeUI();
    });

    window.addEventListener('message', ({ data }) => {
        if (!data || !data.action) return;
        switch (data.action) {
            case 'setLoading':
                if (data.status) show('loading');
                break;
            case 'setVisible':
                if (!data.status) { hideAll(); break; }
                if (data.currency && data.currency !== state.currency) {
                    state.currency = data.currency;
                    try { fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: data.currency, maximumFractionDigits: 0 }); } catch (e) { /* keep USD */ }
                    $('currency-symbol').textContent = fmt.formatToParts(0).find((p) => p.type === 'currency')?.value || '$';
                }
                state.accounts = Array.isArray(data.accounts) ? data.accounts : [];
                state.atm = !!data.atm;
                if (!state.accounts.some((a) => a.id === state.selected)) state.selected = state.accounts[0]?.id;
                state.filter = 'all'; state.search = ''; $('search').value = '';
                document.querySelectorAll('.chip').forEach((x) => x.classList.toggle('active', x.dataset.filter === 'all'));
                show('panel');
                render();
                break;
            case 'notify':
                if (data.status) {
                    toast(String(data.status), 'err');
                    if (state.action) sheetError(String(data.status));
                }
                break;
        }
    });

    // ------------------------------------------------------------------ browser preview only
    function mockPost(event, data) {
        if (event === 'closeInterface') return Promise.resolve('ok');
        const a = state.accounts.find((x) => x.id === data.fromAccount);
        const p = personal();
        const t = { trans_id: Math.random().toString(16).slice(2, 10), title: 'Personal Account / ' + a.id, amount: data.amount,
            message: data.comment || `${event} of ${money(data.amount)}`, issuer: 'Alex Carter', receiver: data.stateid || 'Alex Carter',
            trans_type: event === 'deposit' ? 'deposit' : 'withdraw', time: Math.floor(Date.now() / 1000) };
        if (event === 'deposit') { a.amount += data.amount; p.cash -= data.amount; }
        else { a.amount -= data.amount; if (event === 'withdraw') p.cash += data.amount; }
        a.transactions.unshift(t);
        return Promise.resolve(JSON.parse(JSON.stringify(state.accounts)));
    }
    if (!IS_GAME) {
        const now = Math.floor(Date.now() / 1000);
        const tx = (h, amount, type, message, issuer, receiver) => ({ trans_id: Math.random().toString(16).slice(2, 10),
            title: 'Personal Account / HZT48201', amount, trans_type: type, message, issuer, receiver, time: now - h * 3600 });
        window.postMessage({ action: 'setVisible', status: true, atm: false, currency: 'USD', accounts: [
            { id: 'HZT48201', type: 'Personal', name: 'Alex Carter', frozen: 0, amount: 48250, cash: 3120, transactions: [
                tx(0.4, 2500, 'deposit', 'Paycheck · Reporter', 'City of Los Santos', 'Alex Carter'),
                tx(2, 180, 'withdraw', 'Fuel at Xero Gas', 'Alex Carter', 'Xero Gas'),
                tx(5, 1200, 'withdraw', "Rent for Del Perro apartment - it's due", 'Alex Carter', 'Mia Torres'),
                tx(27, 5000, 'deposit', 'Car sale', 'Leo Grant', 'Alex Carter'),
                tx(30, 300, 'withdraw', 'Cash withdrawal', 'Alex Carter', 'Alex Carter'),
            ] },
            { id: 'reporter', type: 'Organization', name: 'Weazel News', frozen: false, amount: 182400, transactions: [] },
            { id: 'carterco', type: 'Organization', name: 'Carter & Co.', frozen: true, amount: 920, transactions: [] },
        ] }, '*');
    }
})();
