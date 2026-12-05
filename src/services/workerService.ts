import type {
  AIInferenceDevice,
  ModelDownloadProgress,
  WorkerInboundMessage,
  WorkerOutboundMessage,
} from '../types/ai.types';

interface PendingRequest<T> {
  resolve: (value: T) => void;
  reject: (reason: Error) => void;
}

class AIWorkerService {
  private worker: Worker | null = null;
  private isReady = false;
  private device: AIInferenceDevice | null = null;
  private initPromise: Promise<AIInferenceDevice> | null = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private pendingRequests = new Map<string, PendingRequest<any>>();
  private progressListeners = new Set<(progress: ModelDownloadProgress) => void>();

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(
        new URL('../workers/ai.worker.ts', import.meta.url),
        { type: 'module' }
      );
      this.worker.onmessage = (event: MessageEvent<WorkerOutboundMessage>) => {
        this.handleWorkerMessage(event.data);
      };
      this.worker.onerror = (err) => {
        console.error('AI Worker fatal error:', err);
      };
    }
    return this.worker;
  }

  private handleWorkerMessage(msg: WorkerOutboundMessage): void {
    switch (msg.type) {
      case 'INIT_PROGRESS':
        this.progressListeners.forEach((cb) => cb(msg.payload));
        break;

      case 'INIT_COMPLETE':
        this.isReady = true;
        this.device = msg.payload.device;
        break;

      case 'SCRIPT_RESULT':
      case 'VOICE_RESULT':
      case 'SCENE_RESULT': {
        const pending = this.pendingRequests.get(msg.payload.requestId);
        if (pending) {
          this.pendingRequests.delete(msg.payload.requestId);
          pending.resolve(msg.payload);
        }
        break;
      }

      case 'WORKER_ERROR': {
        if (msg.payload.requestId) {
          const pending = this.pendingRequests.get(msg.payload.requestId);
          if (pending) {
            this.pendingRequests.delete(msg.payload.requestId);
            pending.reject(new Error(msg.payload.message));
          }
        }
        break;
      }
    }
  }

  public onProgress(listener: (progress: ModelDownloadProgress) => void): () => void {
    this.progressListeners.add(listener);
    return () => {
      this.progressListeners.delete(listener);
    };
  }

  public async initialize(preferredDevice?: AIInferenceDevice): Promise<AIInferenceDevice> {
    if (this.isReady && this.device) return this.device;
    if (this.initPromise) return this.initPromise;

    const worker = this.ensureWorker();

    this.initPromise = new Promise<AIInferenceDevice>((resolve, reject) => {
      const handler = (event: MessageEvent<WorkerOutboundMessage>) => {
        if (event.data.type === 'INIT_COMPLETE') {
          worker.removeEventListener('message', handler);
          this.isReady = true;
          this.device = event.data.payload.device;
          resolve(event.data.payload.device);
        } else if (event.data.type === 'WORKER_ERROR' && !event.data.payload.requestId) {
          worker.removeEventListener('message', handler);
          this.initPromise = null;
          reject(new Error(event.data.payload.message));
        }
      };

      worker.addEventListener('message', handler);
      const initMsg: WorkerInboundMessage = {
        type: 'INIT_FREE_MODELS',
        payload: { preferredDevice },
      };
      worker.postMessage(initMsg);
    });

    return this.initPromise;
  }

  private sendRequest<T>(message: WorkerInboundMessage, requestId: string): Promise<T> {
    const worker = this.ensureWorker();
    return new Promise<T>((resolve, reject) => {
      this.pendingRequests.set(requestId, { resolve, reject });
      worker.postMessage(message);
    });
  }

  public async generateScript(
    prompt: string,
    tone: 'energetic' | 'cinematic' | 'educational' | 'casual' = 'cinematic'
  ): Promise<{ narration: string; visualPrompt: string }> {
    const requestId = crypto.randomUUID();
    return this.sendRequest(
      {
        type: 'GENERATE_SCRIPT',
        payload: { requestId, prompt, tone },
      },
      requestId
    );
  }

  public async generateVoice(
    text: string,
    voiceId: string
  ): Promise<{ audioBlob: Blob; audioUrl: string; durationSeconds: number }> {
    const requestId = crypto.randomUUID();
    return this.sendRequest(
      {
        type: 'GENERATE_VOICE',
        payload: { requestId, text, voiceId },
      },
      requestId
    );
  }

  public async generateCompleteOfflineScene(
    prompt: string,
    voiceId: string
  ): Promise<{
    narration: string;
    visualPrompt: string;
    audioBlob: Blob;
    audioUrl: string;
    durationSeconds: number;
  }> {
    const requestId = crypto.randomUUID();
    return this.sendRequest(
      {
        type: 'GENERATE_FREE_SCENE',
        payload: { requestId, prompt, voiceId },
      },
      requestId
    );
  }

  public terminate(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
      this.isReady = false;
      this.initPromise = null;
      this.pendingRequests.clear();
    }
  }
}

export const workerService = new AIWorkerService();
