import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  FolderPlus,
  LogOut,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProjectSession } from '../hooks/useProjectSession';

const WORKFLOW_STEPS = [
  { key: 'analysis', label: 'Analysis' },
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

  const currentStepIndex = WORKFLOW_STEPS.findIndex((s) =>
    location.pathname.endsWith(`/${s.key}`)
  );
  const currentStep = currentStepIndex >= 0 ? WORKFLOW_STEPS[currentStepIndex] : null;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-canvas)' }}>
      {/* Compact Top Navigation */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: '#FFFFFF',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div
          className="container-wide"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            padding: '0.72rem 0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--accent-primary)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                }}
              >
                <Sparkles size={13} />
              </span>
              <span style={{ fontWeight: 700, fontSize: '1.05rem', letterSpacing: '-0.02em' }}>
                BriefReady
              </span>
            </Link>

            {effectiveId && (
              <nav
                aria-label="Breadcrumb"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                  overflow: 'hidden',
                }}
              >
                <ChevronRight size={14} color="var(--text-muted)" />
                <span className="font-mono" style={{ fontSize: '0.75rem' }}>
                  Project #{effectiveId}
                </span>
                {currentStep && (
                  <>
                    <ChevronRight size={14} color="var(--text-muted)" />
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                      {currentStep.label}
                    </span>
                  </>
                )}
              </nav>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Link
              to="/workspace"
              className="btn-secondary"
              style={{ padding: '0.38rem 0.8rem', fontSize: '0.8rem' }}
            >
              <FolderPlus size={13} />
              New Brief
            </Link>
            {user && (
              <>
                <Link
                  to="/profile"
                  className="btn-secondary"
                  style={{ padding: '0.38rem 0.8rem', fontSize: '0.8rem' }}
                >
                  <UserIcon size={13} />
                  {user.full_name.split(' ')[0]}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  className="btn-secondary"
                  style={{ padding: '0.38rem 0.65rem', fontSize: '0.8rem' }}
                >
                  <LogOut size={13} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Compact Mobile Project Navigation */}
        {effectiveId && (
          <div className="mobile-stepper container-wide">
            {WORKFLOW_STEPS.map((step, idx) => (
              <NavLink
                key={step.key}
                to={`/projects/${effectiveId}/${step.key}`}
                style={({ isActive }) => ({
                  padding: '0.32rem 0.68rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem',
                  fontWeight: isActive ? 600 : 500,
                  whiteSpace: 'nowrap',
                  color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                  background: isActive ? 'var(--accent-primary)' : 'var(--bg-subtle)',
                  border: isActive
                    ? '1px solid var(--accent-primary)'
                    : '1px solid var(--border-subtle)',
                })}
              >
                {idx < currentStepIndex ? '✓ ' : ''}
                {step.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      {/* Compact Sidebar + Clean Workspace */}
      <div
        className={`container-wide ${effectiveId ? 'workspace-grid-with-sidebar' : ''}`}
        style={{
          flex: 1,
          padding: '2rem 0 4rem',
          alignItems: 'start',
        }}
      >
        {effectiveId && (
          <aside className="desktop-sidebar">
            <div
              className="surface-panel"
              style={{
                padding: '0.65rem',
                position: 'sticky',
                top: '4.25rem',
              }}
            >
              <div
                className="font-mono"
                style={{
                  fontSize: '0.68rem',
                  color: 'var(--text-muted)',
                  padding: '0.3rem 0.6rem 0.55rem',
                }}
              >
                PROJECT #{effectiveId}
              </div>
              <nav aria-label="Sidebar project navigation" style={{ display: 'grid', gap: '0.2rem' }}>
                {WORKFLOW_STEPS.map((step, idx) => {
                  const isCompleted = currentStepIndex > idx;
                  return (
                    <NavLink
                      key={step.key}
                      to={`/projects/${effectiveId}/${step.key}`}
                      style={({ isActive }) => ({
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.48rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.85rem',
                        fontWeight: isActive ? 600 : 500,
                        color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        background: isActive ? 'var(--accent-primary-dim)' : 'transparent',
                        transition: 'background-color 0.15s ease, color 0.15s ease',
                      })}
                    >
                      <span>{step.label}</span>
                      {isCompleted && <Check size={13} color="var(--status-confirmed)" />}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </aside>
        )}

        <main style={{ minWidth: 0 }}>{children}</main>
      </div>
    </div>
  );
}
