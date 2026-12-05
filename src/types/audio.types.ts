export interface VoiceOption {
  id: string;
  name: string;
  gender: 'female' | 'male' | 'neutral';
  accent: string;
  provider: 'kokoro-offline' | 'fal-cloud';
  previewText: string;
}

export interface WordTimestamp {
  word: string;
  startTime: number;
  endTime: number;
}

export interface AudioTrack {
  id: string;
  sceneId: string;
  url: string;
  blob?: Blob;
  durationSeconds: number;
  volume: number; // 0.0 to 1.0
  speed: number; // 0.75 to 1.5
  muted: boolean;
  wordTimestamps?: WordTimestamp[];
}

export interface BackgroundMusicTrack {
  id: string;
  title: string;
  url: string;
  volume: number; // 0.0 to 1.0
  loop: boolean;
}

export interface AudioMixConfig {
  masterVolume: number;
  voiceVolume: number;
  musicVolume: number;
  duckMusicDuringSpeech: boolean;
}
