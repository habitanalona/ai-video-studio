import { useEffect, useState, type ReactNode } from 'react';
import { useState, type ReactNode } from 'react';
import {
  Sparkles,
  LayoutDashboard,
  Clapperboard,
  FolderOpen,
  Settings,
  Plus,
  Cpu,
  Cloud,
  Wifi,
  ChevronRight,
  Film,
  Image,
  Mic,
  ArrowRight,
  Menu,
  X,
  Crown,
} from 'lucide-react';
import { LegalModal, type LegalDocumentType } from './components/common/LegalModal';
import { VideoStudio } from './components/studio/VideoStudio';
import { UpgradeModal } from './components/subscription/UpgradeModal';
import { NotificationContainer } from './components/common/Notification';
import { useStudioStore } from './stores/studioStore';
import { useAppStore } from './stores/appStore';
import { useUserStore } from './stores/userStore';
import { useOfflineStatus } from './hooks/useOfflineStatus';
import { useAuth } from './hooks/useAuth';
import type { VideoProject } from './types/project.types';

import './styles/studio.css';
import './styles/responsive.css';

type AppView = 'dashboard' | 'studio' | 'projects' | 'settings';

interface NavigationItem {
  id: AppView;
  label: string;
  icon: ReactNode;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard size={19} />,
  },
  {
    id: 'studio',
    label: 'Video Studio',
    icon: <Clapperboard size={19} />,
  },
  {
    id: 'projects',
    label: 'My Projects',
    icon: <FolderOpen size={19} />,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings size={19} />,
  },
];

interface SidebarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  mobileOpen: boolean;
  onClose: () => void;
  onOpenUpgrade: () => void;
}

