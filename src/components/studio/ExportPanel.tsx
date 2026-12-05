import React from 'react';
import { Download, Film } from 'lucide-react';
import { useStudioStore } from '../../stores/studioStore';
import { useVideoExporter } from '../../hooks/useVideoExporter';
import type { VideoResolution } from '../../types/video.types';
import { Button } from '../common/Button';
import { Loader } from '../common/Loader';

export const ExportPanel: React.FC = () => {
  const currentProject = useStudioStore((s) => s.currentProject);
  const updateExportSettings = useStudioStore((s) => s.updateExportSettings);

  const { isExporting, exportProgress, startExport } = useVideoExporter();

  const { resolution, fps } = currentProject.exportSettings;

  return (
    <div className="control-section">
      <div className="control-section-header">
        <span>Local MP4 Compiler</span>
        <span className="badge badge-free">WebCodecs H.264</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
        <div>
          <label
            htmlFor="export-res-select"
            style={{
              display: 'block',
              fontSize: '0.75rem',
              color: 'var(--text-secondary, #94a3b8)',
              marginBottom: '0.3rem',
            }}
          >
            Resolution
          </label>
          <select
            id="export-res-select"
            value={resolution}
            onChange={(e) =>
              updateExportSettings({ resolution: e.target.value as VideoResolution })
            }
          >
            <option value="720p">720p HD (Fast)</option>
            <option value="1080p">1080p Full HD</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="export-fps-select"
            style={{
              display: 'block',
              fontSize: '0.75rem',
              color: 'var(--text-secondary, #94a3b8)',
              marginBottom: '0.3rem',
            }}
          >
            Frame Rate
          </label>
          <select
            id="export-fps-select"
            value={fps}
            onChange={(e) =>
              updateExportSettings({ fps: Number(e.target.value) as 24 | 30 | 60 })
            }
          >
            <option value={24}>24 FPS (Cinema)</option>
            <option value={30}>30 FPS (Standard)</option>
            <option value={60}>60 FPS (Smooth)</option>
          </select>
        </div>
      </div>

      <div className="export-summary-box">
        <span>
          <Film size={14} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
          {currentProject.scenes.length} scene(s) • {currentProject.aspectRatio}
        </span>
        <strong>{currentProject.totalDurationSeconds}s MP4</strong>
      </div>

      {isExporting && exportProgress && (
        <Loader
          label="Compiling MP4 locally on your GPU..."
          sublabel={`Frame ${exportProgress.currentFrame} of ${exportProgress.totalFrames}`}
          progress={exportProgress.percentage}
        />
      )}

      <Button
        type="button"
        variant="primary"
        isLoading={isExporting}
        leftIcon={<Download size={16} />}
        onClick={() => startExport(true)}
      >
        Export & Download .MP4 ($0)
      </Button>
    </div>
  );
};
