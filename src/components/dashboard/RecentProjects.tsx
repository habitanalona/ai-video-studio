import React from 'react';
import { FolderPlus } from 'lucide-react';
import { useStudioStore } from '../../stores/studioStore';
import { useAppStore } from '../../stores/appStore';
import { ProjectCard } from './ProjectCard';
import { Button } from '../common/Button';

export const RecentProjects: React.FC = () => {
  const projects = useStudioStore((s) => s.projects);
  const currentProject = useStudioStore((s) => s.currentProject);
  const createNewProject = useStudioStore((s) => s.createNewProject);
  const loadProject = useStudioStore((s) => s.loadProject);
  const deleteProject = useStudioStore((s) => s.deleteProject);

  const setActiveView = useAppStore((s) => s.setActiveView);

  const handleOpenProject = (projectId: string) => {
    loadProject(projectId);
    setActiveView('studio');
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>Your Video Projects</h2>
          <p style={{ fontSize: '0.85rem' }}>
            Stored locally in your browser so you can edit and export offline anytime.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          leftIcon={<FolderPlus size={16} />}
          onClick={() => {
            createNewProject();
            setActiveView('studio');
          }}
        >
          Create New Video
        </Button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
          gap: '1rem',
        }}
      >
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            isActive={project.id === currentProject.id}
            canDelete={projects.length > 1}
            onOpen={handleOpenProject}
            onDelete={deleteProject}
          />
        ))}
      </div>
    </section>
  );
};
