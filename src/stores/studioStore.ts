import { create } from 'zustand';
import {
  APP_CONFIG,
  DEFAULT_AUDIO_MIX,
  DEFAULT_CAPTION_STYLE,
  DEFAULT_EXPORT_SETTINGS,
} from '../config/app.config';
import { AI_DEFAULTS } from '../config/ai.config';
import type { VideoProject } from '../types/project.types';
import type { AspectRatio, CaptionStyle, ExportProgress, ExportSettings, VideoScene } from '../types/video.types';
import type { AudioMixConfig, BackgroundMusicTrack } from '../types/audio.types';

function createDefaultScene(order: number): VideoScene {
  return {
    id: crypto.randomUUID(),
    order,
    prompt: '',
    narration: '',
    durationSeconds: AI_DEFAULTS.defaultSceneDurationSeconds,
    tier: 'free-offline',
    mediaType: 'image',
    kenBurns: 'zoom-in',
    transition: 'fade',
    status: 'idle',
  };
}

function createInitialProject(): VideoProject {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: 'Untitled AI Video',
    description: '',
    aspectRatio: '16:9',
    scenes: [createDefaultScene(0)],
    captionStyle: { ...DEFAULT_CAPTION_STYLE },
    audioMix: { ...DEFAULT_AUDIO_MIX },
    backgroundMusic: null,
    exportSettings: { ...DEFAULT_EXPORT_SETTINGS },
    totalDurationSeconds: AI_DEFAULTS.defaultSceneDurationSeconds,
    isSyncedToCloud: false,
    createdAt: now,
    updatedAt: now,
  };
}

