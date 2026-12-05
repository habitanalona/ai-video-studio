import React from 'react';
import { ChevronLeft, ChevronRight, Film, Plus, Sparkles } from 'lucide-react';
import { useStudioStore } from '../../stores/studioStore';
import { useUserStore } from '../../stores/userStore';
import { APP_CONFIG } from '../../config/app.config';
import { SceneEditor } from './SceneEditor';

export const VideoTimeline: React.FC = () => {
  const currentProject = useStudioStore((s) => s.currentProject);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const selectScene = useStudioStore((s) => s.selectScene);
  const addScene = useStudioStore((s) => s.addScene);
  const reorderScenes = useStudioStore((s) => s.reorderScenes);

  const user = useUserStore((s) => s.user);

  const maxScenes = user?.isPro
    ? APP_CONFIG.limits.maxProScenesPerProject
    : APP_CONFIG.limits.maxFreeScenesPerProject;

  const canAddMore = currentProject.scenes.length < maxScenes;

  return (
    <section aria-label="Video Timeline">
      <div className="timeline-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Film size={16} style={{ color: 'var(--accent-primary, #6366f1)' }} />
          <strong style={{ fontSize: '0.875rem' }}>
            Timeline ({currentProject.scenes.length}/{maxScenes} Scenes)
          </strong>
        </div>

        <span className="timecode-display">
          Total Duration: {currentProject.totalDurationSeconds}s
        </span>
      </div>

      <div className="timeline-track">
        {currentProject.scenes.map((scene, index) => {
          const isSelected = scene.id === selectedSceneId;
          return (
            <div
              key={scene.id}
              onClick={() => selectScene(scene.id)}
              className={`scene-card ${isSelected ? 'active' : ''}`}
            >
              {/* Scene Thumbnail or Gradient Placeholder */}
              {scene.imageUrl ? (
                <img
                  src={scene.imageUrl}
                  alt={`Scene ${index + 1}`}
                  className="scene-thumbnail"
                />
              ) : (
                <div
                  className="scene-thumbnail"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background:
                      scene.mediaType === 'video'
                        ? 'linear-gradient(135deg, #78350f, #d97706)'
                        : 'linear-gradient(135deg, #1e1b4b, #4338ca)',
                    color: '#f8fafc',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '0.25rem',
                    textAlign: 'center',
                  }}
                >
                  {scene.mediaType === 'video' ? (
                    <span>
                      <Sparkles size={13} style={{ verticalAlign: 'middle' }} /> Pro Clip
                    </span>
                  ) : (
                    <span>Scene {index + 1}</span>
                  )}
                </div>
              )}

              <div className="scene-meta">
                <span>
                  #{index + 1} • {scene.durationSeconds}s
                </span>

                <div style={{ display: 'flex', gap: '0.15rem' }}>
                  <button
                    type="button"
                    aria-label="Move scene left"
                    disabled={index === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      reorderScenes(index, index - 1);
                    }}
                    style={{ background: 'transparent', padding: '0.15rem', color: 'inherit' }}
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Move scene right"
                    disabled={index === currentProject.scenes.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      reorderScenes(index, index + 1);
                    }}
                    style={{ background: 'transparent', padding: '0.15rem', color: 'inherit' }}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {canAddMore && (
          <button
            type="button"
            className="add-scene-slot"
            onClick={() => addScene()}
          >
            <Plus size={20} />
            <span>Add Scene</span>
          </button>
        )}
      </div>

      <SceneEditor />
    </section>
  );
};
