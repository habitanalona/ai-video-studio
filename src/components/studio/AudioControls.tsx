import React, { useEffect, useRef } from 'react';
import { Captions, Volume2, VolumeX } from 'lucide-react';
import { useStudioStore } from '../../stores/studioStore';

export const AudioControls: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentProject = useStudioStore((s) => s.currentProject);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const updateAudioMix = useStudioStore((s) => s.updateAudioMix);
  const updateCaptionStyle = useStudioStore((s) => s.updateCaptionStyle);

  const activeScene =
    currentProject.scenes.find((s) => s.id === selectedSceneId) ?? currentProject.scenes[0];

  const voiceVolume = currentProject.audioMix.voiceVolume;
  const captionsEnabled = currentProject.captionStyle.enabled;

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = voiceVolume;
  }, [voiceVolume]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !activeScene?.audioUrl) return;

    if (isPlaying) {
      el.currentTime = 0;
      el.play().catch(() => {
        // Ignore autoplay restrictions until user interacts
      });
    } else {
      el.pause();
    }
  }, [activeScene?.audioUrl, isPlaying]);

  return (
    <div className="audio-waveform-bar">
      {activeScene?.audioUrl && (
        <audio ref={audioRef} src={activeScene.audioUrl} preload="auto" />
      )}

      {/* Voice Volume Control */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
        <button
          type="button"
          aria-label="Toggle mute"
          onClick={() => updateAudioMix({ voiceVolume: voiceVolume > 0 ? 0 : 1 })}
          style={{ background: 'transparent', padding: '0.25rem', color: 'var(--text-primary)' }}
        >
          {voiceVolume > 0 ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>

        <input
          type="range"
          aria-label="Voiceover volume"
          className="range-slider"
          min={0}
          max={1}
          step={0.05}
          value={voiceVolume}
          onChange={(e) => updateAudioMix({ voiceVolume: parseFloat(e.target.value) })}
        />

        <span style={{ fontSize: '0.75rem', minWidth: '34px', textAlign: 'right' }}>
          {Math.round(voiceVolume * 100)}%
        </span>
      </div>

      {/* Auto-Captions Toggle */}
      <button
        type="button"
        onClick={() => updateCaptionStyle({ enabled: !captionsEnabled })}
        className={`pill-option ${captionsEnabled ? 'selected' : ''}`}
        style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
      >
        <Captions size={14} /> {captionsEnabled ? 'Captions On' : 'Captions Off'}
      </button>
    </div>
  );
};
