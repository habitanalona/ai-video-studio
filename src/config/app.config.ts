import type { AspectRatio, CaptionStyle, ExportSettings, VideoResolution } from '../types/video.types';
import type { AudioMixConfig } from '../types/audio.types';

export const APP_CONFIG = {
  name: 'AI Video Studio',
  shortName: 'VideoAI',
  version: '1.0.0',
  description: 'Free offline WebGPU AI video creator with optional Pro cloud video generation.',
  localStorageKeys: {
    projects: 'ai_video_studio_projects_v1',
    activeProjectId: 'ai_video_studio_active_project_v1',
    preferences: 'ai_video_studio_prefs_v1',
  },
  limits: {
    maxFreeScenesPerProject: 12,
    maxProScenesPerProject: 30,
    maxLocalProjects: 25,
  },
} as const;

export const RESOLUTION_DIMENSIONS: Record<
  AspectRatio,
  Record<VideoResolution, { width: number; height: number }>
> = {
  '16:9': {
    '720p': { width: 1280, height: 720 },
    '1080p': { width: 1920, height: 1080 },
  },
  '9:16': {
    '720p': { width: 720, height: 1280 },
    '1080p': { width: 1080, height: 1920 },
  },
  '1:1': {
    '720p': { width: 720, height: 720 },
    '1080p': { width: 1080, height: 1080 },
  },
};

export const DEFAULT_CAPTION_STYLE: CaptionStyle = {
  enabled: true,
  fontFamily: 'Inter, system-ui, sans-serif',
  fontSize: 42,
  textColor: '#ffffff',
  backgroundColor: 'rgba(2, 6, 23, 0.78)',
  position: 'bottom',
  highlightActiveWord: true,
};

export const DEFAULT_AUDIO_MIX: AudioMixConfig = {
  masterVolume: 1.0,
  voiceVolume: 1.0,
  musicVolume: 0.25,
  duckMusicDuringSpeech: true,
};

export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  aspectRatio: '16:9',
  resolution: '720p',
  fps: 30,
  bitrate: 4_000_000, // 4 Mbps H.264
  includeAudio: true,
  includeCaptions: true,
  format: 'mp4',
};

export const PRICING_PLANS = {
  free: {
    id: 'free',
    name: 'Free Offline Starter',
    priceMonthlyUSD: 0,
    creditsPerMonth: 0,
    features: [
      '100% Free offline WebGPU/WASM script & voice generation',
      'Local HTML5 Canvas + WebCodecs MP4 export',
      'Installable desktop & mobile PWA',
      'Up to 12 scenes per project',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro Cloud Creator',
    priceMonthlyUSD: 14.99,
    creditsPerMonth: 300,
    checkoutUrl: import.meta.env.VITE_CHECKOUT_URL || '',
    features: [
      '300 Pro Cloud credits every month',
      'Photorealistic AI video clips (Wan Pro & Kling)',
      'Cloud project sync across devices',
      '1080p Full HD exports & up to 30 scenes',
    ],
  },
} as const;
