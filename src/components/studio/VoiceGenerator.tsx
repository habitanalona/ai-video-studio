import React from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { KOKORO_VOICES } from '../../config/ai.config';
import { useStudioStore } from '../../stores/studioStore';
import { useAIWorker } from '../../hooks/useAIWorker';
import { Button } from '../common/Button';

export const VoiceGenerator: React.FC = () => {
  const currentProject = useStudioStore((s) => s.currentProject);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const selectedVoiceId = useStudioStore((s) => s.selectedVoiceId);
  const setSelectedVoiceId = useStudioStore((s) => s.setSelectedVoiceId);
  const updateScene = useStudioStore((s) => s.updateScene);

  const { isGenerating, generateVoiceOnly } = useAIWorker();

  const activeScene =
    currentProject.scenes.find((s) => s.id === selectedSceneId) ?? currentProject.scenes[0];

  if (!activeScene) return null;

  const handleSynthesize = async () => {
    if (!activeScene.narration.trim()) return;
    await generateVoiceOnly(activeScene.id, activeScene.narration);
  };

  return (
    <div className="control-section">
      <div className="control-section-header">
        <span>Offline Neural Voiceover</span>
        <span className="badge badge-free">Kokoro 82M</span>
      </div>

      {/* Voice Selector */}
      <div>
        <label
          htmlFor="kokoro-voice-select"
          style={{
            display: 'block',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: 'var(--text-secondary, #94a3b8)',
            marginBottom: '0.4rem',
          }}
        >
          Narrator Voice
        </label>
        <select
          id="kokoro-voice-select"
          value={selectedVoiceId}
          onChange={(e) => setSelectedVoiceId(e.target.value)}
        >
          {KOKORO_VOICES.map((voice) => (
            <option key={voice.id} value={voice.id}>
              {voice.name} ({voice.accent})
            </option>
          ))}
        </select>
      </div>

      {/* Narration Script Editor */}
      <div>
        <label
          htmlFor="scene-narration-input"
          style={{
            display: 'block',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: 'var(--text-secondary, #94a3b8)',
            marginBottom: '0.4rem',
          }}
        >
          Spoken Narration & Captions
        </label>
        <textarea
          id="scene-narration-input"
          placeholder="Enter or edit the spoken script for this scene..."
          value={activeScene.narration}
          onChange={(e) => updateScene(activeScene.id, { narration: e.target.value })}
        />
      </div>

      <Button
        type="button"
        variant="primary"
        isLoading={isGenerating}
        disabled={!activeScene.narration.trim()}
        leftIcon={<Mic size={16} />}
        onClick={handleSynthesize}
      >
        Synthesize Voiceover ($0)
      </Button>

      {activeScene.audioUrl && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.78rem',
            color: '#34d399',
          }}
        >
          <Volume2 size={15} />
          <span>
            Voiceover ready ({activeScene.audioDurationSeconds ?? activeScene.durationSeconds}s)
          </span>
        </div>
      )}
    </div>
  );
};
