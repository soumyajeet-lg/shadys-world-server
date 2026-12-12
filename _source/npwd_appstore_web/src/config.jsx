import React from 'react';
import App from './App.jsx';

const StoreIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.2 4.5 16.6 17.5" />
    <path d="M14.8 4.5 7.4 17.5" />
    <path d="M5 13h14" />
    <path d="M6 19.5 7.2 17.4M18 19.5l-1.2-2.1" />
  </svg>
);

const NotificationIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M9.2 4.5 16.6 17.5M14.8 4.5 7.4 17.5M5 13h14" />
  </svg>
);

export const path = '/npwd_appstore';

export default () => ({
  id: 'npwd_appstore',
  nameLocale: 'App Store',
  color: '#ffffff',
  backgroundColor: '#1d7cf2',
  path,
  icon: StoreIcon,
  notificationIcon: NotificationIcon,
  app: App,
});
