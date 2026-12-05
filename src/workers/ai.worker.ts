/// <reference lib="webworker" />
import { pipeline, env } from '@huggingface/transformers';
import { KokoroTTS } from 'kokoro-js';
import type {
  AIInferenceDevice,
  WorkerInboundMessage,
  WorkerOutboundMessage,
} from '../types/ai.types';
import { OFFLINE_MODELS } from '../config/ai.config';

// Store downloaded ONNX weights in browser CacheStorage for 100% offline reuse
env.allowLocalModels = false;
env.useBrowserCache = true;

let ttsEngine: KokoroTTS | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let textGenerator: any = null;
let activeDevice: AIInferenceDevice = 'wasm';
let isInitializing = false;

function postWorkerMessage(message: WorkerOutboundMessage): void {
  self.postMessage(message);
}

async function detectBestDevice(preferred?: AIInferenceDevice): Promise<AIInferenceDevice> {
  if (preferred === 'wasm' || preferred === 'cpu') return 'wasm';
  if (typeof navigator !== 'undefined' && 'gpu' in navigator) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const adapter = await (navigator as any).gpu?.requestAdapter();
      if (adapter) return 'webgpu';
    } catch {
      return 'wasm';
    }
  }
  return 'wasm';
}

function estimateWavDurationSeconds(wavBlob: Blob): number {
  // Standard Kokoro PCM 24kHz 16-bit mono WAV has a 44-byte header (48,000 bytes/sec)
  const payloadBytes = Math.max(0, wavBlob.size - 44);
  const seconds = payloadBytes / 48000;
  return Math.max(1.5, Number(seconds.toFixed(2)));
}

