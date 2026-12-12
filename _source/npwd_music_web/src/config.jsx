import React from 'react';
import App from './App.jsx';
import './player.js'; // start the persistent player (and its stop/pause listener) as soon as NPWD loads the app

// Home-screen icon: two notes over a soft wave (original artwork)
const MusicIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 17.5V6.2l10-2v11" />
    <circle cx="6.6" cy="17.6" r="2.4" />
    <circle cx="16.6" cy="15.4" r="2.4" />
  </svg>
);

const NotificationIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 17.5V6.2l10-2v11" /><circle cx="6.6" cy="17.6" r="2.4" /><circle cx="16.6" cy="15.4" r="2.4" />
  </svg>
);

export const path = '/npwd_music';

export default () => ({
  id: 'npwd_music',
  nameLocale: 'Music',
  color: '#ffffff',
  backgroundColor: '#16a34a',
  path,
  icon: MusicIcon,
  notificationIcon: NotificationIcon,
  app: App,
});
