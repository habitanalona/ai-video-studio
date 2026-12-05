import { useEffect } from 'react';
import { useAppStore } from '../stores/appStore';

export function useOfflineStatus() {
  const isOffline = useAppStore((s) => s.isOffline);
  const setIsOffline = useAppStore((s) => s.setIsOffline);
  const setSelectedTier = useAppStore((s) => s.setSelectedTier);
  const setDeferredInstallPrompt = useAppStore((s) => s.setDeferredInstallPrompt);
  const setIsAppInstalled = useAppStore((s) => s.setIsAppInstalled);
  const addNotification = useAppStore((s) => s.addNotification);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      addNotification({
        type: 'info',
        title: 'Back Online',
        message: 'Cloud Pro features and project sync are available again.',
      });
    };

    const handleOffline = () => {
      setIsOffline(true);
      setSelectedTier('free-offline');
      addNotification({
        type: 'warning',
        title: 'Offline Mode Active',
        message: 'Switched to Free Offline WebGPU/WASM AI automatically.',
      });
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsAppInstalled(true);
      addNotification({
        type: 'success',
        title: 'App Installed',
        message: 'AI Video Studio can now launch directly from your desktop or dock.',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [
    addNotification,
    setDeferredInstallPrompt,
    setIsAppInstalled,
    setIsOffline,
    setSelectedTier,
  ]);

  return { isOffline };
}