async function initializeModels(preferredDevice?: AIInferenceDevice): Promise<void> {
  if (ttsEngine) {
    postWorkerMessage({
      type: 'INIT_COMPLETE',
      payload: {
        device: activeDevice,
        loadedModels: [
          OFFLINE_MODELS.voiceGenerator.modelId,
          ...(textGenerator ? [OFFLINE_MODELS.scriptGenerator.modelId] : []),
        ],
      },
    });
    return;
  }

  if (isInitializing) return;
  isInitializing = true;

  try {
    activeDevice = await detectBestDevice(preferredDevice);

    // 1. Load Kokoro Neural TTS (82M) — Core required offline engine
    postWorkerMessage({
      type: 'INIT_PROGRESS',
      payload: {
        modelId: OFFLINE_MODELS.voiceGenerator.modelId,
        progress: 10,
        status: 'initiating',
      },
    });

    const loadKokoro = () =>
      KokoroTTS.from_pretrained(OFFLINE_MODELS.voiceGenerator.modelId, {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (info) => {
          if ('progress' in info && typeof info.progress === 'number') {
            postWorkerMessage({
              type: 'INIT_PROGRESS',
              payload: {
                modelId: OFFLINE_MODELS.voiceGenerator.modelId,
                file: 'file' in info ? info.file : undefined,
                progress: Math.round(info.progress * 0.5),
                status: 'downloading',
              },
            });
          }
        },
      });

    activeDevice = 'wasm';
    ttsEngine = await loadKokoro();


    // 2. Load Optional Script Writer on WASM (Never blocks voice/video if fetch fails)
    postWorkerMessage({
      type: 'INIT_PROGRESS',
      payload: {
        modelId: OFFLINE_MODELS.scriptGenerator.modelId,
        progress: 55,
        status: 'loading',
      },
    });

    try {
      textGenerator = await pipeline(
        'text-generation',
        OFFLINE_MODELS.scriptGenerator.modelId,
        {
          dtype: 'q4',
          device: 'wasm',
          progress_callback: (info) => {
            if ('progress' in info && typeof info.progress === 'number') {
              postWorkerMessage({
                type: 'INIT_PROGRESS',
                payload: {
                  modelId: OFFLINE_MODELS.scriptGenerator.modelId,
                  file: 'file' in info ? info.file : undefined,
                  progress: Math.min(99, 55 + Math.round(info.progress * 0.44)),
                  status: 'downloading',
                },
              });
            }
          },
        }
      );
    } catch (textErr) {
      console.warn('Optional text model unavailable, using built-in prompt script:', textErr);
      textGenerator = null;
    }

    postWorkerMessage({
      type: 'INIT_COMPLETE',
      payload: {
        device: activeDevice,
        loadedModels: [
          OFFLINE_MODELS.voiceGenerator.modelId,
          ...(textGenerator ? [OFFLINE_MODELS.scriptGenerator.modelId] : []),
        ],
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load offline AI models';
    postWorkerMessage({
      type: 'WORKER_ERROR',
      payload: { message, code: 'INIT_FAILED' },
    });
  } finally {
    isInitializing = false;
  }
}

async function generateNarrationText(prompt: string, tone = 'cinematic'): Promise<string> {
  const cleanPrompt = prompt.trim().replace(/[.!?]+$/, '');
  const fallbackNarration = `${cleanPrompt}. Bring every frame to life with crisp visuals and natural narration.`;

  if (!textGenerator) {
    return fallbackNarration;
  }

  try {
    const output = await textGenerator(
      [
        {
          role: 'system',
          content:
            'Write 2 short spoken video narration sentences about the topic. No quotes or labels.',
        },
        {
          role: 'user',
          content: `Tone: ${tone}. Topic: ${prompt}`,
        },
      ],
      {
        max_new_tokens: 60,
        temperature: 0.7,
        do_sample: true,
      }
    );

    const messages = output?.[0]?.generated_text;
    const rawReply = Array.isArray(messages)
      ? messages[messages.length - 1]?.content
      : String(messages ?? fallbackNarration);

    const cleaned = String(rawReply)
      .replace(/\([^)]*\)/g, '') // Remove (looks up) stage directions
      .replace(/\*[^*]*\*/g, '') // Remove *action* cues
      .replace(/^["']|["']$/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    return cleaned || fallbackNarration;

  } catch {
    return fallbackNarration;
  }
}


async function synthesizeSpeech(
  text: string,
  voiceId: string
): Promise<{ blob: Blob; url: string; durationSeconds: number }> {
  const engine = ttsEngine;
  if (!engine) {
    throw new Error('Voice synthesis model is not initialized yet.');
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let audioResult: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    audioResult = await engine.generate(text, { voice: voiceId as any });
  } catch {
    // Reload Kokoro on WASM and retry if WebGPU loses device context
    activeDevice = 'wasm';
    const fallbackEngine = await KokoroTTS.from_pretrained(
      OFFLINE_MODELS.voiceGenerator.modelId,
      {
        dtype: 'q8',
        device: 'wasm',
      }
    );
    ttsEngine = fallbackEngine;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    audioResult = await fallbackEngine.generate(text, { voice: voiceId as any });
  }

  const blob: Blob = audioResult.toBlob();
  const url = URL.createObjectURL(blob);
  const durationSeconds = estimateWavDurationSeconds(blob);

  return { blob, url, durationSeconds };
}


self.onmessage = async (event: MessageEvent<WorkerInboundMessage>) => {
  const msg = event.data;

  try {
    if (msg.type === 'INIT_FREE_MODELS') {
      await initializeModels(msg.payload?.preferredDevice);
      return;
    }

    if (!ttsEngine || !textGenerator) {
      await initializeModels();
    }

    if (msg.type === 'GENERATE_SCRIPT') {
      const { requestId, prompt, tone } = msg.payload;
      const narration = await generateNarrationText(prompt, tone);
      postWorkerMessage({
        type: 'SCRIPT_RESULT',
        payload: {
          requestId,
          narration,
          visualPrompt: `${prompt}, cinematic lighting, ultra detailed, 4k composition`,
        },
      });
      return;
    }

    if (msg.type === 'GENERATE_VOICE') {
      const { requestId, text, voiceId } = msg.payload;
      const { blob, url, durationSeconds } = await synthesizeSpeech(text, voiceId);
      postWorkerMessage({
        type: 'VOICE_RESULT',
        payload: {
          requestId,
          audioBlob: blob,
          audioUrl: url,
          durationSeconds,
        },
      });
      return;
    }

    if (msg.type === 'GENERATE_FREE_SCENE') {
      const { requestId, prompt, voiceId } = msg.payload;
      const narration = await generateNarrationText(prompt);
      const { blob, url, durationSeconds } = await synthesizeSpeech(narration, voiceId);

      postWorkerMessage({
        type: 'SCENE_RESULT',
        payload: {
          requestId,
          narration,
          visualPrompt: `${prompt}, cinematic composition, vibrant lighting`,
          audioBlob: blob,
          audioUrl: url,
          durationSeconds,
        },
      });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Offline AI worker execution error';
    const requestId =
      'payload' in msg && msg.payload && 'requestId' in msg.payload
        ? msg.payload.requestId
        : undefined;

    postWorkerMessage({
      type: 'WORKER_ERROR',
      payload: { requestId, message },
    });
  }
};
