import React from 'react';
import { useSettings } from './apps/settings/hooks/useSettings';
import { usePhoneVisibility } from '@os/phone/hooks/usePhoneVisibility';
import { Slide } from '@mui/material';
import { useWallpaper } from './apps/settings/hooks/useWallpaper';
import { useLocation } from 'react-router-dom';

interface PhoneWrapperProps {
  children: React.ReactNode;
}

// [CUSTOM]: "modern" frame is drawn with CSS (thin bezels + dynamic island) instead of a PNG overlay
const PhoneWrapper: React.FC<PhoneWrapperProps> = ({ children }) => {
  const [settings] = useSettings();
  const { bottom, visibility } = usePhoneVisibility();
  const wallpaper = useWallpaper();
  const { pathname } = useLocation();
  const modern = settings.frame.value === 'modern';

  return (
    <Slide direction="up" timeout={{ enter: 380, exit: 320 }} in={visibility}>
      <div className="PhoneWrapper">
        <div
          className={'Phone' + (modern ? ' Phone--modern' : '')}
          style={{
            position: 'fixed',
            transformOrigin: 'right bottom',
            transform: `scale(${settings.zoom.value}`,
            bottom,
          }}
        >
          {modern ? (
            <div className="ModernFrame" />
          ) : (
            <div
              className="PhoneFrame"
              style={{
                backgroundImage: `url(media/frames/${settings.frame.value})`,
              }}
            />
          )}
          <div
            id="phone"
            className="PhoneScreen bg-neutral-100 dark:bg-neutral-900"
            style={{
              backgroundImage: pathname === '/' && wallpaper,
            }}
          >
            {modern && <div className="DynamicIsland" />}
            {children}
          </div>
        </div>
      </div>
    </Slide>
  );
};

export default PhoneWrapper;
