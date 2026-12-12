import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useRecoilValue } from 'recoil';
import { useApps } from '@os/apps/hooks/useApps';
import { useExternalApps } from '@common/hooks/useExternalApps';
import { IApp } from '@os/apps/config/apps';
import { phoneState } from '@os/phone/hooks/state';
import usePhoneTime from '@os/phone/hooks/usePhoneTime';
import { useInstalledApps, isAppVisible, refreshInstalledApps } from '@os/apps/hooks/useInstalledApps';
import { useUnreadNotificationIds } from '@os/new-notifications/state';
import './Home.css';

// [CUSTOM]: iOS-style home screen - lock screen, 4-column grid with labels, frosted dock, page dots.
// Respects config.json `disabledApps` (the upstream filter was commented out) and the App Store.

// lock state shared across mounts: locks only when the phone is taken out (see useLockOnOpen in Phone.tsx)
let lockedNow = true;
const lockListeners = new Set<(v: boolean) => void>();
const setLocked = (v: boolean) => {
  lockedNow = v;
  lockListeners.forEach((l) => l(v));
};
const useLocked = (): [boolean, (v: boolean) => void] => {
  const [v, set] = useState(lockedNow);
  useEffect(() => {
    lockListeners.add(set);
    set(lockedNow);
    return () => {
      lockListeners.delete(set);
    };
  }, []);
  return [v, setLocked];
};

/** Call once from an always-mounted component: locks the phone each time it is opened. */
export const useLockOnOpen = () => {
  const visible = useRecoilValue(phoneState.visibility);
  useEffect(() => {
    if (visible) {
      setLocked(true);
      refreshInstalledApps();
    }
  }, [visible]);
};

const DOCK = ['DIALER', 'MESSAGES', 'npwd_bank', 'CAMERA'];
const DOCK_FALLBACK = ['CONTACTS', 'SETTINGS'];
const PER_PAGE = 20;

const HomeIcon: React.FC<{ app: IApp; showLabel?: boolean }> = ({ app, showLabel = true }) => {
  const [t] = useTranslation();
  const Icon = (app as any).Icon;
  const badge = app.notification?.badge;
  return (
    <Link to={app.path} className="hs-app">
      <Badge color="error" badgeContent={badge} invisible={!badge || badge < 1} overlap="rectangular">
        <div
          className="hs-icon"
          style={{ background: app.backgroundColor || '#2c2c2e', color: app.color || '#fff' }}
        >
          {Icon ? <Icon fontSize="large" /> : app.icon}
        </div>
      </Badge>
      {showLabel && <span className="hs-label">{t(app.nameLocale)}</span>}
    </Link>
  );
};

// game clock when available, otherwise the local clock
const useClock = () => {
  const gameTime = usePhoneTime();
  const [local, setLocal] = useState(() => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
  useEffect(() => {
    if (gameTime) return;
    const t = setInterval(
      () => setLocal(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })),
      10000,
    );
    return () => clearInterval(t);
  }, [gameTime]);
  return gameTime || local;
};

const LockScreen: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => {
  const time = useClock();
  const unread = useUnreadNotificationIds();
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') onUnlock();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onUnlock]);

  return (
    <div className="hs-lock" onClick={onUnlock}>
      <div className="hs-lock-top">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <rect x="5" y="11" width="14" height="10" rx="2.5" />
          <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
        </svg>
        <div className="hs-lock-date">{date}</div>
        <div className="hs-lock-time">{time || '--:--'}</div>
      </div>
      {unread.length > 0 && (
        <div className="hs-lock-notis">
          <b>{unread.length}</b> new notification{unread.length > 1 ? 's' : ''}
        </div>
      )}
      <div className="hs-lock-hint">Tap to unlock</div>
    </div>
  );
};

export const HomeApp: React.FC = () => {
  const { apps } = useApps();
  const externalApps = useExternalApps();
  const config = useRecoilValue(phoneState.resourceConfig);
  const store = useInstalledApps();
  const [locked, setLockedState] = useLocked();
  const [page, setPage] = useState(0);

  const all = useMemo(() => {
    const disabled = (config?.disabledApps || []).map((d) => d.toUpperCase());
    return [...apps, ...externalApps].filter(
      (a) => a && !a.isDisabled && !disabled.includes(String(a.id).toUpperCase()) && isAppVisible(store, a.id),
    );
  }, [apps, externalApps, config, store]);

  const dock = useMemo(() => {
    const picked = DOCK.map((id) => all.find((a) => a.id === id)).filter(Boolean) as IApp[];
    for (const id of DOCK_FALLBACK) {
      if (picked.length >= 4) break;
      const a = all.find((x) => x.id === id);
      if (a && !picked.includes(a)) picked.push(a);
    }
    return picked.slice(0, 4);
  }, [all]);

  const grid = useMemo(() => all.filter((a) => !dock.includes(a)), [all, dock]);
  const pages = Math.max(1, Math.ceil(grid.length / PER_PAGE));
  const current = Math.min(page, pages - 1);

  if (locked) return <LockScreen onUnlock={() => setLockedState(false)} />;

  return (
    <div
      className="hs-root"
      onWheel={(e) => {
        if (Math.abs(e.deltaY) < 20) return;
        setPage((p) => Math.max(0, Math.min(pages - 1, p + (e.deltaY > 0 ? 1 : -1))));
      }}
    >
      <div className="hs-grid">
        {grid.slice(current * PER_PAGE, current * PER_PAGE + PER_PAGE).map((app) => (
          <HomeIcon key={app.id} app={app} />
        ))}
      </div>

      {pages > 1 && (
        <div className="hs-dots">
          {Array.from({ length: pages }).map((_, i) => (
            <button key={i} className={i === current ? 'on' : ''} onClick={() => setPage(i)} />
          ))}
        </div>
      )}

      <div className="hs-dock">
        {dock.map((app) => (
          <HomeIcon key={app.id} app={app} showLabel={false} />
        ))}
      </div>
    </div>
  );
};
