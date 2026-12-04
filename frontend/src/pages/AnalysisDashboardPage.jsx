import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';
import { api } from '../api/client';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { SkeletonBlock } from '../components/common/SkeletonBlock';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '../components/motion/MotionPrimitives';
import { WorkspaceLayout } from '../layouts/WorkspaceLayout';

export default function AnalysisDashboardPage() {
  const { projectId } = useParams();
  const [data, setData] = useState(null);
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
            <span className="font-mono" style={{ fontSize: '0.76rem', color: 'var(--accent-primary)' }}>
              ANALYSIS OVERVIEW
            </span>
            <h1 className="font-display" style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.55rem)', margin: '0.3rem 0 0' }}>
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
            {/* Summary Metrics */}
            <StaggerContainer className="grid-3" delay={0.05}>
              <StaggerItem>
                <div className="surface-panel" style={{ padding: '1.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                      Supported Requirements
                    </span>
                    <CheckCircle2 size={18} color="var(--accent-primary)" />
                  </div>
                  <div className="font-display" style={{ fontSize: '2.25rem', marginTop: '0.4rem' }}>
                    {supportedCount}
                    <span style={{ fontSize: '1rem', color: 'var(--text-muted)', marginLeft: '0.4rem', fontWeight: 400 }}>
                      / {requirements.length}
                    </span>
                  </div>
                </div>
              </StaggerItem>

              <StaggerItem>
                <div className="surface-panel" style={{ padding: '1.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                      Missing Details Detected
                    </span>
                    <AlertTriangle size={18} color="var(--accent-primary)" />
                  </div>
                  <div className="font-display" style={{ fontSize: '2.25rem', marginTop: '0.4rem' }}>
                    {missingInfo.length}
                  </div>
                </div>
              </StaggerItem>

              <StaggerItem>
                <div className="surface-panel" style={{ padding: '1.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                      Clarification Questions
                    </span>
                    <HelpCircle size={18} color="var(--accent-primary)" />
                  </div>
                  <div className="font-display" style={{ fontSize: '2.25rem', marginTop: '0.4rem' }}>
                    {questions.length}
                  </div>
                </div>
              </StaggerItem>
            </StaggerContainer>

            {/* Original Description */}
            <section className="surface-elevated" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.7rem' }}>
                <span className="font-mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  ORIGINAL CLIENT BRIEF
                </span>
                {reviewCount > 0 && (
                  <span className="badge badge-review">{reviewCount} Needs Review</span>
                )}
              </div>
              <p style={{ margin: 0, fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                {data.project.original_description}
              </p>
            </section>

            {/* Missing Information Gaps */}
            <section style={{ marginTop: '2rem' }}>
              <h2 style={{ fontSize: '1.12rem', margin: '0 0 1rem', fontWeight: 600 }}>
                Missing Project Information ({missingInfo.length})
              </h2>
              {missingInfo.length === 0 ? (
                <div className="surface-panel" style={{ padding: '1.25rem', color: 'var(--text-secondary)' }}>
                  No major missing project aspects were flagged.
                </div>
              ) : (
                <div className="grid-2">
                  {missingInfo.map((item) => (
                    <div key={item.id} className="surface-panel" style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <strong style={{ fontSize: '0.94rem', color: 'var(--text-primary)' }}>
                          {item.category}
                        </strong>
                        <StatusBadge status="Pending" />
                      </div>
                      <p style={{ margin: '0 0 0.5rem', fontSize: '0.9rem' }}>
                        {item.description}
                      </p>
                      <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        Suggested: “{item.suggested_question}”
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </PageTransition>
    </WorkspaceLayout>
  );
}
