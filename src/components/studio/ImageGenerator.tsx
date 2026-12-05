import React, { useRef, useState } from 'react';
import { ImagePlus, Sparkles, Upload } from 'lucide-react';
import { useStudioStore } from '../../stores/studioStore';
import { useAppStore } from '../../stores/appStore';
import { useUserStore } from '../../stores/userStore';
import { cloudVideoService } from '../../services/cloudVideoService';
import { readImageFileAsDataUrl } from '../../utils/fileManager';
import type { KenBurnsEffect } from '../../types/video.types';
import { Button } from '../common/Button';

const MOTION_EFFECTS: { value: KenBurnsEffect; label: string }[] = [
  { value: 'zoom-in', label: 'Zoom In' },
  { value: 'zoom-out', label: 'Zoom Out' },
  { value: 'pan-left', label: 'Pan Left' },
  { value: 'pan-right', label: 'Pan Right' },
  { value: 'none', label: 'Static' },
];

export const ImageGenerator: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);

  const currentProject = useStudioStore((s) => s.currentProject);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const updateScene = useStudioStore((s) => s.updateScene);

  const isOffline = useAppStore((s) => s.isOffline);
  const setUpgradeModalOpen = useAppStore((s) => s.setUpgradeModalOpen);
  const addNotification = useAppStore((s) => s.addNotification);

  const user = useUserStore((s) => s.user);
  const updateCredits = useUserStore((s) => s.updateCredits);

  const activeScene =
    currentProject.scenes.find((s) => s.id === selectedSceneId) ?? currentProject.scenes[0];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeScene) return;

    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      updateScene(activeScene.id, {
        mediaType: 'image',
        imageUrl: dataUrl,
        videoUrl: undefined,
        status: 'ready',
      });
      addNotification({
        type: 'success',
        title: 'Scene Image Added',
        message: 'Local image loaded onto the canvas.',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid image file.';
      addNotification({ type: 'error', title: 'Upload Failed', message });
    } finally {
      e.target.value = '';
    }
  };

  const handleGenerateProImage = async () => {
    if (!activeScene) return;
    if (isOffline) {
      addNotification({
        type: 'warning',
        title: 'Offline Mode',
        message: 'Upload a local image while offline or reconnect for Pro cloud images.',
      });
      return;
    }
    if (!user || !user.isPro || user.credits < 2) {
      setUpgradeModalOpen(true);
      return;
    }

    const prompt = activeScene.prompt.trim() || 'Cinematic digital art landscape, 4k';
    setIsGeneratingImg(true);

    try {
      const res = await cloudVideoService.generateProImage({
        prompt,
        aspectRatio: currentProject.aspectRatio,
      });
      updateScene(activeScene.id, {
        mediaType: 'image',
        imageUrl: res.imageUrl,
        videoUrl: undefined,
        status: 'ready',
      });
      updateCredits(res.remainingCredits);
      addNotification({
        type: 'success',
        title: 'Pro HD Image Ready',
        message: 'Generated via FLUX.1 Schnell (2 credits).',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Cloud image generation failed.';
      addNotification({ type: 'error', title: 'Image Error', message });
    } finally {
      setIsGeneratingImg(false);
    }
  };

  if (!activeScene) return null;

  return (
    <div className="control-section">
      <div className="control-section-header">
        <span>Visuals & Camera Motion</span>
        <span className="badge badge-free">Canvas Animator</span>
      </div>

      {/* Upload Local Image ($0 Offline) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
        <Button
          type="button"
          variant="secondary"
          leftIcon={<Upload size={15} />}
          onClick={() => fileInputRef.current?.click()}
        >
          Upload Image
        </Button>

        <Button
          type="button"
          variant="pro"
          isLoading={isGeneratingImg}
          leftIcon={<Sparkles size={15} />}
          onClick={handleGenerateProImage}
        >
          AI Image (2 Cr)
        </Button>
      </div>

      {/* Ken Burns Camera Motion */}
      <div>
        <label
          style={{
            display: 'block',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: 'var(--text-secondary, #94a3b8)',
            marginBottom: '0.4rem',
          }}
        >
          Ken Burns Motion Effect
        </label>
        <div className="pill-group">
          {MOTION_EFFECTS.map((effect) => (
            <button
              key={effect.value}
              type="button"
              className={`pill-option ${
                activeScene.kenBurns === effect.value ? 'selected' : ''
              }`}
              onClick={() => updateScene(activeScene.id, { kenBurns: effect.value })}
            >
              {effect.label}
            </button>
          ))}
        </div>
      </div>

      {activeScene.imageUrl && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            padding: '0.5rem',
            backgroundColor: 'var(--bg-primary, #0f172a)',
            borderRadius: '8px',
            border: '1px solid var(--border-color, #334155)',
          }}
        >
          <img
            src={activeScene.imageUrl}
            alt="Scene visual preview"
            style={{ width: '56px', height: '36px', objectFit: 'cover', borderRadius: '4px' }}
          />
          <div style={{ flex: 1, fontSize: '0.78rem' }}>
            <ImagePlus size={13} style={{ marginRight: '0.3rem', verticalAlign: 'middle' }} />
            Custom scene artwork attached
          </div>
        </div>
      )}
    </div>
  );
};
