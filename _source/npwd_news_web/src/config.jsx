import React from 'react';
import App from './App.jsx';

// Home-screen icon: folded newspaper
const NewsIcon = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h11A1.5 1.5 0 0 1 18 5.5V18a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z" />
    <path d="M18 8h1.5A1.5 1.5 0 0 1 21 9.5V18a2 2 0 0 1-2 2" />
    <path d="M7.5 8h7M7.5 11.5h7M7.5 15h4" />
  </svg>
);

const NotificationIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h11A1.5 1.5 0 0 1 18 5.5V18a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z" />
    <path d="M7.5 8h7M7.5 11.5h7" />
  </svg>
);

export const path = '/npwd_news';

export default () => ({
  id: 'npwd_news',
  nameLocale: 'News',
  color: '#ffffff',
  backgroundColor: '#e5383b',
  path,
  icon: NewsIcon,
  notificationIcon: NotificationIcon,
  app: App,
});
