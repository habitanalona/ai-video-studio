/// <reference lib="webworker" />
self.onmessage = () => {
  self.postMessage({ type: 'INIT_COMPLETE', payload: { device: 'cpu', loadedModels: [] } });
};
