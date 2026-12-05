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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--accent-teal)' }}>
              ANALYSIS OVERVIEW
            </span>
            <h1 className="font-display" style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.5rem)', lineHeight: 1.1, margin: '0.25rem 0 0' }}>
              Initial Project Breakdown
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
            <Link to={`/projects/${projectId}/requirements`} className="btn-secondary">
              Inspect Requirements
            </Link>
            <Link to={`/projects/${projectId}/questions`} className="btn-primary">
              Review Questions
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        <ErrorBanner message={error} onRetry={loadAnalysis} />

        {loading ? (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <SkeletonBlock lines={3} />
            <SkeletonBlock lines={4} />
          </div>
        ) : data ? (
          <>
            {/* Editorial Metric Strip (Hairline-divided, not repetitive cards) */}
            <div
              className="grid-3"
              style={{
                padding: '1.35rem 0',
                borderTop: '1px solid var(--border-subtle)',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '2rem',
              }}
            >
              <div>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  SUPPORTED REQUIREMENTS
                </div>
                <div className="font-display" style={{ fontSize: '2.35rem', lineHeight: 1.1, color: 'var(--accent-teal)', marginTop: '0.25rem' }}>
                  <AnimatedCounter value={supportedCount} />
                  <span style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginLeft: '0.3rem' }}>
                    / {requirements.length}
                  </span>
                </div>
              </div>

              <div>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  MISSING DECISIONS
                </div>
                <div className="font-display" style={{ fontSize: '2.35rem', lineHeight: 1.1, color: 'var(--accent-coral)', marginTop: '0.25rem' }}>
                  <AnimatedCounter value={missingInfo.length} />
                </div>
              </div>

              <div>
                <div className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  CLARIFICATION QUESTIONS
                </div>
                <div className="font-display" style={{ fontSize: '2.35rem', lineHeight: 1.1, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                  <AnimatedCounter value={questions.length} />
                </div>
              </div>
            </div>

            {/* Original Client Brief */}
            <section className="editorial-sheet" style={{ padding: '1.65rem', marginBottom: '2.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="font-mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  ORIGINAL CLIENT BRIEF
                </span>
                {reviewCount > 0 && (
                  <span className="badge badge-coral">{reviewCount} Needs Review</span>
                )}
              </div>
              <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.65, color: 'var(--text-primary)' }}>
                {data.project.original_description}
              </p>
            </section>

            {/* Missing Information Gaps (Clean Hairline List) */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.75rem' }}>
                <h2 className="font-display" style={{ fontSize: '1.3rem', margin: 0 }}>
                  Missing Project Information ({missingInfo.length})
                </h2>
              </div>
              {missingInfo.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>
                  No major missing project aspects were flagged.
                </p>
              ) : (
                <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  {missingInfo.map((item) => {
                    const isOpen = Boolean(expandedGaps[item.id]);
                    return (
                      <div key={item.id} className="hairline-row">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <div>
                            <strong style={{ fontSize: '0.96rem' }}>{item.category}</strong>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginLeft: '0.65rem' }}>
                              {item.description}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <StatusBadge status="Pending" />
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() =>
                                setExpandedGaps((prev) => ({ ...prev, [item.id]: !isOpen }))
                              }
                              style={{ padding: '0.26rem 0.6rem', fontSize: '0.74rem' }}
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
                              padding: '0.85rem 1rem',
                              borderRadius: 'var(--radius-sm)',
                              background: '#FFFFFF',
                              border: '1px solid var(--border-subtle)',
                              fontSize: '0.86rem',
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
          </>
        ) : null}
      </PageTransition>
    </WorkspaceLayout>
  );
}
