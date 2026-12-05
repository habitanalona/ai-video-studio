export type AIExecutionTier = 'free-offline' | 'pro-cloud';

export type AIInferenceDevice = 'webgpu' | 'wasm' | 'cpu';

export type AIModelTask =
  | 'text-generation'
  | 'text-to-speech'
  | 'speech-to-text'
  | 'text-to-image'
  | 'text-to-video'
  | 'image-to-video';

export interface AIModelDefinition {
  id: string;
  name: string;
  task: AIModelTask;
  tier: AIExecutionTier;
  provider: 'huggingface' | 'kokoro' | 'fal-ai';
  modelId: string;
  estimatedSizeMB?: number;
  creditCost: number;
  description: string;
}

export interface ModelDownloadProgress {
  modelId: string;
  file?: string;
  progress: number; // 0 to 100
  loadedBytes?: number;
  totalBytes?: number;
  status: 'initiating' | 'downloading' | 'loading' | 'ready' | 'error';
}

export type WorkerInboundMessage =
  | {
      type: 'INIT_FREE_MODELS';
      payload?: {
        preferredDevice?: AIInferenceDevice;
      };
    }
  | {
      type: 'GENERATE_SCRIPT';
      payload: {
        requestId: string;
        prompt: string;
        sceneCount?: number;
        tone?: 'energetic' | 'cinematic' | 'educational' | 'casual';
      };
    }
  | {
      type: 'GENERATE_VOICE';
      payload: {
        requestId: string;
        text: string;
        voiceId: string;
        speed?: number;
      };
    }
  | {
      type: 'GENERATE_FREE_SCENE';
      payload: {
        requestId: string;
        prompt: string;
        voiceId: string;
      };
    };

export type WorkerOutboundMessage =
  | {
      type: 'INIT_PROGRESS';
      payload: ModelDownloadProgress;
    }
  | {
      type: 'INIT_COMPLETE';
      payload: {
        device: AIInferenceDevice;
        loadedModels: string[];
      };
    }
  | {
      type: 'SCRIPT_RESULT';
      payload: {
        requestId: string;
        narration: string;
        visualPrompt: string;
      };
    }
  | {
      type: 'VOICE_RESULT';
      payload: {
        requestId: string;
        audioBlob: Blob;
        audioUrl: string;
        durationSeconds: number;
      };
    }
  | {
      type: 'SCENE_RESULT';
      payload: {
        requestId: string;
        narration: string;
        visualPrompt: string;
        audioBlob: Blob;
        audioUrl: string;
        durationSeconds: number;
      };
    }
  | {
      type: 'WORKER_ERROR';
      payload: {
        requestId?: string;
        message: string;
        code?: string;
      };
    };
