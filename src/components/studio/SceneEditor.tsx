import React from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { useStudioStore } from '../../stores/studioStore';
import { AI_DEFAULTS } from '../../config/ai.config';
import type { TransitionType } from '../../types/video.types';

const TRANSITIONS: TransitionType[] = ['cut', 'fade', 'dissolve'];

export const SceneEditor: React.FC = () => {
  const currentProject = useStudioStore((s) => s.currentProject);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const updateScene = useStudioStore((s) => s.updateScene);
  const removeScene = useStudioStore((s) => s.removeScene);

  const activeScene =
    currentProject.scenes.find((s) => s.id === selectedSceneId) ?? currentProject.scenes[0];

  if (!activeScene) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        paddingTop: '0.625rem',
        marginTop: '0.625rem',
        borderTop: '1px solid var(--border-color, #334155)',
        fontSize: '0.8rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        {/* Duration Slider */}
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Clock size={14} style={{ color: 'var(--accent-primary, #6366f1)' }} />
          <span>Duration:</span>
          <input
            type="number"
            min={AI_DEFAULTS.minSceneDurationSeconds}
            max={AI_DEFAULTS.maxSceneDurationSeconds}
            value={activeScene.durationSeconds}
            onChange={(e) =>
              updateScene(activeScene.id, {
                durationSeconds: Math.max(
                  AI_DEFAULTS.minSceneDurationSeconds,
                  Math.min(AI_DEFAULTS.maxSceneDurationSeconds, Number(e.target.value) || 5)
                ),
              })
            }
            style={{ width: '64px', padding: '0.25rem 0.45rem', fontSize: '0.8rem' }}
          />
          <span>sec</span>
        </label>

        {/* Transition Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <span>Transition:</span>
          {TRANSITIONS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => updateScene(activeScene.id, { transition: t })}
              className={`pill-option ${activeScene.transition === t ? 'selected' : ''}`}
              style={{ padding: '0.2rem 0.55rem', fontSize: '0.72rem', textTransform: 'capitalize' }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Delete Scene */}
      {currentProject.scenes.length > 1 && (
        <button
          type="button"
          onClick={() => removeScene(activeScene.id)}
          className="btn-secondary"
          style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem', color: '#f87171' }}
        >
          <Trash2 size={13} /> Delete Scene
        </button>
      )}
    </div>
  );
};
