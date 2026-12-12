(() => {
    const C = 150;                    // dial centre
    const START = -135, END = 135;    // degrees (0 = straight up, clockwise)
    const SWEEP = END - START;
    const R_SPEED = 132, R_RPM = 86;
    const RPM_MAX = 8, RPM_RED = 6.5;

    const $ = (id) => document.getElementById(id);
    const el = {
        cluster: $('cluster'), speed: $('speed'), unit: $('unit'), gear: $('gear'), rpm: $('rpm'),
        needle: $('needle-g'), speedTrack: $('speed-track'), speedFill: $('speed-fill'),
        rpmTrack: $('rpm-track'), rpmRed: $('rpm-red'), rpmFill: $('rpm-fill'), ticks: $('ticks'),
        fuelBox: $('fuel-box'), fuelFill: $('fuel-fill'), fuelPct: $('fuel-pct'),
        lEngine: $('l-engine'), lCheck: $('l-check'), lBelt: $('l-belt'), lLights: $('l-lights'), lBrake: $('l-brake'),
        sigL: $('sig-left'), sigR: $('sig-right'), trip: $('trip'), tripUnit: $('trip-unit'),
        hint: $('hint'), empty: $('empty'),
    };

    let maxSpeed = 240;
    let speedLen = 0, rpmLen = 0;

    const polar = (r, deg) => {
        const a = (deg * Math.PI) / 180;
        return [C + r * Math.sin(a), C - r * Math.cos(a)];
    };
    const arc = (r, a0, a1) => {
        const [x0, y0] = polar(r, a0);
        const [x1, y1] = polar(r, a1);
        const large = a1 - a0 > 180 ? 1 : 0;
        return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
    };
    const svg = (tag, attrs) => {
        const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const k in attrs) n.setAttribute(k, attrs[k]);
        return n;
    };

    function buildDial(max, unit) {
        maxSpeed = max;
        el.speedTrack.setAttribute('d', arc(R_SPEED, START, END));
        el.speedFill.setAttribute('d', arc(R_SPEED, START, END));
        speedLen = el.speedFill.getTotalLength();
        el.speedFill.style.strokeDasharray = speedLen;
        el.speedFill.style.strokeDashoffset = speedLen;

        el.rpmTrack.setAttribute('d', arc(R_RPM, START, END));
        el.rpmRed.setAttribute('d', arc(R_RPM, START + SWEEP * (RPM_RED / RPM_MAX), END));
        el.rpmFill.setAttribute('d', arc(R_RPM, START, END));
        rpmLen = el.rpmFill.getTotalLength();
        el.rpmFill.style.strokeDasharray = rpmLen;
        el.rpmFill.style.strokeDashoffset = rpmLen;

        // ticks + labels
        el.ticks.innerHTML = '';
        const mph = unit === 'MPH';
        const step = mph ? (max <= 140 ? 10 : 20) : (max <= 200 ? 20 : 40);
        const minor = step / 2;
        for (let v = 0; v <= max + 0.001; v += minor) {
            const deg = START + SWEEP * (v / max);
            const major = Math.abs(v % step) < 0.001;
            const [x0, y0] = polar(major ? 122 : 124, deg);
            const [x1, y1] = polar(114, deg);
            el.ticks.appendChild(svg('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: major ? 'tick-major' : 'tick-minor' }));
            if (major) {
                const [lx, ly] = polar(101, deg);
                const t = svg('text', { x: lx, y: ly, class: 'tick-label' });
                t.textContent = v;
                el.ticks.appendChild(t);
            }
        }
        // rpm scale numbers 0..8
        for (let r = 0; r <= RPM_MAX; r++) {
            const deg = START + SWEEP * (r / RPM_MAX);
            const [x0, y0] = polar(R_RPM - 5, deg);
            const [x1, y1] = polar(R_RPM - 9, deg);
            el.ticks.appendChild(svg('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: 'tick-minor' }));
        }
        setNeedle(0);
    }

    function setNeedle(speed) {
        const frac = Math.max(0, Math.min(1, speed / maxSpeed));
        el.needle.style.transform = `rotate(${START + SWEEP * frac}deg)`;
        el.speedFill.style.strokeDashoffset = speedLen * (1 - frac);
    }

    function setRpm(rpm) {
        const frac = Math.max(0, Math.min(1, rpm / RPM_MAX));
        el.rpmFill.style.strokeDashoffset = rpmLen * (1 - frac);
        el.rpmFill.classList.toggle('redline', rpm >= RPM_RED);
        el.rpm.textContent = rpm.toFixed(1);
    }

    const lamp = (node, cls, flash = false) => {
        node.classList.remove('green', 'amber', 'red', 'blue', 'flash');
        if (cls) node.classList.add(cls);
        if (flash) node.classList.add('flash');
    };

    function update(d) {
        setNeedle(d.speed);
        setRpm(d.rpm);
        el.speed.textContent = d.speed;

        el.gear.textContent = d.gear;
        el.gear.classList.toggle('rev', d.gear === 'R');
        el.gear.classList.toggle('park', d.gear === 'P');

        const fuel = Math.max(0, Math.min(100, d.fuel));
        el.fuelFill.style.width = fuel + '%';
        el.fuelPct.textContent = Math.round(fuel) + '%';
        el.fuelBox.classList.toggle('low', !!d.lowFuel);

        el.cluster.classList.toggle('off', !d.engine);
        lamp(el.lEngine, d.engine ? 'green' : null);
        lamp(el.lCheck, d.check === 2 ? 'red' : d.check === 1 ? 'amber' : null, d.check === 2);
        lamp(el.lBelt, d.belt ? null : 'red', !d.belt && d.speed > 10);
        lamp(el.lLights, d.lights === 2 ? 'blue' : d.lights === 1 ? 'green' : null);
        lamp(el.lBrake, d.handbrake ? 'red' : null);
        el.sigL.classList.toggle('on', !!d.left);
        el.sigR.classList.toggle('on', !!d.right);

        el.trip.textContent = d.trip.toFixed(1);

        el.empty.classList.toggle('show', !!d.empty);
        el.hint.classList.toggle('show', !d.engine && !d.empty && d.driver);
    }

    // ---------------- ignition sounds (Web Audio, no files needed) ----------------
    let ctx = null;
    const audio = () => {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    };

    function noiseBuffer(ac, seconds) {
        const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return buf;
    }

    // metallic key-turn click
    function click(ac, out, t, level = 1) {
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer(ac, 0.03);
        const bp = ac.createBiquadFilter();
        bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 4;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.9 * level, t + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
        src.connect(bp).connect(g).connect(out);
        src.start(t); src.stop(t + 0.035);
    }

    // starter motor cranking -> engine catches
    function starter(ac, out, t) {
        const dur = 0.75;
        // starter whine
        const osc = ac.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, t);
        osc.frequency.linearRampToValueAtTime(210, t + dur);
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass'; lp.frequency.value = 1100;
        // compression pulses (~9 per second, speeding up)
        const pulse = ac.createGain();
        pulse.gain.value = 0.55;
        const lfo = ac.createOscillator();
        lfo.type = 'square';
        lfo.frequency.setValueAtTime(7, t);
        lfo.frequency.linearRampToValueAtTime(12, t + dur);
        const lfoDepth = ac.createGain(); lfoDepth.gain.value = 0.45;
        lfo.connect(lfoDepth).connect(pulse.gain);
        const env = ac.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.exponentialRampToValueAtTime(0.35, t + 0.05);
        env.gain.setValueAtTime(0.35, t + dur - 0.12);
        env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(lp).connect(pulse).connect(env).connect(out);
        // gritty mechanical noise layer
        const n = ac.createBufferSource(); n.buffer = noiseBuffer(ac, dur);
        const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 700; nf.Q.value = 0.8;
        const ng = ac.createGain();
        ng.gain.setValueAtTime(0.0001, t);
        ng.gain.exponentialRampToValueAtTime(0.12, t + 0.05);
        ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        n.connect(nf).connect(pulse);
        n.connect(nf).connect(ng).connect(out);
        [osc, lfo, n].forEach((s) => { s.start(t); s.stop(t + dur + 0.05); });

        // engine catches: low rumble burst
        const c = t + dur - 0.06;
        const r = ac.createOscillator(); r.type = 'sawtooth';
        r.frequency.setValueAtTime(38, c);
        r.frequency.exponentialRampToValueAtTime(75, c + 0.18);
        r.frequency.exponentialRampToValueAtTime(48, c + 0.7);
        const rl = ac.createBiquadFilter(); rl.type = 'lowpass'; rl.frequency.value = 320;
        const rg = ac.createGain();
        rg.gain.setValueAtTime(0.0001, c);
        rg.gain.exponentialRampToValueAtTime(0.6, c + 0.06);
        rg.gain.exponentialRampToValueAtTime(0.0001, c + 0.8);
        r.connect(rl).connect(rg).connect(out);
        r.start(c); r.stop(c + 0.85);
    }

    // engine shutting off: key click + relay clunk
    function shutdown(ac, out, t) {
        click(ac, out, t, 0.8);
        const o = ac.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(95, t + 0.03);
        o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.connect(g).connect(out);
        o.start(t + 0.03); o.stop(t + 0.32);
        click(ac, out, t + 0.12, 0.35);
    }

    function playSound(name, volume, file) {
        if (file) {
            const a = new Audio(file);
            a.volume = Math.max(0, Math.min(1, volume));
            a.play().catch(() => {});
            return;
        }
        const ac = audio();
        const out = ac.createGain();
        out.gain.value = Math.max(0, Math.min(1, volume));
        out.connect(ac.destination);
        const t = ac.currentTime + 0.01;
        if (name === 'start') {
            click(ac, out, t);
            click(ac, out, t + 0.09, 0.6);
            starter(ac, out, t + 0.18);
        } else {
            shutdown(ac, out, t);
        }
    }

    window.addEventListener('message', ({ data }) => {
        switch (data.action) {
            case 'sound':
                playSound(data.sound, data.volume ?? 0.6, data.file);
                break;
            case 'show':
                document.documentElement.style.setProperty('--accent', data.accent);
                el.unit.textContent = data.unit;
                el.tripUnit.textContent = data.unit === 'MPH' ? 'mi' : 'km';
                el.fuelBox.style.visibility = data.usesFuel ? 'visible' : 'hidden';
                buildDial(data.max, data.unit);
                el.cluster.classList.remove('hidden');
                break;
            case 'hide':
                el.cluster.classList.add('hidden');
                break;
            case 'update':
                update(data);
                break;
        }
    });
})();
