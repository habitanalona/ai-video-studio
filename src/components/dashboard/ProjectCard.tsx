import React from 'react';
import { Clock, Download, Film, Play, Trash2 } from 'lucide-react';
import type { VideoProject } from '../../types/project.types';
import { exportProjectAsJson } from '../../utils/fileManager';
import { Button } from '../common/Button';

export interface ProjectCardProps {
  project: VideoProject;
  isActive: boolean;
  canDelete: boolean;
  onOpen: (projectId: string) => void;
  onDelete: (projectId: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isActive,
  canDelete,
  onOpen,
  onDelete,
}) => {
  const firstImageScene = project.scenes.find((s) => s.imageUrl);
  const formattedDate = new Date(project.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <article
      className="card"
      style={{
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.875rem',
        borderColor: isActive ? 'var(--accent-primary, #6366f1)' : undefined,
      }}
    >
      {/* Thumbnail Preview */}
      <div
        onClick={() => onOpen(project.id)}
        style={{
          position: 'relative',
          aspectRatio: '16 / 9',
          backgroundColor: '#020617',
          borderRadius: '8px',
          overflow: 'hidden',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid var(--border-color, #334155)',
        }}
      >
        {firstImageScene?.imageUrl ? (
          <img
            src={firstImageScene.imageUrl}
            alt={project.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(135deg, #0f172a, #1e1b4b, #312e81)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
              color: '#94a3b8',
            }}
          >
            <Film size={28} style={{ color: '#818cf8' }} />
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>
              {project.aspectRatio} Canvas Project
            </span>
          </div>
        )}

        <span
          className="badge badge-free"
          style={{
            position: 'absolute',
            top: '0.5rem',
            right: '0.5rem',
            backgroundColor: 'rgba(2, 6, 23, 0.85)',
          }}
        >
          {project.aspectRatio}
        </span>
      </div>

      {/* Metadata */}
      <div style={{ flex: 1 }}>
        <h3
          style={{
            fontSize: '1rem',
            marginBottom: '0.25rem',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {project.title}
        </h3>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            fontSize: '0.78rem',
            color: 'var(--text-secondary, #94a3b8)',
          }}
        >
          <span>
            {project.scenes.length} scene{project.scenes.length === 1 ? '' : 's'}
          </span>
          <span>•</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
            <Clock size={12} /> {project.totalDurationSeconds}s
          </span>
          <span>•</span>
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<Play size={14} />}
          onClick={() => onOpen(project.id)}
          style={{ flex: 1 }}
        >
          Open in Studio
        </Button>

        <button
          type="button"
          title="Backup project JSON"
          aria-label="Backup project JSON"
          className="btn-secondary"
          style={{ padding: '0.45rem' }}
          onClick={() => exportProjectAsJson(project)}
        >
          <Download size={14} />
        </button>

        {canDelete && (
          <button
            type="button"
            title="Delete project"
            aria-label="Delete project"
            className="btn-secondary"
            style={{ padding: '0.45rem', color: '#f87171' }}
            onClick={() => onDelete(project.id)}
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </article>
  );
};
