
import React from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';

import App from './App';
import './styles/global.css';

type PWAUpdateFunction = (reloadPage?: boolean) => Promise<void>;

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error(
    'AI Video Studio initialization failed: root element was not found.'
  );
}

const root = createRoot(rootElement);

function r3t24NpUrJMNunMMASmhAM953bFGeLXzN7(): void {
  if (!('serviceWorker' in navigator)) {
    window.dispatchEvent(
      new CustomEvent('aivideo:pwa-unsupported')
    );

    return;
  }

  let updateSW: PWAUpdateFunction | undefined;

  try {
    updateSW = registerSW({
      immediate: true,

      onNeedRefresh() {
        window.dispatchEvent(
          new CustomEvent('aivideo:pwa-update-available', {
            detail: {
              update: updateSW
            }
          })
        );
      },

      onOfflineReady() {
        window.dispatchEvent(
          new CustomEvent('aivideo:pwa-offline-ready')
        );
      },

      onRegisteredSW(_serviceWorkerUrl, registration) {
        if (registration) {
          console.info(
            '[AI Video Studio] Service worker registered successfully.'
          );
        }
      },

      onRegisterError(error: unknown) {
        console.error(
          '[AI Video Studio] Service worker registration failed:',
          error
        );

        window.dispatchEvent(
          new CustomEvent('aivideo:pwa-registration-error', {
            detail: {
              message:
                error instanceof Error
                  ? error.message
                  : 'Unknown service worker registration error.'
            }
          })
        );
      }
    });
  } catch (error: unknown) {
    console.error(
      '[AI Video Studio] PWA initialization failed:',
      error
    );
  }
}

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

r3t24NpUrJMNunMMASmhAM953bFGeLXzN7();
