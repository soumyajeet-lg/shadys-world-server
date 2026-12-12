/* shady_hud page. Receives batched { action:'set', data:{...changed keys} } messages and only touches
 * the DOM nodes whose values changed. No timers run while idle. */
(() => {
    const RES = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'shady_hud';
    const $ = (id) => document.getElementById(id);
    const root = $('root');
    const S = {};

    const money = (n) => '$' + Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('en-US');
    const post = (event, data = {}) =>
        fetch(`https://${RES}/${event}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).catch(() => {});

    // ---------------------------------------------------------------- money deltas
    const deltaTimers = {};
    function showDelta(key, diff) {
        const el = $(`${key}-delta`);
        el.textContent = (diff > 0 ? '+' : '−') + money(Math.abs(diff));
        el.className = 'delta show ' + (diff > 0 ? 'up' : 'down');
        clearTimeout(deltaTimers[key]);
        deltaTimers[key] = setTimeout(() => { el.className = 'delta'; }, 2600);
    }

    // ---------------------------------------------------------------- status bars
    function setBar(key, value) {
        const bar = document.querySelector(`.bar[data-k="${key}"]`);
        if (!bar) return;
        let hide = false;
        if (value === false || value === undefined || value === null) hide = true;
        else if (key === 'armor' && value <= 0) hide = true;
        else if (key === 'stress' && value <= 0) hide = true;
        else if (key === 'stamina' && value <= 0) hide = true;
        bar.classList.toggle('gone', hide);
        if (hide) return;
        const v = Math.max(0, Math.min(100, Number(value)));
        // stress / stamina show how much is "used", the rest show how much is left
        bar.querySelector('i').style.transform = `scaleX(${v / 100})`;
        const low = key === 'stress' ? v >= 80 : (key === 'stamina' ? v >= 90 : v <= 20);
        bar.classList.toggle('low', low);
    }

    // ---------------------------------------------------------------- renderers per key
    const R = {
        serverName: (v) => { $('server-name').textContent = v; },
        accent: (v) => document.documentElement.style.setProperty('--accent', v),
        serverId: (v) => { $('server-id').textContent = v; },
        online: (v) => { $('online').textContent = v; },
        cash: (v, old) => { $('cash').textContent = money(v); if (old !== undefined && v !== old) showDelta('cash', v - old); },
        bank: (v, old) => { $('bank').textContent = money(v); if (old !== undefined && v !== old) showDelta('bank', v - old); },
        health: (v) => setBar('health', v),
        armor: (v) => setBar('armor', v),
        hunger: (v) => setBar('hunger', v),
        thirst: (v) => setBar('thirst', v),
        stress: (v) => setBar('stress', v),
        stamina: (v) => setBar('stamina', v),
        oxygen: (v) => setBar('oxygen', v),
        voiceMode: (v) => { $('voice-mode').textContent = v; },
        voiceIndex: (v) => { document.querySelector('.range').className = 'range r' + Math.max(1, Math.min(3, v)); },
        talking: (v) => $('mic').classList.toggle('on', !!v),
        radio: (v) => {
            $('radio').textContent = v && v !== 0 ? `CH ${v}` : 'Off';
            $('radio-chip').classList.toggle('off', !v || v === 0);
        },
        radioTalking: (v) => $('radio-chip').classList.toggle('on', !!v),
        radioKey: (v) => { document.querySelector('#radio-chip kbd').textContent = v; },
        micKey: (v) => { document.querySelector('#mic kbd').textContent = v; },
        street: (v) => { $('street').textContent = v || '—'; },
        zone: (v) => { $('zone').textContent = v || '—'; },
        heading: (v) => { $('heading').textContent = v; },
        time: (v) => { $('time').textContent = v; },
        date: (v) => { $('date').textContent = v; },
        hints: (list) => {
            const box = $('hints');
            box.replaceChildren();
            (list || []).forEach((h) => {
                const el = document.createElement('div');
                el.className = 'hint';
                const k = document.createElement('kbd');
                k.textContent = h.key;
                const l = document.createElement('span');
                l.textContent = h.label;
                el.append(k, l);
                box.appendChild(el);
            });
        },
        minimap: (m) => {
            if (!m) return;
            const st = document.documentElement.style;
            st.setProperty('--mm-left', m.left);
            st.setProperty('--mm-bottom', m.bottom);
            st.setProperty('--mm-width', m.width);
            st.setProperty('--mm-height', m.height);
        },
        mode: (v) => { root.classList.remove('mode-1', 'mode-2', 'mode-3'); root.classList.add('mode-' + v); },
        inVehicle: (v) => root.classList.toggle('in-vehicle', !!v),
        prompt: (p) => {
            const el = $('prompt');
            if (!p) { el.classList.remove('show'); return; }
            $('prompt-label').textContent = p.label;
            el.className = 'prompt show ' + (p.kind || '');
        },
        cursor: (v) => { $('cursor-chip').classList.toggle('show', !!v); },
        loggedIn: () => updateRootVisibility(),
        paused: () => updateRootVisibility(),
    };

    function updateRootVisibility() {
        root.classList.toggle('hidden-all', !S.loggedIn || !!S.paused);
    }

    // ---------------------------------------------------------------- menu
    let menuItems = [];
    let sel = 0;
    function renderMenu() {
        const list = $('menu-list');
        list.replaceChildren();
        menuItems.forEach((it, i) => {
            const el = document.createElement('div');
            el.className = 'item' + (i === sel ? ' sel' : '') + (it.job ? ' job' : '');
            const k = document.createElement('kbd');
            k.textContent = i < 9 ? String(i + 1) : '·';
            const l = document.createElement('span');
            l.textContent = it.label;
            el.append(k, l);
            if (it.job || it.target) {
                const t = document.createElement('span');
                t.className = 'tag';
                t.textContent = it.job ? 'Job' : 'Local';
                el.appendChild(t);
            }
            el.onmouseenter = () => { sel = i; highlight(); };
            el.onclick = () => choose(i);
            list.appendChild(el);
        });
    }
    function highlight() {
        [...$('menu-list').children].forEach((el, i) => el.classList.toggle('sel', i === sel));
        const cur = $('menu-list').children[sel];
        if (cur) cur.scrollIntoView({ block: 'nearest' });
    }
    function choose(i) {
        const it = menuItems[i];
        if (!it) return;
        closeMenuUI();
        post('menuSelect', { id: it.id });
    }
    function closeMenuUI() {
        $('menu').classList.remove('show');
        root.classList.remove('menu-open');
        menuItems = [];
    }
    function openMenu(data) {
        if (!data) { closeMenuUI(); return; }
        menuItems = data.items || [];
        sel = 0;
        $('menu-title').textContent = data.title || 'Interact';
        $('menu-kind').textContent = data.kind === 'player' ? 'Player' : data.kind === 'vehicle' ? 'Vehicle' : 'Nearby';
        renderMenu();
        $('menu').classList.add('show');
        root.classList.add('menu-open');
    }

    document.addEventListener('keydown', (e) => {
        const menuOpen = $('menu').classList.contains('show');
        if (menuOpen) {
            if (e.key === 'Escape' || e.key === 'Backspace' || e.key.toLowerCase() === 'g') { closeMenuUI(); post('menuClose'); return; }
            if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') { sel = (sel + 1) % menuItems.length; highlight(); return; }
            if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') { sel = (sel - 1 + menuItems.length) % menuItems.length; highlight(); return; }
            if (e.key === 'Enter' || e.key === 'e' || e.key === 'E') { choose(sel); return; }
            const n = parseInt(e.key, 10);
            if (n >= 1 && n <= 9) choose(n - 1);
            return;
        }
        if (S.cursor && (e.key === 'Escape' || e.key === '`' || e.code === 'Backquote')) post('cursorOff');
    });

    // ---------------------------------------------------------------- toast
    let toastTimer;
    function toast(text) {
        const el = $('toast');
        el.textContent = text;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
    }

    // ---------------------------------------------------------------- messages
    window.addEventListener('message', ({ data }) => {
        if (!data || !data.action) return;
        if (data.action === 'set') {
            for (const key in data.data) {
                const old = S[key];
                S[key] = data.data[key];
                if (R[key]) R[key](S[key], old);
            }
        } else if (data.action === 'menu') {
            openMenu(data.data);
        } else if (data.action === 'toast') {
            toast(data.data);
        }
    });

    // ---------------------------------------------------------------- browser preview
    if (typeof GetParentResourceName !== 'function') {
        const demo = {
            serverName: "SHADY'S WORLD", serverId: 12, online: 37, cash: 3120, bank: 1482250, loggedIn: true, mode: 1,
            health: 86, armor: 40, hunger: 72, thirst: 18, stress: 24, stamina: 0, oxygen: false,
            voiceMode: 'Normal', voiceIndex: 2, talking: true, radio: 3, radioTalking: false,
            street: 'Paleto Blvd / Procopio Dr', zone: 'Paleto Bay', heading: 'NE', time: '18:42', date: '12.12.2026',
            hints: [{ key: 'TAB', label: 'Inventory' }, { key: 'M', label: 'Phone' }, { key: 'H', label: 'Hands up' }, { key: 'F5', label: 'Emotes' }],
            prompt: { label: 'Interact', kind: 'player' },
        };
        window.postMessage({ action: 'set', data: demo }, '*');
        setTimeout(() => window.postMessage({ action: 'set', data: { cash: 3620 } }, '*'), 400);
    }
})();
