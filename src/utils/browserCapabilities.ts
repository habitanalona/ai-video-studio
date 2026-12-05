export interface BrowserCapabilities {
  hasWebGPU: boolean;
  hasWebCodecs: boolean;
  hasSharedArrayBuffer: boolean;
  hasServiceWorker: boolean;
  hasPersistentStorage: boolean;
  isStandalonePWA: boolean;
  recommendedInferenceDevice: 'webgpu' | 'wasm';
}

export async function detectBrowserCapabilities(): Promise<BrowserCapabilities> {
  let hasWebGPU = false;

  if (typeof navigator !== 'undefined' && 'gpu' in navigator) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const adapter = await (navigator as any).gpu?.requestAdapter();
      hasWebGPU = Boolean(adapter);
    } catch {
      hasWebGPU = false;
    }
  }

  const hasWebCodecs =
    typeof window !== 'undefined' &&
    'VideoEncoder' in window &&
    'VideoFrame' in window;

  const hasSharedArrayBuffer = typeof SharedArrayBuffer !== 'undefined';

  const hasServiceWorker =
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator;

  const hasPersistentStorage =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.storage && navigator.storage.persist);

  const isStandalonePWA =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      Boolean((window.navigator as any).standalone));

  return {
    hasWebGPU,
    hasWebCodecs,
    hasSharedArrayBuffer,
    hasServiceWorker,
    hasPersistentStorage,
    isStandalonePWA,
    recommendedInferenceDevice: hasWebGPU ? 'webgpu' : 'wasm',
  };
}

export async function requestPersistentModelStorage(): Promise<boolean> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.storage &&
    navigator.storage.persist
  ) {
    try {
      return await navigator.storage.persist();
    } catch {
      return false;
    }
  }
  return false;
}
