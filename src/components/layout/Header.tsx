import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Cpu,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  Settings,
  Sparkles,
  Sun,
  User,
  Video,
  Wrench,
} from 'lucide-react';

export type WorkspaceRoute =
  | 'dashboard'
  | 'studio'
  | 'projects'
  | 'ai-tools'
  | 'settings';

export interface EnterpriseHeaderProps {
  activeRoute: WorkspaceRoute;
  onNavigate: (route: WorkspaceRoute) => void;
  onNewProject: () => void;
  onToggleMobileMenu: () => void;
  localAIStatus?: 'ready' | 'loading' | 'offline';
  userEmail?: string | null;
}

const NAV_ITEMS: { id: WorkspaceRoute; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={15} /> },
  { id: 'studio', label: 'Video Studio', icon: <Video size={15} /> },
  { id: 'projects', label: 'My Projects', icon: <FolderKanban size={15} /> },
  { id: 'ai-tools', label: 'AI Tools', icon: <Wrench size={15} /> },
  { id: 'settings', label: 'Settings', icon: <Settings size={15} /> },
];

export const Header: React.FC<EnterpriseHeaderProps> = ({
  activeRoute,
  onNavigate,
  onNewProject,
  onToggleMobileMenu,
  localAIStatus = 'ready',
  userEmail,
}) => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  return (
    <header className="enterprise-header">
      {/* Left: Brand Identity */}
      <div className="header-left">
        <button
          type="button"
          className="icon-btn mobile-only"
          aria-label="Toggle workspace navigation"
          onClick={onToggleMobileMenu}
        >
          <Menu size={18} />
        </button>

        <button
          type="button"
          className="brand-mark"
          onClick={() => onNavigate('dashboard')}
        >
          <span className="brand-icon">
            <Video size={18} />
          </span>
          <span className="brand-text">
            <strong>AI Video Studio</strong>
            <small>CREATIVE WORKSPACE</small>
          </span>
        </button>
      </div>

      {/* Center: Primary Workspace Navigation */}
      <nav className="header-nav" aria-label="Workspace Navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`nav-pill ${activeRoute === item.id ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Right: Local AI Status, Quick Action & Utility Menus */}
      <div className="header-right">
        <span className="status-chip" title="In-browser Local AI processing active">
          <Cpu size={13} />
          <span>{localAIStatus === 'loading' ? 'Loading AI...' : 'Local AI'}</span>
        </span>

        <button
          type="button"
          className="btn-primary-sm"
          onClick={onNewProject}
        >
          <Plus size={15} />
          <span>New Project</span>
        </button>

        <button
          type="button"
          className="icon-btn"
          title="Help & Documentation"
          aria-label="Help and documentation"
          onClick={() => onNavigate('settings')}
        >
          <HelpCircle size={17} />
        </button>

        <button
          type="button"
          className="icon-btn"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          aria-label="Toggle color theme"
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifications Popover */}
        <div className="popover-anchor">
          <button
            type="button"
            className="icon-btn"
            aria-label="Notifications"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
          >
            <Bell size={17} />
            <span className="notification-dot" />
          </button>

          {showNotifications && (
            <div className="dropdown-panel">
              <div className="dropdown-header">Workspace Notifications</div>
              <div className="dropdown-item">
                <Sparkles size={14} className="text-accent" />
                <div>
                  <strong>Local AI Engine Ready</strong>
                  <p>Offline-first processing architecture is active.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Account Menu */}
        <div className="popover-anchor">
          <button
            type="button"
            className="avatar-btn"
            aria-label="User profile and account menu"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
          >
            <User size={16} />
          </button>

          {showProfileMenu && (
            <div className="dropdown-panel">
              <div className="dropdown-header">
                {userEmail ?? 'Local Workspace Account'}
              </div>
              <button
                type="button"
                className="dropdown-action"
                onClick={() => {
                  setShowProfileMenu(false);
                  onNavigate('settings');
                }}
              >
                <Settings size={14} /> Application Preferences
              </button>
              <button
                type="button"
                className="dropdown-action"
                onClick={() => {
                  setShowProfileMenu(false);
                  onNavigate('projects');
                }}
              >
                <BookOpen size={14} /> Documentation & Guides
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
