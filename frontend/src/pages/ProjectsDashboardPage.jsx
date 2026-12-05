import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  FolderPlus,
  Layers,
  MessageSquare,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { SkeletonBlock } from '../components/common/SkeletonBlock';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  MagneticButton,
  PageTransition,
  editorialEase,
} from '../components/motion/MotionPrimitives';
import { useAuth } from '../context/AuthContext';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';

const PROJECT_STAGES = [
  'Draft',
  'Analysis completed',
  'Requirements reviewed',
  'Questions approved',
  'Client form generated',
  'Awaiting client response',
  'Responses received',
  'Reanalysis completed',
  'Execution report generated',
];

const STATUS_OPTIONS = ['All', ...PROJECT_STAGES];

function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getStageIndex(stage) {
  const idx = PROJECT_STAGES.findIndex(
    (item) => item.toLowerCase() === String(stage || '').toLowerCase()
  );
  return idx >= 0 ? idx : 0;
}

export default function ProjectsDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('updated_at');
  const [order, setOrder] = useState('desc');

  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.listProjects({
        search,
        status: statusFilter,
        sort_by: sortBy,
        order,
      });
      const list = data || [];
      setProjects(list);
      setSelectedId((prev) => {
        if (prev && list.some((item) => item.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } catch (err) {
      setError(err.message || 'Failed to load your projects.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sortBy, order]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProjects();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadProjects]);

  const handleDelete = async (projectId) => {
    setDeletingId(projectId);
    setError('');
    try {
      await api.deleteProject(projectId);
      setProjects((prev) => {
        const remaining = prev.filter((p) => p.id !== projectId);
        if (selectedId === projectId) {
          setSelectedId(remaining[0]?.id ?? null);
        }
        return remaining;
      });
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err.message || 'Failed to delete project.');
    } finally {
      setDeletingId(null);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setSortBy('updated_at');
    setOrder('desc');
  };

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedId) || projects[0] || null,
    [projects, selectedId]
  );

  const stats = useMemo(() => {
    const total = projects.length;
    const reportsReady = projects.filter((p) => p.has_report).length;
    const awaitingClient = projects.filter(
      (p) => p.status === 'Awaiting client response'
    ).length;
    const inProgress = total - reportsReady;
    return { total, reportsReady, awaitingClient, inProgress };
  }, [projects]);

  const hasActiveFilters = Boolean(search.trim()) || statusFilter !== 'All';

  return (
    <WorkspaceLayout>
      <PageTransition>
        {/* Header & Primary Action */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '1.25rem',
            marginBottom: '1.75rem',
          }}
        >
          <div>
            <span
              className="font-mono"
              style={{
                fontSize: '0.74rem',
                letterSpacing: '0.08em',
                color: 'var(--accent-teal)',
                fontWeight: 600,
              }}
            >
              {user ? `${user.full_name.toUpperCase()} · WORKSPACE` : 'YOUR WORKSPACE'}
            </span>
            <h1
              className="font-display"
              style={{
                fontSize: 'clamp(1.95rem, 3.4vw, 2.6rem)',
                margin: '0.25rem 0 0.35rem',
                color: 'var(--text-primary)',
              }}
            >
              My Projects
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Reopen client briefs, track clarification progress, and manage execution reports.
            </p>
          </div>

          <MagneticButton className="btn-primary" onClick={() => navigate('/workspace')}>
            <FolderPlus size={16} />
            Create New Project
          </MagneticButton>
        </div>

        {/* Summary Metrics Strip */}
        {!loading && !error && (projects.length > 0 || hasActiveFilters) && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
              gap: '0.9rem',
              marginBottom: '1.35rem',
            }}
          >
            {[
              { label: 'Visible Projects', value: stats.total, accent: 'var(--text-primary)' },
              { label: 'In Progress', value: stats.inProgress, accent: 'var(--accent-coral)' },
              { label: 'Awaiting Client', value: stats.awaitingClient, accent: 'var(--accent-coral)' },
              { label: 'Reports Ready', value: stats.reportsReady, accent: 'var(--accent-teal)' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="surface-panel"
                style={{
                  padding: '0.95rem 1.15rem',
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {stat.label}
                </span>
                <span
                  className="font-display"
                  style={{ fontSize: '1.45rem', color: stat.accent, lineHeight: 1 }}
                >
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        )}

        <ErrorBanner message={error} onRetry={loadProjects} />

        {/* Search, Sort & 9-Stage Filter Bar */}
        <div
          className="editorial-sheet"
          style={{
            padding: '1.1rem 1.25rem',
            marginBottom: '1.65rem',
            display: 'grid',
            gap: '0.95rem',
          }}
        >
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '230px' }}>
              <Search
                size={15}
                color="var(--text-muted)"
                style={{
                  position: 'absolute',
                  left: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                }}
              />
              <input
                type="text"
                aria-label="Search projects"
                className="input-field"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by project name or client brief..."
                style={{ paddingLeft: '2.35rem', paddingRight: search ? '2.2rem' : '0.85rem', paddingBlock: '0.58rem' }}
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                  style={{
                    position: 'absolute',
                    right: '0.65rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    padding: '0.2rem',
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              aria-label="Sort projects"
              value={`${sortBy}:${order}`}
              onChange={(e) => {
                const [s, o] = e.target.value.split(':');
                setSortBy(s);
                setOrder(o);
              }}
              className="input-field"
              style={{ width: 'auto', minWidth: '215px', paddingBlock: '0.58rem', fontSize: '0.86rem' }}
            >
              <option value="updated_at:desc">Last Updated (Newest)</option>
              <option value="updated_at:asc">Last Updated (Oldest)</option>
              <option value="created_at:desc">Created Date (Newest)</option>
              <option value="created_at:asc">Created Date (Oldest)</option>
              <option value="name:asc">Project Name (A–Z)</option>
              <option value="name:desc">Project Name (Z–A)</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
            {STATUS_OPTIONS.map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={active ? 'btn-teal' : 'btn-secondary'}
                  style={{
                    padding: '0.34rem 0.78rem',
                    fontSize: '0.78rem',
                    borderRadius: '999px',
                  }}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="projects-master-detail">
            <div style={{ display: 'grid', gap: '1rem' }}>
              <SkeletonBlock lines={3} />
              <SkeletonBlock lines={3} />
              <SkeletonBlock lines={3} />
            </div>
            <SkeletonBlock lines={6} />
          </div>
        ) : projects.length === 0 ? (
          <div
            className="editorial-sheet"
            style={{
              padding: '3rem 2rem',
              textAlign: 'center',
              maxWidth: '720px',
              marginInline: 'auto',
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-teal-dim)',
                color: 'var(--accent-teal)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <Sparkles size={24} />
            </div>

            <h2 className="font-display" style={{ fontSize: '1.55rem', margin: '0 0 0.5rem' }}>
              {hasActiveFilters
                ? 'No matching projects found'
                : 'Welcome to your BriefReady workspace'}
            </h2>
            <p
              style={{
                margin: '0 auto 1.65rem',
                color: 'var(--text-secondary)',
                fontSize: '0.95rem',
                maxWidth: '500px',
              }}
            >
              {hasActiveFilters
                ? 'Try adjusting your search query or stage filter to see your saved projects.'
                : 'Turn unstructured client messages into validated requirements, tailored clarification forms, and final execution reports.'}
            </p>

            {!hasActiveFilters && (
              <div
                className="grid-3"
                style={{
                  textAlign: 'left',
                  marginBottom: '1.75rem',
                  gap: '0.85rem',
                }}
              >
                {[
                  {
                    step: '01',
                    title: 'Analyze Brief',
                    desc: 'Extract requirements & spot missing scope automatically.',
                  },
                  {
                    step: '02',
                    title: 'Clarify with Client',
                    desc: 'Approve questions & share a no-login client form link.',
                  },
                  {
                    step: '03',
                    title: 'Execution Report',
                    desc: 'Reanalyze answers & export a structured project plan.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    style={{
                      padding: '0.95rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-canvas)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <span
                      className="font-mono"
                      style={{ fontSize: '0.72rem', color: 'var(--accent-coral)', fontWeight: 600 }}
                    >
                      STEP {item.step}
                    </span>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', margin: '0.2rem 0' }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {item.desc}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              {hasActiveFilters ? (
                <button type="button" className="btn-secondary" onClick={resetFilters}>
                  Reset Filters
                </button>
              ) : null}
              <Link to="/workspace" className="btn-primary">
                <FolderPlus size={16} />
                {hasActiveFilters ? 'Create New Project' : 'Create Your First Project'}
              </Link>
            </div>
          </div>
        ) : (
          <div className="projects-master-detail">
            {/* Project Cards Column */}
            <div style={{ display: 'grid', gap: '0.95rem' }}>
              <AnimatePresence>
                {projects.map((proj) => {
                  const isSelected = selectedProject?.id === proj.id;
                  const isConfirming = confirmDeleteId === proj.id;
                  const isDeleting = deletingId === proj.id;

                  return (
                    <motion.div
                      key={proj.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.22, ease: editorialEase }}
                      className={`project-card${isSelected ? ' is-selected' : ''}`}
                      onClick={() => setSelectedId(proj.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(proj.id);
                        }
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: '0.85rem',
                          marginBottom: '0.55rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                          <span
                            className="font-mono"
                            style={{ fontSize: '0.74rem', color: 'var(--accent-teal)', fontWeight: 600 }}
                          >
                            #{proj.id}
                          </span>
                          <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {proj.name}
                          </h2>
                        </div>
                        <StatusBadge status={proj.status} />
                      </div>

                      <p
                        style={{
                          margin: '0 0 0.9rem',
                          fontSize: '0.88rem',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.55,
                        }}
                      >
                        {proj.original_description.length > 160
                          ? `${proj.original_description.slice(0, 160)}...`
                          : proj.original_description}
                      </p>

                      {/* Progress Bar */}
                      <div style={{ marginBottom: '0.9rem' }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '0.74rem',
                            color: 'var(--text-muted)',
                            marginBottom: '0.28rem',
                          }}
                        >
                          <span>Workflow progress</span>
                          <span className="font-mono">{proj.progress_percent}%</span>
                        </div>
                        <div
                          style={{
                            height: '5px',
                            borderRadius: '999px',
                            background: 'var(--bg-subtle)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${proj.progress_percent}%`,
                              height: '100%',
                              background:
                                proj.progress_percent === 100
                                  ? 'var(--accent-teal)'
                                  : 'var(--accent-coral)',
                              transition: 'width 0.35s var(--ease-editorial)',
                            }}
                          />
                        </div>
                      </div>

                      {/* Metadata & Actions Row */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.75rem',
                          paddingTop: '0.75rem',
                          borderTop: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.9rem',
                            flexWrap: 'wrap',
                            fontSize: '0.76rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Calendar size={12} />
                            Created {formatDate(proj.created_at)}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Clock size={12} />
                            Updated {formatDate(proj.updated_at)}
                          </span>
                          <span className="font-mono">{proj.requirements_count} reqs</span>
                          <span className="font-mono">{proj.responses_count} resp</span>
                        </div>

                        <div
                          style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          {isConfirming ? (
                            <>
                              <button
                                type="button"
                                className="btn-primary"
                                disabled={isDeleting}
                                onClick={() => handleDelete(proj.id)}
                                style={{ padding: '0.38rem 0.8rem', fontSize: '0.76rem' }}
                              >
                                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                              </button>
                              <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setConfirmDeleteId(null)}
                                style={{ padding: '0.38rem 0.72rem', fontSize: '0.76rem' }}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                aria-label={`Delete project ${proj.name}`}
                                className="btn-secondary"
                                onClick={() => setConfirmDeleteId(proj.id)}
                                style={{ padding: '0.42rem 0.62rem' }}
                              >
                                <Trash2 size={14} color="var(--accent-coral)" />
                              </button>
                              <Link
                                to={proj.next_route}
                                className="btn-teal"
                                style={{ padding: '0.44rem 0.9rem', fontSize: '0.82rem' }}
                              >
                                Reopen
                                <ArrowRight size={14} />
                              </Link>
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Interactive Project Preview Panel */}
            {selectedProject && (
              <motion.aside
                key={selectedProject.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: editorialEase }}
                className="editorial-sheet"
                style={{
                  padding: '1.45rem',
                  position: 'sticky',
                  top: '7.5rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginBottom: '0.65rem',
                  }}
                >
                  <span
                    className="font-mono"
                    style={{ fontSize: '0.73rem', color: 'var(--accent-teal)', fontWeight: 600 }}
                  >
                    PROJECT PREVIEW · #{selectedProject.id}
                  </span>
                  <StatusBadge status={selectedProject.status} />
                </div>

                <h3
                  className="font-display"
                  style={{ fontSize: '1.3rem', margin: '0 0 0.55rem', color: 'var(--text-primary)' }}
                >
                  {selectedProject.name}
                </h3>

                <p
                  style={{
                    margin: '0 0 1.1rem',
                    fontSize: '0.86rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.6,
                    maxHeight: '115px',
                    overflowY: 'auto',
                  }}
                >
                  {selectedProject.original_description}
                </p>

                {/* Quick Metrics */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.55rem',
                    marginBottom: '1.15rem',
                  }}
                >
                  {[
                    { icon: Layers, label: 'Reqs', val: selectedProject.requirements_count },
                    { icon: MessageSquare, label: 'Questions', val: selectedProject.questions_count },
                    { icon: FileText, label: 'Responses', val: selectedProject.responses_count },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <div
                        key={m.label}
                        style={{
                          padding: '0.6rem 0.65rem',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--bg-canvas)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            fontSize: '0.72rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <Icon size={12} />
                          {m.label}
                        </div>
                        <div className="font-display" style={{ fontSize: '1.1rem', marginTop: '0.15rem' }}>
                          {m.val}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 9-Stage Pipeline Tracker */}
                <div style={{ marginBottom: '1.2rem' }}>
                  <div
                    className="font-mono"
                    style={{
                      fontSize: '0.7rem',
                      color: 'var(--text-muted)',
                      marginBottom: '0.6rem',
                      letterSpacing: '0.06em',
                    }}
                  >
                    WORKFLOW STAGE TRACKER
                  </div>
                  <div style={{ display: 'grid', gap: '0.42rem' }}>
                    {PROJECT_STAGES.map((stage, idx) => {
                      const activeIdx = getStageIndex(selectedProject.status);
                      const isDone = idx < activeIdx || (idx === activeIdx && selectedProject.progress_percent === 100);
                      const isCurrent = idx === activeIdx && !isDone;
                      return (
                        <div
                          key={stage}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.55rem',
                            fontSize: '0.8rem',
                            color: isCurrent
                              ? 'var(--text-primary)'
                              : isDone
                                ? 'var(--accent-teal)'
                                : 'var(--text-muted)',
                            fontWeight: isCurrent ? 700 : isDone ? 600 : 400,
                          }}
                        >
                          {isDone ? (
                            <CheckCircle2 size={14} color="var(--accent-teal)" />
                          ) : (
                            <span
                              style={{
                                width: 14,
                                height: 14,
                                borderRadius: '999px',
                                border: isCurrent
                                  ? '2px solid var(--accent-coral)'
                                  : '1.5px solid var(--border-medium)',
                                background: isCurrent ? 'var(--accent-coral-dim)' : 'transparent',
                                display: 'inline-block',
                                flexShrink: 0,
                              }}
                            />
                          )}
                          <span>{stage}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Timestamps */}
                <div
                  style={{
                    fontSize: '0.76rem',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0.75rem 0',
                    borderTop: '1px solid var(--border-subtle)',
                    borderBottom: '1px solid var(--border-subtle)',
                    marginBottom: '1rem',
                  }}
                >
                  <span>Created {formatDate(selectedProject.created_at)}</span>
                  <span>Updated {formatDate(selectedProject.updated_at)}</span>
                </div>

                {/* Direct Jump Actions */}
                <div style={{ display: 'grid', gap: '0.55rem' }}>
                  <Link
                    to={selectedProject.next_route}
                    className="btn-primary"
                    style={{ width: '100%' }}
                  >
                    Continue at Current Stage
                    <ArrowRight size={15} />
                  </Link>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {[
                      { label: 'Analysis', path: `/projects/${selectedProject.id}/analysis` },
                      { label: 'Requirements', path: `/projects/${selectedProject.id}/requirements` },
                      { label: 'Questions', path: `/projects/${selectedProject.id}/questions` },
                      { label: 'Client Form', path: `/projects/${selectedProject.id}/form` },
                      { label: 'Report', path: `/projects/${selectedProject.id}/report` },
                    ].map((link) => (
                      <Link
                        key={link.label}
                        to={link.path}
                        className="btn-secondary"
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem', flex: '1 1 auto' }}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.aside>
            )}
          </div>
        )}
      </PageTransition>
    </WorkspaceLayout>
  );
}
