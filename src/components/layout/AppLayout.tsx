import React from 'react';
import { NotificationContainer } from '../common/Notification';
import { useOfflineStatus } from '../../hooks/useOfflineStatus';

export interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  useOfflineStatus();

  return (
    <div className="app-container">
      {children}
      <NotificationContainer />
    </div>
  );
};
