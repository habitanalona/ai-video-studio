import { create } from 'zustand';
import type { AIExecutionTier, AIInferenceDevice, ModelDownloadProgress } from '../types/ai.types';

export type ActiveView = 'studio' | 'dashboard';
export type StudioControlTab = 'prompt' | 'visuals' | 'voice';

export interface AppNotification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface AppState {
  activeView: ActiveView;
  activeStudioTab: StudioControlTab;
  selectedTier: AIExecutionTier;
  isOffline: boolean;
  isSidebarOpen: boolean;
  isUpgradeModalOpen: boolean;

  // PWA Installation
  deferredInstallPrompt: BeforeInstallPromptEvent | null;
  isAppInstalled: boolean;

  // Offline AI Worker Status
  isWorkerReady: boolean;
  inferenceDevice: AIInferenceDevice | null;
  modelProgress: ModelDownloadProgress | null;

  // Toast Notifications
  notifications: AppNotification[];

  // Actions
  setActiveView: (view: ActiveView) => void;
  setActiveStudioTab: (tab: StudioControlTab) => void;
  setSelectedTier: (tier: AIExecutionTier) => void;
  setIsOffline: (offline: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  setUpgradeModalOpen: (open: boolean) => void;
  setDeferredInstallPrompt: (prompt: BeforeInstallPromptEvent | null) => void;
  setIsAppInstalled: (installed: boolean) => void;
  triggerInstallPrompt: () => Promise<boolean>;
  setWorkerReady: (ready: boolean, device?: AIInferenceDevice) => void;
  setModelProgress: (progress: ModelDownloadProgress | null) => void;
  addNotification: (notification: Omit<AppNotification, 'id'>) => void;
  removeNotification: (id: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  activeView: 'studio',
  activeStudioTab: 'prompt',
  selectedTier: 'free-offline',
  isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
  isSidebarOpen: false,
  isUpgradeModalOpen: false,

  deferredInstallPrompt: null,
  isAppInstalled:
    typeof window !== 'undefined' &&
    window.matchMedia('(display-mode: standalone)').matches,

  isWorkerReady: false,
  inferenceDevice: null,
  modelProgress: null,

  notifications: [],

  setActiveView: (activeView) => set({ activeView }),
  setActiveStudioTab: (activeStudioTab) => set({ activeStudioTab }),
  setSelectedTier: (selectedTier) => set({ selectedTier }),
  setIsOffline: (isOffline) => set({ isOffline }),
  setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),
  setUpgradeModalOpen: (isUpgradeModalOpen) => set({ isUpgradeModalOpen }),
  setDeferredInstallPrompt: (deferredInstallPrompt) => set({ deferredInstallPrompt }),
  setIsAppInstalled: (isAppInstalled) => set({ isAppInstalled }),

  triggerInstallPrompt: async () => {
    const promptEvent = get().deferredInstallPrompt;
    if (!promptEvent) return false;

    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      set({ deferredInstallPrompt: null, isAppInstalled: true });
      return true;
    }
    return false;
  },

  setWorkerReady: (isWorkerReady, device) =>
    set((state) => ({
      isWorkerReady,
      inferenceDevice: device ?? state.inferenceDevice,
      modelProgress: isWorkerReady ? null : state.modelProgress,
    })),

  setModelProgress: (modelProgress) => set({ modelProgress }),

  addNotification: (notification) => {
    const id = crypto.randomUUID();
    set((state) => ({
      notifications: [...state.notifications, { ...notification, id }],
    }));
    setTimeout(() => {
      get().removeNotification(id);
    }, 5000);
  },

  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));
