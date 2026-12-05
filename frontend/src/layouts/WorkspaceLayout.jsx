import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  FolderKanban,
  FolderPlus,
  LogOut,
  Menu,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { editorialEase } from '../components/motion/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { useProjectSession } from '../hooks/useProjectSession';

const WORKFLOW_STEPS = [
  { key: 'analysis', label: 'Overview' },
  { key: 'requirements', label: 'Requirements' },
  { key: 'questions', label: 'Questions' },
  { key: 'form', label: 'Client Form' },
  { key: 'responses', label: 'Responses' },
  { key: 'reanalysis', label: 'Reanalysis' },
  { key: 'report', label: 'Execution Report' },
];

export function WorkspaceLayout({ children }) {
  const { projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { activeProjectId } = useProjectSession(projectId);
  const effectiveId = projectId || activeProjectId;
  const showProjectRail = Boolean(projectId && effectiveId);

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentStepIndex = WORKFLOW_STEPS.findIndex((s) =>
    location.pathname.endsWith(`/${s.key}`)
  );
  const currentStep = currentStepIndex >= 0 ? WORKFLOW_STEPS[currentStepIndex] : null;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-frame bg-workspace-mesh">
      {/* Cohesive Application Topbar */}
      <header className={`workspace-topbar${scrolled ? ' is-scrolled' : ''}`}>
        <div className="workspace-topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
            <Link to="/projects" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }}>
              <motion.span
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-teal)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Sparkles size={16} />
              </motion.span>
              <span className="font-display" style={{ fontSize: '1.22rem', lineHeight: 1, color: 'var(--text-primary)' }}>
                BriefReady
              </span>
            </Link>

            {showProjectRail && (
              <nav
                aria-label="Breadcrumb"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.88rem',
                  color: 'var(--text-secondary)',
                  overflow: 'hidden',
                  paddingLeft: '0.75rem',
                  borderLeft: '1px solid var(--border-medium)',
                }}
              >
                <Link
                  to="/projects"
                  style={{ color: 'var(--text-muted)', fontWeight: 500, whiteSpace: 'nowrap' }}
                >
                  Projects
                </Link>
                <ChevronRight size={13} color="var(--text-muted)" />
                <span className="font-mono" style={{ fontSize: '0.8rem', color: 'var(--accent-teal)', fontWeight: 600 }}>
                  #{effectiveId}
                </span>
                {currentStep && (
                  <>
                    <ChevronRight size={13} color="var(--text-muted)" />
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {currentStep.label}
                    </span>
                  </>
                )}
              </nav>
            )}
          </div>

          {/* Desktop Action Controls */}
          <div className="workspace-desktop-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            <Link
              to="/projects"
              className="btn-secondary"
              style={{ padding: '0.46rem 0.85rem', fontSize: '0.83rem' }}
            >
              <FolderKanban size={14} />
              My Projects
            </Link>
            <Link
              to="/workspace"
              className="btn-primary"
              style={{ padding: '0.48rem 0.95rem', fontSize: '0.83rem' }}
            >
              <FolderPlus size={14} />
              New Brief
            </Link>
            {user && (
              <>
                <Link
                  to="/profile"
                  className="btn-secondary"
                  style={{ padding: '0.46rem 0.8rem', fontSize: '0.83rem' }}
                >
                  <UserIcon size={14} />
                  {user.full_name.split(' ')[0]}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="btn-secondary"
                  style={{ padding: '0.46rem 0.8rem', fontSize: '0.83rem' }}
                >
                  <LogOut size={14} />
                  Log out
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="workspace-mobile-toggle btn-secondary"
            aria-label="Toggle workspace navigation"
            onClick={() => setMobileMenuOpen((v) => !v)}
            style={{ padding: '0.45rem 0.65rem' }}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Responsive Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: editorialEase }}
              style={{
                overflow: 'hidden',
                borderTop: '1px solid var(--border-subtle)',
                background: '#FFFFFF',
              }}
            >
              <div className="container-wide" style={{ display: 'grid', gap: '0.45rem', padding: '0.9rem 0 1.15rem' }}>
                {showProjectRail &&
                  WORKFLOW_STEPS.map((step, idx) => {
                    const isActive = currentStepIndex === idx;
                    return (
                      <NavLink
                        key={step.key}
                        to={`/projects/${effectiveId}/${step.key}`}
                        onClick={() => setMobileMenuOpen(false)}
                        style={{
                          padding: '0.55rem 0.85rem',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.94rem',
                          fontWeight: isActive ? 700 : 500,
                          color: isActive ? 'var(--accent-coral)' : 'var(--text-primary)',
                          background: isActive ? 'var(--accent-coral-dim)' : 'transparent',
                        }}
                      >
                        {step.label}
                      </NavLink>
                    );
                  })}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <Link to="/projects" className="btn-secondary" onClick={() => setMobileMenuOpen(false)}>
                    <FolderKanban size={14} />
                    My Projects
                  </Link>
                  <Link to="/workspace" className="btn-primary" onClick={() => setMobileMenuOpen(false)} style={{ flex: 1 }}>
                    <FolderPlus size={14} />
                    New Brief
                  </Link>
                  {user && (
                    <>
                      <Link to="/profile" className="btn-secondary" onClick={() => setMobileMenuOpen(false)}>
                        <UserIcon size={14} />
                        Profile
                      </Link>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          handleLogout();
                        }}
                      >
                        <LogOut size={14} />
                        Log out
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Connected Workspace Body */}
      {showProjectRail ? (
        <div className="app-workspace-body">
          {/* Visually Connected Left Project Stage Rail */}
          <aside className="workspace-rail" aria-label="Project stages">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 0.65rem 0.75rem',
                marginBottom: '0.65rem',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <Link
                to="/projects"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: 'var(--text-muted)',
                }}
              >
                <ArrowLeft size={13} />
                All Projects
              </Link>
              {currentStepIndex >= 0 && (
                <span className="font-mono" style={{ fontSize: '0.7rem', color: 'var(--accent-teal)', fontWeight: 600 }}>
                  {currentStepIndex + 1}/{WORKFLOW_STEPS.length}
                </span>
              )}
            </div>

            <nav style={{ display: 'grid', gap: '0.2rem' }}>
              {WORKFLOW_STEPS.map((step, idx) => {
                const isCompleted = currentStepIndex > idx;
                const isActive = currentStepIndex === idx;
                return (
                  <NavLink
                    key={step.key}
                    to={`/projects/${effectiveId}/${step.key}`}
                    className={`workspace-rail-link${isActive ? ' is-active' : ''}`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="workspaceRailActive"
                        transition={{ duration: 0.22, ease: editorialEase }}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: 'var(--radius-sm)',
                          background: '#FFFFFF',
                          border: '1px solid var(--border-subtle)',
                          boxShadow: '0 1px 4px rgba(48, 49, 46, 0.04)',
                          zIndex: 0,
                        }}
                      />
                    )}
                    <span
                      className="font-mono"
                      style={{
                        position: 'relative',
                        zIndex: 1,
                        width: 22,
                        height: 22,
                        borderRadius: '999px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.69rem',
                        fontWeight: 600,
                        flexShrink: 0,
                        background: isActive
                          ? 'var(--accent-coral)'
                          : isCompleted
                            ? 'var(--accent-teal-dim)'
                            : 'var(--bg-subtle)',
                        color: isActive
                          ? '#FFFFFF'
                          : isCompleted
                            ? 'var(--accent-teal)'
                            : 'var(--text-muted)',
                      }}
                    >
                      {isCompleted ? <Check size={12} /> : `0${idx + 1}`}
                    </span>
                    <span style={{ position: 'relative', zIndex: 1 }}>{step.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>

          {/* Main Project Canvas */}
          <main className="app-content-canvas">
            <nav className="workspace-mobile-stages" aria-label="Project stages mobile">
              {WORKFLOW_STEPS.map((step, idx) => {
                const isActive = currentStepIndex === idx;
                return (
                  <NavLink
                    key={step.key}
                    to={`/projects/${effectiveId}/${step.key}`}
                    className={isActive ? 'btn-primary' : 'btn-secondary'}
                    style={{ padding: '0.35rem 0.78rem', fontSize: '0.78rem', whiteSpace: 'nowrap', borderRadius: '999px' }}
                  >
                    {step.label}
                  </NavLink>
                );
              })}
            </nav>
            <div style={{ maxWidth: '1040px' }}>{children}</div>
          </main>
        </div>
      ) : (
        <main className="container-wide" style={{ flex: 1, padding: '1.85rem 0 3.75rem' }}>
          {children}
        </main>
      )}
    </div>
  );
}
