import React from 'react';
import { useHistory, useRouteMatch } from 'react-router-dom';
import { usePhone } from '@os/phone/hooks/usePhone';
import { ChevronLeft, Lock } from 'lucide-react';

// [CUSTOM]: iOS-style home indicator. Pill = home, chevron = back, lock = put the phone away.
export const Navigation: React.FC = () => {
  const history = useHistory();
  const { isExact } = useRouteMatch('/');
  const { closePhone } = usePhone();

  const handleGoBackInHistory = () => {
    if (isExact) return;
    history.goBack();
  };

  const handleGoToMenu = () => {
    if (isExact) return;
    history.push('/');
  };

  return (
    <div
      className={
        'w-full flex-none ' + (isExact ? 'bg-transparent' : 'bg-neutral-100 dark:bg-neutral-900')
      }
      style={{ height: 38, position: 'relative', zIndex: 50 }}
    >
      <div className="flex justify-between items-center h-full" style={{ padding: '0 34px 6px' }}>
        <button
          onClick={handleGoBackInHistory}
          title="Back"
          style={{ width: 30, opacity: isExact ? 0 : 1, transition: 'opacity .15s' }}
        >
          <ChevronLeft className="text-neutral-400 hover:text-neutral-900 hover:dark:text-neutral-100 h-5 w-5" />
        </button>
        <button onClick={handleGoToMenu} title="Home" style={{ padding: '10px 8px' }}>
          <div
            style={{
              width: 128,
              height: 5,
              borderRadius: 3,
              background: isExact ? 'rgba(255,255,255,.85)' : 'currentColor',
            }}
            className="text-neutral-800 dark:text-neutral-200"
          />
        </button>
        <button onClick={closePhone} title="Lock" style={{ width: 30, display: 'flex', justifyContent: 'flex-end' }}>
          <Lock
            className={
              (isExact ? 'text-white/70 hover:text-white' : 'text-neutral-400 hover:text-neutral-900 hover:dark:text-neutral-100') +
              ' h-4 w-4'
            }
          />
        </button>
      </div>
    </div>
  );
};
