import React from 'react';
import App from './App.jsx';

// Home-screen icon: card
const BankIcon = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
    <path d="M2.5 9.5h19M6.5 15h4" />
  </svg>
);

const NotificationIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
    <path d="M2.5 9.5h19" />
  </svg>
);

export const path = '/npwd_bank';

export default () => ({
  id: 'npwd_bank',
  nameLocale: 'Bank',
  color: '#ffffff',
  backgroundColor: '#1f8f5f',
  path,
  icon: BankIcon,
  notificationIcon: NotificationIcon,
  app: App,
});