function loadSavedProjects(): VideoProject[] {
  try {
    const raw = localStorage.getItem(APP_CONFIG.localStorageKeys.projects);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistProjects(projects: VideoProject[]) {
  try {
    // Strip transient blob URLs before saving metadata to localStorage
    const sanitized = projects.slice(0, APP_CONFIG.limits.maxLocalProjects).map((proj) => ({
      ...proj,
      scenes: proj.scenes.map((scene) => ({
        ...scene,
        audioUrl: scene.audioUrl?.startsWith('blob:') ? undefined : scene.audioUrl,
        imageUrl: scene.imageUrl?.startsWith('blob:') ? undefined : scene.imageUrl,
        videoUrl: scene.videoUrl?.startsWith('blob:') ? undefined : scene.videoUrl,
      })),
    }));
    localStorage.setItem(APP_CONFIG.localStorageKeys.projects, JSON.stringify(sanitized));
  } catch (err) {
    console.warn('Failed to persist projects locally:', err);
  }
}

function computeTotalDuration(scenes: VideoScene[]): number {
  return scenes.reduce((sum, scene) => sum + (scene.durationSeconds || 0), 0);
}

interface StudioState {
  projects: VideoProject[];
  currentProject: VideoProject;
  selectedSceneId: string;
  selectedVoiceId: string;

  // Playback state
  isPlaying: boolean;
  currentTimeSeconds: number;

  // Export state
  exportProgress: ExportProgress | null;

  // Project Actions
  createNewProject: (title?: string) => void;
  loadProject: (projectId: string) => void;
  deleteProject: (projectId: string) => void;
  updateProjectTitle: (title: string) => void;
  setAspectRatio: (aspectRatio: AspectRatio) => void;

  // Scene Actions
  selectScene: (sceneId: string) => void;
  addScene: (partial?: Partial<VideoScene>) => VideoScene;
  updateScene: (sceneId: string, updates: Partial<VideoScene>) => void;
  removeScene: (sceneId: string) => void;
  reorderScenes: (fromIndex: number, toIndex: number) => void;

  // Audio, Captions & Export Actions
  setSelectedVoiceId: (voiceId: string) => void;
  updateCaptionStyle: (updates: Partial<CaptionStyle>) => void;
  updateAudioMix: (updates: Partial<AudioMixConfig>) => void;
  setBackgroundMusic: (track: BackgroundMusicTrack | null) => void;
  updateExportSettings: (updates: Partial<ExportSettings>) => void;

  // Playback & Export Progress
  setIsPlaying: (playing: boolean) => void;
  setCurrentTimeSeconds: (time: number) => void;
  setExportProgress: (progress: ExportProgress | null) => void;
}

const initialProjects = loadSavedProjects();
const initialActiveProject = initialProjects[0] ?? createInitialProject();

export const useStudioStore = create<StudioState>((set, get) => {
  const syncCurrentProject = (updater: (proj: VideoProject) => VideoProject) => {
    const updated = updater(get().currentProject);
    updated.totalDurationSeconds = computeTotalDuration(updated.scenes);
    updated.updatedAt = new Date().toISOString();

    const existingIndex = get().projects.findIndex((p) => p.id === updated.id);
    const nextProjects =
      existingIndex >= 0
        ? get().projects.map((p, idx) => (idx === existingIndex ? updated : p))
        : [updated, ...get().projects];

    persistProjects(nextProjects);
    set({ currentProject: updated, projects: nextProjects });
  };

  return {
    projects: initialProjects.length > 0 ? initialProjects : [initialActiveProject],
    currentProject: initialActiveProject,
    selectedSceneId: initialActiveProject.scenes[0]?.id ?? '',
    selectedVoiceId: AI_DEFAULTS.defaultVoiceId,

    isPlaying: false,
    currentTimeSeconds: 0,
    exportProgress: null,

    createNewProject: (title) => {
      const fresh = createInitialProject();
      if (title) fresh.title = title;
      const nextProjects = [fresh, ...get().projects];
      persistProjects(nextProjects);
      set({
        projects: nextProjects,
        currentProject: fresh,
        selectedSceneId: fresh.scenes[0].id,
        currentTimeSeconds: 0,
        isPlaying: false,
      });
    },

    loadProject: (projectId) => {
      const found = get().projects.find((p) => p.id === projectId);
      if (!found) return;
      set({
        currentProject: found,
        selectedSceneId: found.scenes[0]?.id ?? '',
        currentTimeSeconds: 0,
        isPlaying: false,
      });
    },

    deleteProject: (projectId) => {
      const remaining = get().projects.filter((p) => p.id !== projectId);
      const nextActive =
        get().currentProject.id === projectId
          ? remaining[0] ?? createInitialProject()
          : get().currentProject;
      const nextList = remaining.length > 0 ? remaining : [nextActive];
      persistProjects(nextList);
      set({
        projects: nextList,
        currentProject: nextActive,
        selectedSceneId: nextActive.scenes[0]?.id ?? '',
      });
    },

    updateProjectTitle: (title) =>
      syncCurrentProject((proj) => ({ ...proj, title })),

    setAspectRatio: (aspectRatio) =>
      syncCurrentProject((proj) => ({
        ...proj,
        aspectRatio,
        exportSettings: { ...proj.exportSettings, aspectRatio },
      })),

    selectScene: (selectedSceneId) => set({ selectedSceneId }),

    addScene: (partial) => {
      const newScene: VideoScene = {
        ...createDefaultScene(get().currentProject.scenes.length),
        ...partial,
      };
      syncCurrentProject((proj) => ({
        ...proj,
        scenes: [...proj.scenes, newScene],
      }));
      set({ selectedSceneId: newScene.id });
      return newScene;
    },

    updateScene: (sceneId, updates) =>
      syncCurrentProject((proj) => ({
        ...proj,
        scenes: proj.scenes.map((scene) =>
          scene.id === sceneId ? { ...scene, ...updates } : scene
        ),
      })),

    removeScene: (sceneId) => {
      const currentScenes = get().currentProject.scenes;
      if (currentScenes.length <= 1) return;

      const filtered = currentScenes
        .filter((s) => s.id !== sceneId)
        .map((s, idx) => ({ ...s, order: idx }));

      syncCurrentProject((proj) => ({ ...proj, scenes: filtered }));

      if (get().selectedSceneId === sceneId) {
        set({ selectedSceneId: filtered[0]?.id ?? '' });
      }
    },

    reorderScenes: (fromIndex, toIndex) => {
      const list = [...get().currentProject.scenes];
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= list.length ||
        toIndex >= list.length
      ) {
        return;
      }
      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
      const reindexed = list.map((scene, idx) => ({ ...scene, order: idx }));
      syncCurrentProject((proj) => ({ ...proj, scenes: reindexed }));
    },

    setSelectedVoiceId: (selectedVoiceId) => set({ selectedVoiceId }),

    updateCaptionStyle: (updates) =>
      syncCurrentProject((proj) => ({
        ...proj,
        captionStyle: { ...proj.captionStyle, ...updates },
      })),

    updateAudioMix: (updates) =>
      syncCurrentProject((proj) => ({
        ...proj,
        audioMix: { ...proj.audioMix, ...updates },
      })),

    setBackgroundMusic: (backgroundMusic) =>
      syncCurrentProject((proj) => ({ ...proj, backgroundMusic })),

    updateExportSettings: (updates) =>
      syncCurrentProject((proj) => ({
        ...proj,
        exportSettings: { ...proj.exportSettings, ...updates },
      })),

    setIsPlaying: (isPlaying) => set({ isPlaying }),
    setCurrentTimeSeconds: (currentTimeSeconds) => set({ currentTimeSeconds }),
    setExportProgress: (exportProgress) => set({ exportProgress }),
  };
});
