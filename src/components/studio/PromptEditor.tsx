import React, { useEffect, useState } from 'react';
import { Cloud, Cpu, Sparkles, Wand2 } from 'lucide-react';
import { useAppStore } from '../../stores/appStore';
import { useStudioStore } from '../../stores/studioStore';
import { useAIWorker } from '../../hooks/useAIWorker';
import { AI_DEFAULTS } from '../../config/ai.config';
import type { AspectRatio } from '../../types/video.types';
import { Button } from '../common/Button';
import { Loader } from '../common/Loader';

const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: '16:9', label: '16:9 Landscape' },
  { value: '9:16', label: '9:16 Shorts/Reels' },
  { value: '1:1', label: '1:1 Square' },
];

export const PromptEditor: React.FC = () => {
  const selectedTier = useAppStore((s) => s.selectedTier);
  const setSelectedTier = useAppStore((s) => s.setSelectedTier);
  const isOffline = useAppStore((s) => s.isOffline);

  const currentProject = useStudioStore((s) => s.currentProject);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const setAspectRatio = useStudioStore((s) => s.setAspectRatio);
  const updateScene = useStudioStore((s) => s.updateScene);

  const { isGenerating, modelProgress, generateScene } = useAIWorker();

  const activeScene =
    currentProject.scenes.find((s) => s.id === selectedSceneId) ?? currentProject.scenes[0];

  const [promptInput, setPromptInput] = useState(activeScene?.prompt ?? '');

  useEffect(() => {
    setPromptInput(activeScene?.prompt ?? '');
  }, [activeScene?.id, activeScene?.prompt]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeScene || !promptInput.trim()) return;
    await generateScene(promptInput.trim(), activeScene.id);
  };

  return (
    <form onSubmit={handleGenerate} className="control-section">
      <div className="control-section-header">
        <span>AI Scene Generator</span>
        <span className={`badge ${selectedTier === 'pro-cloud' ? 'badge-pro' : 'badge-free'}`}>
          {selectedTier === 'pro-cloud' ? 'Pro Cloud (10 Credits)' : '$0 Offline AI'}
        </span>
      </div>

      {/* Execution Tier Switcher */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={() => setSelectedTier('free-offline')}
          className={`pill-option ${selectedTier === 'free-offline' ? 'selected' : ''}`}
          style={{ borderRadius: '8px', padding: '0.55rem' }}
        >
          <Cpu size={14} /> Free Online AI
        </button>

        <button
          type="button"
          disabled={isOffline}
          onClick={() => setSelectedTier('pro-cloud')}
          className={`pill-option ${selectedTier === 'pro-cloud' ? 'selected' : ''}`}
          style={{ borderRadius: '8px', padding: '0.55rem' }}
        >
          <Cloud size={14} /> Pro Realistic Video
        </button>
      </div>

      {/* Aspect Ratio Selector */}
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
          Aspect Ratio
        </label>
        <div className="pill-group">
          {ASPECT_RATIOS.map((ratio) => (
            <button
              key={ratio.value}
              type="button"
              className={`pill-option ${
                currentProject.aspectRatio === ratio.value ? 'selected' : ''
              }`}
              onClick={() => setAspectRatio(ratio.value)}
            >
              {ratio.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scene Prompt Input */}
      <div>
        <label
          htmlFor="scene-prompt-input"
          style={{
            display: 'block',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: 'var(--text-secondary, #94a3b8)',
            marginBottom: '0.4rem',
          }}
        >
          Describe Scene #{(activeScene?.order ?? 0) + 1}
        </label>
        <textarea
          id="scene-prompt-input"
          maxLength={AI_DEFAULTS.maxPromptLength}
          placeholder="e.g., A futuristic neon city street in the rain at midnight, cinematic camera push..."
          value={promptInput}
          onChange={(e) => {
            setPromptInput(e.target.value);
            if (activeScene) {
              updateScene(activeScene.id, { prompt: e.target.value });
            }
          }}
        />
      </div>

      {/* First-time Offline Model Download Progress */}
      {modelProgress && modelProgress.status !== 'ready' && (
        <Loader
          label="Caching Offline WebGPU/WASM Models..."
          sublabel={modelProgress.file ?? modelProgress.modelId}
          progress={modelProgress.progress}
        />
      )}

      <Button
        type="submit"
        variant={selectedTier === 'pro-cloud' ? 'pro' : 'primary'}
        isLoading={isGenerating}
        disabled={!promptInput.trim()}
        leftIcon={selectedTier === 'pro-cloud' ? <Sparkles size={16} /> : <Wand2 size={16} />}
      >
        {selectedTier === 'pro-cloud'
          ? 'Generate Pro Video & Voice'
          : 'Generate AI Scene (Free)'}
      </Button>
    </form>
  );
};
