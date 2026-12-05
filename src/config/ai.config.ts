import type { AIModelDefinition } from '../types/ai.types';
import type { VoiceOption } from '../types/audio.types';

export const OFFLINE_MODELS = {
  scriptGenerator: {
    id: 'smollm2-135m',
    name: 'SmolLM2 (135M Fast Instruct)',
    task: 'text-generation',
    tier: 'free-offline',
    provider: 'huggingface',
    modelId: 'HuggingFaceTB/SmolLM2-135M-Instruct',
    estimatedSizeMB: 90,
    creditCost: 0,
    description: 'Fast 90MB in-browser script writer running cleanly on CPU/WASM.',
  } satisfies AIModelDefinition,




  voiceGenerator: {
    id: 'kokoro-82m',
    name: 'Kokoro 82M Neural TTS',
    task: 'text-to-speech',
    tier: 'free-offline',
    provider: 'kokoro',
    modelId: 'onnx-community/Kokoro-82M-v1.0-ONNX',
    estimatedSizeMB: 85,
    creditCost: 0,
    description: 'Natural neural voice synthesis running 100% locally in your browser.',
  } satisfies AIModelDefinition,
} as const;

export const PRO_CLOUD_MODELS: AIModelDefinition[] = [
  {
    id: 'fal-wan-pro',
    name: 'Wan 2.1 Pro (Text/Image to Video)',
    task: 'text-to-video',
    tier: 'pro-cloud',
    provider: 'fal-ai',
    modelId: 'fal-ai/wan-pro/text-to-video',
    creditCost: 10,
    description: 'High-motion 1080p realistic video clips generated in the cloud.',
  },
  {
    id: 'fal-kling-video',
    name: 'Kling Video Pro',
    task: 'text-to-video',
    tier: 'pro-cloud',
    provider: 'fal-ai',
    modelId: 'fal-ai/kling-video/v1.6/pro/text-to-video',
    creditCost: 15,
    description: 'Cinematic physics and photorealistic character motion.',
  },
  {
    id: 'fal-flux-schnell',
    name: 'FLUX.1 Schnell (HD Scene Image)',
    task: 'text-to-image',
    tier: 'pro-cloud',
    provider: 'fal-ai',
    modelId: 'fal-ai/flux/schnell',
    creditCost: 2,
    description: 'Ultra-fast, crisp 16:9 or 9:16 scene artwork for Ken Burns animation.',
  },
];

export const KOKORO_VOICES: VoiceOption[] = [
  {
    id: 'af_heart',
    name: 'Heart (Warm Female)',
    gender: 'female',
    accent: 'American',
    provider: 'kokoro-offline',
    previewText: 'Welcome to AI Video Studio. Your ideas come to life right in your browser.',
  },
  {
    id: 'af_bella',
    name: 'Bella (Clear Female)',
    gender: 'female',
    accent: 'American',
    provider: 'kokoro-offline',
    previewText: 'Create engaging stories offline with zero server latency.',
  },
  {
    id: 'am_adam',
    name: 'Adam (Deep Male)',
    gender: 'male',
    accent: 'American',
    provider: 'kokoro-offline',
    previewText: 'Upgrade to Pro anytime for photorealistic cloud video generation.',
  },
  {
    id: 'am_michael',
    name: 'Michael (Narrator Male)',
    gender: 'male',
    accent: 'American',
    provider: 'kokoro-offline',
    previewText: 'Every scene is rendered locally using hardware acceleration.',
  },
  {
    id: 'bf_emma',
    name: 'Emma (British Female)',
    gender: 'female',
    accent: 'British',
    provider: 'kokoro-offline',
    previewText: 'Export crisp MP4 videos ready to share on any platform.',
  },
  {
    id: 'bm_george',
    name: 'George (British Male)',
    gender: 'male',
    accent: 'British',
    provider: 'kokoro-offline',
    previewText: 'Seamless offline editing paired with cloud AI when you need it.',
  },
];

export const AI_DEFAULTS = {
  defaultVoiceId: 'af_heart',
  defaultProVideoModelId: 'fal-ai/wan-pro/text-to-video',
  defaultProImageModelId: 'fal-ai/flux/schnell',
  maxPromptLength: 1000,
  defaultSceneDurationSeconds: 5,
  minSceneDurationSeconds: 2,
  maxSceneDurationSeconds: 15,
} as const;
