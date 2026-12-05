import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../api/client';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { SkeletonBlock } from '../components/common/SkeletonBlock';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  AnimatedCounter,
  ExpandableSection,
  PageTransition,
} from '../components/motion/MotionPrimitives';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';

export default function AnalysisDashboardPage() {
  const { projectId } = useParams();
  const [data, setData] = useState(null);
  const [expandedGaps, setExpandedGaps] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalysis = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getProjectAnalysis(projectId);
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load project analysis.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadAnalysis();
  }, [loadAnalysis]);

  const requirements = data?.requirements || [];
  const missingInfo = data?.missing_information || [];
  const questions = data?.clarification_questions || [];
  const supportedCount = requirements.filter(
    (r) => r.validation_status === 'Supported'
  ).length;
  const reviewCount = requirements.filter(
    (r) => r.validation_status !== 'Supported'
  ).length;

  return (
    <WorkspaceLayout>
      <PageTransition>
        <ErrorBanner message={error} onRetry={loadAnalysis} />

        {loading ? (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <SkeletonBlock lines={3} />
            <SkeletonBlock lines={4} />
          </div>
        ) : data ? (
          <>
            {/* Integrated Project Heading */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.5rem',
              }}
            >
              <div style={{ minWidth: '220px', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                  <span className="font-mono" style={{ fontSize: '0.73rem', color: 'var(--accent-teal)', fontWeight: 600 }}>
                    ANALYSIS OVERVIEW
                  </span>
                  {data.project.updated_at && (
                    <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      · Updated {new Date(data.project.updated_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
                <h1
                  className="font-display"
                  style={{
                    fontSize: 'clamp(1.7rem, 2.9vw, 2.25rem)',
                    lineHeight: 1.14,
                    margin: 0,
                    color: 'var(--text-primary)',
                  }}
                >
                  {data.project.name || 'Initial Project Breakdown'}
                </h1>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <Link to={`/projects/${projectId}/requirements`} className="btn-secondary">
                  Inspect Requirements
                </Link>
                <Link to={`/projects/${projectId}/questions`} className="btn-primary">
                  Review Questions
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            {/* Clean Inline Statistics Strip */}
            <div
              className="grid-3"
              style={{
                padding: '1.2rem 0',
                borderTop: '1px solid var(--border-subtle)',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '2rem',
              }}
            >
              <div>
                <div className="font-mono" style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                  SUPPORTED REQUIREMENTS
                </div>
                <div className="font-display" style={{ fontSize: '2.15rem', lineHeight: 1.1, color: 'var(--accent-teal)', marginTop: '0.25rem' }}>
                  <AnimatedCounter value={supportedCount} />
                  <span style={{ fontSize: '1.05rem', color: 'var(--text-muted)', marginLeft: '0.3rem' }}>
                    / {requirements.length}
                  </span>
                </div>
              </div>

              <div>
                <div className="font-mono" style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                  MISSING DECISIONS
                </div>
                <div className="font-display" style={{ fontSize: '2.15rem', lineHeight: 1.1, color: 'var(--accent-coral)', marginTop: '0.25rem' }}>
                  <AnimatedCounter value={missingInfo.length} />
                </div>
              </div>

              <div>
                <div className="font-mono" style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                  CLARIFICATION QUESTIONS
                </div>
                <div className="font-display" style={{ fontSize: '2.15rem', lineHeight: 1.1, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                  <AnimatedCounter value={questions.length} />
                </div>
              </div>
            </div>

            {/* Asymmetric Two-Column Workspace Flow */}
            <div className="grid-asym">
              {/* Primary Column: Missing Project Information */}
              <section style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.75rem' }}>
                  <h2 className="font-display" style={{ fontSize: '1.22rem', margin: 0 }}>
                    Missing Project Information ({missingInfo.length})
                  </h2>
                </div>
                {missingInfo.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    No major missing project aspects were flagged.
                  </p>
                ) : (
                  <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
                    {missingInfo.map((item) => {
                      const isOpen = Boolean(expandedGaps[item.id]);
                      return (
                        <div key={item.id} className="hairline-row">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                                {item.category}
                              </div>
                              <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '0.15rem' }}>
                                {item.description}
                              </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                              <StatusBadge status="Pending" />
                              <button
                                type="button"
                                className="btn-secondary"
                                onClick={() =>
                                  setExpandedGaps((prev) => ({ ...prev, [item.id]: !isOpen }))
                                }
                                style={{ padding: '0.26rem 0.58rem', fontSize: '0.74rem' }}
                              >
                                {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                Details
                              </button>
                            </div>
                          </div>

                          <ExpandableSection isOpen={isOpen}>
                            <div
                              style={{
                                marginTop: '0.75rem',
                                padding: '0.8rem 0.95rem',
                                borderRadius: 'var(--radius-sm)',
                                background: '#FFFFFF',
                                border: '1px solid var(--border-subtle)',
                                fontSize: '0.85rem',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              <div><strong>Why it matters:</strong> {item.reason}</div>
                              <div style={{ marginTop: '0.35rem' }}>
                                <strong>Client question:</strong> “{item.suggested_question}”
                              </div>
                            </div>
                          </ExpandableSection>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Context Column: Original Client Brief */}
              <aside className="surface-panel" style={{ padding: '1.25rem 1.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', flexWrap: 'wrap', gap: '0.45rem' }}>
                  <span className="font-mono" style={{ fontSize: '0.71rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    ORIGINAL CLIENT BRIEF
                  </span>
                  {reviewCount > 0 && (
                    <span className="badge badge-coral">{reviewCount} Needs Review</span>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.65, color: 'var(--text-primary)' }}>
                  {data.project.original_description}
                </p>
              </aside>
            </div>
          </>
        ) : null}
      </PageTransition>
    </WorkspaceLayout>
  );
}
