import type { AIExecutionTier } from './ai.types';

export type AspectRatio = '16:9' | '9:16' | '1:1';

export type VideoResolution = '720p' | '1080p';

export type KenBurnsEffect =
  | 'none'
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right';

export type TransitionType = 'cut' | 'fade' | 'dissolve';

export interface CaptionStyle {
  enabled: boolean;
  fontFamily: string;
  fontSize: number;
  textColor: string;
  backgroundColor: string;
  position: 'bottom' | 'center' | 'top';
  highlightActiveWord: boolean;
}

export interface VideoScene {
  id: string;
  order: number;
  prompt: string;
  narration: string;
  durationSeconds: number;
  tier: AIExecutionTier;
  mediaType: 'image' | 'video';
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
  kenBurns: KenBurnsEffect;
  transition: TransitionType;
  status: 'idle' | 'generating' | 'ready' | 'error';
  errorMessage?: string;
}

export interface ExportSettings {
  aspectRatio: AspectRatio;
  resolution: VideoResolution;
  fps: 24 | 30 | 60;
  bitrate: number;
  includeAudio: boolean;
  includeCaptions: boolean;
  format: 'mp4';
}

export interface ExportProgress {
  stage: 'preparing' | 'rendering-frames' | 'muxing-audio' | 'complete' | 'error';
  currentFrame: number;
  totalFrames: number;
  percentage: number;
  outputUrl?: string;
  outputBlob?: Blob;
  errorMessage?: string;
}