function Sidebar({
  activeView,
  onNavigate,
  mobileOpen,
  onClose,
  onOpenUpgrade,
}: SidebarProps) {
  const isOffline = useAppStore((s) => s.isOffline);
  const user = useUserStore((s) => s.user);

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={onClose}
        />
      )}

      <aside
        className={`app-sidebar ${mobileOpen ? 'sidebar-open' : ''}`}
        aria-label="Main navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Clapperboard size={23} />
          </div>

          <div className="brand-text">
            <span className="brand-name">AI Video Studio</span>
            <span className="brand-version">CREATIVE WORKSPACE</span>
          </div>

          <button
            type="button"
            className="mobile-close-button"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section">
          <span className="sidebar-heading">WORKSPACE</span>

          <nav className="sidebar-navigation">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${
                  activeView === item.id ? 'active' : ''
                }`}
                aria-current={activeView === item.id ? 'page' : undefined}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
              >
                {item.icon}
                <span>{item.label}</span>

                {activeView === item.id && (
                  <ChevronRight size={16} className="nav-chevron" />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          {/* Plan Status & Pro Upgrade Trigger */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenUpgrade();
            }}
            className="offline-status"
            style={{
              width: '100%',
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: user?.isPro ? 'rgba(245, 158, 11, 0.4)' : undefined,
            }}
          >
            <Crown
              size={18}
              style={{
                color: user?.isPro ? '#fbbf24' : '#818cf8',
                flexShrink: 0,
                marginTop: '2px',
              }}
            />
            <div>
              <span className="status-title">
                {user?.isPro ? `Pro Plan (${user.credits} Credits)` : 'Free Offline Plan'}
              </span>
              <span className="status-description">
                {user?.isPro
                  ? 'Cloud realistic video unlocked'
                  : 'Upgrade for photorealistic cloud AI'}
              </span>
            </div>
          </button>

          <div className="offline-status">
            <div
              className="status-indicator"
              style={{
                backgroundColor: isOffline ? '#f59e0b' : '#10b981',
                boxShadow: isOffline ? '0 0 8px #f59e0b' : '0 0 8px #10b981',
              }}
            />

            <div>
              <span className="status-title">
                {isOffline ? 'Offline mode active' : 'Online Cloud AI'}
              </span>
              <span className="status-description">
                Local processing architecture
              </span>
            </div>
          </div>

          <div className="sidebar-footer">
            AI Video Studio
            <span>Version 1.0.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}

interface HeaderProps {
  activeView: AppView;
  onCreateProject: () => void;
  onMenuClick: () => void;
  onOpenUpgrade: () => void;
}

function Header({
  activeView,
  onCreateProject,
  onMenuClick,
  onOpenUpgrade,
}: HeaderProps) {
  const user = useUserStore((s) => s.user);
  const inferenceDevice = useAppStore((s) => s.inferenceDevice);

  const pageTitles: Record<AppView, string> = {
    dashboard: 'Dashboard',
    studio: 'Video Studio',
    projects: 'My Projects',
    settings: 'Settings',
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={21} />
        </button>

        <div>
          <span className="header-eyebrow">WORKSPACE</span>
          <h1 className="header-title">{pageTitles[activeView]}</h1>
        </div>
      </div>

      <div className="header-actions">
        <div className="tier-indicator">
          <Cpu size={15} />
          <span>
            {inferenceDevice ? `Local AI (${inferenceDevice.toUpperCase()})` : 'Cloud AI ($0 Free Tier)'}
          </span>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={onOpenUpgrade}
          style={{
            borderColor: 'rgba(245, 158, 11, 0.45)',
            color: '#fbbf24',
          }}
        >
          <Sparkles size={15} />
          <span>{user?.isPro ? `${user.credits} Pro Credits` : 'Upgrade to Pro'}</span>
        </button>

        <button
          type="button"
          className="primary-button"
          onClick={onCreateProject}
        >
          <Plus size={17} />
          <span>New Project</span>
        </button>
      </div>
    </header>
  );
}

interface DashboardProps {
  projects: VideoProject[];
  onCreateProject: () => void;
  onOpenProject: (projectId: string) => void;
  onNavigate: (view: AppView) => void;
}

function Dashboard({
  projects,
  onCreateProject,
  onOpenProject,
  onNavigate,
}: DashboardProps) {
  const setActiveStudioTab = useAppStore((s) => s.setActiveStudioTab);

  return (
    <div className="dashboard-content">
      <section className="welcome-section">
        <div>
          <span className="section-eyebrow">YOUR CREATIVE WORKSPACE</span>

          <h2>
            Create something
            <span className="gradient-text"> extraordinary.</span>
          </h2>

          <p>
            Transform your ideas into videos free of charge using local browser AI,
            or upgrade to Pro anytime for photorealistic cloud video generation.
          </p>

          <button
            type="button"
            className="hero-button"
            onClick={onCreateProject}
          >
            Start Creating Free
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="welcome-decoration" aria-hidden="true">
          <div className="decoration-circle decoration-circle-one" />
          <div className="decoration-circle decoration-circle-two" />

          <div className="decoration-icon">
            <Sparkles size={66} />
          </div>
        </div>
      </section>

      <section className="feature-section">
        <div className="section-header">
          <div>
            <h3>Creative tools</h3>
            <p>Explore your video production workspace.</p>
          </div>
        </div>

        <div className="feature-grid">
          <button
            type="button"
            className="feature-card"
            onClick={() => {
              setActiveStudioTab('prompt');
              onNavigate('studio');
            }}
          >
            <div className="feature-icon purple">
              <Film size={23} />
            </div>

            <div>
              <h4>Video Creation</h4>
              <p>Build video projects, write scripts, and organize your scenes.</p>
            </div>

            <ArrowRight size={18} className="feature-arrow" />
          </button>

                    <button
            type="button"
            className="feature-card"
            onClick={() => {
              setActiveStudioTab('visuals');
              onNavigate('studio');
            }}
          >
            <div className="feature-icon blue">
              <Image size={23} />
            </div>

            <div>
              <h4>AI Image & Motion Tools</h4>
              <p>Upload local artwork with Ken Burns motion or generate Pro HD visuals.</p>
            </div>

            <ArrowRight size={18} className="feature-arrow" />
          </button>

          <button
            type="button"
            className="feature-card"
            onClick={() => {
              setActiveStudioTab('voice');
              onNavigate('studio');
            }}
          >
            <div className="feature-icon orange">
              <Mic size={23} />
            </div>

            <div>
              <h4>AI Voice Studio</h4>
              <p>Generate natural neural voiceovers locally at zero cost.</p>
            </div>

            <ArrowRight size={18} className="feature-arrow" />
          </button>
        </div>
      </section>

      <section className="projects-section">
        <div className="section-header">
          <div>
            <h3>Recent projects</h3>
            <p>Saved locally in your browser for instant offline editing.</p>
          </div>

          <button
            type="button"
            className="text-button"
            onClick={() => onNavigate('projects')}
          >
            View all
            <ArrowRight size={16} />
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="empty-projects">
            <div className="empty-project-icon">
              <FolderOpen size={30} />
            </div>

            <h4>No projects yet</h4>

            <p>
              Your creative projects will appear here. Start by creating your
              first video project.
            </p>

            <button
              type="button"
              className="secondary-button"
              onClick={onCreateProject}
            >
              <Plus size={17} />
              Create your first project
            </button>
          </div>
        ) : (
          <div className="project-grid">
            {projects.slice(0, 4).map((project) => (
              <button
                type="button"
                className="project-card"
                key={project.id}
                onClick={() => onOpenProject(project.id)}
              >
                <div className="project-thumbnail">
                  <Film size={32} />
                </div>

                <div className="project-card-details">
                  <h4>{project.title}</h4>
                  <span>
                    {project.scenes.length} scene{project.scenes.length === 1 ? '' : 's'} •{' '}
                    {project.totalDurationSeconds}s •{' '}
                    {new Date(project.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

interface ProjectsProps {
  projects: VideoProject[];
  onCreateProject: () => void;
  onOpenProject: (projectId: string) => void;
}

function Projects({
  projects,
  onCreateProject,
  onOpenProject,
}: ProjectsProps) {
  return (
    <section className="projects-page">
      <div className="section-header">
        <div>
          <h2>My Projects</h2>
          <p>Manage your local and cloud video production projects.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={onCreateProject}
        >
          <Plus size={17} />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="empty-projects">
          <FolderOpen size={34} />

          <h3>No saved projects</h3>

          <p>Create a project to start building your video library.</p>

          <button
            type="button"
            className="secondary-button"
            onClick={onCreateProject}
          >
            <Plus size={17} />
            Create project
          </button>
        </div>
      ) : (
        <div className="project-grid">
          {projects.map((project) => (
            <button
              type="button"
              className="project-card"
              key={project.id}
              onClick={() => onOpenProject(project.id)}
            >
              <div className="project-thumbnail">
                <Film size={32} />
              </div>

              <div className="project-card-details">
                <h4>{project.title}</h4>
                <span>
                  {project.scenes.length} scene{project.scenes.length === 1 ? '' : 's'} •{' '}
                  {project.totalDurationSeconds}s •{' '}
                  {new Date(project.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

interface SettingsPageProps {
  onOpenUpgrade: () => void;
}

function SettingsPage({ onOpenUpgrade }: SettingsPageProps) {
  const user = useUserStore((s) => s.user);

  return (
    <section className="settings-page">
      <span className="section-eyebrow">APPLICATION PREFERENCES</span>
      <h2>Settings</h2>

      <p>Manage your application preferences, local AI engine, and Pro membership.</p>

      <div className="settings-card">
        <div className="settings-icon">
          <Cpu size={22} />
        </div>

        <div>
          <h3>Local AI processing (Free Tier)</h3>
          <p>
            Script generation, Kokoro neural voiceovers, and MP4 compilation run
            locally in your browser at $0 cost.
          </p>
        </div>
      </div>

      <div
        className="settings-card"
        style={{
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
          <div
            className="settings-icon"
            style={{
              color: '#fbbf24',
              backgroundColor: 'rgba(245, 158, 11, 0.14)',
            }}
          >
            <Cloud size={22} />
          </div>

          <div>
            <h3>
              Cloud services & Pro Plan{' '}
              {user?.isPro ? `(${user.credits} Credits Remaining)` : '(Free Tier Active)'}
            </h3>
            <p>
              Upgrade to Pro to unlock photorealistic cloud video generation via
              Supabase + fal.ai.
            </p>
          </div>
        </div>

        <button type="button" className="primary-button" onClick={onOpenUpgrade}>
          <Sparkles size={15} />
          <span>{user?.isPro ? 'Manage Pro Plan' : 'Upgrade to Pro'}</span>
        </button>
      </div>

      <div className="settings-card">
        <div className="settings-icon">
          <Wifi size={22} />
        </div>

        <div>
          <h3>Offline application</h3>
          <p>
            The application shell is configured for progressive web app installation
            and offline access.
          </p>
        </div>
      </div>
    </section>
  );
}

function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [legalDoc, setLegalDoc] = useState<LegalDocumentType>(() => {
    const param = new URLSearchParams(window.location.search).get('page');
    return param === 'terms' || param === 'privacy' || param === 'refund' ? param : null;
  });

  function openLegalDoc(e: React.MouseEvent, doc: Exclude<LegalDocumentType, null>) {
    e.preventDefault();
    window.history.replaceState(null, '', `?page=${doc}`);
    setLegalDoc(doc);
  }

  function closeLegalDoc() {
    window.history.replaceState(null, '', window.location.pathname);
    setLegalDoc(null);
  }

  // Initialize global online/offline listeners and Supabase auth session
  useOfflineStatus();
  useAuth();

  const projects = useStudioStore((s) => s.projects);
  const createNewProject = useStudioStore((s) => s.createNewProject);
  const loadProject = useStudioStore((s) => s.loadProject);
  const setUpgradeModalOpen = useAppStore((s) => s.setUpgradeModalOpen);

  useEffect(() => {
    if (
      window.location.pathname === '/pricing' ||
      new URLSearchParams(window.location.search).get('page') === 'pricing'
    ) {
      setUpgradeModalOpen(true);
    }
  }, [setUpgradeModalOpen]);


  function handleCreateProject(): void {
    createNewProject();
    setActiveView('studio');
  }

  function handleOpenProject(projectId: string): void {
    loadProject(projectId);
    setActiveView('studio');
  }

  function renderCurrentView(): ReactNode {
    switch (activeView) {
      case 'dashboard':
        return (
          <Dashboard
            projects={projects}
            onCreateProject={handleCreateProject}
            onOpenProject={handleOpenProject}
            onNavigate={setActiveView}
          />
        );

      case 'studio':
        return <VideoStudio />;

      case 'projects':
        return (
          <Projects
            projects={projects}
            onCreateProject={handleCreateProject}
            onOpenProject={handleOpenProject}
          />
        );

      case 'settings':
        return <SettingsPage onOpenUpgrade={() => setUpgradeModalOpen(true)} />;

      default: {
        const exhaustiveCheck: never = activeView;
        return exhaustiveCheck;
      }
    }
  }

  return (
    <div className="app-container">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onOpenUpgrade={() => setUpgradeModalOpen(true)}
      />

      <div className="app-main">
        <Header
          activeView={activeView}
          onCreateProject={handleCreateProject}
          onMenuClick={() => setMobileOpen(true)}
          onOpenUpgrade={() => setUpgradeModalOpen(true)}
        />

        <main className="app-content">{renderCurrentView()}</main>

        <footer className="app-footer">
         <span>© 2026 AI Video Studio • Creative technology</span>

         <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
           <a
             href="?page=terms"
             onClick={(e) => openLegalDoc(e, 'terms')}
             style={{ color: 'var(--text-secondary, #94a3b8)', textDecoration: 'none' }}
           >
             Terms of Service
           </a>
           <a
             href="?page=privacy"
             onClick={(e) => openLegalDoc(e, 'privacy')}
             style={{ color: 'var(--text-secondary, #94a3b8)', textDecoration: 'none' }}
           >
             Privacy Policy
           </a>
           <a
             href="?page=refund"
             onClick={(e) => openLegalDoc(e, 'refund')}
             style={{ color: 'var(--text-secondary, #94a3b8)', textDecoration: 'none' }}
           >
             Refund Policy
           </a>
         </div>
       </footer>
     </div>

     {/* Pro Upgrade & Account Sign-In Modal */}
     <UpgradeModal />

     {/* Legal Policies Modal (Terms, Privacy, Refund) */}
     <LegalModal activeDoc={legalDoc} onClose={closeLegalDoc} />

     {/* Global Toast Notifications */}
     <NotificationContainer />
   </div>

  );
}

export default App;
