import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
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

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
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
    <div className="bg-workspace-mesh" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Prominent Two-Level Sticky Workspace Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: scrolled ? '#FFFFFF' : '#FAF8F3',
          borderBottom: '1px solid var(--border-subtle)',
          boxShadow: scrolled ? '0 4px 20px rgba(48, 49, 46, 0.06)' : 'none',
          transition: 'background-color 0.25s ease, box-shadow 0.25s ease',
        }}
      >
        {/* Row 1: Brand, Breadcrumb, Actions */}
        <div
          className="container-wide"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.25rem',
            padding: '1.25rem 0 1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
              <motion.span
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent-teal)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Sparkles size={22} />
              </motion.span>
              <span className="font-display" style={{ fontSize: '27px', lineHeight: 1, color: 'var(--text-primary)' }}>
                BriefReady
              </span>
            </Link>

            {effectiveId && (
              <nav
                aria-label="Breadcrumb"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '17.5px',
                  color: 'var(--text-secondary)',
                  overflow: 'hidden',
                  paddingLeft: '0.5rem',
                  borderLeft: '1px solid var(--border-medium)',
                }}
              >
                <span className="font-mono" style={{ fontSize: '15px', color: 'var(--accent-teal)', fontWeight: 500 }}>
                  Project #{effectiveId}
                </span>
                {currentStep && (
                  <>
                    <ChevronRight size={17} color="var(--text-muted)" />
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {currentStep.label}
                    </span>
                  </>
                )}
              </nav>
            )}
          </div>

          {/* Desktop Action Controls */}
          <div className="workspace-desktop-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
            <Link
              to="/projects"
              className="btn-secondary"
              style={{ padding: '0.56rem 1rem', fontSize: '0.88rem' }}
            >
              <FolderKanban size={15} />
              My Projects
            </Link>
            <Link
              to="/workspace"
              className="btn-primary"
              style={{ padding: '0.58rem 1.1rem', fontSize: '0.88rem' }}
            >
              <FolderPlus size={15} />
              New Brief
            </Link>
            {user && (
              <>
                <Link
                  to="/profile"
                  className="btn-secondary"
                  style={{ padding: '0.56rem 1rem', fontSize: '0.88rem' }}
                >
                  <UserIcon size={15} />
                  {user.full_name.split(' ')[0]}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="btn-secondary"
                  style={{ padding: '0.56rem 0.9rem', fontSize: '0.88rem' }}
                >
                  <LogOut size={15} />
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
            style={{ padding: '0.5rem 0.7rem' }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Row 2: Prominent Horizontal Stage Navigation */}
        {effectiveId && (
          <nav
            aria-label="Project stages"
            className="workspace-desktop-nav container-wide"
            style={{
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              paddingTop: '0.25rem',
              overflowX: 'auto',
            }}
          >
            {WORKFLOW_STEPS.map((step, idx) => {
              const isCompleted = currentStepIndex > idx;
              const isActive = currentStepIndex === idx;
              return (
                <NavLink
                  key={step.key}
                  to={`/projects/${effectiveId}/${step.key}`}
                  className="workspace-nav-link"
                  style={{
                    color: isActive ? 'var(--accent-coral)' : undefined,
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {isCompleted && <Check size={15} color="var(--accent-teal)" />}
                  <span>{step.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="workspaceNavUnderline"
                      transition={{ duration: 0.25, ease: editorialEase }}
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: '3px',
                        borderRadius: '2px 2px 0 0',
                        background: 'var(--accent-coral)',
                      }}
                    />
                  )}
                </NavLink>
              );
            })}
          </nav>
        )}

        {/* Responsive Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: editorialEase }}
              style={{
                overflow: 'hidden',
                borderTop: '1px solid var(--border-subtle)',
                background: '#FFFFFF',
              }}
            >
              <div className="container-wide" style={{ display: 'grid', gap: '0.5rem', padding: '1rem 0 1.25rem' }}>
                {effectiveId &&
                  WORKFLOW_STEPS.map((step, idx) => {
                    const isActive = currentStepIndex === idx;
                    return (
                      <NavLink
                        key={step.key}
                        to={`/projects/${effectiveId}/${step.key}`}
                        onClick={() => setMobileMenuOpen(false)}
                        style={{
                          padding: '0.65rem 0.9rem',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '1rem',
                          fontWeight: isActive ? 700 : 500,
                          color: isActive ? 'var(--accent-coral)' : 'var(--text-primary)',
                          background: isActive ? 'var(--accent-coral-dim)' : 'transparent',
                        }}
                      >
                        {step.label}
                      </NavLink>
                    );
                  })}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <Link
                    to="/projects"
                    className="btn-secondary"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <FolderKanban size={15} />
                    My Projects
                  </Link>
                  <Link
                    to="/workspace"
                    className="btn-primary"
                    onClick={() => setMobileMenuOpen(false)}
                    style={{ flex: 1 }}
                  >
                    <FolderPlus size={15} />
                    New Brief
                  </Link>
                  {user && (
                    <>
                      <Link
                        to="/profile"
                        className="btn-secondary"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <UserIcon size={15} />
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
                        <LogOut size={15} />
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

      <main className="container-wide" style={{ flex: 1, padding: '2.5rem 0 4.5rem' }}>
        {children}
      </main>
    </div>
  );
}
