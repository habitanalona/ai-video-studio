import type { AspectRatio, CaptionStyle, ExportSettings, VideoScene } from './video.types';
import type { AudioMixConfig, BackgroundMusicTrack } from './audio.types';

export interface VideoProject {
  id: string;
  userId?: string;
  title: string;
  description: string;
  aspectRatio: AspectRatio;
  scenes: VideoScene[];
  captionStyle: CaptionStyle;
  audioMix: AudioMixConfig;
  backgroundMusic?: BackgroundMusicTrack | null;
  exportSettings: ExportSettings;
  thumbnailUrl?: string;
  totalDurationSeconds: number;
  isSyncedToCloud: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSummary {
  id: string;
  title: string;
  aspectRatio: AspectRatio;
  sceneCount: number;
  totalDurationSeconds: number;
  thumbnailUrl?: string;
  updatedAt: string;
}
