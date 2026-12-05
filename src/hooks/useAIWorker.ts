import { useCallback, useEffect, useState } from 'react';
import { workerService } from '../services/workerService';
import { aiService } from '../services/aiService';
import { useAppStore } from '../stores/appStore';
import { useStudioStore } from '../stores/studioStore';
import { useUserStore } from '../stores/userStore';
import { requestPersistentModelStorage } from '../utils/browserCapabilities';

export function useAIWorker() {
  const [isGenerating, setIsGenerating] = useState(false);

  const isWorkerReady = useAppStore((s) => s.isWorkerReady);
  const inferenceDevice = useAppStore((s) => s.inferenceDevice);
  const modelProgress = useAppStore((s) => s.modelProgress);
  const selectedTier = useAppStore((s) => s.selectedTier);
  const isOffline = useAppStore((s) => s.isOffline);
  const setWorkerReady = useAppStore((s) => s.setWorkerReady);
  const setModelProgress = useAppStore((s) => s.setModelProgress);
  const setUpgradeModalOpen = useAppStore((s) => s.setUpgradeModalOpen);
  const addNotification = useAppStore((s) => s.addNotification);

  const currentProject = useStudioStore((s) => s.currentProject);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const selectedVoiceId = useStudioStore((s) => s.selectedVoiceId);
  const updateScene = useStudioStore((s) => s.updateScene);

  const user = useUserStore((s) => s.user);
  const updateCredits = useUserStore((s) => s.updateCredits);

  useEffect(() => {
    const unsubscribe = workerService.onProgress((progress) => {
      setModelProgress(progress);
    });
    return unsubscribe;
  }, [setModelProgress]);

  const initializeOfflineModels = useCallback(async () => {
    try {
      await requestPersistentModelStorage();
      const device = await workerService.initialize();
      setWorkerReady(true, device);
      return device;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not initialize offline AI models.';
      addNotification({
        type: 'error',
        title: 'Offline AI Load Failed',
        message,
      });
      throw err;
    }
  }, [addNotification, setWorkerReady]);

  const generateVoiceOnly = useCallback(
    async (sceneId: string, text: string) => {
      if (!text.trim()) return;
      setIsGenerating(true);
      updateScene(sceneId, { status: 'generating', errorMessage: undefined });

      try {
        if (!isWorkerReady) {
          await initializeOfflineModels();
        }
        const voiceResult = await workerService.generateVoice(text, selectedVoiceId);
        updateScene(sceneId, {
          audioUrl: voiceResult.audioUrl,
          audioDurationSeconds: voiceResult.durationSeconds,
          durationSeconds: Math.max(3, Math.ceil(voiceResult.durationSeconds)),
          status: 'ready',
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Voice generation failed.';
        updateScene(sceneId, { status: 'error', errorMessage: message });
        addNotification({ type: 'error', title: 'Voice Synthesis Error', message });
      } finally {
        setIsGenerating(false);
      }
    },
    [addNotification, initializeOfflineModels, isWorkerReady, selectedVoiceId, updateScene]
  );

  const generateScene = useCallback(
    async (promptText: string, targetSceneId?: string) => {
      const sceneId = targetSceneId ?? selectedSceneId;
      if (!sceneId || !promptText.trim()) return;

      // Guard Pro tier requirements before starting
      if (selectedTier === 'pro-cloud') {
        if (isOffline) {
          addNotification({
            type: 'warning',
            title: 'You Are Offline',
            message: 'Switch to Free Offline mode or reconnect to use Pro Cloud video.',
          });
          return;
        }
        if (!user || !user.isPro || user.credits < 10) {
          setUpgradeModalOpen(true);
          return;
        }
      }

      setIsGenerating(true);
      updateScene(sceneId, {
        prompt: promptText,
        tier: selectedTier,
        status: 'generating',
        errorMessage: undefined,
      });

      try {
        const result = await aiService.generateSceneAssets({
          prompt: promptText,
          tier: selectedTier,
          voiceId: selectedVoiceId,
          aspectRatio: currentProject.aspectRatio,
          isOffline,
        });

        const existingScene = currentProject.scenes.find((s) => s.id === sceneId);

        updateScene(sceneId, {
          narration: result.narration,
          mediaType: result.mediaType,
          imageUrl: result.imageUrl ?? existingScene?.imageUrl,
          videoUrl: result.videoUrl,
          audioUrl: result.audioUrl,
          audioDurationSeconds: result.durationSeconds,
          durationSeconds: Math.max(3, Math.ceil(result.durationSeconds)),
          status: 'ready',
        });

        if (typeof result.remainingCredits === 'number') {
          updateCredits(result.remainingCredits);
        }

        addNotification({
          type: 'success',
          title: 'Scene Generated',
          message:
            result.mediaType === 'video'
              ? 'Pro realistic video clip & voiceover ready.'
              : 'Custom AI artwork, narration & voiceover ready.',
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Scene generation failed.';
        updateScene(sceneId, { status: 'error', errorMessage: message });
        addNotification({ type: 'error', title: 'Generation Failed', message });
      } finally {
        setIsGenerating(false);
      }
    },
    [
      addNotification,
      currentProject.aspectRatio,
      isOffline,
      isWorkerReady,
      selectedSceneId,
      selectedTier,
      selectedVoiceId,
      setUpgradeModalOpen,
      setWorkerReady,
      updateCredits,
      updateScene,
      user,
    ]
  );

  return {
    isWorkerReady,
    inferenceDevice,
    modelProgress,
    isGenerating,
    initializeOfflineModels,
    generateScene,
    generateVoiceOnly,
  };
}
