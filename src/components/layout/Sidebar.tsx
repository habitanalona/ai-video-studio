import React from 'react';
import {
  FolderPlus,
  Film,
  LogOut,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useAppStore } from '../../stores/appStore';
import { useStudioStore } from '../../stores/studioStore';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../common/Button';

export const Sidebar: React.FC = () => {
  const isSidebarOpen = useAppStore((s) => s.isSidebarOpen);
  const setSidebarOpen = useAppStore((s) => s.setSidebarOpen);
  const setActiveView = useAppStore((s) => s.setActiveView);
  const setUpgradeModalOpen = useAppStore((s) => s.setUpgradeModalOpen);

  const projects = useStudioStore((s) => s.projects);
  const currentProject = useStudioStore((s) => s.currentProject);
  const createNewProject = useStudioStore((s) => s.createNewProject);
  const loadProject = useStudioStore((s) => s.loadProject);
  const deleteProject = useStudioStore((s) => s.deleteProject);

  const { user, isAuthenticated, signOut } = useAuth();

  if (!isSidebarOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={() => setSidebarOpen(false)}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(2, 6, 23, 0.65)',
          zIndex: 90,
        }}
      />

      {/* Drawer */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '300px',
          maxWidth: '85vw',
          backgroundColor: 'var(--bg-secondary, #1e293b)',
          borderRight: '1px solid var(--border-color, #334155)',
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          padding: '1.25rem',
          gap: '1rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid var(--border-color, #334155)',
          }}
        >
          <span style={{ fontWeight: 700, fontSize: '1rem' }}>Local & Cloud Projects</span>
          <button
            type="button"
            className="btn-secondary"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            style={{ padding: '0.35rem' }}
          >
            <X size={16} />
          </button>
        </div>

        <Button
          variant="primary"
          leftIcon={<FolderPlus size={16} />}
          onClick={() => {
            createNewProject();
            setActiveView('studio');
            setSidebarOpen(false);
          }}
        >
          New Video Project
        </Button>

        {/* Project List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          {projects.map((proj) => {
            const isActive = proj.id === currentProject.id;
            return (
              <div
                key={proj.id}
                onClick={() => {
                  loadProject(proj.id);
                  setActiveView('studio');
                  setSidebarOpen(false);
                }}
                style={{
                  padding: '0.65rem 0.75rem',
                  borderRadius: '8px',
                  backgroundColor: isActive
                    ? 'rgba(99, 102, 241, 0.16)'
                    : 'var(--bg-primary, #0f172a)',
                  border: `1px solid ${
                    isActive ? 'var(--accent-primary, #6366f1)' : 'var(--border-color, #334155)'
                  }`,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    <Film size={13} style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
                    {proj.title}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary, #94a3b8)' }}>
                    {proj.scenes.length} scene{proj.scenes.length === 1 ? '' : 's'} •{' '}
                    {proj.totalDurationSeconds}s
                  </div>
                </div>

                {projects.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Delete ${proj.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteProject(proj.id);
                    }}
                    style={{
                      background: 'transparent',
                      padding: '0.25rem',
                      color: 'var(--text-muted, #64748b)',
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Account Footer inside Sidebar */}
        <div
          style={{
            paddingTop: '0.875rem',
            borderTop: '1px solid var(--border-color, #334155)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.625rem',
          }}
        >
          {isAuthenticated && user ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                <UserCheck size={16} style={{ color: '#34d399' }} />
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user.email}
                </span>
              </div>
              <Button variant="secondary" size="sm" leftIcon={<LogOut size={14} />} onClick={signOut}>
                Sign Out
              </Button>
            </>
          ) : (
            <Button
              variant="pro"
              size="sm"
              leftIcon={<Sparkles size={14} />}
              onClick={() => {
                setSidebarOpen(false);
                setUpgradeModalOpen(true);
              }}
            >
              Sign In / Unlock Pro
            </Button>
          )}
        </div>
      </aside>
    </>
  );
};
